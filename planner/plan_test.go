package planner

import (
	"math"
	"math/rand"
	"testing"
)

// Verify BreathIN recommendations against exhaustive search on small schedules.
func TestCompare(t *testing.T) {
	rng := rand.New(rand.NewSource(7))
	for k := 0; k < 200; k++ {
		in := Input{Window: 2, Budget: k % 4}
		for i := 0; i < 24; i++ {
			v := float64(rng.Intn(120))
			in.Air = append(in.Air, &v)
		}
		in.Items = []Activity{{k % 3, 2, false}, {4, 3, k%2 == 0}, {8, 1, false}, {46, 2, false}}
		out, err := Solve(in)
		if err != nil {
			t.Fatal(err)
		}
		best := math.Inf(1)
		var brute func(int, int, int, float64)
		brute = func(i, end, budget int, cost float64) {
			if i == len(in.Items) {
				best = min(best, cost)
				return
			}
			a := in.Items[i]
			for j := a.Start - 2; j <= a.Start+2; j++ {
				if j < end || j+a.Len > 48 {
					continue
				}
				b := budget
				if j != a.Start {
					if a.Lock || b == 0 {
						continue
					}
					b--
				}
				next := cost
				for n := j; n < j+a.Len; n++ {
					next += *in.Air[n/2] / 2
				}
				brute(i+1, j+a.Len, b, next)
			}
		}
		brute(0, 0, in.Budget, 0)
		if out.After != best || out.Moved > in.Budget || out.After > out.Before {
			t.Fatal(k, out, best)
		}
	}
}
func TestInput(t *testing.T) {
	x := 1.0
	in := Input{Items: []Activity{{0, 1, false}, {1, 1, false}}, Window: 6, Budget: 2}
	for i := 0; i < 24; i++ {
		in.Air = append(in.Air, &x)
	}
	out, err := Solve(in)
	if err != nil || out.Moved != 0 {
		t.Fatal("tie", out)
	}
	in.Items[1].Start = 0
	if _, err := Solve(in); err == nil {
		t.Fatal("overlap")
	}
	in.Items[1].Start = 1
	in.Air[4] = nil
	if _, err := Solve(in); err == nil {
		t.Fatal("missing")
	}
}
