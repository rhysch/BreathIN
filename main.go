package main

import (
	"breathetwin/planner"
	"embed"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"os"
	"time"
)

//go:embed web/index.html web/app.js
var files embed.FS

func handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		b, _ := files.ReadFile("web/index.html")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(b)
	})
	mux.HandleFunc("GET /app.js", func(w http.ResponseWriter, r *http.Request) {
		b, _ := files.ReadFile("web/app.js")
		w.Header().Set("Content-Type", "text/javascript")
		w.Write(b)
	})
	plan := func(w http.ResponseWriter, r *http.Request) {
		var in planner.Input
		data, err := readBody(w, r)
		if err != nil || json.Unmarshal(data, &in) != nil {
			http.Error(w, "invalid request", 400)
			return
		}
		var out any
		if r.URL.Path == "/compare" {
			out, err = planner.Compare(in)
		} else {
			out, err = planner.Solve(in)
		}
		if err != nil {
			http.Error(w, err.Error(), 400)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(out)
	}
	mux.HandleFunc("POST /plan", plan)
	mux.HandleFunc("POST /compare", plan)
	return mux
}
func readBody(w http.ResponseWriter, r *http.Request) ([]byte, error) {
	return io.ReadAll(http.MaxBytesReader(w, r.Body, 16384))
}
func listenAddress() string {
	if port := os.Getenv("AWS_LWA_PORT"); port != "" {
		return "127.0.0.1:" + port
	}
	return "127.0.0.1:8080"
}
func main() {
	addr := listenAddress()
	log.Println("BreatheTwin", addr)
	log.Fatal((&http.Server{Addr: addr, Handler: handler(), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 15 * time.Second}).ListenAndServe())
}
