import 'package:flutter/material.dart';
import '../models/user.dart';
import '../models/team.dart';
import '../models/message.dart';
import '../widgets/chat_sidebar.dart';
import '../widgets/ai_sidebar.dart';
import '../widgets/members_sidebar.dart';
import '../services/ai_service.dart';

class DocumentEditorScreen extends StatefulWidget {
  final Team team;
  final User user;

  const DocumentEditorScreen({
    super.key,
    required this.team,
    required this.user,
  });

  @override
  State<DocumentEditorScreen> createState() => _DocumentEditorScreenState();
}

class _DocumentEditorScreenState extends State<DocumentEditorScreen> {
  bool _showSidebar = false;
  int _selectedSidebarIndex = 0;
  bool _isAILoading = false;
  final List<ChatMessage> _chatMessages = [];
  final List<AIMessage> _aiMessages = [];
  final TextEditingController _chatController = TextEditingController();
  final TextEditingController _aiController = TextEditingController();

  @override
  void initState() {
    super.initState();
    // 초기 시스템 메시지
    _chatMessages.add(ChatMessage(
      id: '1',
      sender: User(name: '시스템', university: '', major: ''),
      content: '팀에 오신 것을 환영합니다!',
      timestamp: DateTime.now(),
    ));
    _aiMessages.add(AIMessage(
      id: '1',
      isUser: false,
      content:
          '안녕하세요! 공부에 도움이 필요하시면 언제든지 질문해주세요. 예를 들어 "이 문서를 요약해줘" 또는 "시험 문제 만들어줘" 같은 질문을 할 수 있습니다.',
      timestamp: DateTime.now(),
    ));
  }

  @override
  void dispose() {
    _chatController.dispose();
    _aiController.dispose();
    super.dispose();
  }

  void _sendChatMessage() {
    if (_chatController.text.trim().isEmpty) return;

    setState(() {
      _chatMessages.add(ChatMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        sender: widget.user,
        content: _chatController.text.trim(),
        timestamp: DateTime.now(),
      ));
    });
    _chatController.clear();
  }

  Future<void> _askAI() async {
    if (_aiController.text.trim().isEmpty) return;

    final question = _aiController.text.trim();
    
    // 사용자 메시지 추가
    setState(() {
      _aiMessages.add(AIMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        isUser: true,
        content: question,
        timestamp: DateTime.now(),
      ));
      _isAILoading = true;
    });
    
    _aiController.clear();

    try {
      // 실제 AI API 호출
      final response = await AIService.askAI(question);
      
      setState(() {
        _aiMessages.add(AIMessage(
          id: DateTime.now().millisecondsSinceEpoch.toString(),
          isUser: false,
          content: response,
          timestamp: DateTime.now(),
        ));
        _isAILoading = false;
      });
    } catch (e) {
      setState(() {
        _aiMessages.add(AIMessage(
          id: DateTime.now().millisecondsSinceEpoch.toString(),
          isUser: false,
          content: '죄송합니다. AI 서비스에 연결하는 중 오류가 발생했습니다. 나중에 다시 시도해주세요.',
          timestamp: DateTime.now(),
        ));
        _isAILoading = false;
      });
    }
  }

  void _insertTable() {
    // 표 삽입 기능은 실제 구현 시 더 복잡한 에디터 위젯 필요
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('표 삽입 기능 (구현 예정)')),
    );
  }

  void _insertSubDocument() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('하위 문서 추가 기능 (구현 예정)')),
    );
  }

  void _toggleSidebar(int index) {
    setState(() {
      if (_showSidebar && _selectedSidebarIndex == index) {
        // 같은 탭을 다시 클릭하면 닫기
        _showSidebar = false;
      } else {
        // 다른 탭을 클릭하거나 처음 열 때
        _showSidebar = true;
        _selectedSidebarIndex = index;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          widget.team.name,
          style: const TextStyle(
            color: Color(0xFF333333),
            fontWeight: FontWeight.w600,
          ),
        ),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF333333),
        elevation: 1,
        shadowColor: Colors.black.withValues(alpha: 0.1),
        actions: [
          IconButton(
            icon: Stack(
              children: [
                Icon(
                  Icons.chat,
                  color: _showSidebar && _selectedSidebarIndex == 0
                      ? const Color(0xFF667eea)
                      : const Color(0xFF666666),
                ),
                if (_showSidebar && _selectedSidebarIndex == 0)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: Color(0xFF667eea),
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: () => _toggleSidebar(0),
            tooltip: '채팅',
          ),
          IconButton(
            icon: Stack(
              children: [
                Icon(
                  Icons.smart_toy,
                  color: _showSidebar && _selectedSidebarIndex == 1
                      ? const Color(0xFF667eea)
                      : const Color(0xFF666666),
                ),
                if (_showSidebar && _selectedSidebarIndex == 1)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: Color(0xFF667eea),
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: () => _toggleSidebar(1),
            tooltip: 'AI 도우미',
          ),
          IconButton(
            icon: const Icon(
              Icons.table_chart,
              color: Color(0xFF666666),
            ),
            onPressed: _insertTable,
            tooltip: '표 삽입',
          ),
          IconButton(
            icon: const Icon(
              Icons.insert_drive_file,
              color: Color(0xFF666666),
            ),
            onPressed: _insertSubDocument,
            tooltip: '하위 문서',
          ),
        ],
      ),
      body: Row(
        children: [
          // 메인 에디터 영역
          Expanded(
            child: Container(
              color: Colors.white,
              padding: const EdgeInsets.all(24),
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (widget.team.template == TeamTemplate.study) ...[
                      const Text(
                        '시험 공부 문서',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        '이 문서는 시험 공부를 위한 템플릿입니다. 아래 표에 공부 내용을 정리하세요.',
                      ),
                      const SizedBox(height: 24),
                      _buildStudyTable(),
                    ] else ...[
                      const Text(
                        '문서를 편집하세요',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        '여기에 내용을 입력하거나 표를 추가할 수 있습니다.',
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
          // 사이드바 (애니메이션)
          AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            curve: Curves.easeInOut,
            width: _showSidebar ? 320 : 0,
            decoration: BoxDecoration(
              color: Colors.grey[100],
              border: _showSidebar
                  ? const Border(
                      left: BorderSide(color: Colors.grey, width: 1),
                    )
                  : null,
            ),
            child: _showSidebar
                ? Column(
                    children: [
                      // 탭 버튼
                      Container(
                        decoration: const BoxDecoration(
                          border: Border(
                            bottom: BorderSide(color: Colors.grey, width: 1),
                          ),
                        ),
                        child: Row(
                          children: [
                            _buildSidebarTab(0, Icons.chat, '채팅'),
                            _buildSidebarTab(1, Icons.smart_toy, 'AI'),
                            _buildSidebarTab(2, Icons.people, '팀원'),
                          ],
                        ),
                      ),
                      // 탭 내용
                      Expanded(
                        child: IndexedStack(
                          index: _selectedSidebarIndex,
                          children: [
                            ChatSidebar(
                              messages: _chatMessages,
                              currentUser: widget.user,
                              controller: _chatController,
                              onSend: _sendChatMessage,
                            ),
                      AISidebar(
                        messages: _aiMessages,
                        controller: _aiController,
                        onAsk: _askAI,
                        isLoading: _isAILoading,
                      ),
                            MembersSidebar(team: widget.team),
                          ],
                        ),
                      ),
                    ],
                  )
                : const SizedBox.shrink(),
          ),
        ],
      ),
    );
  }

  Widget _buildSidebarTab(int index, IconData icon, String label) {
    final isSelected = _selectedSidebarIndex == index;
    return Expanded(
      child: InkWell(
        onTap: () {
          setState(() {
            _selectedSidebarIndex = index;
          });
        },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: isSelected ? Colors.white : Colors.transparent,
            border: isSelected
                ? const Border(
                    bottom: BorderSide(color: Color(0xFF667eea), width: 3),
                  )
                : null,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                color: isSelected ? const Color(0xFF667eea) : Colors.grey,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: isSelected ? const Color(0xFF667eea) : Colors.grey,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStudyTable() {
    return Table(
      border: TableBorder.all(color: Colors.grey[300]!),
      children: [
        const TableRow(
          decoration: BoxDecoration(
            color: Color(0xFF667eea),
          ),
          children: [
            Padding(
              padding: EdgeInsets.all(8.0),
              child: Text(
                'PPT 번호',
                style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            Padding(
              padding: EdgeInsets.all(8.0),
              child: Text(
                '1-15페이지',
                style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            Padding(
              padding: EdgeInsets.all(8.0),
              child: Text(
                '16-30페이지',
                style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            Padding(
              padding: EdgeInsets.all(8.0),
              child: Text(
                '31-45페이지',
                style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        ),
        TableRow(
          children: [
            const Padding(
              padding: EdgeInsets.all(8.0),
              child: Text('PPT 1'),
            ),
            _buildEditableCell(),
            _buildEditableCell(),
            _buildEditableCell(),
          ],
        ),
        TableRow(
          children: [
            const Padding(
              padding: EdgeInsets.all(8.0),
              child: Text('PPT 2'),
            ),
            _buildEditableCell(),
            _buildEditableCell(),
            _buildEditableCell(),
          ],
        ),
      ],
    );
  }

  Widget _buildEditableCell() {
    return Container(
      padding: const EdgeInsets.all(8.0),
      constraints: const BoxConstraints(minHeight: 50),
      child: TextField(
        maxLines: null,
        decoration: const InputDecoration(
          border: InputBorder.none,
          hintText: '내용 입력...',
          isDense: true,
        ),
      ),
    );
  }
}

