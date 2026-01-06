import 'package:flutter/material.dart';
import '../models/user.dart';
import '../models/team.dart';

class CreateTeamScreen extends StatefulWidget {
  final User user;

  const CreateTeamScreen({super.key, required this.user});

  @override
  State<CreateTeamScreen> createState() => _CreateTeamScreenState();
}

class _CreateTeamScreenState extends State<CreateTeamScreen> {
  final _formKey = GlobalKey<FormState>();
  final _teamNameController = TextEditingController();
  TeamPurpose _selectedPurpose = TeamPurpose.study;
  TeamTemplate _selectedTemplate = TeamTemplate.blank;

  @override
  void dispose() {
    _teamNameController.dispose();
    super.dispose();
  }

  void _createTeam() {
    if (_formKey.currentState!.validate()) {
      final team = Team(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        name: _teamNameController.text.trim(),
        purpose: _selectedPurpose,
        template: _selectedTemplate,
        members: [widget.user],
        createdAt: DateTime.now(),
      );

      Navigator.pop(context, team);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('새 팀 만들기'),
        backgroundColor: const Color(0xFF667eea),
        foregroundColor: Colors.white,
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF667eea), Color(0xFF764ba2)],
          ),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24.0),
            child: Card(
              elevation: 8,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      TextFormField(
                        controller: _teamNameController,
                        decoration: const InputDecoration(
                          labelText: '팀 이름',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.all(Radius.circular(8)),
                          ),
                          prefixIcon: Icon(Icons.group),
                        ),
                        validator: (value) {
                          if (value == null || value.trim().isEmpty) {
                            return '팀 이름을 입력해주세요';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 24),
                      const Text(
                        '목적',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 12),
                      DropdownButtonFormField<TeamPurpose>(
                        value: _selectedPurpose,
                        decoration: const InputDecoration(
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.all(Radius.circular(8)),
                          ),
                        ),
                        items: TeamPurpose.values.map((purpose) {
                          String text;
                          switch (purpose) {
                            case TeamPurpose.study:
                              text = '공부';
                              break;
                            case TeamPurpose.hobby:
                              text = '취미생활';
                              break;
                            case TeamPurpose.project:
                              text = '프로젝트';
                              break;
                            case TeamPurpose.other:
                              text = '기타';
                              break;
                          }
                          return DropdownMenuItem(
                            value: purpose,
                            child: Text(text),
                          );
                        }).toList(),
                        onChanged: (value) {
                          if (value != null) {
                            setState(() {
                              _selectedPurpose = value;
                            });
                          }
                        },
                      ),
                      const SizedBox(height: 24),
                      const Text(
                        '템플릿 선택',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: _buildTemplateOption(
                              TeamTemplate.ai,
                              '🤖',
                              'AI 기반 틀',
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: _buildTemplateOption(
                              TeamTemplate.blank,
                              '📄',
                              '빈 문서',
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: _buildTemplateOption(
                              TeamTemplate.study,
                              '📚',
                              '시험 공부',
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 32),
                      ElevatedButton(
                        onPressed: _createTeam,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF667eea),
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        child: const Text(
                          '만들기',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTemplateOption(
    TeamTemplate template,
    String emoji,
    String label,
  ) {
    final isSelected = _selectedTemplate == template;
    return GestureDetector(
      onTap: () {
        setState(() {
          _selectedTemplate = template;
        });
      },
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isSelected
              ? const Color(0xFF667eea).withValues(alpha: 0.1)
              : Colors.grey[100],
          border: Border.all(
            color: isSelected
                ? const Color(0xFF667eea)
                : Colors.grey[300]!,
            width: isSelected ? 2 : 1,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Text(
              emoji,
              style: const TextStyle(fontSize: 32),
            ),
            const SizedBox(height: 8),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                color: isSelected ? const Color(0xFF667eea) : Colors.black87,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

