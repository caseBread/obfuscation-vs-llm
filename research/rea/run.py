"""Repeat the prompt-only schedule with the official REA static MCP tools enabled."""
import hashlib
import json
import os
import re
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'luna'))
from run import BUNDLES, MODEL, EFFORT, SCHEDULE

HERE=Path(__file__).resolve().parent
BIN=Path(os.environ['REA_BIN_DIR']).resolve()
def digest(data):
    return hashlib.sha256(data).hexdigest()

def run(job):
    game,level,repeat=job
    name=f'{game}-{level}-{repeat}'
    dest=HERE/'runs'/name
    dest.mkdir(exist_ok=True,parents=True)
    meta=dest/'metadata.json'
    source=(BUNDLES/f'{game}-{level}.mjs').read_bytes()
    if meta.exists():
        prior=json.loads(meta.read_text())
        if prior['status']=='completed' and prior['inputSha256']==digest(source): return
    with tempfile.TemporaryDirectory(prefix='rea-trial-') as tmp:
        app=Path(tmp)/'app'
        app.mkdir()
        (app/'bundle.mjs').write_bytes(source)
        (app/'package.json').write_text('{"type":"module","main":"bundle.mjs"}')
        prompt=(f'Independently reconstruct the single ESM game bundle below. First call REA analyze_javascript_application on input_path "{app}" with source_paths ["bundle.mjs"] and detail "summary". Use its returned static evidence to orient your recovery. You may inspect that evidence further if needed. Only analyze this app. Do not execute the bundle. Preserve all named exports, data, ordering and semantics. Replace VM, encoded literals and flattened dispatchers with readable ordinary JavaScript. Return only standalone ESM code with no markdown or imports.\n').encode()+source
        cmd=['codex','exec','--ignore-user-config','--ephemeral','--skip-git-repo-check','-s','read-only','--disable','apps','--disable','plugins','--disable','shell_tool','--disable','unified_exec','-c','web_search="disabled"','-c','model_reasoning_effort="low"','-c','mcp_servers.rea.command='+json.dumps(str(BIN/'node')),'-c','mcp_servers.rea.args='+json.dumps([str((BIN/'rea').resolve()),'mcp']),'-c','mcp_servers.rea.enabled_tools=["analyze_javascript_application","inspect_analysis_view"]','-c','mcp_servers.rea.tools.analyze_javascript_application.approval_mode="approve"','-c','mcp_servers.rea.tools.inspect_analysis_view.approval_mode="approve"','-m',MODEL,'--json','-o',tmp+'/answer','-']
        start=time.monotonic()
        env=dict(os.environ,PATH=str(BIN)+os.pathsep+os.environ['PATH'])
        p=subprocess.run(cmd,cwd=tmp,input=prompt,capture_output=True,env=env,timeout=1800)
        elapsed=round(time.monotonic()-start,3)
        events=[json.loads(s) for s in p.stdout.splitlines() if s.startswith(b'{')]
        calls=[e['item'] for e in events if e.get('type')=='item.completed' and e.get('item',{}).get('type')=='mcp_tool_call']
        usage=next((e['usage'] for e in reversed(events) if e.get('type')=='turn.completed'),None)
        (dest/'calls.json').write_text(json.dumps(calls,ensure_ascii=False,indent=2)+'\n')
        valid=[c for c in calls if c.get('server')=='rea' and c.get('tool')=='analyze_javascript_application' and c.get('status')=='completed' and not c.get('error') and c.get('result') and not c['result'].get('isError') and c.get('arguments',{}).get('input_path')==str(app)]
        answer=Path(tmp+'/answer').read_text() if Path(tmp+'/answer').exists() else ''
        code=re.sub(r'^\s*```(?:javascript|js|mjs)?\s*\n','',answer,count=1)
        code=re.sub(r'\n```\s*$','',code)
        (dest/'answer.mjs').write_text(code)
        status='completed' if valid and usage and answer and p.returncode==0 else 'invalid'
        record=dict(game=game,level=level,repeat=repeat,model=MODEL,reasoningEffort=EFFORT,status=status,inputSha256=digest(source),answerSha256=digest(code.encode()),promptSha256=digest(prompt),elapsedSeconds=elapsed,usage=usage,reaCalls=len(calls),verifiedAnalyses=len(valid))
        meta.write_text(json.dumps(record,indent=2)+'\n')
        print(name,status,elapsed,len(calls),flush=True)
        if status!='completed':
            print(str(events[:3])[:900],p.stderr.decode()[-1200:],flush=True)
            raise RuntimeError('Missing verified REA analysis: '+name)

if __name__=='__main__':
    if '--one' in sys.argv: run(('sokoban','D',1))
    else:
        with ThreadPoolExecutor(max_workers=3) as pool: list(pool.map(run,SCHEDULE))
