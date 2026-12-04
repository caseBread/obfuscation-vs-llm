# Luna low + 공식 REA 정적 MCP 실험

[HTML 결과](report.html) · [채점 JSON](results.json) · [기존 도구 없는 결과](../luna/report.html)

공식 npm 배포본 rea-agents 7.0.0 및 Node 24.23.0을 사용했다. codex CLI 인증 후 저장소 루트에서 실행한다.

```sh
rea_tools=$(mktemp -d)
npm install --prefix "$rea_tools" node@24.23.0 rea-agents@7.0.0
export REA_BIN_DIR="$rea_tools/node_modules/.bin"
python3 research/rea/run.py --one
python3 research/rea/run.py
node research/luna/grade.cjs --rea
python3 research/rea/report.py
```

실행기는 기존의 완료된 제출물을 재사용한다. 새 측정에는 기존 runs 디렉터리를 별도 보관한다. 각 호출의 서버·도구·인자·반환값은 runs 안의 calls.json에 있다. 보고서 생성 시 단일 번들 분석 호출에 대응하는 REA evidence_id 및 정규화된 분석 결과를 확인한다. 모델에 허용한 두 REA 도구는 analyze_javascript_application과 inspect_analysis_view다. macOS에서 정적 그래프를 분석했으며 별도의 Linux Wakaru 어댑터는 사용하지 않았다.
