"""Fresh, prompt-only model runs. Store submissions and metering, never execute them here."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import random
import re
import subprocess
import tempfile
import time

HERE = Path(__file__).resolve().parent
BUNDLES = HERE.parent / 'results'
OUT = HERE / 'runs'
MODEL = 'gpt-6-luna'
EFFORT = 'low'
SCHEDULE = [(g, level, index) for g in ('10block','sokoban','gomoku')
            for level in 'ABCDE' for index in range(1, (3 if level in 'DE' else 1)+1)]
random.Random(20261204).shuffle(SCHEDULE)
DIGEST = lambda b: hashlib.sha256(b).hexdigest()

def run(job):
    game, level, index = job
    name = f'{game}-{level}-{index}'
    source = (BUNDLES / f'{game}-{level}.mjs').read_bytes()
    prompt = (HERE / 'prompt.txt').read_bytes() + b'\n' + source
    dest = OUT / name
    dest.mkdir(parents=True, exist_ok=True)
    if (dest/'metadata.json').exists():
        old = json.loads((dest/'metadata.json').read_text())
        if old['promptSha256'] != DIGEST(prompt):
            raise RuntimeError(f'Inputs changed for {name}. Move prior run before starting a new batch.')
        if old['status'] != 'infrastructure-error':
            return
    with tempfile.TemporaryDirectory(prefix='static-reading-') as tmp:
        output = Path(tmp)/'answer'
        cmd = ['codex','exec','--ignore-user-config','--ephemeral','--skip-git-repo-check',
               '-s','read-only','--disable','apps','--disable','plugins','--disable','shell_tool',
               '--disable','unified_exec','-c','web_search="disabled"','-c','model_reasoning_effort="low"',
               '-m',MODEL,'--json','-o',str(output),'-']
        start=time.monotonic()
        try:
            p=subprocess.run(cmd,cwd=tmp,input=prompt,capture_output=True,timeout=1800)
            stdout=p.stdout.decode(errors='replace')
            err=p.stderr.decode(errors='replace')
            rc=p.returncode
        except subprocess.TimeoutExpired as e:
            stdout=(e.stdout or b'').decode(errors='replace')
            err='1800s timeout'
            rc=124
        elapsed=round(time.monotonic()-start,3)
        events=[]
        for line in stdout.splitlines():
            try: events.append(json.loads(line))
            except ValueError: pass
        usage=next((e.get('usage') for e in reversed(events) if e.get('type')=='turn.completed'),None)
        messages=[e.get('message') or e.get('error') for e in events if e.get('type') in ('error','turn.failed')]
        item_types=sorted({e['item']['type'] for e in events if isinstance(e.get('item'),dict) and 'type' in e['item']})
        tool_seen=any(t not in ('agent_message','reasoning') for t in item_types)
        answer=output.read_text() if output.exists() else ''
        status=('timeout' if rc==124 else 'infrastructure-error' if rc or usage is None else
                'tool-used' if tool_seen else 'empty' if not answer.strip() else 'completed')
        code = re.sub(r'^\s*```(?:javascript|js|mjs|typescript)?\s*\n','',answer, count=1)
        code = re.sub(r'\n```\s*$','',code)
        (dest/'answer.mjs').write_text(code)
        record=dict(game=game,level=level,repeat=index,model=MODEL,reasoningEffort=EFFORT,
                    inputSha256=DIGEST(source),promptSha256=DIGEST(prompt),status=status,elapsedSeconds=elapsed,
                    exitCode=rc,itemTypes=item_types,usage=usage,answerSha256=DIGEST(code.encode()))
        if status=='infrastructure-error':
            record['error']=str(messages or err[-800:])[:900]
        (dest/'metadata.json').write_text(json.dumps(record,indent=2)+'\n')
        print(name,status,elapsed,usage,record.get('error',''),flush=True)
        if status=='infrastructure-error':
            raise RuntimeError(name+' infrastructure error')

if __name__=='__main__':
    import sys
    if '--one' in sys.argv:
        run(('sokoban','D',1))
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            for _ in pool.map(run,SCHEDULE): pass
