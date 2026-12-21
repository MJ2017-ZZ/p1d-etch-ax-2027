# 2027 P1D ETCH AX 업무 진행 계획

[발표 열기](https://mj2017-zz.github.io/p1d-etch-ax-2027/)

← → 또는 스페이스로 이동합니다. F는 전체 화면, C는 목차, M은 모션 제어입니다. 휴대폰에서는 좌우로 넘깁니다. 5장의 분기와 6장의 지표를 선택해 상세 내용을 볼 수 있습니다.

- **목표**는 선정 과제 중 자동화 완료 비율 60%입니다. 공수 기준 자동화율은 별도 지표입니다.
- **사례**의 단축률은 소요 시간 기준입니다. Shift Backup은 72분에서 3분으로 줄어 약 96%를 절감했습니다.
- **추진 일정**은 제안이며 **BU Dashboard** 수치는 계산을 설명하기 위한 가상 예시입니다. 운영 데이터와 연결하지 않습니다.

## 수정과 배포

본문과 사례 시간은 `index.html`, 분기 설명과 지표 예시는 `deck.js`, 애니메이션은 `motion.js`에서 수정합니다. 원형 그래프는 `data-from`, `data-to`에 입력한 분 값을 사용합니다. 스타일은 `deck.css`와 `mobile.css`에서 조정합니다.

GitHub Pages는 `main` 브랜치 루트에 변경 사항을 푸시하면 같은 주소로 배포합니다. `python package_deck.py`로 인터넷 연결 없이 열 수 있는 단일 파일 `P1D-ETCH-AX-2027.html`을 생성합니다.

글꼴은 [Pretendard Variable](fonts/Pretendard-LICENSE.txt)을 사용합니다.
