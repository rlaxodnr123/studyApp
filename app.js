// 메인 앱 클래스
const app = {
    currentUser: null,
    teams: [],
    currentTeam: null,
    showSidebar: false,
    selectedSidebarIndex: 0,
    chatMessages: [],
    aiMessages: [],
    isAILoading: false,
    friends: [],
    teamGroups: [],
    communityPosts: [],
    activities: [],
    friendChats: {}, // {friendId: [messages]}
    currentFriendChat: null,
    selectedTeamIcon: '👥',
    selectedTeamImage: null,
    notifications: [],

    init() {
        // 로그인 폼 이벤트
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // 팀 생성 폼 이벤트
        document.getElementById('create-team-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreateTeam();
        });

        // 템플릿 선택 이벤트
        document.querySelectorAll('.template-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.template-option').forEach(o => o.classList.remove('active'));
                option.classList.add('active');
            });
        });

        // 채팅 입력 엔터 키
        document.getElementById('chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage();
            }
        });

        // 초기 AI 메시지 추가
        this.aiMessages.push(new AIMessage(
            '1',
            false,
            '안녕하세요! 공부에 도움이 필요하시면 언제든지 질문해주세요. 예를 들어 "이 문서를 요약해줘" 또는 "시험 문제 만들어줘" 같은 질문을 할 수 있습니다.',
            new Date()
        ));

        // 초기 채팅 메시지 추가
        this.chatMessages.push(new ChatMessage(
            '1',
            new User('시스템', '', ''),
            '팀에 오신 것을 환영합니다!',
            new Date()
        ));
    },

    handleLogin() {
        const name = document.getElementById('name').value.trim();
        const university = document.getElementById('university').value.trim();
        const major = document.getElementById('major').value.trim();

        if (!name || !university || !major) {
            alert('모든 필드를 입력해주세요.');
            return;
        }

        this.currentUser = new User(name, university, major);
        this.initSampleData();
        this.showHome();
    },

    initSampleData() {
        // 샘플 대외활동 데이터
        this.activities = [
            new Activity('1', '2025 대학생 창업 아이디어 공모전', '창업에 관심있는 대학생들을 위한 공모전입니다.', 'activity', '#', '', new Date()),
            new Activity('2', '인턴십 프로그램 모집', '여름 인턴십 프로그램 참가자를 모집합니다.', 'activity', '#', '', new Date()),
            new Activity('3', '학생들을 위한 특별 할인', '다양한 서비스 이용 시 학생 할인 혜택을 받으세요.', 'ad', '#', '', new Date())
        ];

        // 샘플 커뮤니티 게시글
        this.communityPosts = [
            new CommunityPost('1', new User('김학생', '서울대', '컴퓨터공학과'), '같이 공부할 사람 구해요!', '같이 시험 공부할 분들 모집합니다.', 'study', 5, [], new Date()),
            new CommunityPost('2', new User('이학생', '연세대', '경영학과'), '프로젝트 팀원 모집', '웹 개발 프로젝트 팀원을 찾고 있습니다.', 'project', 3, [], new Date())
        ];
    },

    showHome() {
        this.hideAllScreens();
        document.getElementById('home-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'flex';
        this.updateNavActive('home');
        this.renderHome();
    },

    showDashboard() {
        this.hideAllScreens();
        document.getElementById('dashboard-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'none';

        // 사용자 정보 표시
        const avatar = document.getElementById('user-avatar');
        avatar.textContent = this.currentUser.initials;
        document.getElementById('user-name').textContent = this.currentUser.name;
        document.getElementById('user-info').textContent = `${this.currentUser.university} ${this.currentUser.major}`;

        // 팀 목록 표시
        this.renderTeams();

        // 팀 생성 버튼 이벤트
        document.getElementById('create-team-btn').onclick = () => {
            this.showCreateTeamScreen();
        };
    },

    renderHome() {
        this.renderActivities();
        this.renderTeamsHome();
        this.renderFriendsHome();
        this.updateNotificationCount();
    },

    renderActivities() {
        const container = document.getElementById('activities-list');
        container.innerHTML = this.activities.map(activity => `
            <div class="activity-card" onclick="app.openActivity('${activity.id}')">
                <div class="activity-icon">${activity.type === 'activity' ? '🎯' : '📢'}</div>
                <div class="activity-info">
                    <div class="activity-title">${this.escapeHtml(activity.title)}</div>
                    <div class="activity-description">${this.escapeHtml(activity.description)}</div>
                </div>
            </div>
        `).join('');
    },

    renderTeamsHome() {
        const container = document.getElementById('teams-container');
        const emptyState = document.getElementById('empty-teams');
        const teamsList = document.getElementById('teams-list');

        if (this.teams.length === 0) {
            emptyState.style.display = 'block';
            teamsList.innerHTML = '';
        } else {
            emptyState.style.display = 'none';
            // 그룹별로 팀 정리
            const groupedTeams = this.groupTeamsByGroup();
            teamsList.innerHTML = this.renderGroupedTeams(groupedTeams);
            
            // 팀 카드 클릭 이벤트
            teamsList.querySelectorAll('.team-card').forEach((card, index) => {
                const teamIndex = parseInt(card.dataset.teamIndex);
                card.addEventListener('click', () => {
                    this.showDocumentScreen(this.teams[teamIndex]);
                });
            });
        }
    },

    groupTeamsByGroup() {
        const grouped = { 'none': [] };
        this.teams.forEach((team, index) => {
            const groupId = team.groupId || 'none';
            if (!grouped[groupId]) {
                grouped[groupId] = [];
            }
            grouped[groupId].push({ team, index });
        });
        return grouped;
    },

    renderGroupedTeams(grouped) {
        let html = '';
        Object.keys(grouped).forEach(groupId => {
            if (groupId === 'none') {
                grouped[groupId].forEach(({ team, index }) => {
                    html += this.renderTeamCard(team, index);
                });
            } else {
                const group = this.teamGroups.find(g => g.id === groupId);
                if (group) {
                    html += `<div class="team-group-header">
                        <span>${group.icon} ${group.name}</span>
                        <button onclick="app.toggleGroup('${groupId}')">▼</button>
                    </div>`;
                    html += `<div class="team-group-content" id="group-${groupId}">`;
                    grouped[groupId].forEach(({ team, index }) => {
                        html += this.renderTeamCard(team, index);
                    });
                    html += '</div>';
                }
            }
        });
        return html;
    },

    renderTeamCard(team, index) {
        const iconHtml = team.imageUrl 
            ? `<img src="${team.imageUrl}" class="team-icon-image" alt="${team.name}">`
            : `<div class="team-icon">${team.icon}</div>`;
        
        return `
            <div class="team-card" data-team-index="${index}">
                ${iconHtml}
                <div class="team-info">
                    <div class="team-name">${this.escapeHtml(team.name)}</div>
                    <div class="team-details">목적: ${team.purposeText} | 멤버: ${team.members.length}명</div>
                </div>
            </div>
        `;
    },

    renderFriendsHome() {
        const container = document.getElementById('friends-container');
        const emptyState = document.getElementById('empty-friends');
        const friendsList = document.getElementById('friends-list');

        if (this.friends.length === 0) {
            emptyState.style.display = 'block';
            friendsList.innerHTML = '';
        } else {
            emptyState.style.display = 'none';
            friendsList.innerHTML = this.friends.slice(0, 5).map(friend => `
                <div class="friend-card-small" onclick="app.startFriendChat('${friend.user.name}')">
                    <div class="friend-avatar">${friend.user.initials}</div>
                    <div class="friend-name">${this.escapeHtml(friend.user.name)}</div>
                </div>
            `).join('');
        }
    },

    showCreateTeamScreen() {
        this.hideAllScreens();
        document.getElementById('create-team-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'none';
        this.selectedTeamIcon = '👥';
        this.selectedTeamImage = null;
        this.renderTeamIconPreview();
        this.renderGroupSelect();
        this.renderFriendInviteList();
        // 폼 초기화
        document.getElementById('create-team-form').reset();
        document.querySelectorAll('.template-option').forEach(o => o.classList.remove('active'));
        document.querySelector('.template-option[data-template="blank"]').classList.add('active');
    },

    renderTeamIconPreview() {
        const preview = document.getElementById('team-icon-preview');
        if (this.selectedTeamImage) {
            preview.innerHTML = `<img src="${this.selectedTeamImage}" style="width: 50px; height: 50px; border-radius: 10px;">`;
        } else {
            preview.textContent = this.selectedTeamIcon;
        }
    },

    selectTeamIcon(icon) {
        this.selectedTeamIcon = icon;
        this.selectedTeamImage = null;
        this.renderTeamIconPreview();
    },

    handleTeamImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.selectedTeamImage = e.target.result;
                this.selectedTeamIcon = null;
                this.renderTeamIconPreview();
            };
            reader.readAsDataURL(file);
        }
    },

    renderGroupSelect() {
        const select = document.getElementById('team-group');
        select.innerHTML = '<option value="">그룹 없음</option>';
        this.teamGroups.forEach(group => {
            const option = document.createElement('option');
            option.value = group.id;
            option.textContent = `${group.icon} ${group.name}`;
            select.appendChild(option);
        });
    },

    renderFriendInviteList() {
        const container = document.getElementById('friend-invite-list');
        if (this.friends.length === 0) {
            container.innerHTML = '<p style="color: #666; font-size: 14px;">친구가 없습니다. 먼저 친구를 추가해주세요.</p>';
            return;
        }
        container.innerHTML = this.friends.map(friend => `
            <label class="friend-checkbox">
                <input type="checkbox" value="${friend.user.name}" class="friend-invite-checkbox">
                <span>${friend.user.initials}</span>
                <span>${this.escapeHtml(friend.user.name)}</span>
            </label>
        `).join('');
    },

    handleCreateTeam() {
        const teamName = document.getElementById('team-name').value.trim();
        const purpose = document.getElementById('team-purpose').value;
        const template = document.querySelector('.template-option.active').dataset.template;
        const groupId = document.getElementById('team-group').value || null;

        if (!teamName) {
            alert('팀 이름을 입력해주세요.');
            return;
        }

        // 초대된 친구들 가져오기
        const invitedFriends = Array.from(document.querySelectorAll('.friend-invite-checkbox:checked'))
            .map(cb => this.friends.find(f => f.user.name === cb.value))
            .filter(f => f);

        const members = [this.currentUser];
        invitedFriends.forEach(friend => {
            members.push(friend.user);
        });

        const team = new Team(
            Date.now().toString(),
            teamName,
            purpose,
            template,
            members,
            new Date(),
            this.selectedTeamIcon,
            this.selectedTeamImage,
            groupId
        );

        this.teams.push(team);
        this.showHome();
    },

    showDocumentScreen(team) {
        this.currentTeam = team;
        this.hideAllScreens();
        document.getElementById('document-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'none';

        document.getElementById('document-team-name').textContent = team.name;
        this.renderDocument();
        this.renderSidebar();
    },

    renderDocument() {
        const content = document.getElementById('document-content');
        if (this.currentTeam.template === 'study') {
            content.innerHTML = `
                <h1>시험 공부 문서</h1>
                <p>이 문서는 시험 공부를 위한 템플릿입니다. 아래 표에 공부 내용을 정리하세요.</p>
                <table class="study-table">
                    <thead>
                        <tr>
                            <th>PPT 번호</th>
                            <th>1-15페이지</th>
                            <th>16-30페이지</th>
                            <th>31-45페이지</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>PPT 1</td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                        </tr>
                        <tr>
                            <td>PPT 2</td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                            <td><input type="text" placeholder="내용 입력..."></td>
                        </tr>
                    </tbody>
                </table>
            `;
        } else {
            content.innerHTML = `
                <h1>문서를 편집하세요</h1>
                <p>여기에 내용을 입력하거나 표를 추가할 수 있습니다.</p>
            `;
        }
    },

    renderTeams() {
        const container = document.getElementById('teams-container');
        const emptyState = document.getElementById('empty-teams');
        const teamsList = document.getElementById('teams-list');

        if (this.teams.length === 0) {
            emptyState.style.display = 'block';
            teamsList.innerHTML = '';
        } else {
            emptyState.style.display = 'none';
            teamsList.innerHTML = this.teams.map((team, index) => {
                const iconHtml = team.imageUrl 
                    ? `<img src="${team.imageUrl}" class="team-icon-image" alt="${team.name}">`
                    : `<div class="team-icon">${team.icon || '👥'}</div>`;
                return `
                    <div class="team-card" data-team-index="${index}">
                        ${iconHtml}
                        <div class="team-info">
                            <div class="team-name">${this.escapeHtml(team.name)}</div>
                            <div class="team-details">목적: ${team.purposeText} | 멤버: ${team.members.length}명</div>
                        </div>
                    </div>
                `;
            }).join('');

            // 팀 카드 클릭 이벤트 추가
            teamsList.querySelectorAll('.team-card').forEach((card, index) => {
                card.addEventListener('click', () => {
                    this.showDocumentScreen(this.teams[index]);
                });
            });
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    toggleSidebar(index) {
        const sidebar = document.getElementById('sidebar');
        const btn = index === 0 ? document.getElementById('chat-btn') : document.getElementById('ai-btn');

        if (this.showSidebar && this.selectedSidebarIndex === index) {
            this.showSidebar = false;
            sidebar.classList.remove('open');
            btn.classList.remove('active');
        } else {
            this.showSidebar = true;
            this.selectedSidebarIndex = index;
            sidebar.classList.add('open');
            this.switchSidebarTab(index);
            document.querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        }
        this.renderSidebar();
    },

    switchSidebarTab(index) {
        this.selectedSidebarIndex = index;
        document.querySelectorAll('.sidebar-tab').forEach((tab, i) => {
            tab.classList.toggle('active', i === index);
        });
        document.querySelectorAll('.sidebar-tab-content').forEach((content, i) => {
            content.classList.toggle('active', i === index);
        });
        this.renderSidebar();
    },

    renderSidebar() {
        // 채팅 메시지 렌더링
        const chatMessages = document.getElementById('chat-messages');
        chatMessages.innerHTML = this.chatMessages.map(msg => {
            const isCurrentUser = msg.sender.name === this.currentUser.name;
            return `
                <div class="message ${isCurrentUser ? 'user-message' : ''}">
                    ${!isCurrentUser ? `<div class="message-avatar">${msg.sender.initials}</div>` : ''}
                    <div class="message-content">
                        ${!isCurrentUser ? `<div class="message-sender">${msg.sender.name}</div>` : ''}
                        <div class="message-text">${msg.content}</div>
                    </div>
                    ${isCurrentUser ? `<div class="message-avatar">${this.currentUser.initials}</div>` : ''}
                </div>
            `;
        }).join('');

        // AI 메시지 렌더링
        const aiMessages = document.getElementById('ai-messages');
        let aiHtml = this.aiMessages.map(msg => `
            <div class="message ${msg.isUser ? 'user-message' : ''}">
                <div class="message-content">
                    <div class="message-sender">${msg.isUser ? '나' : 'AI'}</div>
                    <div class="message-text">${msg.content}</div>
                </div>
            </div>
        `).join('');

        if (this.isAILoading) {
            aiHtml += `
                <div class="loading-indicator">
                    <div class="spinner"></div>
                    <span>AI가 답변을 생성하고 있습니다...</span>
                </div>
            `;
        }
        aiMessages.innerHTML = aiHtml;

        // 팀원 목록 렌더링
        const membersList = document.getElementById('members-list');
        membersList.innerHTML = this.currentTeam ? this.currentTeam.members.map(member => `
            <div class="member-card">
                <div class="member-avatar">${member.initials}</div>
                <div class="member-info">
                    <div class="member-name">${member.name}</div>
                    <div class="member-details">${member.university} ${member.major}</div>
                </div>
            </div>
        `).join('') : '';

        // 스크롤을 맨 아래로
        chatMessages.scrollTop = chatMessages.scrollHeight;
        aiMessages.scrollTop = aiMessages.scrollHeight;
    },

    sendChatMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();

        if (!message) return;

        this.chatMessages.push(new ChatMessage(
            Date.now().toString(),
            this.currentUser,
            message,
            new Date()
        ));

        input.value = '';
        this.renderSidebar();
    },

    async askAI() {
        const input = document.getElementById('ai-input');
        const question = input.value.trim();

        if (!question) return;

        // 사용자 메시지 추가
        this.aiMessages.push(new AIMessage(
            Date.now().toString(),
            true,
            question,
            new Date()
        ));

        input.value = '';
        this.isAILoading = true;
        this.renderSidebar();

        try {
            const response = await AIService.askAI(question);
            this.aiMessages.push(new AIMessage(
                Date.now().toString(),
                false,
                response,
                new Date()
            ));
        } catch (e) {
            this.aiMessages.push(new AIMessage(
                Date.now().toString(),
                false,
                '죄송합니다. AI 서비스에 연결하는 중 오류가 발생했습니다. 나중에 다시 시도해주세요.',
                new Date()
            ));
        }

        this.isAILoading = false;
        this.renderSidebar();
    },

    insertTable() {
        alert('표 삽입 기능 (구현 예정)');
    },

    insertSubDocument() {
        alert('하위 문서 추가 기능 (구현 예정)');
    },

    // 커뮤니티 기능
    showCommunity() {
        this.hideAllScreens();
        document.getElementById('community-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'flex';
        this.updateNavActive('community');
        this.renderCommunityPosts();
    },

    switchCommunityTab(category) {
        document.querySelectorAll('.community-tab').forEach(tab => tab.classList.remove('active'));
        event.target.classList.add('active');
        this.renderCommunityPosts(category);
    },

    renderCommunityPosts(category = 'all') {
        const container = document.getElementById('community-posts');
        let posts = this.communityPosts;
        if (category !== 'all') {
            posts = posts.filter(p => p.category === category);
        }
        container.innerHTML = posts.map(post => `
            <div class="community-post-card">
                <div class="post-header">
                    <div class="post-author">
                        <div class="post-avatar">${post.author.initials}</div>
                        <div>
                            <div class="post-author-name">${this.escapeHtml(post.author.name)}</div>
                            <div class="post-time">${this.formatDate(post.createdAt)}</div>
                        </div>
                    </div>
                </div>
                <div class="post-title">${this.escapeHtml(post.title)}</div>
                <div class="post-content">${this.escapeHtml(post.content)}</div>
                <div class="post-footer">
                    <button class="post-action" onclick="app.likePost('${post.id}')">👍 ${post.likes}</button>
                    <button class="post-action" onclick="app.commentPost('${post.id}')">💬 댓글</button>
                </div>
            </div>
        `).join('');
    },

    showCreatePostModal() {
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <h2>게시글 작성</h2>
            <form id="create-post-form">
                <div class="form-group">
                    <label>제목</label>
                    <input type="text" id="post-title" required>
                </div>
                <div class="form-group">
                    <label>카테고리</label>
                    <select id="post-category">
                        <option value="study">공부</option>
                        <option value="hobby">취미</option>
                        <option value="project">프로젝트</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>내용</label>
                    <textarea id="post-content" rows="5" required></textarea>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()">취소</button>
                    <button type="submit" class="btn btn-primary">작성</button>
                </div>
            </form>
        `;
        document.getElementById('modal-overlay').style.display = 'flex';
        document.getElementById('create-post-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreatePost();
        });
    },

    handleCreatePost() {
        const title = document.getElementById('post-title').value.trim();
        const content = document.getElementById('post-content').value.trim();
        const category = document.getElementById('post-category').value;

        if (!title || !content) {
            alert('제목과 내용을 입력해주세요.');
            return;
        }

        const post = new CommunityPost(
            Date.now().toString(),
            this.currentUser,
            title,
            content,
            category,
            0,
            [],
            new Date()
        );

        this.communityPosts.unshift(post);
        this.closeModal();
        this.renderCommunityPosts();
    },

    likePost(postId) {
        const post = this.communityPosts.find(p => p.id === postId);
        if (post) {
            post.likes++;
            this.renderCommunityPosts();
        }
    },

    commentPost(postId) {
        const comment = prompt('댓글을 입력하세요:');
        if (comment) {
            const post = this.communityPosts.find(p => p.id === postId);
            if (post) {
                post.comments.push({
                    author: this.currentUser.name,
                    content: comment,
                    timestamp: new Date()
                });
                this.renderCommunityPosts();
            }
        }
    },

    // 친구 기능
    showFriendsScreen() {
        this.hideAllScreens();
        document.getElementById('friends-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'flex';
        this.updateNavActive('chat');
        this.renderFriendsFull();
    },

    renderFriendsFull() {
        const container = document.getElementById('friends-full-list');
        if (this.friends.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>아직 친구가 없습니다.</p></div>';
            return;
        }
        container.innerHTML = this.friends.map(friend => `
            <div class="friend-card-full" onclick="app.startFriendChat('${friend.user.name}')">
                <div class="friend-avatar">${friend.user.initials}</div>
                <div class="friend-info">
                    <div class="friend-name">${this.escapeHtml(friend.user.name)}</div>
                    <div class="friend-details">${this.escapeHtml(friend.user.university)} ${this.escapeHtml(friend.user.major)}</div>
                </div>
                <button class="friend-chat-btn" onclick="event.stopPropagation(); app.startFriendChat('${friend.user.name}')">💬</button>
            </div>
        `).join('');
    },

    showAddFriendModal() {
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <h2>친구 추가</h2>
            <form id="add-friend-form">
                <div class="form-group">
                    <label>이름</label>
                    <input type="text" id="friend-name" required>
                </div>
                <div class="form-group">
                    <label>대학교</label>
                    <input type="text" id="friend-university" required>
                </div>
                <div class="form-group">
                    <label>학과</label>
                    <input type="text" id="friend-major" required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()">취소</button>
                    <button type="submit" class="btn btn-primary">추가</button>
                </div>
            </form>
        `;
        document.getElementById('modal-overlay').style.display = 'flex';
        document.getElementById('add-friend-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddFriend();
        });
    },

    handleAddFriend() {
        const name = document.getElementById('friend-name').value.trim();
        const university = document.getElementById('friend-university').value.trim();
        const major = document.getElementById('friend-major').value.trim();

        if (!name || !university || !major) {
            alert('모든 필드를 입력해주세요.');
            return;
        }

        const friend = new Friend(
            new User(name, university, major),
            new Date()
        );

        this.friends.push(friend);
        if (!this.friendChats[friend.user.name]) {
            this.friendChats[friend.user.name] = [];
        }
        this.closeModal();
        this.renderFriendsFull();
        this.renderFriendsHome();
    },

    startFriendChat(friendName) {
        this.currentFriendChat = friendName;
        if (!this.friendChats[friendName]) {
            this.friendChats[friendName] = [];
        }
        this.hideAllScreens();
        document.getElementById('friend-chat-screen').classList.add('active');
        document.getElementById('bottom-nav').style.display = 'none';
        document.getElementById('friend-chat-name').textContent = friendName;
        this.renderFriendChat();
        
        // 엔터 키 이벤트
        document.getElementById('friend-chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendFriendMessage();
            }
        });
    },

    renderFriendChat() {
        const container = document.getElementById('friend-chat-messages');
        const messages = this.friendChats[this.currentFriendChat] || [];
        container.innerHTML = messages.map(msg => `
            <div class="message ${msg.isCurrentUser ? 'user-message' : ''}">
                <div class="message-content">
                    <div class="message-text">${this.escapeHtml(msg.content)}</div>
                </div>
            </div>
        `).join('');
        container.scrollTop = container.scrollHeight;
    },

    sendFriendMessage() {
        const input = document.getElementById('friend-chat-input');
        const message = input.value.trim();
        if (!message) return;

        const friend = this.friends.find(f => f.user.name === this.currentFriendChat);
        if (!friend) return;

        this.friendChats[this.currentFriendChat].push({
            content: message,
            isCurrentUser: true,
            timestamp: new Date()
        });

        input.value = '';
        this.renderFriendChat();
    },

    // 그룹 기능
    showCreateGroupModal() {
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <h2>새 그룹 만들기</h2>
            <form id="create-group-form">
                <div class="form-group">
                    <label>그룹 이름</label>
                    <input type="text" id="group-name" required>
                </div>
                <div class="form-group">
                    <label>아이콘</label>
                    <div class="icon-options">
                        <button type="button" class="icon-option-btn" onclick="app.selectGroupIcon('📁')">📁</button>
                        <button type="button" class="icon-option-btn" onclick="app.selectGroupIcon('🏫')">🏫</button>
                        <button type="button" class="icon-option-btn" onclick="app.selectGroupIcon('🏠')">🏠</button>
                        <button type="button" class="icon-option-btn" onclick="app.selectGroupIcon('💼')">💼</button>
                    </div>
                    <div id="group-icon-preview" style="font-size: 24px; margin-top: 10px;">📁</div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()">취소</button>
                    <button type="submit" class="btn btn-primary">만들기</button>
                </div>
            </form>
        `;
        document.getElementById('modal-overlay').style.display = 'flex';
        this.selectedGroupIcon = '📁';
        document.getElementById('create-group-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreateGroup();
        });
    },

    selectGroupIcon(icon) {
        this.selectedGroupIcon = icon;
        document.getElementById('group-icon-preview').textContent = icon;
    },

    handleCreateGroup() {
        const name = document.getElementById('group-name').value.trim();
        if (!name) {
            alert('그룹 이름을 입력해주세요.');
            return;
        }

        const group = new TeamGroup(
            Date.now().toString(),
            name,
            this.selectedGroupIcon,
            [],
            new Date()
        );

        this.teamGroups.push(group);
        this.closeModal();
        this.renderGroupSelect();
    },

    toggleGroup(groupId) {
        const content = document.getElementById(`group-${groupId}`);
        if (content) {
            content.style.display = content.style.display === 'none' ? 'block' : 'none';
        }
    },

    // 기타 유틸리티
    toggleSearch() {
        const searchBar = document.getElementById('search-bar');
        searchBar.style.display = searchBar.style.display === 'none' ? 'flex' : 'none';
    },

    performSearch() {
        const query = document.getElementById('search-input').value.trim();
        alert(`검색 기능: "${query}" (구현 예정)`);
    },

    showNotifications() {
        alert(`알림 ${this.notifications.length}개 (구현 예정)`);
    },

    updateNotificationCount() {
        const badge = document.getElementById('notification-count');
        if (this.notifications.length > 0) {
            badge.textContent = this.notifications.length;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    },

    toggleSection(section) {
        const content = document.getElementById(`${section}-section`);
        const toggle = event.target;
        if (content.style.display === 'none') {
            content.style.display = 'block';
            toggle.textContent = '▼';
        } else {
            content.style.display = 'none';
            toggle.textContent = '▶';
        }
    },

    updateNavActive(active) {
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        const navItems = document.querySelectorAll('.nav-item');
        const navMap = { 'home': 0, 'create': 1, 'community': 2, 'chat': 3 };
        if (navMap[active] !== undefined) {
            navItems[navMap[active]].classList.add('active');
        }
    },

    closeModal() {
        document.getElementById('modal-overlay').style.display = 'none';
    },

    openActivity(id) {
        const activity = this.activities.find(a => a.id === id);
        if (activity && activity.link) {
            window.open(activity.link, '_blank');
        }
    },

    formatDate(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return '방금 전';
        if (minutes < 60) return `${minutes}분 전`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}시간 전`;
        const days = Math.floor(hours / 24);
        return `${days}일 전`;
    },

    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
    }
};

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

