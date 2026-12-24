# 꼼지락 놀이터 (eles_play)

얼굴, 손, 동작, 말하기, 색깔, 게임, 가위바위보, 그림으로 노는 초등 저학년 AI 체험 놀이터입니다.

- **학생** (`index.html`): 별명과 선생님이 알려 준 6자리 비밀번호로 들어갑니다. 회원가입은 없습니다.
- **그림 친구** (`draw.html`): 그린 그림을 찍거나 화면에 그려서 오리고, 색칠하고, 움직여 봅니다. 그림은 그 기기에만 남고, 다른 학생이 들어와 그림 친구를 열면 지워집니다.
- **가위바위보**: 바로 할 수 있고, 티처블 머신으로 학생들이 만든 모델 주소를 넣어 할 수도 있습니다. 이미지 프로젝트에서 칸 이름을 `가위`, `바위`, `보`로 짓고 **모델 내보내기 > 업로드**로 나온 주소를 놀이 시작 화면의 "우리가 만든 AI 쓰기"에 넣으세요. 주소는 그 브라우저에만 저장됩니다.
- **명예의 전당**: 반마다 `별 부자`와 `도전왕`(놀이를 많이 한 학생)을 3등까지 보여 줍니다. 같은 별명은 합쳐서 셉니다. 학생 화면에서도 보려면 `firestore.rules`를 최신 내용으로 다시 게시해야 합니다.
- **선생님** (`teacher.html`): 학교와 학년을 넣어 반을 만들면 비밀번호가 자동으로 만들어집니다. 들어온 학생의 별명, 별 개수, 놀이 횟수를 보고, 문을 닫거나 반을 지울 수 있습니다.

## 1. 웹사이트로 열기 (GitHub Pages)

저장소의 **Settings > Pages**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/ (root)`로 고르고 저장합니다.
잠시 뒤 `https://amplove75-hash.github.io/eles_play/` 에서 열립니다.

## 2. 여러 기기에서 비밀번호가 통하게 하기 (Firebase)

연결하기 전에는 **연습 모드**입니다. 만든 반과 비밀번호가 그 브라우저에만 저장되고, 선생님 방에 로그인이 없습니다.

1. [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트를 만듭니다. 무료 Spark 요금제로 됩니다.
2. **Authentication > 로그인 방법**에서 **Google**과 **익명**을 켭니다.
3. **Authentication > 설정 > 승인된 도메인**에 `amplove75-hash.github.io`를 추가합니다.
4. **Firestore Database**를 프로덕션 모드로 만듭니다. 위치는 서울(`asia-northeast3`)을 고르면 됩니다.
5. Firestore의 **규칙** 탭에 이 저장소의 `firestore.rules` 내용을 모두 붙여 넣고 게시합니다.
6. **프로젝트 설정 > 내 앱**에서 웹 앱을 추가하고, 나온 `firebaseConfig` 값을 `config.js`에 넣어 저장소에 올립니다.

`firebaseConfig` 값은 공개 저장소에 있어도 됩니다. 데이터는 `firestore.rules`가 지키므로 5번을 꼭 해 주세요.

## 개인정보

- 저장하는 것: 학교, 학년, 반, 별명, 별 개수, 놀이 횟수, 들어온 시각. 진짜 이름은 쓰지 않게 안내해 주세요.
- 카메라 영상은 기기 안에서만 처리하고 저장하거나 보내지 않습니다.
- 말하기 놀이는 브라우저의 음성 인식을 쓰므로 목소리가 브라우저 회사의 서버로 갈 수 있습니다.
- 비밀번호는 반을 나누는 입장 번호입니다. 수업이 끝나면 문을 닫고, 학기가 끝나면 반을 지워 주세요.

## 내 컴퓨터에서 열어 보기

파일을 더블클릭하면 열리지 않습니다. 폴더에서 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000`을 엽니다. 카메라는 크롬을 권합니다.

## 사용한 오픈소스

- [@vladmandic/human](https://github.com/vladmandic/human) 3.3.6 (MIT): `vendor/`, `models/`
- [TensorFlow.js](https://github.com/tensorflow/tfjs) 4.22.0 (Apache 2.0): `vendor/tf.min.js`
- [페이퍼로지](https://freesentation.blog/paperlogyfont) (SIL OFL 1.1): `fonts/`
