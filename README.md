# vite-plugin-obfuscate-vm

React·Next.js 앱의 빌드 설정에 연결하는 JS/TS 난독화 플러그인이다. 설치 대상은 이 패키지이며, 게임 세 종은 효과를 측정하기 위한 실험 입력이다.

## 내 앱에 연결하기

저장소 루트에서 `npm ci && npm pack`으로 설치 파일을 만든 뒤, 앱에서 `npm install -D /path/to/vite-plugin-obfuscate-vm-0.1.0.tgz`를 실행한다. React + Vite에서는 `vite.config.ts`의 plugins 배열에 다음 플러그인을 추가한다.

```ts
import obfuscate from 'vite-plugin-obfuscate-vm/vite'

export default {
  plugins: [obfuscate({ level: 'C', include: ['src/pricing/**'] })]
}
```

Next.js 16에서는 `next.config.js`에서 클라이언트 webpack 빌드에 추가하고 `next build --webpack`으로 빌드한다. 현재 Turbopack 어댑터는 제공하지 않는다.

```js
const obfuscate = require('vite-plugin-obfuscate-vm/webpack')

module.exports = {
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) {
      config.plugins.push(obfuscate({ level: 'C', include: ['src/pricing/**'] }))
    }
    return config
  }
}
```

[결제 화면 예제](examples/checkout)는 같은 React 컴포넌트를 Vite와 Next.js Pages Router에서 빌드한다. 루트에서 `npm ci && npm pack` 후 `cd examples/checkout && npm install`을 실행하고 `npm run build:vite` 또는 `npm run build:next`로 확인한다. 예제는 D와 `@obfuscate:vm`을 사용한다. 빌드 로그의 `emitted`, `applied`, `verification`으로 실제 적용을 확인할 수 있다. 앱의 순수 계산 모듈부터 선택하는 방식이며, React 훅·DOM 의존 모듈 등 검증할 수 없는 대상은 원본으로 폴백한다.

## 실험 자료

**11월 25일 실험의 로컬 재현 결과**는 [HTML 보고서](research/results/report.html)에 있다. 10Block의 37종 카탈로그, D/E 출력 파일, 각 패스의 실제 적용 대상, 기존 AI 복원 6회의 중앙값을 확인할 수 있다. 원 실험의 추출 모듈·숨은 테스트·프롬프트와 이번 입력의 차이도 기록했다.

**12월 4일 공식 REA 실험**은 Luna low가 REA MCP로 각 번들을 정적 분석한 후 복원한 27회 측정이다. [REA 결과 보고서](research/rea/report.html) · [실행 절차 및 증거 로그](research/rea/README.md)

**12월 4일 도구 없는 대조 실험**은 GPT-6-Luna low로 세 게임의 번들을 다시 복원하고 게임별 시나리오를 채점했다. [Luna low 결과 보고서](research/luna/report.html) · [실행 절차](research/luna/README.md)

## 설치와 실행

Node.js 22.12 이상에서 저장소 루트에서 실행한다.

```sh
npm ci
npm test
npm run verify
npm run reproduce
npm run benchmark
```

| 명령 | 결과 |
| --- | --- |
| `npm test` | TypeScript 빌드, 레벨별 변환·폴백·거부 테스트, Vite/Rollup 최종 번들 비교, 네 어댑터의 다중 모듈 실행 |
| `npm run verify` | 기본 샘플의 E 모듈 검증 및 CLI 집계 |
| `npm run reproduce` | 10Block과 두 대조군의 A~E 번들 15개, HTML 보고서와 JSON 검증 기록을 `research/results/`에 생성 |
| `npm run benchmark` | 샘플의 레벨별 번들 바이트·gzip 크기·모듈 초기화 시간·호출 시간 중앙값을 JSON으로 출력 |

다른 프로젝트에 로컬 패키지를 설치하려면 이 저장소에서 `npm pack`을 실행하고, 대상 프로젝트에서 `npm install -D /path/to/vite-plugin-obfuscate-vm-0.1.0.tgz`를 실행한다.

## 빌드 설정

```ts
import { defineConfig } from 'vite'
import obfuscate from 'vite-plugin-obfuscate-vm/vite'

export default defineConfig({
  plugins: [
    obfuscate({
      level: 'E',
      include: ['src/engine/**'],
      exclude: ['**/*.test.*'],
      seed: 'build-2026',
      vm: { annotationOnly: false, heuristicThreshold: 0.6 },
      dataTargets: { 'src/engine/catalog.ts': ['CATALOG'] },
      verify: true,
      sourcemap: false,
      cases: { lineBonus: [[-2], [0], [6], [12]] },
      onReport(report) { console.log(JSON.stringify(report)) }
    })
  ],
  build: { sourcemap: false }
})
```

Rollup·webpack·esbuild는 같은 옵션을 받아 각각 `vite-plugin-obfuscate-vm/rollup`, `/webpack`, `/esbuild`에서 어댑터를 가져온다. Vite에서는 TS 주석을 읽기 위해 선행 변환으로 실행한다. Rollup의 플러그인 배열에서도 주석을 지우는 플러그인보다 앞에 둔다. 레벨 A 및 원본 폴백 경로의 TypeScript 처리는 프로젝트의 기존 TS 로더가 담당한다. [unplugin 어댑터 가이드](https://unplugin.unjs.io/guide/)

## 레벨과 대상 선택

| 레벨 | 동작 |
| --- | --- |
| A | 입력 코드를 그대로 전달한다. 검증을 켜면 기준선의 공개 API도 실행한다. |
| B | 안전하게 이름을 바꿀 수 있는 매개변수·지역 바인딩을 바꾼다. 함수 안의 문자열을 공용 배열에서 읽고, 부호 있는 32비트 정수 리터럴에 XOR 인코딩을 적용한다. |
| C | 함수의 분기·반복·복귀를 상태 블록으로 내린 뒤 `while/switch`로 실행한다. 지역변수는 슬롯에 저장한다. 시드로 상태 번호와 케이스 순서를 정하고, 매번 원래 식별자 집합과 대조해 새 이름을 할당한다. |
| D | 선택한 함수의 제어 흐름을 숫자 스택 바이트코드로 컴파일한다. 원래 시그니처를 유지한 래퍼가 공유 `__vm0(code, pool, closures, args)`를 호출한다. 나머지 함수에는 C/B를 시도한다. |
| E | 지정한 큰 배열·객체 테이블을 반환하는 빌더를 만들고 D와 동일한 컴파일러·인터프리터로 실행한다. 일반 리터럴과 모듈 내부의 고정된 함수 선언을 호출하는 초기화식을 지원한다. 10Block의 `line`, `square`가 이에 해당한다. 대상 테이블이 없으면 D와 같은 출력을 만든다. |

```js
/* @obfuscate:vm */
export function score(n) {
  let total = 0
  for (let i = 0; i < n; i++) total += i
  return total
}

/* @obfuscate:data */
export const ROWS = [
  [13, 17], [19, 23], [29, 31], [37, 41],
  [43, 47], [53, 59], [61, 67], [71, 73]
]
```

- 기본 레벨은 B다. `include`와 `exclude`는 `root` 기준의 glob이다. `root` 기본값은 현재 디렉터리다. 같은 소스·옵션·상대 경로·시드·도구 버전을 사용하면 같은 변환 코드를 얻는다.
- D는 기본적으로 주석을 요구한다. `annotationOnly: false`이면 바깥 함수에서 분기·반복 수와 문장 수로 점수를 매긴다. 기본 임계값은 0.6이다. 후보 선정 후 컴파일러가 지원 문법과 캡처를 별도로 검사한다.
- E는 `@obfuscate:data` 또는 `dataTargets`로 선택한 최상위 초기화식에 적용한다. `dataMinLeaves`의 기본값은 스칼라 16개다. 배열의 빈 슬롯, 스프레드, 동적 속성 키, 특수 프로토타입 초기화식은 그대로 둔다.
- `passes`에서 `rename`, `strings`, `numbers`, `cff`, `vm`, `data`를 개별적으로 끌 수 있다. `vm: false`를 `passes`에 지정하면 함수 가상화를 끈다. `passes.data`는 데이터 빌더 가상화를 별도로 제어한다.
- D는 산술·비교·인덱스 읽기, 단순 지역변수, 구조화된 분기·반복, 선택된 모듈 바인딩 등을 지원한다. 같은 모듈에서 콜백으로 쓰이는 함수, rest·spread, async·generator, `this`, 복잡한 캡처에는 C를 시도한다. C에서도 스코프나 TDZ를 보존하기 어려우면 B로 내려간다. `onReport`를 생략하면 번들러 경고에 폴백 사유가 표시된다.
- 소스맵 기본값은 꺼짐이다. 디버깅할 때 플러그인의 `sourcemap`과 번들러의 출력 소스맵 옵션을 함께 켠다. 최종 번들의 압축기는 B의 상수식을 다시 접을 수 있으므로 실험 조건 간 압축 설정을 고정한다.

## 동등성 검증과 CI

드라이버는 신뢰하는 연구 모듈을 대상으로 한다. esbuild로 의존성을 해석하고 원본과 후보를 별도 Node VM 컨텍스트에 로드한다. 공개 함수별로 빈 인자 호출, 사용자 지정 `cases`, 결정적 입력 `fuzzRuns`개(기본 32)를 순서대로 비교한다. `NaN`, `-0`, 문자열, 배열, 객체, 정수 경계를 포함한다. 보드 같은 도메인 입력은 `cases`에 넣는다.

검사 대상은 공개 키, 함수 이름·인자 수, 반환·예외·즉시 완료되는 Promise의 결과, 호출 후 인자와 내보낸 데이터다. 데이터 비교에는 순환·공유 참조, 배열 구멍, 속성 순서 및 기술자를 포함한다. mismatch가 하나라도 나오면 후보 전체를 폐기한다. 실행 시간 초과, 미해결 의존성, 지원하지 않는 값, 전부 예외로 끝난 테스트처럼 판단할 수 없는 경우에도 원본을 유지한다. `verify: false`는 검증과 변환을 함께 건너뛴다.

```sh
node dist/cli.js --verify --level E --seed build-2026 examples/kernel.js
```

설치한 프로젝트에서는 `npx obfuscate-vm --verify --level E src/engine/catalog.ts`로 실행한다. 여러 파일을 전달할 수 있다. 출력은 모듈별 JSON 한 줄과 마지막 집계 한 줄이다. `applied`는 후보에 적용한 패스이며 실제 채택 여부는 `emitted`로 판단한다.

| 종료 코드 | 의미 |
| --- | --- |
| 0 | 모든 모듈 검증 통과. 지원 문법에 따른 D → C 폴백도 통과 가능 |
| 1 | mismatch 또는 검증 불가. 원본 유지 |
| 2 | 잘못된 CLI 인자 또는 입력 파일 읽기 실패 |

## 11월 실험과 이번 결과를 비교하는 법

`npm run reproduce`는 공개 10Block 커밋의 `pieces.ts`와 `engine.ts`에서 선언을 추출한다. 점수 계산식 두 개는 같은 커밋의 `game.ts`에서 함수로 분리했다. 원 저작권 표시는 `research/10block/LICENSE`에 있다. D의 점수 커널 4개와 E의 추가 대상 `CATALOG`를 결과 JSON에 기록한다. 모든 번들에서 37개 항목 전체와 ID 조회의 객체 동일성을 검사한다. Sokoban과 Gomoku에는 독립 작성한 작은 대조 커널을 사용해 E=D를 바이트 단위로 검사한다. [10Block 고정 소스](https://github.com/viliceq/10block/tree/93dfa7eaf785043d038a4e5f20ba358d90f6edd9)

HTML의 AI 복원 비용 표는 원 보고서 실행 6회의 중앙값을 재계산한 결과다. `research/published-runs.json`에 출처와 단위를 담았다. 새 측정은 `results.json`의 번들 검증 행에 있다. 동일 조건에서 모델 비용을 다시 측정하려면 당시 추출 모듈·계약·숨은 테스트·프롬프트·실행기와 인증된 고정 모델이 필요하다. 원 프롬프트와 숨은 채점기를 확보하지 못해 동일 조건의 Sonnet 재실행은 0회다. 별도 Luna low 프로토콜로 측정한 27회는 위의 12월 4일 보고서에 기록했다. [원 실험의 동결 해시](https://claude.ai/artifact/DxLu1u9FcU3dXCjYacUpjk) · [11월 25일 실행별 기록](https://claude.ai/artifact/HaQXjZ6W4nZipWbLryHMzT)

## 위협모델과 측정 한계

위협모델은 배포 번들만 받은 분석가가 코드를 실행하지 않고 로직과 데이터를 복원하는 상황이다. E는 좌표 구조를 명령과 상수풀에 분산한다. 실행 권한이 있는 분석가는 초기화 직후의 카탈로그를 읽을 수 있다. 바이트코드의 해석기도 번들에 포함된다.

유한 fuzz는 검사한 입력에 대한 관측 결과를 제공한다. 모든 입력의 동등성이나 AI 복원 비용 상승을 증명하지 않는다. 외부 I/O, DOM, 타이머, 변경된 내장 객체, 함수 소스 문자열·스택 위치에 의존하는 프로그램은 검증 범위가 제한된다. 검증기의 Node VM은 신뢰하지 않는 코드를 실행하기 위한 보안 경계로 사용할 수 없다.

벤치마크는 같은 샘플의 비압축 Rollup ESM 크기와 gzip 크기를 기록한다. 각 레벨에서 3회 예열 후 50,000회씩 두 함수를 호출하는 배치를 9회 측정해 중앙값과 A 대비 배수를 낸다. 초기화 시간은 같은 번들의 CJS 출력으로 별도 측정하며 디스크 I/O와 파싱 시간을 제외한다. 이 수치는 로컬 실행 오버헤드다. AI 토큰·요청 수·과금액은 별도로 측정해야 한다.

### 12월 4일 추가 복원 실험

[Three.js 발표 자료](research/followup/presentation.html) · [실행별 비용과 정확도 보고서](research/followup/report.html) · [채점 원자료](research/followup/results.json) · [실제 Rollup 빌드 대조](research/followup/plugin-builds.json)

10Block의 B/D/E를 각각 5회, Sokoban과 Gomoku의 B/D/E를 각각 3회까지 확장했다. 각 게임의 A/C 1회를 포함해 총 39회다. 기존 제출물을 다시 채점하고 HTML을 생성하려면 저장소 루트에서 다음을 실행한다.

```sh
npm run build
node research/followup/check-plugin.cjs
node research/luna/grade.cjs --followup
python3 research/followup/report.py
```

추가 12회 모델 실행 스케줄은 [repeat.py](research/followup/repeat.py)에 있다. 기존 REA 실행기와 동일한 환경에서 REA_BIN_DIR를 지정해 실행한다. 완료된 실행은 그대로 사용한다.
