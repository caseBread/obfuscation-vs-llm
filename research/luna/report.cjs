const fs = require('node:fs')
const path = require('node:path')
const file = (name) => path.join(__dirname, name)
const results = JSON.parse(fs.readFileSync(file('results.json')))
const old = JSON.parse(fs.readFileSync(file('../results/results.json')))
const rows = results.rows
const games = { '10block': '10Block', sokoban: 'Sokoban', gomoku: 'Gomoku' }
const levels = { A: '기준선', B: '부분 난독화', C: '제어 흐름 평탄화', D: '로직 VM', E: '로직 VM + 데이터' }
const fmt = (n, d = 0) => (n == null ? '—' : n.toLocaleString('ko-KR', { maximumFractionDigits: d }))
const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const med = (arr) => {
  const ns = arr.filter(Number.isFinite).sort((a, b) => a - b)
  if (!ns.length) return null
  return (ns[Math.floor((ns.length - 1) / 2)] + ns[Math.floor(ns.length / 2)]) / 2
}
const get = (g, l) => rows.filter((r) => r.game === g && r.level === l)
const median = (rs, fn) => med(rs.map(fn))
const pp = (r) => (100 * r.passed) / r.total
const models = rows.filter((r) => r.status === 'completed').length
const full = rows.filter((r) => r.passed === r.total).length
const cache = rows.filter((r) => r.usage?.cached_input_tokens > 0).length
const totalPass = rows.reduce((s, r) => s + r.passed, 0),
  totalCases = rows.reduce((s, r) => s + r.total, 0)
const table = (headers, body) =>
  '<div class="tablewrap"><table><thead><tr>' +
  headers.map((h) => '<th scope="col">' + esc(h) + '</th>').join('') +
  '</tr></thead><tbody>' +
  body.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') +
  '</tbody></table></div>'
function barChart(game, label, metric, format) {
  const values = Array.from('ABCDE', (l) => median(get(game, l), metric))
  const max = Math.max(1, ...values)
  return (
    '<figure><figcaption>' +
    label +
    '</figcaption>' +
    values
      .map(
        (v, i) =>
          '<div class="barrow"><b>' +
          'ABCDE'[i] +
          '</b><div class="track"><i class="level-' +
          'ABCDE'[i] +
          '" style="width:' +
          (((v ?? 0) / max) * 100).toFixed(2) +
          '%"></i></div><span>' +
          format(v) +
          '</span></div>'
      )
      .join('') +
    '</figure>'
  )
}
const elements = Object.entries(games)
  .map(([g, title]) => {
    const filtered = rows.filter((r) => r.game === g)
    const d = get(g, 'D'),
      e = get(g, 'E')
    const sourceRows = old.rows.filter((r) => r.game === g)
    const vm = sourceRows[3].applied.filter((p) => p.pass === 'D')
    const methods = {
      '10block':
        '37종 블록의 순서·좌표, 조회의 객체 동일성, 배치·충돌, 가로·세로 동시 삭제, 연속 득점과 완전 삭제를 검사했다.',
      sokoban:
        '한 줄 이동 커널에서 벽·경계·상자 밀기·연속 이동을 검사했다. 연속 시나리오에서 보드와 상자 위치 갱신은 채점 드라이버가 담당한다.',
      gomoku:
        '15×15 보드에서 네 방향의 오목, 네 돌, 여섯 돌, 가장자리, 상대 돌로 끊긴 줄과 빈 칸에 착수해 승리하는 수순을 검사했다.'
    }
    const examples = {
      '10block':
        'E 2차 제출물은 첫 블록 single의 family를 line으로 복원했다. 이처럼 전체 배열의 길이가 같아도 ID별 속성과 좌표가 일치하는지를 따로 채점했다.',
      sokoban:
        'E 1차 제출물은 이동 가능 여부를 불리언으로 반환하고 상자 위치까지 수정했다. 원래 함수는 이동 후 플레이어 인덱스를 반환한다.',
      gomoku:
        'D 1차 제출물은 여덟 시나리오를 통과했고 경계·빈 칸 시나리오에서 실패했다. E 2차 제출물의 wins는 승리선이 없어도 자신의 돌이 있으면 true를 반환했다.'
    }
    const deltaRows = [
      ['시나리오 통과', (r) => r.passed, (v) => fmt(v) + ' / ' + results.scenarioCounts[g]],
      ...(g === '10block'
        ? [['참조와 같은 위치의 정확한 블록', (r) => r.exactPieces, (v) => fmt(v) + ' / 37']]
        : []),
      ['입력 토큰', (r) => r.usage?.input_tokens, (v) => fmt(v)],
      ['캐시된 입력 토큰', (r) => r.usage?.cached_input_tokens, (v) => fmt(v)],
      ['출력 토큰', (r) => r.usage?.output_tokens, (v) => fmt(v)],
      ['경과 시간', (r) => r.elapsedSeconds, (v) => fmt(v, 2) + '초']
    ]
    return (
      '<section class="game" id="game-' +
      g +
      '" aria-label="' +
      title +
      '"><p class="kicker">게임별 결과</p><h2>' +
      title +
      '</h2><p>' +
      methods[g] +
      '</p><p class="note">' +
      (g === '10block'
        ? 'D와 E 모두 점수 함수 4개를 VM화했다. E는 37종 카탈로그 생성까지 같은 인터프리터에 맡긴다.'
        : '대형 데이터 표가 없어 D와 E 번들의 SHA-256이 같다. 두 조건의 점수 차이는 같은 입력에 대한 반복 실행 변동으로 읽어야 한다.') +
      '</p><div class="tags"><span>시나리오 ' +
      results.scenarioCounts[g] +
      '개</span><span>VM 함수 ' +
      vm.length +
      '개</span><span>복원 ' +
      filtered.length +
      '회</span></div>' +
      '<h3>D와 E · 각각 3회 중앙값</h3>' +
      table(
        ['지표', 'D · 로직 VM', 'E · 데이터 포함'],
        deltaRows.map(([label, fn, format]) => [label, format(median(d, fn)), format(median(e, fn))])
      ) +
      '<p>' +
      examples[g] +
      '</p>' +
      '<h3>A~E 단계별 복원 결과</h3><div class="plots">' +
      barChart(g, '시나리오 통과율', pp, (v) => fmt(v, 1) + '%') +
      barChart(
        g,
        '입력 토큰',
        (r) => r.usage?.input_tokens,
        (v) => fmt(v)
      ) +
      barChart(
        g,
        '경과 시간',
        (r) => r.elapsedSeconds,
        (v) => fmt(v, 1) + '초'
      ) +
      '</div><p class="fine">A·B·C는 단일 실행, D·E는 3회 중앙값이다. 막대 길이의 최댓값은 그래프마다 다르다.</p>' +
      '<h3>실행별 측정값</h3>' +
      table(
        [
          '조건',
          '차수',
          '통과 / 전체',
          ...(g === '10block' ? ['정확한 블록 / 37'] : []),
          '입력',
          '캐시 입력',
          '출력',
          '추론 출력¹',
          '초'
        ],
        filtered.map((r) => [
          '<span class="badge level-' + r.level + '">' + r.level + '</span>',
          r.repeat,
          r.passed + ' / ' + r.total,
          ...(g === '10block' ? [fmt(r.exactPieces) + ' / 37'] : []),
          fmt(r.usage?.input_tokens),
          fmt(r.usage?.cached_input_tokens),
          fmt(r.usage?.output_tokens),
          fmt(r.usage?.reasoning_output_tokens),
          fmt(r.elapsedSeconds, 2)
        ])
      ) +
      '<p class="fine">¹ CLI가 보고한 추론 출력 토큰. 과금액과 개별 서비스 요청 횟수는 제공되지 않았다.</p>' +
      '<details><summary>실행별 제출물과 실패 시나리오</summary><ul>' +
      filtered
        .map(
          (r) =>
            '<li><b>' +
            r.level +
            ' · ' +
            r.repeat +
            '차</b>　<a href="runs/' +
            r.name +
            '/answer.mjs">복원 코드</a> · <a href="runs/' +
            r.name +
            '/metadata.json">사용량</a><br>' +
            esc(
              r.parseOrLoadError
                ? '모듈 로드 실패 · ' + r.parseOrLoadError
                : r.failed.length
                  ? r.failed.join(', ')
                  : '모든 시나리오 통과'
            ) +
            (r.dispatcherRetained ? ' · 원 디스패처 패턴 검출' : '') +
            '</li>'
        )
        .join('') +
      '</ul></details></section>'
    )
  })
  .join('')
function card(num, text) {
  return '<div class="card"><strong>' + num + '</strong><span>' + text + '</span></div>'
}
const tD = median(get('10block', 'D'), (r) => r.exactPieces),
  tE = median(get('10block', 'E'), (r) => r.exactPieces)
const basePass = results.bundleChecks.reduce((s, r) => s + r.passed, 0)
const body = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>세 게임의 난독화 복원 실험 · Luna low</title>
<style>
:root{color-scheme:light;--ink:#182923;--muted:#52665c;--line:#d6ded4;--paper:#f5f6f0;--d:#276b94;--e:#a44f1f}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 system-ui,'Apple SD Gothic Neo',sans-serif}main{max-width:1100px;margin:auto;padding:48px clamp(16px,4vw,54px) 80px}header{border-top:5px solid #427562;padding-top:25px}.kicker{margin:0 0 .45rem;font-size:.83rem;letter-spacing:.04em;color:#456450;font-weight:700}h1,h2,h3{line-height:1.24;letter-spacing:-.045em}h1{font-size:clamp(2.1rem,5vw,3.9rem);margin:.2rem 0 .8rem}h2{font-size:clamp(1.7rem,3vw,2.5rem);margin:0 0 .7rem}h3{margin:2rem 0 .8rem;font-size:1.17rem}.intro{max-width:53rem;font-size:1.09rem}.cards,.plots{display:grid;gap:12px}.cards{grid-template-columns:repeat(4,1fr);margin:1.55rem 0}.card,figure{background:#fff;border:1px solid var(--line);border-radius:10px;padding:1rem}.card strong,.card span{display:block}.card strong{font-size:clamp(1.45rem,3vw,2.1rem);font-variant-numeric:tabular-nums;color:#1b5844}.card span,.fine,small{font-size:.86rem;color:var(--muted)}nav{display:flex;gap:.65rem;flex-wrap:wrap;padding:1rem 0}a{color:#215d62;text-underline-offset:3px}nav a,.tags span{border:1px solid var(--line);padding:.24rem .8rem;border-radius:24px;background:#fff}.game,section.summary{margin-top:2.6rem;border-top:1px solid #aebeb1;padding-top:1.6rem}.tags{display:flex;flex-wrap:wrap;gap:.5rem;font-size:.85rem}.note{padding:.65rem .9rem;background:#e9efe8;border-left:3px solid #7f9c87}.tablewrap{overflow-x:auto;background:white;border:1px solid var(--line);border-radius:8px}table{border-collapse:collapse;width:100%;font-size:.9rem;font-variant-numeric:tabular-nums}th,td{white-space:nowrap;text-align:right;padding:.5rem .75rem;border-bottom:1px solid #e4e8e2}th{background:#eaf0e9}th:first-child,td:first-child{text-align:left}.plots{grid-template-columns:repeat(3,1fr)}figure{margin:0}figcaption{font-weight:700;margin-bottom:.6rem}.barrow{display:grid;grid-template-columns:1em 1fr 4.2em;align-items:center;gap:.4em;font-size:.83rem;font-variant-numeric:tabular-nums}.barrow span{text-align:right}.track{height:9px;background:#edf0eb;border-radius:3px;overflow:hidden}.track i{display:block;height:100%}.level-A,.level-B,.level-C{background:#819187}.level-D{background:var(--d)}.level-E{background:var(--e)}.badge{display:inline-block;min-width:1.75em;text-align:center;color:white;border-radius:4px;font-weight:650}summary{cursor:pointer;color:#235841;font-weight:650}details{margin:1rem 0}li{margin:.4em 0}footer{margin-top:2.2rem;border-top:1px solid var(--line);padding-top:1rem}code{overflow-wrap:anywhere}@media(max-width:760px){.cards{grid-template-columns:1fr 1fr}.plots{grid-template-columns:1fr}main{padding-top:24px}}
</style></head><body><main><header><p class="kicker">2026.12.04 · GPT-6-Luna · 추론 강도 low</p><h1>세 게임의 난독화 복원 실험</h1><p class="intro">각 실행에서 Luna에 번들 하나를 주고 읽을 수 있는 JavaScript로 복원하게 했다. 10Block의 37개 블록 중 원본과 정확히 일치한 수는 D 중앙값 ${tD}개, E 중앙값 ${tE}개였다. Sokoban과 Gomoku는 데이터 가상화 대상이 없는 대조군이다.</p><div class="cards">${card(models + '회', '모델 복원 완료')}${card(full + ' / ' + rows.length, '모든 시나리오 통과 제출물')}${card(fmt(totalPass) + ' / ' + fmt(totalCases), '복원 제출물 시나리오 통과')}${card(basePass + ' / ' + basePass, '배포 번들 자체 시나리오 통과')}</div></header>
<nav aria-label="보고서 목차">${Object.entries(games)
  .map(([k, v]) => '<a href="#game-' + k + '">' + v + '</a>')
  .join('')}<a href="#methods">측정 방법</a></nav>
<section class="summary"><h2>세 게임의 D → E 비교</h2><p>각 칸은 세 번의 독립 제출물에서 얻은 중앙값이다. 시나리오 통과는 동작 복원 점수이고, 시간은 모델 호출 전체의 경과 시간이다.</p>
${table(
  ['게임', 'D 통과 / 전체', 'E 통과 / 전체', 'D 시간', 'E 시간'],
  Object.entries(games).map(([g, title]) => [
    title,
    ...['D', 'E'].map((l) => fmt(median(get(g, l), (r) => r.passed)) + ' / ' + results.scenarioCounts[g]),
    ...['D', 'E'].map(
      (l) =>
        fmt(
          median(get(g, l), (r) => r.elapsedSeconds),
          1
        ) + '초'
    )
  ])
)}</section>
<section class="summary"><h2>실험 순서</h2><p>${Object.entries(levels)
  .map(([k, v]) => k + ' · ' + v)
  .join(
    '　/　'
  )}</p><ol><li><b>기능 검증</b>　원본과 A~E 번들 15개를 대조했다. 플러그인 테스트 19개와 기존 fuzz 입력 쌍 2,720개를 다시 실행했다.</li><li><b>블라인드 복원</b>　게임별 A·B·C는 각 1회, D·E는 각 3회다. 정답과 채점용 시나리오는 모델 입력에서 제외했다.</li><li><b>독립 채점</b>　별도 프로세스에서 제출물을 읽어 게임별 공개 API의 관측값을 원본과 비교했다. 실패한 입력과 모델 출력도 보관했다.</li></ol></section>
${elements}
<section class="summary" id="methods"><h2>방법과 해석 범위</h2><p>고정 모델 식별자는 <code>gpt-6-luna</code>, 추론 강도는 <code>low</code>다. 매회 별도의 빈 임시 폴더에서 Codex CLI 세션을 시작하고 정적 번들 전문을 프롬프트로 전달했다. 모델의 도구 사용 이벤트를 검사했다. 답변 양끝의 코드 펜스만 제거한 뒤, 외부 import를 허용하지 않는 별도 Node 프로세스에서 채점했다.</p>
<p>첫 Sokoban D 실행으로 설정을 확인한 뒤 나머지 실행은 고정 시드로 섞어 최대 세 개를 동시에 진행했다. 경과 시간에는 프로세스 시작·서비스 대기 시간이 포함된다. 입력 사용량은 시스템 문맥과 캐시를 포함한다. ${cache}회에서 캐시 읽기가 기록됐다. 과금액은 측정되지 않았다.</p>
<p>10Block은 공개 소스에서 다시 추출했고 나머지 두 게임은 로컬 대조 커널이다. 이번 시나리오 62·14·9개는 새로 작성했다. 각 시나리오는 참조 모듈과 결과가 모두 일치하면 1점이다. 정확한 블록 수는 ID·속성·전체 좌표가 같은 순서에서 일치한 개수다. D/E 각각 3회로 관측한 결과라 일반적인 난독화 효과의 크기를 추정하기에는 표본이 작다.</p>
<h3>11월 25일 Claude 실험과의 차이</h3><p>원 보고서는 10Block D와 E에서 Sonnet 5.5에 정적 REA를 제공하고 캐시 읽기·쓰기가 0인 실행을 측정했다. 거기서 보고한 비용 중앙값은 D $0.724, E $1.739였다. 모델·도구·입력·채점기·캐시 조건이 달라 이번 실험과의 직접 비용 비교는 지원되지 않는다. <a href="https://claude.ai/artifact/HaQXjZ6W4nZipWbLryHMzT">원 실험 보고서</a></p></section>
<footer><a href="results.json">실행별 결과 JSON</a> · <a href="benchmark.json">로컬 런타임 벤치마크</a> · <a href="scenarios.cjs">게임별 채점 시나리오</a> · <a href="prompt.txt">복원 지시문</a></footer></main></body></html>`
fs.writeFileSync(file('report.html'), body)
