import 'user.dart';

enum TeamPurpose { study, hobby, project, other }
enum TeamTemplate { ai, blank, study }

class Team {
  final String id;
  final String name;
  final TeamPurpose purpose;
  final TeamTemplate template;
  final List<User> members;
  final DateTime createdAt;

  Team({
    required this.id,
    required this.name,
    required this.purpose,
    required this.template,
    required this.members,
    required this.createdAt,
  });

  String get purposeText {
    switch (purpose) {
      case TeamPurpose.study:
        return '공부';
      case TeamPurpose.hobby:
        return '취미생활';
      case TeamPurpose.project:
        return '프로젝트';
      case TeamPurpose.other:
        return '기타';
    }
  }

  String get templateText {
    switch (template) {
      case TeamTemplate.ai:
        return 'AI 기반 틀';
      case TeamTemplate.blank:
        return '빈 문서';
      case TeamTemplate.study:
        return '시험 공부';
    }
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'purpose': purpose.index,
      'template': template.index,
      'members': members.map((m) => m.toJson()).toList(),
      'createdAt': createdAt.toIso8601String(),
    };
  }

  factory Team.fromJson(Map<String, dynamic> json) {
    return Team(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      purpose: TeamPurpose.values[json['purpose'] ?? 0],
      template: TeamTemplate.values[json['template'] ?? 0],
      members: (json['members'] as List?)
              ?.map((m) => User.fromJson(m))
              .toList() ??
          [],
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
    );
  }
}

