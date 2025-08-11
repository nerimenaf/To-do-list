// ========== THEME SWITCHER ==========
document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.body.className = 'theme-' + btn.dataset.theme + (document.body.classList.contains('dark-mode') ? ' dark-mode' : '');
        localStorage.setItem('theme', btn.dataset.theme);
    });
});
if (localStorage.getItem('theme')) {
    document.body.className = 'theme-' + localStorage.getItem('theme');
}

// ========== DARK MODE ==========
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// ========== MOTIVATIONAL QUOTES ==========
const quotes = [
    "✨ You're doing amazing today! ✨",
    "🌸 Believe in yourself, you are magic! 🌸",
    "💕 Every day is a fresh start! 💕",
    "🌈 You are capable of wonderful things! 🌈",
    "💖 Progress, not perfection! 💖",
    "👾chaima u r nothing👾"
];
document.getElementById('quote').textContent = quotes[Math.floor(Math.random() * quotes.length)];

// ========== DAILY AFFIRMATION ==========
const affirmations = [
    "I am worthy of my dreams.",
    "I radiate positivity and joy.",
    "I am strong, smart, and beautiful.",
    "I can do hard things.",
    "I am proud of how far I've come."
];
function showAffirmation() {
    document.getElementById('affirmationText').textContent = affirmations[Math.floor(Math.random() * affirmations.length)];
    document.getElementById('affirmationModal').style.display = 'flex';
}
function closeAffirmation() {
    document.getElementById('affirmationModal').style.display = 'none';
}
window.onload = showAffirmation;

// ========== GREETING ==========
const hours = new Date().getHours();
let greeting = "Hello Beautiful";
if (hours < 12) greeting = "Good Morning, Gorgeous";
else if (hours < 18) greeting = "Good Afternoon, Lovely";
else greeting = "Good Evening, Star!";
document.getElementById('greeting').textContent = greeting;

// ========== TASKS ==========
let tasks = JSON.parse(localStorage.getItem('girlyTasks') || '[]');
let points = parseInt(localStorage.getItem('girlyPoints') || '0');
let streak = parseInt(localStorage.getItem('girlyStreak') || '0');
let lastCompleteDate = localStorage.getItem('girlyLastCompleteDate') || '';
let completedToday = 0;

function saveTasks() {
    localStorage.setItem('girlyTasks', JSON.stringify(tasks));
}
function savePoints() {
    localStorage.setItem('girlyPoints', points);
}
function saveStreak() {
    localStorage.setItem('girlyStreak', streak);
    localStorage.setItem('girlyLastCompleteDate', lastCompleteDate);
}

function renderTasks() {
    const list = document.getElementById('todoList');
    list.innerHTML = '';
    let filtered = filterTasks();
    if (filtered.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
    } else {
        document.getElementById('emptyState').style.display = 'none';
    }
    let today = new Date().toISOString().slice(0,10);
    completedToday = 0;
    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (task.completed) li.classList.add('completed');
        li.innerHTML = `
            <div class="checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})"></div>
            <span class="todo-text ${task.completed ? 'completed' : ''}">
                ${priorityIcon(task.priority)} ${categoryIcon(task.category)} ${task.text}
                ${task.dueDate ? `<span class="due-date">${formatDate(task.dueDate)}</span>` : ''}
            </span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️</button>
        `;
        list.appendChild(li);
        if (task.completed && task.completedDate === today) completedToday++;
    });
    updateStats();
    updateProgress();
}
function priorityIcon(priority) {
    if (priority === 'high') return '⭐';
    if (priority === 'medium') return '💕';
    return '🌸';
}
function categoryIcon(category) {
    if (category === 'personal') return '💕';
    if (category === 'work') return '💼';
    if (category === 'shopping') return '🛍️';
    if (category === 'selfcare') return '🌸';
    return '';
}
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// ========== ADD TASK ==========
document.getElementById('addBtn').onclick = addTask;
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') addTask();
});
function addTask() {
    const text = document.getElementById('taskInput').value.trim();
    const category = document.getElementById('categorySelect').value;
    const priority = document.getElementById('prioritySelect').value;
    const dueDate = document.getElementById('dueDateInput').value;
    if (!text) {
        document.getElementById('taskInput').style.animation = 'shake 0.5s';
        setTimeout(() => document.getElementById('taskInput').style.animation = '', 500);
        return;
    }
    const task = {
        id: Date.now(),
        text,
        category,
        priority,
        dueDate,
        completed: false,
        completedDate: null
    };
    tasks.push(task);
    saveTasks();
    document.getElementById('taskInput').value = '';
    renderTasks();
}

// ========== TOGGLE COMPLETE ==========
window.toggleTask = function(id) {
    let today = new Date().toISOString().slice(0,10);
    tasks = tasks.map(task => {
        if (task.id === id) {
            if (!task.completed) {
                task.completed = true;
                task.completedDate = today;
                points += 10;
                if (lastCompleteDate !== today) {
                    streak++;
                    lastCompleteDate = today;
                }
                showAchievement("Task Completed!", "You earned 10 points! 🎉");
                confetti();
            } else {
                task.completed = false;
                task.completedDate = null;
                points = Math.max(0, points - 10);
            }
        }
        return task;
    });
    saveTasks();
    savePoints();
    saveStreak();
    renderTasks();
}

// ========== DELETE TASK ==========
window.deleteTask = function(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// ========== FILTERS ==========
let currentCategory = 'all';
let currentFilter = 'all';
let searchQuery = '';
document.querySelectorAll('.category-tab').forEach(tab => {
    tab.onclick = function() {
        document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentCategory = tab.dataset.category;
        renderTasks();
    }
});
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    }
});
document.getElementById('searchInput').oninput = function() {
    searchQuery = this.value.toLowerCase();
    renderTasks();
};
function filterTasks() {
    let filtered = tasks;
    if (currentCategory !== 'all') {
        filtered = filtered.filter(t => t.category === currentCategory);
    }
    if (currentFilter === 'today') {
        let today = new Date().toISOString().slice(0,10);
        filtered = filtered.filter(t => t.dueDate === today);
    } else if (currentFilter === 'week') {
        let now = new Date();
        let week = [];
        for (let i = 0; i < 7; i++) {
            week.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i).toISOString().slice(0,10));
        }
        filtered = filtered.filter(t => week.includes(t.dueDate));
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }
    if (searchQuery) {
        filtered = filtered.filter(t => t.text.toLowerCase().includes(searchQuery));
    }
    return filtered;
}

// ========== STATS & PROGRESS ==========
function updateStats() {
    document.getElementById('totalPoints').textContent = points;
    document.getElementById('streak').textContent = streak;
    document.getElementById('completedToday').textContent = completedToday;
}
function updateProgress() {
    let today = new Date().toISOString().slice(0,10);
    let total = tasks.filter(t => t.dueDate === today || !t.dueDate).length;
    let done = tasks.filter(t => (t.dueDate === today || !t.dueDate) && t.completed).length;
    let percent = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('progressPercent').textContent = percent + '%';
    document.getElementById('progressFill').style.width = percent + '%';
    // Add flowers
    let flowers = '';
    for (let i = 0; i < percent / 20; i++) flowers += '🌸 ';
    document.querySelector('.progress-flowers').textContent = flowers;
}

// ========== CONFETTI ==========
function confetti() {
    const confettiContainer = document.getElementById('confettiContainer');
    confettiContainer.innerHTML = '';
    for (let i = 0; i < 30; i++) {
        let conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = Math.random() * 100 + '%';
        conf.style.background = `hsl(${Math.random()*360},80%,80%)`;
        confettiContainer.appendChild(conf);
    }
    setTimeout(() => confettiContainer.innerHTML = '', 2000);
}

// ========== ACHIEVEMENT POPUP ==========
function showAchievement(title, text) {
    const popup = document.getElementById('achievementPopup');
    popup.querySelector('.achievement-title').textContent = title;
    popup.querySelector('.achievement-text').textContent = text;
    popup.style.display = 'block';
    setTimeout(() => popup.style.display = 'none', 2500);
}

// ========== SUGGESTIONS ==========
window.showSuggestions = function() {
    const suggestions = [
        "Do a 5-minute stretch 🌸",
        "Drink a glass of water 💧",
        "Text a friend 💬",
        "Plan tomorrow's outfit 👗",
        "Write a gratitude note 💖",
        "Organize your desk 🗂️",
        "Take a deep breath 🌬️"
    ];
    addTaskFromSuggestion(suggestions[Math.floor(Math.random() * suggestions.length)]);
};
function addTaskFromSuggestion(text) {
    document.getElementById('taskInput').value = text;
    addTask();
}

// ========== EXPORT ==========
window.exportTasks = function() {
    let data = JSON.stringify(tasks, null, 2);
    let blob = new Blob([data], {type: 'application/json'});
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'my-pretty-tasks.json';
    a.click();
    URL.revokeObjectURL(url);
}

// ========== POMODORO TIMER ==========
let pomodoroTime = 25 * 60;
let pomodoroInterval = null;
function updatePomodoroDisplay() {
    let min = Math.floor(pomodoroTime / 60);
    let sec = pomodoroTime % 60;
    document.getElementById('timerDisplay').textContent = `${min.toString().padStart(2,0)}:${sec.toString().padStart(2,0)}`;
}
window.startPomodoro = function() {
    if (pomodoroInterval) return;
    pomodoroInterval = setInterval(() => {
        if (pomodoroTime > 0) {
            pomodoroTime--;
            updatePomodoroDisplay();
        } else {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            showAchievement("Pomodoro Complete!", "Take a break! 🌸");
            confetti();
        }
    }, 1000);
};
window.pausePomodoro = function() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
};
window.resetPomodoro = function() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroTime = 25 * 60;
    updatePomodoroDisplay();
};
updatePomodoroDisplay();

// ========== REWARDS ==========
window.showRewards = function() {
    showAchievement("Rewards", `You have ${points} points! Keep going for more rewards!`);
};

// ========== STATS ==========
window.showStats = function() {
    let total = tasks.length;
    let completed = tasks.filter(t => t.completed).length;
    let percent = total ? Math.round((completed / total) * 100) : 0;
    showAchievement("Your Stats", `Total: ${total}, Completed: ${completed}, Success: ${percent}%`);
};

// ========== VOICE INPUT ==========
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    document.getElementById('voiceBtn').onclick = function() {
        recognition.start();
    };
    recognition.onresult = function(event) {
        document.getElementById('taskInput').value = event.results[0][0].transcript;
    };
} else {
    document.getElementById('voiceBtn').style.display = 'none';
}

// ========== FLOATING HEARTS ==========
function createFloatingHearts() {
    const container = document.querySelector('.floating-elements');
    container.innerHTML = '';
    for (let i = 0; i < 15; i++) {
        let heart = document.createElement('div');
        heart.className = 'floating-heart';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.top = Math.random() * 100 + '%';
        heart.style.fontSize = (16 + Math.random() * 24) + 'px';
        heart.textContent = ['💖','💗','💜','💙','💚','💛','🩷','🩵','🩶','🧡'][Math.floor(Math.random()*10)];
        heart.style.animationDuration = (10 + Math.random() * 10) + 's';
        container.appendChild(heart);
    }
}
createFloatingHearts();

// ========== INIT ==========
renderTasks();
updateStats();
updateProgress();