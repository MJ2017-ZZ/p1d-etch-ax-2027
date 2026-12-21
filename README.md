# 2027 P1D_ETCH AX 업무 진행 계획

[발표](https://mj2017-zz.github.io/p1d-etch-ax-2027/) · [추진 일정](https://mj2017-zz.github.io/p1d-etch-ax-2027/#5) · [BU Dashboard 시연](https://mj2017-zz.github.io/p1d-etch-ax-2027/#6)

오른쪽 아래의 위·아래 버튼이나 방향키, 스페이스로 장면을 전환합니다. 세로로 이어지는 클린룸 연출은 버튼을 누를 때만 진행되고 마우스 휠로는 넘어가지 않습니다. F는 전체 화면, C는 목차, M은 모션 제어입니다. 휴대폰은 좌우로 넘깁니다.

- 2027년 목표는 P1D 수작업 중 선정한 과제의 60%를 자동화하는 것입니다.
- 사례의 시간 단축률은 AS ONCALL 80%, Shift Backup 약 96%입니다.
- 5장의 세 단계 중 하나를 선택하면 해당 기간의 업무가 강조됩니다. 다시 누르면 전체 일정이 보입니다.
- 6장은 기존 AX Dashboard의 클린룸 화면을 바탕으로 만든 발표용 시뮬레이션입니다. P1D_ETCH 9개와 B 분임조 4개 업무를 모두 연결된 상태로 보여줍니다. 분임조를 바꾸면 해당 시연을 처음부터 시작합니다.
- 가상 실적 4건씩 25회 수신하면 약 20초 만에 웨이퍼가 100%에 도달합니다. 화면의 비율은 시연용 업무 처리 진행률입니다. 실제 사내 API에 접속하지 않습니다. R 키로 일시 정지, 재개, 완료 후 다시 시연할 수 있습니다.

## 수정과 배포

본문과 일정은 `index.html`, 장 이동은 `deck.js`, 표지와 목표 및 사례 연출은 `motion.js`에서 관리합니다. 업무지도 샘플은 `board-views.js`, 수신과 웨이퍼 동작은 `dashboard.js`에 있습니다. 클린룸 배경과 웨이퍼 표면, 두 자동화 사례의 이미지는 `assets`에 있습니다. 글꼴은 [Pretendard Variable](fonts/Pretendard-LICENSE.txt)을 사용합니다.

수정 후 `python package_deck.py`를 실행하면 온라인용 CSS와 JS의 버전이 갱신되고 오프라인 발표 파일 `P1D-ETCH-AX-2027.html`이 생성됩니다. 변경된 `index.html`을 포함해 `main` 브랜치에 푸시하면 GitHub Pages가 같은 주소로 자동 배포합니다.
