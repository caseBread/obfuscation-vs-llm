# 세 게임 정적 복원 실험

[HTML 결과](report.html) · [실행별 채점과 사용량](results.json) · [시나리오 코드](scenarios.cjs)

기존 10Block 공개 소스 재추출본, 한 줄 Sokoban 이동 커널, 15×15 Gomoku 판정 커널을 사용한다. 시나리오 전체를 통과해도 게임의 모든 동작에 대한 동등성을 보장하지 않는다.

## 실행

저장소 루트에서 Node.js 22.12 이상, Python 3, 로그인된 Codex CLI가 필요하다. 모델 식별자는 `gpt-6-luna`, 추론 강도는 `low`다.

```sh
npm ci
npm test
npm run reproduce
npm run verify
node scripts/benchmark.cjs > research/luna/benchmark.json
python3 research/luna/run.py --one
python3 research/luna/run.py
node research/luna/grade.cjs
node research/luna/report.cjs
```

`--one`은 첫 Sokoban D 제출물을 기록한다. 후속 실행기가 기록된 제출물을 재사용하므로 첫 제출물도 27회에 한 번만 포함된다. 각 게임에서 A/B/C 1회와 D/E 각 3회를 실행한다. 실행기는 완료된 입력 해시를 확인해 중복 모델 호출을 건너뛴다. 새로운 27회 배치를 측정할 때는 기존 `research/luna/runs`를 다른 경로에 보관한 후 실행한다. 채점과 HTML 생성만 다시 하는 데 모델 호출은 필요 없다.

각 제출물은 빈 작업 디렉터리의 일회용 읽기 전용 CLI 세션에서 생성한다. 입력은 고정된 `prompt.txt`와 조건 이름을 뺀 번들 본문이다. CLI 시스템 지시문과 캐시된 시스템 문맥도 입력 토큰에 포함될 수 있다. 셸·앱·플러그인·웹 검색을 끄고 사용 도구 이벤트를 점검한다. 모델이 작성한 모듈에 도구 이벤트가 기록되면 채점 대상으로 승인하지 않는다. CLI 사용량에 금액 필드가 없어 금액은 산출하지 않는다.

`grade.cjs`는 원본으로 기대 관측값을 만든 뒤 15개 번들과 27개 제출물에 같은 사례를 적용한다. 독립 프로세스, 시간·메모리 제한, 외부 import가 없는 ESM 컨텍스트에서 실행한다. 결과가 일치한 시나리오의 수, 실패 이름, 모듈 로드 오류, 노출된 VM 디스패처 패턴의 잔존 여부를 기록한다. 디스패처 패턴 검사는 가독성의 보조 지표다. 블록 정확도는 데이터 전체와 순서가 일치한 항목 수를 37개 중에서 센다.

D와 E 입력 SHA-256이 같은 두 대조군에서의 점수 차이는 독립 실행 변동을 포함한다. 동시 실행 수는 최대 3이다. 시간에는 CLI 시작과 대기가 포함된다. 정적 REA와 캐시 비활성화를 사용한 과거 Sonnet 측정과는 조건이 다르다.
