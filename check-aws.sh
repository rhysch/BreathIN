#!/usr/bin/env bash
# Local BreathIN Lambda integration test. No AWS deployment or account required.
set -euo pipefail
cd "$(dirname "$0")"
docker version --format 'Docker server {{.Server.Version}}'
if command -v sam >/dev/null; then
  cli=(sam)
elif command -v uv >/dev/null; then
  cli=(uv tool run --python 3.12 --from aws-sam-cli sam)
else
  echo 'Install AWS SAM CLI or uv in WSL and retry.' >&2
  exit 1
fi
export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1 SAM_CLI_TELEMETRY=0 AWS_EC2_METADATA_DISABLED=true
export AWS_ACCESS_KEY_ID=local AWS_SECRET_ACCESS_KEY=local AWS_CONFIG_FILE=/dev/null AWS_SHARED_CREDENTIALS_FILE=/dev/null
unset AWS_SESSION_TOKEN AWS_PROFILE AWS_DEFAULT_PROFILE
result=$(mktemp)
trap 'rm -f "$result"' EXIT
"${cli[@]}" --version
"${cli[@]}" build --template-file template.yaml
"${cli[@]}" local invoke Planner --template .aws-sam/build/template.yaml --event event.json >"$result"
python3 - "$result" <<'PY'
import json,sys
raw=open(sys.argv[1]).read().strip()
print(raw)
try:
    event=json.loads(raw)
    if event.get('statusCode')!=200:
        sys.exit(f"Lambda returned HTTP {event.get('statusCode', 'unknown')}: {event.get('body', raw)}")
    body=json.loads(event['body'])
except (ValueError,KeyError,TypeError,AttributeError):
    sys.exit('Invalid Lambda response. See the output above.')
if not isinstance(body,dict) or body.get('Before')!=50 or body.get('After')!=10:
    sys.exit('Unexpected planner response')
print('PASS: BreathIN local AWS SAM + Lambda Web Adapter + Go planner (sample exposure 50 -> 10)')
PY
