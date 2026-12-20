# BreathIN

**When should I go outside tomorrow?** BreathIN checks hourly air pollution forecasts and suggests a time close to your usual routine. You choose how far you can move your plans.

[**Download the app**](https://raw.githubusercontent.com/rhysch/BreathIN/main/dist/BreathIN-Comic.html) · [**Watch the 91-second demo**](https://github.com/rhysch/BreathIN/raw/refs/heads/main/demo/BreathIN-Short-Film.mp4) · [AWS integration and tests](DEMO.md)

## Same run, different hour

In the Delhi forecast recorded for **21 December 2026**, moving a one-hour run from **6 PM to 5 PM** lowered estimated exposure by **18.5%**. Average fine particle concentration (PM2.5) went from **153.7 to 125.3 µg/m³**. Results vary by city and day.

[![BreathIN showing the Delhi forecast, suggested start time and highlighted particle levels](demo/Planner.png)](demo/BreathIN-Short-Film.mp4)

## Try it in a minute

1. Download [BreathIN-Comic.html](dist/BreathIN-Comic.html) with **Download raw file** and open it in Chrome or Edge. No installation or cloud account is needed.
2. Choose Delhi, Mumbai, Bengaluru, Kolkata or Pune. Click **Check tomorrow’s air** and look for **Forecast loaded**.
3. Enter your activity, usual time and duration. Select how far you can shift the start. The suggestion updates automatically.
4. Click **Save to calendar** to download an event file for tomorrow in Indian Standard Time.

**Offline?** The app starts with a fictional evening walk. Try changing the time limit from one hour to 30 minutes. The sample recommendation shifts from 5 PM to 5:30 PM. Calendar export is available only with a forecast.

For a busy day, add activities and mark commitments as fixed. BreathIN moves at most one activity by default. Enable **Allow more than one activity to move** to adjust the whole day.

## How the recommendation works

The [Go planner](planner/plan.go) checks start times in 30-minute steps. It adds up the forecast PM2.5 concentration multiplied by the time spent outdoors in each hour. It keeps activities in order, preserves their length and avoids overlaps. When estimates tie, it favors fewer and smaller changes.

[Open-Meteo and CAMS](https://open-meteo.com/en/docs/air-quality-api) provide regional forecasts. Nearby streets can differ. A lower estimate does not guarantee safe air or measure the pollution you actually inhale.

## Run from source

With Go 1.27.5 or newer, run these commands from the repository root.

```bash
go test ./...
go run .
```

Open [localhost:8080](http://localhost:8080). The server and the standalone WebAssembly app share the same Go planner. Activity names stay in your browser. The forecast request sends city coordinates to Open-Meteo.

To rebuild the standalone app, use `sh build.sh` with Python 3 installed. Run `node smoke.cjs` with Node 22+ to test it. To test the AWS Lambda integration locally, see [the demo guide](DEMO.md).

---

Built by **Riya Chaurasia** for Winter Hacks 2026. I used ChatGPT and OpenAI Codex for planning, programming, testing, documentation and video production. [Go license](GO-LICENSE)
