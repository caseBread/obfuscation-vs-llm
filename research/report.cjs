const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
function renderReport(r) {
  const gameRows = r.rows.filter((x) => x.game === '10block')
  const row = (cells) => '<tr>' + cells.map((c) => '<td>' + c + '</td>').join('') + '</tr>'
  function table(headers, rows) {
    return (
      '<div class="scroll"><table><thead><tr>' +
      headers.map((h) => '<th scope="col">' + h + '</th>').join('') +
      '</tr></thead><tbody>' +
      rows.join('') +
      '</tbody></table></div>'
    )
  }
  const metrics = [
    ['inputK', '입력 토큰 (천)'],
    ['requests', '모델 요청 (회)'],
    ['seconds', '경과 시간 (초)'],
    ['usd', '비용 (USD)']
  ]
  const d = gameRows.find((x) => x.level === 'D'),
    e = gameRows.find((x) => x.level === 'E')
  const checksum = r.rows.reduce((n, x) => n + x.calls, 0)
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>10Block · 로직 VM과 카탈로그 가상화 재현</title><style>
*{box-sizing:border-box}body{margin:0;background:#f6f6f0;color:#172923;font:16px/1.7 system-ui,sans-serif}main{max-width:980px;margin:auto;padding:48px 24px 80px}header{border-top:5px solid #176957;padding:28px 0 18px}h1{font-size:clamp(2rem,5vw,3.35rem);line-height:1.15;letter-spacing:-.055em;margin:.2em 0}h2{font-size:1.45rem;letter-spacing:-.03em;margin:2em 0 .45em}p{max-width:76ch}a{color:#075e50;text-underline-offset:3px}small{color:#43574f}.scroll{overflow:auto;border:1px solid #c9d4cb;border-radius:8px;background:white}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:.91rem}td,th{padding:.55rem .8rem;text-align:left;white-space:nowrap;border-bottom:1px solid #e2e6df}th{background:#e6ede6}details{margin:1.2rem 0}summary{cursor:pointer;font-weight:650}code{overflow-wrap:anywhere}footer{border-top:1px solid #cad4cc;margin-top:3rem;padding-top:1rem}</style>
<main><header><small>2026년 11월 25일 실험 대조 · 10Block</small><h1>로직 VM과 카탈로그 가상화</h1>
<p>37개 블록의 ID·좌표·경계 상자가 A~E 모든 번들에서 원본과 일치했다. E를 적용하자 번들에 그대로 보이던 좌표 배열 속성이 ${d.coordinateLiterals}곳에서 ${e.coordinateLiterals}곳으로 줄었다.</p></header>
<h2>이번에 실행한 10Block 검증</h2>
<p>빌드 시드는 <code>${esc(r.seed)}</code>다. D와 E에 같은 시드, 입력 모듈, 함수 선택, fuzz 사례를 사용했다. E에서 카탈로그 빌더가 같은 VM을 한 번 더 호출한다. 표에서 번들 파일을 열어 출력을 확인할 수 있다.</p>
${table(
  ['번들', '크기 (B)', '인터프리터 정의', '좌표 배열 속성', '공개 함수', '비교 입력', '불일치'],
  gameRows.map((x) =>
    row([
      '<a href="' + x.filename + '">' + x.level + '</a>',
      x.bytes.toLocaleString('en-US'),
      x.vmCount,
      x.coordinateLiterals,
      x.verifiedFunctions,
      x.calls,
      x.mismatches
    ])
  )
)}
<p>D에서 VM화한 함수는 ${d.applied
    .filter((p) => p.pass === 'D')
    .map((p) => '<code>' + esc(p.target) + '</code>')
    .join(
      ', '
    )}다. E에서 <code>CATALOG</code> 생성도 VM화했다. 원 보고서는 D에서 4개 커널을 사용했다. 이번에는 공개 엔진의 점수 함수 두 개와 게임의 점수 계산식에서 추출한 두 개를 선택했다. 당시와 동일한 함수 조합인지는 확인되지 않았다. 전체 카탈로그 심층 비교, 37개 ID별 조회 객체의 동일성, <code>lineBonus(-2) === 0</code>도 각 번들에서 검사했다.</p>
<details><summary>D 단계의 폴백 ${d.fallbacks.length}건</summary><ul>${d.fallbacks.map((f) => '<li>' + esc(f.target) + ' → ' + esc(f.to) + ' · ' + esc(f.reason) + '</li>').join('')}</ul></details>
<h2>테이블이 없는 대조군</h2><p>Sokoban 한 줄 이동과 Gomoku 15×15 보드의 오목 판정은 이 재현용으로 작성한 소형 커널이다. 각 커널의 D와 E 번들은 바이트 단위로 같았다. 세 입력에 A~E를 적용한 최종 번들 15개에서 총 ${checksum.toLocaleString('en-US')}개 입력 쌍을 비교했다.</p>
${table(
  ['입력', 'A', 'B', 'C', 'D', 'E'],
  ['sokoban', 'gomoku'].map((game) =>
    row([
      game,
      ...r.rows
        .filter((x) => x.game === game)
        .map((x) => '<a href="' + x.filename + '">' + x.bytes + ' B</a>')
    ])
  )
)}
<h2>11월 25일 공개 기록에서 다시 계산한 중앙값</h2>
<p>당시 10Block D·E 각 3회에 대한 통계다. 이번 실행에서 수집한 AI 복원 표본은 0회다.</p>
${table(
  ['지표', 'D 중앙값', 'E 중앙값', '변화율'],
  metrics.map(([k, name]) => {
    const x = r.publishedMedians[k]
    return row([name, x.D, x.E, '+' + x.changePercent.toFixed(1) + '%'])
  })
)}
<details><summary>기존 6회 실행별 수치</summary>${table(
    ['조건', '차수', '숨은 테스트', '입력 (천)', '출력 (천)', '사고 (천)', '요청', '초', 'USD'],
    r.published.rows.map((v) => row([v[0], v[1], v[2] + '/76', ...v.slice(3)]))
  )}</details>
<h2>재현 범위</h2><p>공개 10Block 커밋에서 규칙과 카탈로그를 다시 추출했다. 추출물의 SHA-256은 <code>${r.extractedSha256}</code>이며, 11월 lab에서 동결한 참조 모듈의 해시는 <code>${r.expectedFrozen10Block.source}</code>다. 당시 계약·숨은 테스트 76개·복원 프롬프트와 실행기를 확보하지 못했다. 원 모델에 대한 인증도 확인되지 않아 비용 효과의 독립 재측정은 미완료다.</p>
<p>원 프로토콜은 <code>claude-sonnet-5-5</code>를 고정하고 매번 새 격리 프로세스에서 번들과 공개 계약만 제공했다. 정적 REA 도구, 캐시 읽기·쓰기 0 확인, 1,800초 제한을 사용했다. 유한한 fuzz 결과는 검사한 입력에 대한 증거다. 실행 환경에서는 초기화된 카탈로그를 읽을 수 있다.</p>
<footer><a href="../luna/report.html">후속 실험 · Luna low 27회</a> · <a href="results.json">검증 기록 JSON</a> · <a href="${r.published.source}">원 실행 기록</a> · <a href="https://claude.ai/artifact/DxLu1u9FcU3dXCjYacUpjk">동결 해시</a> · <a href="https://github.com/viliceq/10block/tree/${r.upstream}">10Block 소스와 라이선스</a></footer></main></html>`
}
module.exports = { renderReport }
