# BreatheTwin

**If you could move just one outdoor activity tomorrow, which one would you pick?**

BreatheTwin compares a daily routine with hourly PM2.5 forecasts. Lock fixed commitments and choose how far other activities can move. Compare your original plan, the best single change and a flexible schedule. Export your choice to a calendar.

[![Watch Practice at Six, the 91-second animated demo](demo/Cover.png)](demo/BreatheTwin-Short-Film.mp4)

[Download the film](demo/BreatheTwin-Short-Film.mp4) · [Open the Comic Edition file](dist/BreatheTwin-Comic.html) · [AWS test and demo notes](DEMO.md)

## Try it

Download the [standalone HTML](dist/BreatheTwin-Comic.html) using **Download raw file** and open it in a modern browser. The Go planner runs locally through WebAssembly. The sample works offline. For tomorrow’s forecast, select a city and click **Load tomorrow’s forecast**. Check for **Forecast loaded** before using the results.

In the fictional example, moving practice from 6 PM to 5 PM lowers the daily estimate by 14.1%. Lock practice and the planner suggests a later commute instead.

## Run from source

With Go 1.22.2 or newer, run these commands in the repository root.

```bash
go test ./...
go run .
```

Visit http://localhost:8080. To rebuild the standalone app, run `sh build.sh` with Python 3 installed. Run `node smoke.cjs` with Node 22+ to test it.

## How it works

The Go solver uses dynamic programming to minimize concentration multiplied by time outdoors. It preserves duration, order and locks. Ties favor fewer moves and smaller shifts.

[Open-Meteo and CAMS](https://open-meteo.com/en/docs/air-quality-api) supply regional forecasts. They cannot resolve individual streets or measure your personal inhaled dose. Activity names stay in browser storage.

Built by Riya Chaurasia for Winter Hacks 2026. I used ChatGPT and OpenAI Codex for planning, code, testing, documentation and the animated demo. [Go license](GO-LICENSE).
