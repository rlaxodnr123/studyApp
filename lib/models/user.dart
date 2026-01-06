class User {
  final String name;
  final String university;
  final String major;

  User({
    required this.name,
    required this.university,
    required this.major,
  });

  String get initials => name.isNotEmpty ? name[0].toUpperCase() : 'U';

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'university': university,
      'major': major,
    };
  }

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      name: json['name'] ?? '',
      university: json['university'] ?? '',
      major: json['major'] ?? '',
    );
  }
}

