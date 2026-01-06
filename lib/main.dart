import 'package:flutter/material.dart';
import 'screens/login_screen.dart';

void main() {
  runApp(const TeamStudyApp());
}

class TeamStudyApp extends StatelessWidget {
  const TeamStudyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '팀플',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        primaryColor: const Color(0xFF667eea),
        scaffoldBackgroundColor: const Color(0xFF667eea),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF667eea),
          secondary: const Color(0xFF764ba2),
        ),
        useMaterial3: true,
      ),
      home: const LoginScreen(),
    );
  }
}

