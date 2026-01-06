import 'dart:convert';
import 'package:http/http.dart' as http;

class AIService {
  // TODO: 실제 API 키를 여기에 설정하세요
  // 환경 변수나 설정 파일에서 관리하는 것을 권장합니다
  static const String _apiKey = 'YOUR_API_KEY_HERE';
  static const String _apiUrl = 'https://api.openai.com/v1/chat/completions';
  
  // 다른 AI 서비스를 사용하려면 URL을 변경하세요:
  // - OpenAI: https://api.openai.com/v1/chat/completions
  // - Google Gemini: https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
  // - Anthropic Claude: https://api.anthropic.com/v1/messages

  /// AI에게 질문하고 응답을 받습니다
  static Future<String> askAI(String question, {String? context}) async {
    try {
      // TODO: 실제 API 호출 구현
      // 아래는 OpenAI API 예시입니다
      
      final response = await http.post(
        Uri.parse(_apiUrl),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $_apiKey',
        },
        body: jsonEncode({
          'model': 'gpt-3.5-turbo',
          'messages': [
            {
              'role': 'system',
              'content': context ?? '당신은 공부를 도와주는 친절한 AI 도우미입니다. 학생들의 질문에 명확하고 도움이 되는 답변을 제공해주세요.',
            },
            {
              'role': 'user',
              'content': question,
            },
          ],
          'max_tokens': 500,
          'temperature': 0.7,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['choices'][0]['message']['content'];
      } else {
        throw Exception('API 호출 실패: ${response.statusCode}');
      }
    } catch (e) {
      // 에러 발생 시 기본 응답 반환
      return '죄송합니다. 현재 AI 서비스에 연결할 수 없습니다. 나중에 다시 시도해주세요.';
    }
  }

  /// 문서 내용을 요약합니다
  static Future<String> summarizeDocument(String documentContent) async {
    return askAI(
      '다음 문서 내용을 요약해주세요:\n\n$documentContent',
      context: '당신은 문서 요약 전문가입니다. 핵심 내용만 간결하게 요약해주세요.',
    );
  }

  /// 시험 문제를 생성합니다
  static Future<String> generateQuestions(String documentContent) async {
    return askAI(
      '다음 내용을 바탕으로 시험 문제를 만들어주세요:\n\n$documentContent',
      context: '당신은 교육 전문가입니다. 학습 내용을 바탕으로 유용한 시험 문제를 만들어주세요.',
    );
  }
}

