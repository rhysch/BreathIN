# Practice at Six

The film and interactive replay show the original three-plan interface. [See the current planner](demo/Planner.png) for the simplified version.

[Watch the 91-second animated walkthrough](demo/BreathIN-Short-Film.mp4). To see the Comic Edition run the example, download the repository, extract it and open [Play-Live-Demo.html](demo/Play-Live-Demo.html) beside the MP4. Click **Play the live demo**. The walkthrough uses fictional data and generates the calendar in memory.

## AWS integration

```mermaid
flowchart LR
    SAM[AWS SAM CLI] -->|Local Lambda event| A[Lambda Web Adapter]
    A -->|POST /plan on port 8090| G[Go server]
    UI[Browser] -->|POST /compare| G
    G --> P[Go planner]
    W[Standalone WebAssembly] --> P
```

With Docker running and either SAM CLI or uv installed, run the local integration test on x86-64 Linux or WSL2.

```bash
bash check-aws.sh
```

On December 20, 2026, SAM CLI 1.175.0, Docker 29.4.3 and AWS Lambda Web Adapter 1.1.0 ran [this test event](event.json) locally. The adapter forwarded the request to the Go application. HTTP 200 returned this decoded body.

```json
{"Starts":[0],"Before":50,"After":10,"Moved":1,"Minutes":60}
```

This separate fixture shifts a one-hour activity from 01:00 to 00:00 IST. The film replays this result. No AWS cloud deployment was used. The included SAM template would create a public function URL if deployed. Cloud usage can incur charges.
