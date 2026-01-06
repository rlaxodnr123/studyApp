import 'package:flutter/material.dart';
import '../models/message.dart';

class AISidebar extends StatelessWidget {
  final List<AIMessage> messages;
  final TextEditingController controller;
  final VoidCallback onAsk;
  final bool isLoading;

  const AISidebar({
    super.key,
    required this.messages,
    required this.controller,
    required this.onAsk,
    this.isLoading = false,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF667eea).withValues(alpha: 0.1),
            border: const Border(
              bottom: BorderSide(color: Colors.grey, width: 1),
            ),
          ),
          child: const Row(
            children: [
              Icon(Icons.smart_toy, color: Color(0xFF667eea)),
              SizedBox(width: 8),
              Text(
                'AI 도우미',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: messages.length + (isLoading ? 1 : 0),
            itemBuilder: (context, index) {
              // 로딩 중일 때 마지막에 로딩 인디케이터 표시
              if (isLoading && index == messages.length) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: const Color(0xFF667eea).withValues(alpha: 0.3),
                      ),
                    ),
                    child: const Row(
                      children: [
                        SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(
                              Color(0xFF667eea),
                            ),
                          ),
                        ),
                        SizedBox(width: 12),
                        Text(
                          'AI가 답변을 생성하고 있습니다...',
                          style: TextStyle(
                            fontSize: 14,
                            color: Color(0xFF667eea),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }
              
              final message = messages[index];
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: message.isUser ? Colors.grey[200] : Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: message.isUser
                          ? Colors.transparent
                          : const Color(0xFF667eea).withValues(alpha: 0.3),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        message.isUser ? '나' : 'AI',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: message.isUser
                              ? Colors.grey[700]
                              : const Color(0xFF667eea),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        message.content,
                        style: const TextStyle(fontSize: 14),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            border: Border(
              top: BorderSide(color: Colors.grey, width: 1),
            ),
          ),
          child: Column(
            children: [
              TextField(
                controller: controller,
                maxLines: 3,
                decoration: InputDecoration(
                  hintText: 'AI에게 질문하세요...',
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  contentPadding: const EdgeInsets.all(12),
                ),
              ),
              const SizedBox(height: 8),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: isLoading ? null : onAsk,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF667eea),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                    disabledBackgroundColor: Colors.grey[300],
                  ),
                  child: isLoading
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(
                              Colors.white,
                            ),
                          ),
                        )
                      : const Text('질문하기'),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

