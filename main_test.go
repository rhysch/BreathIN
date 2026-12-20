package main

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func TestBreathINBrand(t *testing.T) {
	for _, path := range []string{"/", "/app.js"} {
		w := httptest.NewRecorder()
		handler().ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if !strings.Contains(w.Body.String(), "BreathIN") {
			t.Errorf("%s missing BreathIN branding", path)
		}
	}
}

func TestHTTP(t *testing.T) {
	h := handler()
	for _, p := range []string{"/", "/app.js"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", p, nil))
		if w.Code != 200 || w.Body.Len() < 1000 {
			t.Fatal(p)
		}
	}
	for body, code := range map[string]int{`{}`: 400, `{"Air":[` + strings.Repeat("10,", 23) + `10],"Items":[{"start":1,"len":3}],"Window":2,"Budget":1}`: 200} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("POST", "/plan", strings.NewReader(body)))
		if w.Code != code || code == 200 && !strings.Contains(w.Body.String(), `"After":15`) {
			t.Fatal(w)
		}
	}
}

func TestComparison(t *testing.T) {
	h := handler()
	body := `{"Air":[10,50,20,60,` + strings.Repeat("60,", 19) + `60],"Items":[{"start":2,"len":2},{"start":6,"len":2}],"Window":2}`
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest("POST", "/compare", strings.NewReader(body)))
	var plans []struct{ After float64 }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &plans) != nil || len(plans) != 3 || plans[0].After != 110 || plans[1].After != 70 || plans[2].After != 30 {
		t.Fatal(w)
	}
}

// Exercise the HTTP request inside the SAM fixture without a Lambda runtime.
func TestDemoEvent(t *testing.T) {
	raw, err := os.ReadFile("event.json")
	if err != nil {
		t.Fatal(err)
	}
	var event struct {
		RawPath, Body  string
		RequestContext struct{ HTTP struct{ Method string } }
	}
	if err = json.Unmarshal(raw, &event); err != nil {
		t.Fatal(err)
	}
	w := httptest.NewRecorder()
	handler().ServeHTTP(w, httptest.NewRequest(event.RequestContext.HTTP.Method, event.RawPath, strings.NewReader(event.Body)))
	var result struct{ Before, After float64 }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &result) != nil || result.Before != 50 || result.After != 10 {
		t.Fatal(w)
	}
}

func TestListenAddress(t *testing.T) {
	t.Setenv("AWS_LWA_PORT", "")
	if listenAddress() != "127.0.0.1:8080" {
		t.Fatal(listenAddress())
	}
	t.Setenv("AWS_LWA_PORT", "8090")
	if listenAddress() != "127.0.0.1:8090" {
		t.Fatal(listenAddress())
	}
}
