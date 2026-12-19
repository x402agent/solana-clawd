import json
from pathlib import Path
import random
import subprocess
import tempfile
import os

root = Path(__file__).resolve().parents[1]
rng = random.Random(316)
base = ["ollama", "openrouter", "openai", "custom", "grok"]
cases = base + ["", " ", "é", "🦞", "ＯＰＥＮＡＩ"] + [
    change(s) for s in base for change in (str.upper, str.capitalize, lambda x: x + " ", lambda x: " " + x, lambda x: x + "-api")
]
cases += ["".join(rng.choices("aoleiupcrm012_🦞", k=rng.randrange(1, 25))) for _ in range(256)]
script = """
import {spinnerForProvider, CLAWD_SPINNERS as c} from './tests/upstream.mjs';
let data=''; for await (const chunk of process.stdin) data += chunk;
const variants=[c.clawdSpin,c.blockFinality,c.tokenOrbit,c.pumpLoader,c.mevScan];
console.log(JSON.stringify(JSON.parse(data).map(x=>{ const s=spinnerForProvider(x); return [variants.indexOf(s),s.interval]; })));
"""
expected = json.loads(subprocess.check_output(["node","--input-type=module","-e",script], cwd=root, input=json.dumps(cases), text=True))
with tempfile.TemporaryDirectory() as d:
    d=Path(d)
    src=d/"main.rs"
    src.write_text((root/"src/lib.rt").read_text() + """
use std::io::{self, BufRead};
fn main() {
    for line in io::stdin().lock().lines() {
        let input = line.unwrap();
        let id = spinner_id(&input);
        println!("{},{}", id, spinner_interval_ms(id));
    }
}
""")
    out=d/"port"
    subprocess.run([os.environ.get("RUSTC","rustc"),"--edition=2021","-D","warnings",str(src),"-o",str(out)], check=True)
    got=[list(map(int,line.split(","))) for line in subprocess.check_output([str(out)],input="\n".join(cases)+"\n",text=True).splitlines()]
assert len(got)==len(expected)
for c,a,b in zip(cases,got,expected):
    assert a==b, (c,a,b)
print(f"{len(cases)}/{len(cases)} provider inputs matched spinner ID and interval")
