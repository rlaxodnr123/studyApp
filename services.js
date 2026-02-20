// AI 서비스
class AIService {
    static API_KEY = 'YOUR_API_KEY_HERE';
    static API_URL = 'https://api.openai.com/v1/chat/completions';

    // AI에게 질문하고 응답을 받습니다
    static async askAI(question, context = null) {
        try {
            if (this.API_KEY === 'YOUR_API_KEY_HERE') {
                // API 키가 설정되지 않은 경우 시뮬레이션 응답
                return new Promise(resolve => {
                    setTimeout(() => {
                        resolve('죄송합니다. API 키가 설정되지 않았습니다. lib/services/ai_service.dart 파일에서 API 키를 설정해주세요.');
                    }, 1000);
                });
            }

            const response = await fetch(this.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.API_KEY}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: context || '당신은 공부를 도와주는 친절한 AI 도우미입니다. 학생들의 질문에 명확하고 도움이 되는 답변을 제공해주세요.'
                        },
                        {
                            role: 'user',
                            content: question
                        }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                })
            });

            if (response.ok) {
                const data = await response.json();
                return data.choices[0].message.content;
            } else {
                throw new Error(`API 호출 실패: ${response.status}`);
            }
        } catch (e) {
            // 에러 발생 시 기본 응답 반환
            return '죄송합니다. 현재 AI 서비스에 연결할 수 없습니다. 나중에 다시 시도해주세요.';
        }
    }

    // 문서 내용을 요약합니다
    static async summarizeDocument(documentContent) {
        return this.askAI(
            `다음 문서 내용을 요약해주세요:\n\n${documentContent}`,
            '당신은 문서 요약 전문가입니다. 핵심 내용만 간결하게 요약해주세요.'
        );
    }

    // 시험 문제를 생성합니다
    static async generateQuestions(documentContent) {
        return this.askAI(
            `다음 내용을 바탕으로 시험 문제를 만들어주세요:\n\n${documentContent}`,
            '당신은 교육 전문가입니다. 학습 내용을 바탕으로 유용한 시험 문제를 만들어주세요.'
        );
    }
}

