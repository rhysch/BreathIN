#!/bin/sh
# Build the standalone BreathIN planner with the matching Go runtime.
set -eu
mkdir -p dist
GOOS=js GOARCH=wasm go build -buildvcs=false -ldflags="-s -w" -o dist/core.wasm ./cmd/browser
root=$(go env GOROOT)
runtime="$root/lib/wasm/wasm_exec.js"
if [ ! -f "$runtime" ]; then runtime="$root/misc/wasm/wasm_exec.js"; fi
cp "$runtime" dist/runtime.js
cp GO-LICENSE dist/GO-LICENSE
python3 - <<'PY'
from pathlib import Path
import base64,gzip
code=base64.b64encode(gzip.compress(Path('dist/core.wasm').read_bytes(),compresslevel=6,mtime=0)).decode()
js=Path('dist/runtime.js').read_text()+"""
async function start(){
 const go=new Go()
 const compressed=Uint8Array.from(atob('"""+code+"""'),c=>c.charCodeAt(0))
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
 const wasm=await WebAssembly.instantiate(await new Response(stream).arrayBuffer(),go.importObject)
 go.run(wasm.instance)
 """+Path('web/app.js').read_text()+"""
}
start().catch(()=>document.getElementById('notice').textContent='Could not start Go. Open this file in a current browser with WebAssembly enabled.')
"""
page=(Path('web/index.html').read_text().replace('<script src="app.js"></script>','<script>'+js+'</script>')+'<!--'+Path('dist/GO-LICENSE').read_text()+'-->')
for name in ['BreathIN.html','BreathIN-Comic.html']:
 Path('dist',name).write_text(page)
PY
