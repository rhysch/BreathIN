// Package planner powers BreathIN. It minimizes outdoor concentration-time for a single day in IST.
package planner

import "errors"

type Activity struct {
	Start int  `json:"start"`
	Len   int  `json:"len"`
	Lock  bool `json:"lock"`
}
type Input struct {
	Items  []Activity
	Air    []*float64
	Window int // maximum displacement in half hours
	Budget int // number of activities allowed to move
}
type Result struct {
	Starts         []int
	Before, After  float64
	Moved, Minutes int
}
type state struct{ index, end, left int }
type path struct {
	cost         float64
	moved, shift int
	start        int
	next         *path
}

func Solve(in Input) (Result, error) {
	bad := errors.New("expected 24 nonnegative hourly values, ordered nonoverlapping activities, window 0–6 and budget 0–48")
	if len(in.Air) != 24 || len(in.Items) < 1 || len(in.Items) > 48 || in.Window < 0 || in.Window > 6 || in.Budget < 0 || in.Budget > 48 {
		return Result{}, bad
	}
	var prefix [49]float64
	for i := 0; i < 48; i++ {
		v := in.Air[i/2]
		if v == nil || !(*v >= 0 && *v <= 100000) {
			return Result{}, bad
		}
		prefix[i+1] = prefix[i] + *v/2
	}
	end := 0
	var before float64
	for _, a := range in.Items {
		if a.Start < end || a.Start >= 48 || a.Len < 1 || a.Len > 48-a.Start {
			return Result{}, bad
		}
		end = a.Start + a.Len
		before += prefix[end] - prefix[a.Start]
	}
	// Bound starts by the space needed for all later activities.
	var latest [49]int
	latest[len(in.Items)] = 48
	for i := len(in.Items) - 1; i >= 0; i-- {
		a := in.Items[i]
		latest[i] = min(latest[i+1]-a.Len, a.Start+in.Window)
		if a.Lock {
			latest[i] = a.Start
		}
	}
	// Each suffix depends only on the previous finish and remaining change budget.
	memo := map[state]*path{}
	empty := &path{}
	var visit func(state) *path
	visit = func(s state) *path {
		if s.index == len(in.Items) {
			return empty
		}
		if s.end > latest[s.index] {
			return nil
		}
		// All budgets large enough to move the remaining activities are equivalent.
		s.left = min(s.left, len(in.Items)-s.index)
		if p, ok := memo[s]; ok {
			return p
		}
		a := in.Items[s.index]
		w := in.Window
		if a.Lock || s.left == 0 {
			w = 0
		}
		var best *path
		for start := max(s.end, a.Start-w); start <= min(latest[s.index], a.Start+w); start++ {
			change := 0
			if start != a.Start {
				change = 1
			}
			tail := visit(state{s.index + 1, start + a.Len, s.left - change})
			if tail == nil {
				continue
			}
			score := prefix[start+a.Len] - prefix[start] + tail.cost
			moved := change + tail.moved
			shift := max(start-a.Start, a.Start-start) + tail.shift
			if best == nil || score < best.cost-1e-8 || (score <= best.cost+1e-8 && (moved < best.moved || moved == best.moved && shift < best.shift)) {
				if best == nil {
					best = new(path)
				}
				*best = path{score, moved, shift, start, tail}
			}
		}
		memo[s] = best
		return best
	}
	p := visit(state{0, 0, in.Budget})
	starts := make([]int, len(in.Items))
	for i, q := 0, p; i < len(starts); i, q = i+1, q.next {
		starts[i] = q.start
	}
	return Result{starts, before, p.cost, p.moved, p.shift * 30}, nil
}

// Compare returns the original, best single change and unrestricted schedule.
func Compare(in Input) ([]Result, error) {
	in.Budget = 1
	one, err := Solve(in)
	if err != nil {
		return nil, err
	}
	base := Result{Before: one.Before, After: one.Before, Starts: make([]int, len(in.Items))}
	for i, a := range in.Items {
		base.Starts[i] = a.Start
	}
	all := one
	if len(in.Items) > 1 {
		in.Budget = len(in.Items)
		all, err = Solve(in)
	}
	return []Result{base, one, all}, err
}
