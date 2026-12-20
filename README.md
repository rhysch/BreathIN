# BreathIN

**When should I go outside tomorrow?** BreathIN checks the air pollution forecast and suggests a time near your usual schedule.

For example, suppose you walk for an hour at 6 PM. On the sample day, moving your walk to **5 PM** lowers your estimated exposure by **28.1%**. Your walk is still an hour long.

[Download BreathIN](https://raw.githubusercontent.com/rhysch/BreathIN/main/dist/BreathIN-Comic.html) and open the HTML file in Chrome or Edge. No installation or AWS account is needed.

![BreathIN suggests a 5 PM walk instead of 6 PM using sample data](demo/Planner.png)

## Plan tomorrow

1. Select your city and click **Check tomorrow’s air**. Wait for **Forecast loaded**. Sample data is fictional.
2. Enter your activity, usual start time, duration and how far you can shift it.
3. Read the suggested time. Save it to your calendar if it works for you.

Adding more activities lets you keep fixed commitments. By default, BreathIN suggests just one change. Select **Allow more than one activity to move** to consider other options.

## Run from source

With Go 1.27.5 or newer, run these commands in the repository root.

```bash
go test ./...
go run .
```

Visit http://localhost:8080. To rebuild the standalone app, run `sh build.sh` with Python 3 installed. Run `node smoke.cjs` with Node 22+ to test it.

## How it works

The Go solver uses dynamic programming to minimize concentration multiplied by time outdoors. It preserves duration, order and locks. Ties favor fewer moves and smaller shifts.

[Open-Meteo and CAMS](https://open-meteo.com/en/docs/air-quality-api) supply regional forecasts. They cannot resolve individual streets or measure your personal inhaled dose. Activity names stay in browser storage.

[AWS test and earlier demo film](DEMO.md)

Built by Riya Chaurasia for Winter Hacks 2026. I used ChatGPT and OpenAI Codex for planning, code, testing, documentation and the animated demo. [Go license](GO-LICENSE).
