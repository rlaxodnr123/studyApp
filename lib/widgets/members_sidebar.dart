import 'package:flutter/material.dart';
import '../models/team.dart';

class MembersSidebar extends StatelessWidget {
  final Team team;

  const MembersSidebar({super.key, required this.team});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            border: Border(
              bottom: BorderSide(color: Colors.grey, width: 1),
            ),
          ),
          child: Row(
            children: [
              const Icon(Icons.people, color: Color(0xFF667eea)),
              const SizedBox(width: 8),
              Text(
                '팀원 목록 (${team.members.length})',
                style: const TextStyle(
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
            itemCount: team.members.length,
            itemBuilder: (context, index) {
              final member = team.members[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor: const Color(0xFF667eea),
                    child: Text(
                      member.initials,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  title: Text(
                    member.name,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  subtitle: Text('${member.university} ${member.major}'),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

