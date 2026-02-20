// User 모델
class User {
    constructor(name, university, major) {
        this.name = name;
        this.university = university;
        this.major = major;
    }

    get initials() {
        return this.name.length > 0 ? this.name[0].toUpperCase() : 'U';
    }

    toJson() {
        return {
            name: this.name,
            university: this.university,
            major: this.major
        };
    }

    static fromJson(json) {
        return new User(
            json.name || '',
            json.university || '',
            json.major || ''
        );
    }
}

// Team 모델
class Team {
    constructor(id, name, purpose, template, members, createdAt, icon, imageUrl, groupId) {
        this.id = id;
        this.name = name;
        this.purpose = purpose;
        this.template = template;
        this.members = members || [];
        this.createdAt = createdAt || new Date();
        this.icon = icon || '👥';
        this.imageUrl = imageUrl || null;
        this.groupId = groupId || null; // 그룹 ID
    }

    get purposeText() {
        const purposes = {
            'study': '공부',
            'hobby': '취미생활',
            'project': '프로젝트',
            'other': '기타'
        };
        return purposes[this.purpose] || '기타';
    }

    get templateText() {
        const templates = {
            'ai': 'AI 기반 틀',
            'blank': '빈 문서',
            'study': '시험 공부'
        };
        return templates[this.template] || '빈 문서';
    }

    toJson() {
        return {
            id: this.id,
            name: this.name,
            purpose: this.purpose,
            template: this.template,
            members: this.members.map(m => m.toJson()),
            createdAt: this.createdAt.toISOString(),
            icon: this.icon,
            imageUrl: this.imageUrl,
            groupId: this.groupId
        };
    }

    static fromJson(json) {
        return new Team(
            json.id || '',
            json.name || '',
            json.purpose || 'study',
            json.template || 'blank',
            (json.members || []).map(m => User.fromJson(m)),
            json.createdAt ? new Date(json.createdAt) : new Date(),
            json.icon || '👥',
            json.imageUrl || null,
            json.groupId || null
        );
    }
}

// ChatMessage 모델
class ChatMessage {
    constructor(id, sender, content, timestamp) {
        this.id = id;
        this.sender = sender;
        this.content = content;
        this.timestamp = timestamp || new Date();
    }

    toJson() {
        return {
            id: this.id,
            sender: this.sender.toJson(),
            content: this.content,
            timestamp: this.timestamp.toISOString()
        };
    }

    static fromJson(json) {
        return new ChatMessage(
            json.id || '',
            User.fromJson(json.sender || {}),
            json.content || '',
            json.timestamp ? new Date(json.timestamp) : new Date()
        );
    }
}

// AIMessage 모델
class AIMessage {
    constructor(id, isUser, content, timestamp) {
        this.id = id;
        this.isUser = isUser;
        this.content = content;
        this.timestamp = timestamp || new Date();
    }

    toJson() {
        return {
            id: this.id,
            isUser: this.isUser,
            content: this.content,
            timestamp: this.timestamp.toISOString()
        };
    }

    static fromJson(json) {
        return new AIMessage(
            json.id || '',
            json.isUser || false,
            json.content || '',
            json.timestamp ? new Date(json.timestamp) : new Date()
        );
    }
}

// Friend 모델
class Friend {
    constructor(user, addedAt) {
        this.user = user;
        this.addedAt = addedAt || new Date();
    }

    toJson() {
        return {
            user: this.user.toJson(),
            addedAt: this.addedAt.toISOString()
        };
    }

    static fromJson(json) {
        return new Friend(
            User.fromJson(json.user || {}),
            json.addedAt ? new Date(json.addedAt) : new Date()
        );
    }
}

// TeamGroup 모델 (팀 그룹화)
class TeamGroup {
    constructor(id, name, icon, teamIds, createdAt) {
        this.id = id;
        this.name = name;
        this.icon = icon || '📁';
        this.teamIds = teamIds || [];
        this.createdAt = createdAt || new Date();
    }

    toJson() {
        return {
            id: this.id,
            name: this.name,
            icon: this.icon,
            teamIds: this.teamIds,
            createdAt: this.createdAt.toISOString()
        };
    }

    static fromJson(json) {
        return new TeamGroup(
            json.id || '',
            json.name || '',
            json.icon || '📁',
            json.teamIds || [],
            json.createdAt ? new Date(json.createdAt) : new Date()
        );
    }
}

// CommunityPost 모델
class CommunityPost {
    constructor(id, author, title, content, category, likes, comments, createdAt) {
        this.id = id;
        this.author = author;
        this.title = title;
        this.content = content;
        this.category = category || 'general';
        this.likes = likes || 0;
        this.comments = comments || [];
        this.createdAt = createdAt || new Date();
    }

    toJson() {
        return {
            id: this.id,
            author: this.author.toJson(),
            title: this.title,
            content: this.content,
            category: this.category,
            likes: this.likes,
            comments: this.comments,
            createdAt: this.createdAt.toISOString()
        };
    }

    static fromJson(json) {
        return new CommunityPost(
            json.id || '',
            User.fromJson(json.author || {}),
            json.title || '',
            json.content || '',
            json.category || 'general',
            json.likes || 0,
            json.comments || [],
            json.createdAt ? new Date(json.createdAt) : new Date()
        );
    }
}

// Activity 모델 (대외활동/광고)
class Activity {
    constructor(id, title, description, type, link, imageUrl, createdAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.type = type; // 'activity', 'ad', 'event'
        this.link = link;
        this.imageUrl = imageUrl;
        this.createdAt = createdAt || new Date();
    }

    toJson() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            type: this.type,
            link: this.link,
            imageUrl: this.imageUrl,
            createdAt: this.createdAt.toISOString()
        };
    }

    static fromJson(json) {
        return new Activity(
            json.id || '',
            json.title || '',
            json.description || '',
            json.type || 'activity',
            json.link || '',
            json.imageUrl || '',
            json.createdAt ? new Date(json.createdAt) : new Date()
        );
    }
}

