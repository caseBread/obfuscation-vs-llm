"""Verify per-trial MCP receipts and render a self-contained Korean experiment report."""
from pathlib import Path
from statistics import median
from html import escape
import json

HERE=Path(__file__).resolve().parent
def read(path): return json.loads(path.read_text())
data=read(HERE/'results.json')
rows=data['rows']
controls=read(HERE.parent/'luna/results.json')['rows']
def group(rows,g,l): return [r for r in rows if r['game']==g and r['level']==l]
def metrics(rs):
    get=lambda fn:median([fn(r) for r in rs])
    return [get(lambda r:r['passed']),get(lambda r:r['usage']['input_tokens']),get(lambda r:r['usage']['cached_input_tokens']),
            get(lambda r:r['usage']['output_tokens']),get(lambda r:r['elapsedSeconds'])]
def table(head,body):
    return '<div class="wrap"><table><thead><tr>'+''.join('<th>'+s+'</th>' for s in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(c)+'</td>' for c in r)+'</tr>' for r in body)+'</tbody></table></div>'
def pct(a,b):return f'{(b/a-1)*100:+.1f}%'
def num(v):return f'{v:,.0f}'
def audit(r):
    calls=read(HERE/'runs'/r['name']/'calls.json')
    evidence=[]
    for c in calls:
        if c['server']!='rea' or c['tool'] not in ('analyze_javascript_application','inspect_analysis_view'): raise ValueError(c['tool'])
        if c['tool']!='analyze_javascript_application' or c['status']!='completed' or not c.get('result'):continue
        parts=c['result'].get('content',[])
        for part in parts:
            try: result=json.loads(part.get('text',''))
            except ValueError:continue
            if result.get('evidence_id') and result.get('normalized_result') and c['arguments'].get('source_paths')==['bundle.mjs']:
                evidence.append(result['evidence_id'])
    assert evidence and r['status']=='completed',r['name']
    return evidence
audits={r['name']:audit(r) for r in rows}
assert len(audits)==27
all_calls=[call for row in rows for call in read(HERE/'runs'/row['name']/'calls.json')]
completed_calls=sum(call.get('status')=='completed' and bool(call.get('result')) and not call['result'].get('isError') for call in all_calls)
sections=[]
for game,title in [('10block','10Block'),('sokoban','Sokoban'),('gomoku','Gomoku')]:
    total=data['scenarioCounts'][game]
    def values(rs):
        p,i,c,o,t=metrics(rs)
        return [f'{num(p)} / {total}',num(i),num(c),num(o),f'{t:.2f}']
    ms={l:metrics(group(rows,game,l)) for l in 'ABCDE'}
    summary=table(['조건','시나리오 통과','입력 토큰','캐시 입력','출력 토큰','경과 초'],[[l,*values(group(rows,game,l))] for l in 'ABCDE'])
    changes=table(['비교','입력','출력','경과 시간'],[[a+' → '+b,*[pct(ms[a][i],ms[b][i]) for i in [1,3,4]]] for a,b in [('B','D'),('D','E'),('B','E')]])
    charts=''
    for index,label in [(1,'입력 토큰'),(3,'출력 토큰'),(4,'경과 시간(초)')]:
        largest=max(ms[l][index] for l in 'ABCDE')
        charts+='<figure><figcaption>'+label+'</figcaption>'+''.join(f'<div class="bar"><b>{l}</b><i style="width:{ms[l][index]/largest*100:.1f}%;background:{dict(D="#287094",E="#bc602a").get(l,"#8a9a90")}"></i><span>{ms[l][index]:,.1f}</span></div>' for l in 'ABCDE')+'</figure>'
    note='동일한 4개 점수 커널을 사용한다. 카탈로그에서 ID·좌표·경계·순서가 모두 맞은 항목의 중앙값은 '+ ' → '.join(num(median(r['exactPieces'] for r in group(rows,game,l))) for l in 'DE')+'개(37개 중)다.' if game=='10block' else 'D와 E는 바이트 단위로 동일하다. 이 두 행의 차이는 동일 입력의 반복 변동이다.'
    invalid_code=sum(bool(r['parseOrLoadError']) for r in rows if r['game']==game)
    note+=f' 모듈을 로드할 수 없었던 제출물 {invalid_code}건은 0점이며 시간·토큰 집계에도 포함했다.'
    detailed=[]
    for r in [r for r in rows if r['game']==game]:
        u=r['usage']
        detailed.append([r['level'],r['repeat'],f"{r['passed']}/{total}",r['exactPieces'] if game=='10block' else '—',num(u['input_tokens']),num(u['output_tokens']),f"{r['elapsedSeconds']:.2f}",f'<a href="runs/{r["name"]}/calls.json">{r["reaCalls"]}회</a>',f'<a href="runs/{r["name"]}/answer.mjs">코드</a>'])
    details=table(['조건','차수','통과','블록','입력','출력','초','REA 로그','제출물'],detailed)
    contrast=table(['조건','도구 없는 입력','REA 입력','도구 없는 시간(초)','REA 시간(초)'],[[l,num(metrics(group(controls,game,l))[1]),num(ms[l][1]),f'{metrics(group(controls,game,l))[4]:.2f}',f'{ms[l][4]:.2f}'] for l in 'BDE'])
    sections.append(f'<section id="{game}"><h2>{title}</h2><p>{note}</p>{summary}<div class="plots">{charts}</div><h3>일반 난독화에 비해 얼마나 늘었나</h3>{changes}<details><summary>도구 없는 대조군과 비교</summary>{contrast}</details><h3>실행별 결과</h3>{details}</section>')
d,e=(metrics(group(rows,'10block',l)) for l in 'DE')
header=f'<p>10Block의 로직 VM(D)에 카탈로그 가상화(E)를 더했을 때 총 입력 토큰 중앙값은 {num(d[1])} → {num(e[1])}개, 경과 시간은 {d[4]:.1f} → {e[4]:.1f}초였다. 비용은 CLI에서 제공하지 않아 금액으로 환산하지 않았다.</p>'
page='''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>REA로 복원한 세 게임 · Luna low</title><style>
*{box-sizing:border-box}body{margin:0;background:#f6f7f1;color:#192e26;font:16px/1.7 system-ui,sans-serif}main{max-width:1080px;margin:auto;padding:40px clamp(16px,4vw,50px)}header{border-top:5px solid #387258;padding-top:24px}h1,h2,h3{line-height:1.22;letter-spacing:-.035em}h1{font-size:clamp(2rem,5vw,3.4rem)}section{border-top:1px solid #b5c4b9;margin-top:2.3rem;padding-top:.7rem}nav a{margin-right:1em}a,summary{color:#195d56}details{margin:1rem 0}summary{cursor:pointer}.wrap{overflow-x:auto;border-radius:8px;background:white}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:.55rem;text-align:right;white-space:nowrap;border-bottom:1px solid #dbe4dc}th{background:#e6ede6}.plots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:1rem 0}figure{padding:1rem;margin:0;background:white;border:1px solid #dbe4dc;border-radius:8px}figcaption{font-weight:bold}.bar{display:grid;grid-template-columns:1rem 1fr 4.6rem;gap:.4em;align-items:center;font-size:.85rem}.bar i{height:8px}.bar span{text-align:right}@media(max-width:760px){.plots{grid-template-columns:1fr}}</style><main><header><small>2026.12.04 · GPT-6-Luna low · REA 7.0.0</small><h1>REA로 복원한 세 게임</h1>'''+header+f'<p><b>모델 복원 27회 · REA 분석 증거 27/27개 실행 확인 · MCP 호출 시도 {len(all_calls)}회 중 성공 {completed_calls}회</b></p></header><nav><a href="#10block">10Block</a><a href="#sokoban">Sokoban</a><a href="#gomoku">Gomoku</a><a href="#method">방법과 한계</a></nav><p>A 기준선 · B 일반 난독화 · C 제어 흐름 평탄화 · D 로직 VM · E 데이터 가상화 추가. A/B/C는 각 1회, D/E는 각 3회의 중앙값이다.</p>'+''.join(sections)+'''<section id="method"><h2>방법과 한계</h2><p>매 실행에서 익명 임시 앱에 단일 번들과 최소 package.json을 넣었다. Luna에 번들 전문을 주고 공식 REA MCP 서버의 analyze_javascript_application 호출을 요구했다. 모델은 정적 분석 요약을 받은 후 읽을 수 있는 ESM 코드를 제출했다. 전체 번들과 도구 스키마, 호출 전후 문맥, 캐시 읽기가 입력 토큰에 포함된다. REA 호출 수는 모델 API 요청 수와 다르다.</p><p>별도 채점 프로세스에서 기존과 동일한 10Block 62개, Sokoban 14개, Gomoku 9개 시나리오를 검사했다. 10Block은 공개 소스에서 추출했고 두 대조군은 이동·오목 판정 커널이다. 최대 세 실행의 동시 구동, 캐시 사용, CLI 및 REA 시작 시간이 속도에 영향을 줄 수 있다. 같은 정확도까지 반복한 측정이나 통계적 유의성 검정은 하지 않았다.</p><p>최초 MCP 권한 설정 점검에서 반환값이 없었던 1회는 실험 표본에서 제외했다. 11월 Sonnet 보고서와 모델·도구 설정·캐시·채점기가 다르다.</p><a href="results.json">채점 원자료</a> · <a href="../luna/report.html">도구 없는 대조군</a> · <a href="https://github.com/morluto/rea">공식 REA</a> · <a href="https://claude.ai/artifact/HaQXjZ6W4nZipWbLryHMzT">11월 원 보고서</a></section></main></html>'''
(HERE/'report.html').write_text(page)
