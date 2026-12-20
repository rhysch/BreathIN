# BreathIN · When should I go outside?

[Watch the film](demo/BreathIN-Short-Film.mp4) · [Download timed captions](demo/BreathIN.srt)

To watch offline, extract the repository ZIP and open [Play-Live-Demo.html](demo/Play-Live-Demo.html). The player links directly to the working planner.

| Time | What to look for |
| --- | --- |
| 0:00 | A runner in Delhi wants to compare 5 PM and 6 PM. |
| 0:10 | In the offline example, edit the activity and change the time limit. |
| 0:34 | Open the chart to see how the selected hour compares. |
| 0:42 | Load the Delhi forecast. Compare 153.7 and 125.3 µg/m³ for the same one-hour run. |
| 0:59 | Export the suggested 5 PM event as an ICS file. |
| 1:08 | See the local AWS SAM test replay. |

The film uses Chrome captures of the app with an animated pointer, captions and original music. The first example uses fictional data. The second uses the Open-Meteo forecast retrieved on 20 December 2026 for the following day. The AWS example below is a separate test.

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
