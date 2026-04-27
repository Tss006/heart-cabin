// chat.js - 悬浮 AI 聊天模块

let chatInput, sendChatBtn, chatHistory, chatSessionList, chatTitle, newChatBtn, aiChatBubble, aiChatWidget, closeAiChatBtn;
let petSelector = null;

// 在DOM加载完成后获取元素
function initChatElements() {
    chatInput = document.getElementById('chatInput');
    sendChatBtn = document.getElementById('sendChatBtn');
    chatHistory = document.getElementById('chatHistory');
    chatSessionList = document.getElementById('chatSessionList');
    chatTitle = document.getElementById('chatTitle');
    newChatBtn = document.getElementById('newChatBtn');
    aiChatBubble = document.getElementById('aiChatBubble');
    aiChatWidget = document.getElementById('aiChatWidget');
    closeAiChatBtn = document.getElementById('closeAiChatBtn');
    
    // 确保aiChatBubble存在后再获取petSelector
    if (aiChatBubble) {
        petSelector = aiChatBubble.querySelector('.pet-selector');
    }
    
    // 初始化事件监听器
    initEventListeners();
}

// 初始化事件监听器
function initEventListeners() {
    if (sendChatBtn) {
        sendChatBtn.addEventListener('click', function() {
            sendMessage();
        });
    }
    
    if (chatInput) {
        chatInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
    
    if (newChatBtn) {
        newChatBtn.addEventListener('click', function() {
            startNewChatSession();
        });
    }
    
    if (aiChatBubble) {
        aiChatBubble.addEventListener('click', toggleAiChatWidget);
    }
    
    if (closeAiChatBtn) {
        closeAiChatBtn.addEventListener('click', closeAiChatWidget);
    }
    
    // 初始化宠物选择器
    initPetSelector();
    
    // 初始化宠物功能
    initPetFunctions();
    
    // 初始化AI聊天窗口
    initAiChatWidget();
}

// 初始化宠物选择器
function initPetSelector() {
    // 宠物选择器逻辑
    const petSelector = document.querySelector('.pet-selector');
    if (!petSelector) return;
    
    const petOptions = petSelector.querySelectorAll('.pet-option');
    petOptions.forEach(function(option) {
        option.addEventListener('click', function() {
            const petType = this.getAttribute('data-pet');
            console.log('Selected pet:', petType);
            // 这里可以添加宠物选择的逻辑
        });
    });
}

// 初始化AI聊天窗口
function initAiChatWidget() {
    if (!aiChatWidget) return;
    
    // 添加缩放手柄
    const resizer = document.createElement('div');
    resizer.className = 'ai-chat-widget-resizer';
    aiChatWidget.appendChild(resizer);
    
    // 移动功能
    const chatWidgetHeader = aiChatWidget.querySelector('.ai-chat-widget-header');
    if (chatWidgetHeader) {
        chatWidgetHeader.style.cursor = 'move';
        
        chatWidgetHeader.addEventListener('mousedown', function(e) {
            isChatWidgetDragging = true;
            chatWidgetOffsetX = e.clientX - aiChatWidget.getBoundingClientRect().left;
            chatWidgetOffsetY = e.clientY - aiChatWidget.getBoundingClientRect().top;
            aiChatWidget.style.cursor = 'grabbing';
        });
        
        document.addEventListener('mousemove', function(e) {
            if (isChatWidgetDragging) {
                const x = e.clientX - chatWidgetOffsetX;
                const y = e.clientY - chatWidgetOffsetY;
                
                // 限制在视窗内
                const maxX = window.innerWidth - aiChatWidget.offsetWidth;
                const maxY = window.innerHeight - aiChatWidget.offsetHeight;
                
                const boundedX = Math.max(0, Math.min(x, maxX));
                const boundedY = Math.max(0, Math.min(y, maxY));
                
                aiChatWidget.style.left = boundedX + 'px';
                aiChatWidget.style.top = boundedY + 'px';
                aiChatWidget.style.bottom = 'auto';
                aiChatWidget.style.right = 'auto';
            }
        });
        
        document.addEventListener('mouseup', function() {
            isChatWidgetDragging = false;
            aiChatWidget.style.cursor = 'move';
        });
    }
    
    // 缩放功能
    resizer.addEventListener('mousedown', function(e) {
        e.preventDefault();
        isChatWidgetResizing = true;
        chatWidgetInitialWidth = aiChatWidget.offsetWidth;
        chatWidgetInitialHeight = aiChatWidget.offsetHeight;
        chatWidgetResizeStartX = e.clientX;
        chatWidgetResizeStartY = e.clientY;
        document.body.style.cursor = 'nwse-resize';
    });
    
    document.addEventListener('mousemove', function(e) {
        if (isChatWidgetResizing) {
            const deltaX = e.clientX - chatWidgetResizeStartX;
            const deltaY = e.clientY - chatWidgetResizeStartY;
            
            // 限制最小尺寸
            const minWidth = 400;
            const minHeight = 300;
            
            // 计算新尺寸
            let newWidth = Math.max(minWidth, chatWidgetInitialWidth + deltaX);
            let newHeight = Math.max(minHeight, chatWidgetInitialHeight + deltaY);
            
            // 限制最大尺寸
            const maxWidth = window.innerWidth * 0.8;
            const maxHeight = window.innerHeight * 0.8;
            
            newWidth = Math.min(maxWidth, newWidth);
            newHeight = Math.min(maxHeight, newHeight);
            
            // 设置新尺寸
            aiChatWidget.style.width = newWidth + 'px';
            aiChatWidget.style.height = newHeight + 'px';
        }
    });
    
    document.addEventListener('mouseup', function() {
        if (isChatWidgetResizing) {
            isChatWidgetResizing = false;
            document.body.style.cursor = '';
        }
    });
}

// 宠物移动功能
let isDragging = false;
let offsetX, offsetY;
let isDoubleClick = false;
let clickTimeout = null;

// 宠物鼓励语数组
const encouragementMessages = [
    "你今天看起来很棒！",
    "加油，你可以的！",
    "每一天都是新的开始！",
    "相信自己，你是最棒的！",
    "坚持就是胜利！",
    "你值得所有的美好！",
    "今天也要充满活力哦！",
    "每一步都在进步！",
    "你已经做得很好了！",
    "未来可期，继续努力！"
];

// 显示鼓励语
function showEncouragement() {
    const encouragementElement = document.querySelector('.pet-encouragement');
    if (!encouragementElement) return;
    
    // 随机选择一条鼓励语
    const randomIndex = Math.floor(Math.random() * encouragementMessages.length);
    const message = encouragementMessages[randomIndex];
    
    // 设置鼓励语内容
    encouragementElement.textContent = message;
    
    // 显示鼓励语
    encouragementElement.classList.add('show');
    
    // 3秒后隐藏鼓励语
    setTimeout(() => {
        encouragementElement.classList.remove('show');
    }, 3000);
}

// 定期显示鼓励语
setInterval(showEncouragement, 10000); // 每10秒显示一次

// 页面加载时显示一次鼓励语
window.addEventListener('load', showEncouragement);

// 初始化宠物功能
function initPetFunctions() {
    if (!aiChatBubble) return;
    
    // 右键点击宠物显示选择菜单
    aiChatBubble.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const petSelector = document.querySelector('.pet-selector');
        if (petSelector) {
            petSelector.classList.toggle('show');
        }
    });
    
    // 双击宠物进入聊天
    aiChatBubble.addEventListener('dblclick', function(e) {
        // 如果点击的是宠物选择菜单，不触发聊天
        if (e.target.closest('.pet-selector')) {
            return;
        }
        isDoubleClick = true;
        if (clickTimeout) {
            clearTimeout(clickTimeout);
            clickTimeout = null;
        }
        toggleAiChatWidget();
    });
    
    // 单击宠物不触发任何操作（防止双击事件触发单击事件）
    aiChatBubble.addEventListener('click', function(e) {
        if (isDoubleClick) {
            isDoubleClick = false;
            return;
        }
        clickTimeout = setTimeout(() => {
            isDoubleClick = false;
        }, 300);
    });
    
    // 宠物选择功能
    document.querySelectorAll('.pet-option').forEach(option => {
        option.addEventListener('click', function(e) {
            e.stopPropagation();
            const petType = this.dataset.pet;
            aiChatBubble.className = 'ai-chat-bubble pet-' + petType;
            const petSelector = document.querySelector('.pet-selector');
            if (petSelector) {
                petSelector.classList.remove('show');
            }
        });
    });
    
    // 点击其他地方关闭宠物选择菜单
    document.addEventListener('click', function(e) {
        if (!aiChatBubble.contains(e.target)) {
            const petSelector = document.querySelector('.pet-selector');
            if (petSelector) {
                petSelector.classList.remove('show');
            }
        }
    });
    
    // 宠物移动功能
    const petImage = aiChatBubble.querySelector('.pet-image');
    if (petImage) {
        petImage.addEventListener('mousedown', function(e) {
            isDragging = true;
            offsetX = e.clientX - aiChatBubble.getBoundingClientRect().left;
            offsetY = e.clientY - aiChatBubble.getBoundingClientRect().top;
            aiChatBubble.style.cursor = 'grabbing';
        });
        
        document.addEventListener('mousemove', function(e) {
            if (isDragging) {
                const x = e.clientX - offsetX;
                const y = e.clientY - offsetY;
                
                // 限制在视窗内
                const maxX = window.innerWidth - aiChatBubble.offsetWidth;
                const maxY = window.innerHeight - aiChatBubble.offsetHeight;
                
                const boundedX = Math.max(0, Math.min(x, maxX));
                const boundedY = Math.max(0, Math.min(y, maxY));
                
                aiChatBubble.style.left = boundedX + 'px';
                aiChatBubble.style.top = boundedY + 'px';
                aiChatBubble.style.bottom = 'auto';
                aiChatBubble.style.right = 'auto';
            }
        });
        
        document.addEventListener('mouseup', function() {
            isDragging = false;
            aiChatBubble.style.cursor = 'move';
        });
    }
}

let user_id = localStorage.getItem('user_id') || '';
let chat_id = null;
let hasInitialized = false;

function ensureUserId() {
    if (user_id) return user_id;
    const raw = localStorage.getItem('user');
    if (!raw) return '';
    try {
        const parsed = JSON.parse(raw) || {};
        user_id = parsed.user_id || parsed.userId || parsed.id || '';
    } catch (error) {
        user_id = '';
    }
    return user_id;
}

function generateChatId() {
    return 'cid_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 8);
}

function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function(c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c];
    });
}

function scrollToBottom() {
    if (!chatHistory) return;
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function appendMessage(role, content) {
    if (!chatHistory) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-message' + (role === 'user' ? ' user' : '');
    msgDiv.innerHTML =
        '<div class="avatar">' + (role === 'user' ? '🧑' : '🤖') + '</div>' +
        '<div class="bubble">' + escapeHtml(content) + '</div>';
    chatHistory.appendChild(msgDiv);
}

function aiGreet() {
    if (!chatHistory) return;
    chatHistory.innerHTML = '';
    appendMessage('ai', '你好！我是心晴小屋AI心理师，有什么可以帮您？');
    scrollToBottom();
}

function collectHistoryText() {
    if (!chatHistory) return '';
    const messages = chatHistory.querySelectorAll('.chat-message');
    let text = '';
    messages.forEach(function(msg) {
        const isUser = msg.classList.contains('user');
        const content = msg.querySelector('.bubble') ? msg.querySelector('.bubble').innerText : '';
        text += (isUser ? '用户：' : 'AI：') + content + '\n';
    });
    return text.trim();
}

function hasMeaningfulHistory() {
    const historyText = collectHistoryText();
    const greetText = 'AI：你好！我是心晴小屋AI心理师，有什么可以帮您？';
    return !!historyText && historyText.trim() !== greetText;
}

function setActiveSession(chatIdStr) {
    if (!chatSessionList) return;
    const items = chatSessionList.querySelectorAll('li');
    items.forEach(function(li) {
        li.classList.toggle('active', String(li.getAttribute('data-chatid')) === String(chatIdStr));
    });
}

function ensureSessionItem(summary, chatIdVal) {
    if (!chatSessionList) return;
    const chatIdStr = String(chatIdVal);
    const existing = chatSessionList.querySelector('li[data-chatid="' + chatIdStr + '"]');
    if (existing) {
        const title = existing.querySelector('.session-title');
        if (title && summary) title.textContent = summary;
        setActiveSession(chatIdStr);
        return;
    }

    const li = document.createElement('li');
    li.setAttribute('data-chatid', chatIdStr);
    li.className = 'session-item';
    li.innerHTML = '<span class="session-title">' + escapeHtml(summary || '未命名会话') + '</span>';
    li.addEventListener('click', function() {
        loadHistoryByChatId(chatIdStr);
    });
    chatSessionList.insertBefore(li, chatSessionList.firstChild);
    setActiveSession(chatIdStr);
}

function sendMessage(messageText) {
    console.log('sendMessage called');
    if (!chatInput || !sendChatBtn) {
        console.error('chatInput or sendChatBtn not found');
        return;
    }
    const user_message = typeof messageText === 'string' ? messageText.trim() : chatInput.value.trim();
    if (!user_message) {
        console.error('user_message is empty');
        return;
    }
    const currentUserId = ensureUserId();
    if (!currentUserId) {
        console.error('currentUserId is empty');
        appendMessage('ai', '未获取到用户信息，请重新登录后再试。');
        return;
    }
    if (!chat_id) {
        chat_id = String(generateChatId());
        console.log('Generated chat_id:', chat_id);
    }

    console.log('Sending message:', user_message);
    console.log('User ID:', currentUserId);
    console.log('Chat ID:', chat_id);

    sendChatBtn.disabled = true;
    appendMessage('user', user_message);
    chatInput.value = '';
    chatInput.focus();

    axios.get('/ai/chat', {
        params: {
            user_id: currentUserId,
            chat_id: chat_id,
            message: user_message
        }
    }).then(function(res) {
        console.log('API response:', res);
        if (res.data && res.data.code === 200 && res.data.data) {
            console.log('AI reply:', res.data.data.ai_reply);
            appendMessage('ai', res.data.data.ai_reply);
        } else {
            console.error('API response error:', res.data);
            appendMessage('ai', 'AI暂时无法回复，请稍后再试。');
        }
    }).catch(function(error) {
        console.error('API request failed:', error);
        appendMessage('ai', 'AI暂时无法回复，请稍后再试。');
    }).finally(function() {
        sendChatBtn.disabled = false;
        scrollToBottom();
    });

    scrollToBottom();
}

function summarizeAndShowSession() {
    const historyText = collectHistoryText();
    if (!historyText || !chat_id) return;
    const greetText = 'AI：你好！我是心晴小屋AI心理师，有什么可以帮您？';
    if (historyText.trim() === greetText) return;

    const currentUserId = ensureUserId();
    if (!currentUserId) return;
    const currentChatId = String(chat_id);

    axios.get('/ai/summaries', {
        params: { user_id: currentUserId }
    }).then(function(res) {
        if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
            const exist = res.data.data.find(function(item) {
                return String(item.chat_id) === currentChatId;
            });
            if (exist) {
                ensureSessionItem(exist.ai_reply, currentChatId);
                return;
            }
        }

        axios.post('/ai/summary', {
            user_id: currentUserId,
            chat_id: currentChatId,
            historyText: historyText
        }).then(function(res2) {
            if (res2.data && res2.data.code === 200 && res2.data.data) {
                ensureSessionItem(res2.data.data.ai_reply, currentChatId);
            } else {
                ensureSessionItem('AI总结失败', currentChatId);
            }
        }).catch(function() {
            ensureSessionItem('AI总结失败', currentChatId);
        });
    });
}

function loadHistoryByChatId(cid) {
    const currentUserId = ensureUserId();
    if (!currentUserId || !chatHistory) return;
    const chatIdStr = String(cid);

    axios.get('/ai/historyByChatId', {
        params: {
            user_id: currentUserId,
            chat_id: chatIdStr
        }
    }).then(function(res) {
        if (!(res.data && res.data.code === 200 && Array.isArray(res.data.data))) {
            return;
        }
        chatHistory.innerHTML = '';
        res.data.data.forEach(function(item) {
            if (item.user_message && item.user_message !== 'History_Summarize' && item.user_message !== '[历史总结]') {
                appendMessage('user', item.user_message);
            }
            if (item.ai_reply && item.user_message !== 'History_Summarize' && item.user_message !== '[历史总结]') {
                appendMessage('ai', item.ai_reply);
            }
        });
        chat_id = chatIdStr;
        setActiveSession(chatIdStr);
        if (chatTitle) chatTitle.textContent = '会话 ' + chatIdStr.slice(-6);
        openAiChatWidget();
        scrollToBottom();
    });
}

function loadChatSummaries() {
    const currentUserId = ensureUserId();
    if (!chatSessionList || !currentUserId) return;
    chatSessionList.innerHTML = '';

    axios.get('/ai/summaries', {
        params: { user_id: currentUserId }
    }).then(function(res) {
        if (!(res.data && res.data.code === 200 && Array.isArray(res.data.data))) return;
        res.data.data.forEach(function(item) {
            ensureSessionItem(item.ai_reply, item.chat_id);
        });
        if (chat_id) setActiveSession(chat_id);
    });
}

function startNewChatSession() {
    if (hasMeaningfulHistory()) {
        summarizeAndShowSession();
    }
    chat_id = String(generateChatId());
    if (chatTitle) chatTitle.textContent = '新会话';
    aiGreet();
    setActiveSession(chat_id);
    setTimeout(loadChatSummaries, 300);
}

function openAiChatWidget() {
    if (!aiChatWidget) return;
    if (typeof window.closeHeartRateWidget === 'function') {
        window.closeHeartRateWidget();
    }
    // 移除关闭其他窗口的代码，确保原界面不会关闭
    aiChatWidget.style.display = 'flex';
    document.body.classList.add('widget-modal-open');
    if (!hasInitialized) {
        hasInitialized = true;
        try {
            loadChatSummaries();
            startNewChatSession();
        } catch (error) {
            console.error('Error initializing chat:', error);
            // 即使出错也要确保聊天界面打开
        }
    } else if (!chat_id) {
        try {
            startNewChatSession();
        } catch (error) {
            console.error('Error starting new chat:', error);
            // 即使出错也要确保聊天界面打开
        }
    }
}

function closeAiChatWidget() {
    if (!aiChatWidget) return;
    aiChatWidget.style.display = 'none';
    document.body.classList.remove('widget-modal-open');
}

// AI聊天窗口移动功能
let isChatWidgetDragging = false;
let chatWidgetOffsetX, chatWidgetOffsetY;

// AI聊天窗口缩放功能
let isChatWidgetResizing = false;
let chatWidgetInitialWidth, chatWidgetInitialHeight;
let chatWidgetResizeStartX, chatWidgetResizeStartY;

function toggleAiChatWidget() {
    if (!aiChatWidget) return;
    if (aiChatWidget.style.display === 'none' || aiChatWidget.style.display === '') {
        openAiChatWidget();
    } else {
        closeAiChatWidget();
    }
}

function openAiChatWidgetWithPrompt(prompt, autoSend) {
    openAiChatWidget();
    if (!chatInput) return;
    chatInput.value = String(prompt || '').trim();
    chatInput.focus();
    if (autoSend && chatInput.value) {
        sendMessage(chatInput.value);
    }
}

// 初始化聊天元素
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatElements);
} else {
    initChatElements();
}

window.sendMessage = sendMessage;
window.summarizeAndShowSession = summarizeAndShowSession;
window.startNewChatSession = startNewChatSession;
window.loadChatSummaries = loadChatSummaries;
window.loadHistoryByChatId = loadHistoryByChatId;
window.openAiChatWidget = openAiChatWidget;
window.openAiChatWidgetWithPrompt = openAiChatWidgetWithPrompt;

