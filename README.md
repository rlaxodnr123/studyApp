# 팀플 어플리케이션

같은 과목을 같이 공부하자 - Flutter 모바일 애플리케이션

## 프로젝트 개요

팀플 어플리케이션은 대학생들이 함께 공부할 수 있는 협업 플랫폼입니다. Google Workspace와 유사한 기능을 제공하지만, 학생들에게 더 접근하기 쉬운 무료 솔루션을 목표로 합니다.

## 주요 기능

- 🔐 **로그인**: 이름, 대학교, 학과 정보 입력
- 👥 **팀 관리**: 팀 생성 및 관리
- 📄 **문서 편집**: 표 삽입, 하위 문서 생성 등
- 💬 **실시간 채팅**: 팀원들과 소통
- 🤖 **AI 도우미**: 공부 도움 및 질문 응답
- 📚 **템플릿**: 시험 공부, 빈 문서, AI 기반 틀 제공

## 설치 방법

1. Flutter SDK 설치 (3.0.0 이상)
   ```bash
   flutter --version
   ```

2. 의존성 설치
   ```bash
   flutter pub get
   ```

3. 앱 실행
   ```bash
   flutter run
   ```

## 프로젝트 구조

```
lib/
├── main.dart                    # 앱 진입점
├── models/                      # 데이터 모델
│   ├── user.dart               # 사용자 모델
│   ├── team.dart               # 팀 모델
│   └── message.dart            # 메시지 모델
├── screens/                     # 화면
│   ├── login_screen.dart       # 로그인 화면
│   ├── dashboard_screen.dart   # 대시보드 화면
│   ├── create_team_screen.dart # 팀 생성 화면
│   └── document_editor_screen.dart # 문서 편집 화면
└── widgets/                     # 재사용 가능한 위젯
    ├── chat_sidebar.dart       # 채팅 사이드바
    ├── ai_sidebar.dart         # AI 사이드바
    └── members_sidebar.dart    # 팀원 사이드바
```

## 사용 방법

1. **로그인**
   - 앱 실행 후 이름, 대학교, 학과를 입력하고 "시작하기" 버튼 클릭

2. **팀 만들기**
   - 대시보드에서 "새 팀 만들기" 버튼 클릭
   - 팀 이름, 목적, 템플릿 선택 후 생성

3. **문서 편집**
   - 팀 카드를 클릭하여 문서 편집 화면으로 이동
   - 표 삽입, 하위 문서 추가 등 기능 사용
   - 사이드바에서 채팅, AI 도우미, 팀원 목록 확인

## 개발 환경

- Flutter SDK: >=3.0.0
- Dart SDK: >=3.0.0
- 지원 플랫폼: Android, iOS

## AI API 설정

AI 기능을 사용하려면 AI 서비스 API 키가 필요합니다.

### 설정 방법

1. `lib/services/ai_service.dart` 파일을 엽니다
2. `_apiKey` 변수에 실제 API 키를 입력합니다:
   ```dart
   static const String _apiKey = 'YOUR_API_KEY_HERE';
   ```

### 지원하는 AI 서비스

- **OpenAI GPT** (기본 설정)
  - API 키 발급: https://platform.openai.com/api-keys
  - API URL: `https://api.openai.com/v1/chat/completions`
  
- **Google Gemini**
  - API 키 발급: https://makersuite.google.com/app/apikey
  - API URL 변경 필요: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`
  
- **Anthropic Claude**
  - API 키 발급: https://console.anthropic.com/
  - API URL 변경 필요: `https://api.anthropic.com/v1/messages`

### 보안 주의사항

⚠️ **중요**: API 키를 코드에 직접 하드코딩하지 마세요!
- 프로덕션 환경에서는 환경 변수나 암호화된 설정 파일 사용을 권장합니다
- `.gitignore`에 API 키가 포함된 파일을 추가하세요

### 현재 상태

- ✅ AI API 연동 구조 완료
- ✅ 로딩 상태 표시
- ⚠️ API 키 설정 필요 (기본값: 시뮬레이션 모드)

## 향후 계획

- [ ] 백엔드 서버 연동
- [ ] 실시간 동기화 기능
- [ ] 파일 업로드/다운로드
- [ ] 알림 기능
- [ ] 오프라인 모드 지원
- [ ] API 키 환경 변수 관리

## 라이선스

이 프로젝트는 개인 프로젝트입니다.

