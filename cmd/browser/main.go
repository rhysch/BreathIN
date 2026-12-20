//go:build js && wasm

package main

import (
	"breathetwin/planner"
	"encoding/json"
	"syscall/js"
)

func main() {
	js.Global().Set("goPlan", js.FuncOf(func(_ js.Value, args []js.Value) any {
		var in planner.Input
		if json.Unmarshal([]byte(args[0].String()), &in) != nil {
			return "null"
		}
		out, err := planner.Compare(in)
		if err != nil {
			return "null"
		}
		data, _ := json.Marshal(out)
		return string(data)
	}))
	select {}
}
