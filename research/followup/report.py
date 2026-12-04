"""Render the matched-design report after grading the REA submissions."""
from pathlib import Path
from statistics import median
from html import escape
import json

here = Path(__file__).resolve().parent
data = json.loads((here / 'results.json').read_text())
rows = data['rows']
builds = {(b['game'], b['level']): b['sha256'] for b in json.loads((here / 'plugin-builds.json').read_text())}
assert len(rows) == len({r['name'] for r in rows}) == 39
for r in rows:
    assert r['inputSha256'] == builds[r['game'], r['level']] and r['status'] == 'completed'
    calls = json.loads((here.parent/'rea/runs'/r['name']/'calls.json').read_text())
    evidence = []
    for c in calls:
        if (c['server'], c['tool'], c['status']) != ('rea','analyze_javascript_application','completed'):
            continue
        if c['arguments'].get('source_paths') != ['bundle.mjs']:
            continue
        for part in (c.get('result') or {}).get('content', []):
            try:
                receipt = json.loads(part.get('text',''))
            except ValueError:
                continue
            if receipt.get('normalized_result') and receipt.get('evidence_id'):
                evidence.append(receipt['evidence_id'])
    assert evidence, r['name']

def group(game, level):
    return [r for r in rows if r['game']==game and r['level']==level]

def value(r,k):
    u = r['usage']
    return u['input_tokens']-u['cached_input_tokens'] if k=='fresh' else (u[k] if k in u else r[k])

def med(game,l,k):
    return median(value(r,k) for r in group(game,l))

def block(l,k):
    return med('10block',l,k)

def diff(a,b,k):
    return f'{100*(block(b,k)/block(a,k)-1):+.1f}%'

def fmt(v):
    return f'{v:,.0f}' if v==int(v) else f'{v:,.1f}'

def table(head, body):
    return '<div class="tblwrap"><table class="data"><thead><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr></thead><tbody>'+''.join(('<tr class="eRow">' if row[0]=='E' else '<tr>')+''.join(f'<td>{c}</td>' for c in row)+'</tr>' for row in body)+'</tbody></table></div>'

def chart(k,title):
    vals=[block(l,k) for l in 'ABCDE']
    bars=''
    for i,(l,v) in enumerate(zip('ABCDE',vals)):
        x=9+i*45
        h=86*v/max(vals)
        color={'D':'--sd','E':'--se'}.get(l,'--ctx')
        label=f'{v/1000:.1f}k' if k=='input_tokens' else fmt(v)
        bars+=f'<rect x="{x}" y="{115-h}" width="32" height="{h}" rx="3" fill="var({color})"/><text x="{x+16}" y="{108-h}">{label}</text><text x="{x+16}" y="133">{l}</text>'
    return f'<div class="card"><h3>{title}</h3><svg role="img" aria-label="{title}" viewBox="0 0 230 142"><g text-anchor="middle" font-size="10" fill="var(--fg)" font-family="var(--mono)">{bars}</g></svg></div>'

def full(l):
    return sum(r['catalogLength']==37 and r['exactPieces']==37 for r in group('10block',l))

def larger(a,b):
    return sum(value(y,'input_tokens')>value(x,'input_tokens') for x in group('10block',a) for y in group('10block',b))

def section(title,body):
    return f'<section><h2>{title}</h2>{body}</section>'

p = ['<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>카탈로그를 숨기면 복원 비용이 오를까?</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap"><style>body{margin:0;padding:0;font-size:14px}'+(here/'report.css').read_text()+'h2{margin-bottom:16px}a{color:var(--sd)}.tblwrap{margin:12px 0}.takeaways{margin-bottom:20px}</style></head><body><main class="wrap">']
p.append('<section class="hero"><div class="eyebrow">REVERSE ENGINEERING LAB · 2026.12.04</div><a style="display:inline-block;margin-top:12px" href="presentation.html">3D 프레젠테이션 열기 ↗</a> · <a href="presentation.html#replay">원본과 복원본 자동 비교 ▶</a><h1>카탈로그를 숨기면 복원 비용이 오를까?</h1><p class="lead">10Block의 블록 37개를 대상으로 일반 난독화(B), 로직 VM(D), 데이터 가상화(E)를 각각 다섯 번씩 복원했다. 같은 모델과 REA 도구로 Sokoban과 Gomoku의 작은 판정 함수도 비교했다.</p><p class="q">측정값은 한 번 복원을 시도하는 데 실제로 사용한 토큰과 시간이다. 10Block은 E에서 더 많은 입력을 쓰고도 카탈로그를 완전히 복원한 시도가 없었다. 경과 시간 중앙값은 오히려 짧아졌다.</p><div class="kpis">')
for n,t,s in [(diff('B','E','input_tokens'),'총 입력 토큰','10Block · B → E 중앙값'),(diff('B','E','elapsedSeconds'),'경과 시간','10Block · B → E 중앙값'),(f"{int(block('E','exactPieces'))}/37",'정확히 복원한 블록','E에서 위치·순서까지 일치한 중앙값'),('39회','REA 복원 시도','기존 27회 + 추가 12회')]:
    p.append(f'<div class="kpi e"><div class="big num">{n}</div><div class="cap">{t}</div><div class="sub">{s}</div></div>')
p.append('</div></section>')
p.append(section('11월 25일 결과와 얼마나 비슷한가?',f'<div class="timeline"><div class="tl"><div class="tl-d">11.25<small>Sonnet 5.5</small></div><div class="tl-b"><b>로직 VM에 데이터 가상화를 더한 10Block</b><p>당시 보고서의 D → E 입력은 289.7k → 781.5k, 시간은 98.4 → 108.8초, 비용은 $0.724 → $1.739였다.</p></div></div><div class="tl now"><div class="tl-d">12.04<small>Luna low + REA</small></div><div class="tl-b"><b>오늘의 D → E 입력은 {diff("D","E","input_tokens")}, 시간은 {diff("D","E","elapsedSeconds")}</b><p>모델·도구·채점 조건이 달라 효과의 크기를 직접 재현했다고 해석할 수 없다. 아래에서는 이번 실험 안에서 같은 조건끼리 비교한다.</p></div></div></div>'))
keys=['input_tokens','fresh','output_tokens','elapsedSeconds','exactPieces']
heads=['총 입력','비캐시 입력','출력','시간(초)','블록(개)']
p.append(section('10Block · 비용과 복원 정확도','<div class="legend"><span>회색 A 원본 · B 일반 난독화 · C 제어흐름 평탄화</span><span><i class="sw" style="background:var(--sd)"></i>D 로직 VM</span><span><i class="sw" style="background:var(--se)"></i>E 데이터 가상화 추가</span></div><div class="charts">'+chart('input_tokens','총 입력 토큰')+chart('elapsedSeconds','경과 시간(초)')+chart('exactPieces','정확히 복원한 블록(개)')+'</div>'+table(['조건','시도',*heads,'카탈로그 완전 복원'],[[l,len(group('10block',l)),*[fmt(block(l,k)) for k in keys],f"{full(l)}/{len(group('10block',l))}"] for l in 'ABCDE'])+'<p>각 열은 실행별 측정값의 중앙값이다. 비캐시 입력은 매 실행에서 총 입력과 캐시 입력의 차이를 구한 뒤 집계했다.</p>'+table(['비교','총 입력 변화','비캐시 입력 변화','출력 변화','시간 변화'],[[a+' → '+b,*[diff(a,b,k) for k in keys[:4]]] for a,b in [('B','D'),('D','E'),('B','E')]])))
sizes = [(here.parent/'results'/f'10block-{l}.mjs').stat().st_size for l in 'BDE']
p.append('<p>복원 요청에는 번들 전문이 들어간다. 10Block의 번들 크기는 B·D·E 순서로 '+ ' · '.join(f'{n:,}바이트' for n in sizes)+'였다. 총 입력 증가는 더 긴 번들을 모델에 전달하는 비용까지 포함한다. 이 측정만으로 추론 자체가 얼마나 어려워졌는지 분리할 수 없다.</p>')
panels = []
for l,title in [('D','D · 로직 VM'),('E','E · 카탈로그도 VM으로 생성')]:
    source=(here.parent/'results'/f'10block-{l}.mjs').read_text()
    start=source.index('CATALOG =')
    excerpt=source[start:start+210]
    if l=='E':
        excerpt='\n'.join(excerpt[i:i+55].rstrip() for i in range(0,len(excerpt),55))
    panels.append(f'<div class="panel"><div class="ph"><i class="dot" style="background:var(--s{l.lower()})"></i>{title}</div><pre>{escape(excerpt)}…</pre></div>')
p.append(section('플러그인이 바꾼 코드','<div class="ba">'+''.join(panels)+'</div><p>같은 점수 함수 네 개가 D와 E에서 VM으로 실행된다. E에서는 블록 목록까지 같은 인터프리터로 생성한다. 두 패널은 실제 빌드에서 카탈로그 선언의 앞부분을 발췌했다.</p>'))
for game,title in [('sokoban','Sokoban · 한 줄 이동'),('gomoku','Gomoku · 승리 판정')]:
    assert builds[game,'D']==builds[game,'E']
    p.append(section(title,'<p>D와 E의 SHA-256이 같다. 가상화할 카탈로그가 없으므로 이 두 조건의 차이는 동일한 코드를 반복 복원했을 때의 변동을 보여준다.</p>'+table(['조건','시도','총 입력','비캐시 입력','출력','시간(초)','통과 시나리오'],[[l,len(group(game,l)),*[fmt(med(game,l,k)) for k in keys[:4]],f"{fmt(med(game,l,'passed'))}/{data['scenarioCounts'][game]}"] for l in 'ABCDE'])))
p.append(section('실행별 결과',''.join('<details '+('open' if g=='10block' else '')+'><summary>'+g+' · '+str(sum(r['game']==g for r in rows))+'회</summary>'+table(['조건','차수','통과','블록','총 입력','비캐시 입력','출력','초','기록'],[[r['level'],r['repeat'],f"{r['passed']}/{r['total']}",r['exactPieces'] if g=='10block' else '—',*[fmt(value(r,k)) for k in keys[:4]],f'<a href="../rea/runs/{r["name"]}/calls.json">REA</a> · <a href="../rea/runs/{r["name"]}/answer.mjs">제출물</a>'] for r in rows if r['game']==g])+'</details>' for g in data['scenarioCounts'])))
p.append(section('판정',f'<div class="takeaways"><div class="take"><b>10Block에서 일반 난독화 대비 E의 입력 변화는 {diff("B","E","input_tokens")}였다.</b><p>B와 E 실행을 하나씩 고르는 25가지 조합 중 {larger("B","E")}개에서 E가 입력을 더 사용했다. D와 E의 조합에서는 {larger("D","E")}/25개였다. 같은 실행이 여러 조합에 쓰인 기술통계다. B → E 비캐시 입력은 {diff("B","E","fresh")}, 출력은 {diff("B","E","output_tokens")}로, 총 입력 증가율을 청구 금액 증가율로 읽을 수 없다.</p></div><div class="take"><b>블록 37개 완전 복원은 B {full("B")}/5회, D {full("D")}/5회, E {full("E")}/5회였다.</b><p>토큰을 더 쓰고도 표를 틀리는 경우와 짧게 실패하는 경우가 모두 측정에 포함된다. 성공할 때까지 재시도하는 비용은 별도 실험이 필요하다.</p></div><div class="take warn"><b>세 게임 전체의 복원 비용이 크게 오른다는 근거는 부족하다.</b><p>큰 표를 가상화한 게임은 10Block 하나였고, 시간에는 캐시·도구 기동·동시 실행의 영향도 포함된다. 런타임 분석이나 모델별 과금 단가는 평가하지 않았다.</p></div></div>'))
p.append(section('검증 방법과 원자료','<p>실제 Rollup 어댑터로 게임 3종 × 조건 5개를 빌드해 모델이 받은 번들과 15/15 바이트 일치를 확인했다. 원본과 각 번들의 시나리오 검사 425/425개를 통과했다. 모델은 익명 번들과 같은 지시문 형식을 받고 공식 REA MCP로 정적 분석한 뒤 ESM을 제출했다. 39회 모두 입력 파일과 분석 결과의 evidence_id를 확인했다.</p><p>모델은 GPT-6-Luna low, 동시 실행은 최대 3개였다. 이번 12회의 순서는 고정 시드로 섞었다. 채점에는 입력과 분리한 62·14·9개 시나리오를 사용했다. 로드 실패도 0점으로 포함했다. 총 입력에는 도구 호출 전후 문맥과 캐시 읽기가 포함된다. 출력 토큰은 별도로 집계했다.</p><p><a href="results.json">실행별 원자료</a> · <a href="plugin-builds.json">플러그인 빌드 해시</a> · <a href="https://github.com/morluto/rea">REA 저장소</a> · <a href="https://claude.ai/artifact/HaQXjZ6W4nZipWbLryHMzT">11월 25일 원본 아티팩트</a></p>'))
p.append('<footer>난독화 × AI 복원 실험 · 2026.12.04</footer></main></body></html>')
(here/'report.html').write_text(''.join(p))
