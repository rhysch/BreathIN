package planner

import "testing"

// Measure BreathIN planning costs for sparse, busy and fully booked days.
func BenchmarkFlexible(b *testing.B) {
	for _, n := range []int{3, 24, 48} {
		b.Run(map[int]string{3: "small", 24: "busy", 48: "full"}[n], func(b *testing.B) {
			in := Input{Window: 6, Budget: n}
			for i := 0; i < 24; i++ {
				v := float64((i * 17) % 53)
				in.Air = append(in.Air, &v)
			}
			for i := 0; i < n; i++ {
				in.Items = append(in.Items, Activity{Start: i * 48 / n, Len: 1})
			}
			b.ReportAllocs()
			b.ResetTimer()
			for i := 0; i < b.N; i++ {
				if _, err := Solve(in); err != nil {
					b.Fatal(err)
				}
			}
		})
	}
}
