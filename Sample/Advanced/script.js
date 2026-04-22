// Wait for the DOM to fully load before running any code
document.addEventListener('DOMContentLoaded', function() {
    // Get reference to the input field
    const taskInput = document.getElementById('taskInput');
    
    // Allow pressing Enter key to add a task
    taskInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            addTask();
        }
    });
    
    // Load tasks from localStorage when page loads
    loadTasks();
    
    // Update statistics on load
    updateStats();
});

// Array to store all tasks with advanced properties
let tasks = [];

// Current filter state (all, active, completed)
let currentFilter = 'all';

/**
 * Add a new task to the list with advanced properties
 * This function is called when the "Add Task" button is clicked
 */
function addTask() {
    // Get the input field element
    const taskInput = document.getElementById('taskInput');
    // Get the text value and remove extra spaces
    const taskText = taskInput.value.trim();
    
    // Check if the input is empty
    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }
    
    // Get advanced options
    const priority = document.getElementById('prioritySelect').value;
    const category = document.getElementById('categorySelect').value;
    const dueDate = document.getElementById('dueDateInput').value;
    
    // Create a new task object with all properties
    const task = {
        id: Date.now(), // Use timestamp as unique ID
        text: taskText,
        completed: false,
        priority: priority,
        category: category,
        dueDate: dueDate,
        createdAt: new Date().toISOString()
    };
    
    // Add the new task to the tasks array
    tasks.push(task);
    
    // Clear the input fields for the next task
    taskInput.value = '';
    document.getElementById('dueDateInput').value = '';
    
    // Save tasks to localStorage
    saveTasks();
    
    // Update statistics
    updateStats();
    
    // Update the display to show the new task
    renderTasks();
}

/**
 * Delete a task from the list
 * @param {number} taskId - The unique ID of the task to delete
 */
function deleteTask(taskId) {
    // Confirm deletion
    if (confirm('Are you sure you want to delete this task?')) {
        // Filter out the task with the matching ID
        tasks = tasks.filter(task => task.id !== taskId);
        
        // Save the updated tasks array
        saveTasks();
        
        // Update statistics
        updateStats();
        
        // Update the display
        renderTasks();
    }
}

/**
 * Toggle the completion status of a task
 * @param {number} taskId - The unique ID of the task to toggle
 */
function toggleComplete(taskId) {
    // Find the task with the matching ID
    const task = tasks.find(task => task.id === taskId);
    
    // If task exists, toggle its completed status
    if (task) {
        task.completed = !task.completed;
        
        // Save the updated tasks array
        saveTasks();
        
        // Update statistics
        updateStats();
        
        // Update the display
        renderTasks();
    }
}

/**
 * Edit an existing task
 * @param {number} taskId - The unique ID of the task to edit
 */
function editTask(taskId) {
    // Find the task with the matching ID
    const task = tasks.find(task => task.id === taskId);
    
    if (task) {
        // Prompt user for new task text
        const newText = prompt('Edit task:', task.text);
        
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            
            // Save the updated tasks array
            saveTasks();
            
            // Update the display
            renderTasks();
        }
    }
}

/**
 * Filter tasks based on completion status
 * @param {string} filter - The filter type ('all', 'active', 'completed')
 */
function filterTasks(filter) {
    // Update current filter
    currentFilter = filter;
    
    // Update active button styling
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Re-render tasks with new filter
    renderTasks();
}

/**
 * Search tasks by text
 * This function is called when user types in the search box
 */
function searchTasks() {
    renderTasks();
}

/**
 * Sort tasks based on selected criteria
 */
function sortTasks() {
    const sortBy = document.getElementById('sortSelect').value;
    
    switch(sortBy) {
        case 'date-desc':
            // Newest first (default)
            tasks.sort((a, b) => b.id - a.id);
            break;
        case 'date-asc':
            // Oldest first
            tasks.sort((a, b) => a.id - b.id);
            break;
        case 'priority':
            // Sort by priority (high > medium > low)
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            tasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
            break;
        case 'due-date':
            // Sort by due date (earliest first)
            tasks.sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
            break;
        case 'alphabetical':
            // Sort alphabetically
            tasks.sort((a, b) => a.text.localeCompare(b.text));
            break;
    }
    
    // Save the new order
    saveTasks();
    
    // Re-render tasks
    renderTasks();
}

/**
 * Clear all completed tasks
 */
function clearCompleted() {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        alert('No completed tasks to clear!');
        return;
    }
    
    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        updateStats();
        renderTasks();
    }
}

/**
 * Export tasks to a text file
 */
function exportTasks() {
    if (tasks.length === 0) {
        alert('No tasks to export!');
        return;
    }
    
    // Create formatted text string from tasks
    let textContent = '='.repeat(60) + '\n';
    textContent += '           MY TO-DO LIST\n';
    textContent += '='.repeat(60) + '\n\n';
    textContent += `Exported: ${new Date().toLocaleString()}\n`;
    textContent += `Total Tasks: ${tasks.length}\n`;
    textContent += `Completed: ${tasks.filter(t => t.completed).length}\n`;
    textContent += `Pending: ${tasks.filter(t => !t.completed).length}\n\n`;
    textContent += '='.repeat(60) + '\n\n';
    
    // Group tasks by status
    const activeTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);
    
    // Add active tasks
    if (activeTasks.length > 0) {
        textContent += '📋 ACTIVE TASKS\n';
        textContent += '-'.repeat(60) + '\n\n';
        
        activeTasks.forEach((task, index) => {
            textContent += `${index + 1}. ${task.text}\n`;
            textContent += `   Priority: ${task.priority.toUpperCase()}\n`;
            textContent += `   Category: ${task.category}\n`;
            if (task.dueDate) {
                textContent += `   Due Date: ${formatDate(task.dueDate)}\n`;
            }
            textContent += '\n';
        });
    }
    
    // Add completed tasks
    if (completedTasks.length > 0) {
        textContent += '\n✅ COMPLETED TASKS\n';
        textContent += '-'.repeat(60) + '\n\n';
        
        completedTasks.forEach((task, index) => {
            textContent += `${index + 1}. ${task.text}\n`;
            textContent += `   Priority: ${task.priority.toUpperCase()}\n`;
            textContent += `   Category: ${task.category}\n`;
            if (task.dueDate) {
                textContent += `   Due Date: ${formatDate(task.dueDate)}\n`;
            }
            textContent += '\n';
        });
    }
    
    textContent += '\n' + '='.repeat(60) + '\n';
    textContent += 'End of To-Do List\n';
    textContent += '='.repeat(60);
    
    // Create text blob
    const dataBlob = new Blob([textContent], { type: 'text/plain' });
    
    // Create download link
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-list-${new Date().toISOString().split('T')[0]}.txt`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ============================================
// POMODORO TIMER FUNCTIONALITY
// ============================================

// Pomodoro timer state
let pomodoroTimer = null;
let pomodoroTimeLeft = 25 * 60; // 25 minutes in seconds
let pomodoroMode = 'work'; // 'work' or 'break'
let pomodoroSessions = 0;
let isTimerRunning = false;

// Pomodoro settings
const WORK_TIME = 25 * 60; // 25 minutes
const SHORT_BREAK = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

/**
 * Start the Pomodoro timer
 */
function startTimer() {
    if (isTimerRunning) return;
    
    isTimerRunning = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.querySelector('.pomodoro-section').classList.add('timer-running');
    
    // Start the countdown
    pomodoroTimer = setInterval(() => {
        pomodoroTimeLeft--;
        updateTimerDisplay();
        
        // Check if timer reached zero
        if (pomodoroTimeLeft <= 0) {
            timerComplete();
        }
    }, 1000);
}

/**
 * Pause the Pomodoro timer
 */
function pauseTimer() {
    if (!isTimerRunning) return;
    
    isTimerRunning = false;
    clearInterval(pomodoroTimer);
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.querySelector('.pomodoro-section').classList.remove('timer-running');
}

/**
 * Reset the Pomodoro timer
 */
function resetTimer() {
    pauseTimer();
    pomodoroMode = 'work';
    pomodoroTimeLeft = WORK_TIME;
    updateTimerDisplay();
    updateTimerMode();
}

/**
 * Handle timer completion
 */
function timerComplete() {
    pauseTimer();
    
    // Play completion sound (browser beep)
    playNotificationSound();
    
    // Show notification
    if (pomodoroMode === 'work') {
        pomodoroSessions++;
        showTimerNotification('Work session complete! Time for a break! 🎉');
        
        // Determine break type (long break every 4 sessions)
        if (pomodoroSessions % 4 === 0) {
            pomodoroMode = 'longBreak';
            pomodoroTimeLeft = LONG_BREAK;
        } else {
            pomodoroMode = 'shortBreak';
            pomodoroTimeLeft = SHORT_BREAK;
        }
    } else {
        showTimerNotification('Break complete! Ready to focus? 💪');
        pomodoroMode = 'work';
        pomodoroTimeLeft = WORK_TIME;
    }
    
    updateTimerDisplay();
    updateTimerMode();
}

/**
 * Update the timer display
 */
function updateTimerDisplay() {
    const minutes = Math.floor(pomodoroTimeLeft / 60);
    const seconds = pomodoroTimeLeft % 60;
    const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timerDisplay').textContent = display;
    
    // Update page title when timer is running
    if (isTimerRunning) {
        document.title = `${display} - To-Do List`;
    } else {
        document.title = 'Advanced To-Do List Pro';
    }
}

/**
 * Update the timer mode display
 */
function updateTimerMode() {
    const modeText = pomodoroMode === 'work' ? 'Work Session' :
                     pomodoroMode === 'shortBreak' ? 'Short Break' : 'Long Break';
    document.getElementById('timerMode').textContent = modeText;
    document.getElementById('sessionCount').textContent = `Sessions: ${pomodoroSessions}`;
}

/**
 * Show timer notification
 * @param {string} message - The notification message
 */
function showTimerNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-size: 16px;
        font-weight: bold;
        animation: slideInRight 0.5s ease;
    `;
    notification.textContent = message;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(400px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    if (!document.querySelector('style[data-timer-animation]')) {
        style.setAttribute('data-timer-animation', 'true');
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.5s ease reverse';
        setTimeout(() => notification.remove(), 500);
    }, 5000);
}

/**
 * Play notification sound
 */
function playNotificationSound() {
    // Create audio context for beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

/**
 * Check if a task is overdue
 * @param {object} task - The task object
 * @returns {boolean} - True if task is overdue
 */
function isOverdue(task) {
    if (!task.dueDate || task.completed) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(task.dueDate);
    
    return dueDate < today;
}

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const taskDate = new Date(dateString);
    taskDate.setHours(0, 0, 0, 0);
    
    if (taskDate.getTime() === today.getTime()) {
        return 'Today';
    } else if (taskDate.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

/**
 * Get category emoji
 * @param {string} category - The category name
 * @returns {string} - Category emoji
 */
function getCategoryEmoji(category) {
    const emojis = {
        personal: '👤',
        work: '💼',
        shopping: '🛒',
        health: '💪',
        other: '📌'
    };
    return emojis[category] || '📌';
}

/**
 * Get priority emoji
 * @param {string} priority - The priority level
 * @returns {string} - Priority emoji
 */
function getPriorityEmoji(priority) {
    const emojis = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    };
    return emojis[priority] || '🟡';
}

/**
 * Update task statistics
 */
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

/**
 * Render all tasks to the screen with filtering and searching
 * This function creates the HTML for each task and displays it
 */
function renderTasks() {
    // Get the task list container element
    const taskList = document.getElementById('taskList');
    
    // Get search query
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    
    // Filter tasks based on current filter and search
    let filteredTasks = tasks.filter(task => {
        // Apply completion filter
        if (currentFilter === 'active' && task.completed) return false;
        if (currentFilter === 'completed' && !task.completed) return false;
        
        // Apply search filter
        if (searchQuery && !task.text.toLowerCase().includes(searchQuery)) return false;
        
        return true;
    });
    
    // Clear the current list
    taskList.innerHTML = '';
    
    // If there are no tasks, show an empty state message
    if (filteredTasks.length === 0) {
        const message = searchQuery 
            ? `No tasks found matching "${searchQuery}" 🔍`
            : currentFilter === 'completed'
            ? 'No completed tasks yet! 🎯'
            : currentFilter === 'active'
            ? 'No active tasks! Time to add some 🚀'
            : 'No tasks yet! Add one above to get started 🚀';
        
        taskList.innerHTML = `<div class="empty-state">${message}</div>`;
        return;
    }
    
    // Loop through each filtered task and create HTML elements
    filteredTasks.forEach(task => {
        // Create a list item element for the task
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority}`;
        
        // Add 'completed' class if the task is marked as complete
        if (task.completed) {
            li.classList.add('completed');
        }
        
        // Add 'overdue' class if task is overdue
        if (isOverdue(task)) {
            li.classList.add('overdue');
        }
        
        // Build metadata HTML
        let metaHTML = `
            <div class="task-meta">
                <span class="meta-item priority">${getPriorityEmoji(task.priority)} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                <span class="meta-item category">${getCategoryEmoji(task.category)} ${task.category.charAt(0).toUpperCase() + task.category.slice(1)}</span>
        `;
        
        if (task.dueDate) {
            metaHTML += `<span class="meta-item due-date">📅 ${formatDate(task.dueDate)}</span>`;
        }
        
        metaHTML += `</div>`;
        
        // Create the HTML structure for the task item
        li.innerHTML = `
            <div class="task-main">
                <span class="task-text">${escapeHtml(task.text)}</span>
                <div class="task-buttons">
                    <button class="task-btn complete-btn" onclick="toggleComplete(${task.id})">
                        ${task.completed ? '↩️ Undo' : '✓ Done'}
                    </button>
                    <button class="task-btn edit-btn" onclick="editTask(${task.id})">
                        ✏️ Edit
                    </button>
                    <button class="task-btn delete-btn" onclick="deleteTask(${task.id})">
                        🗑️ Delete
                    </button>
                </div>
            </div>
            ${metaHTML}
        `;
        
        // Add the task item to the list
        taskList.appendChild(li);
    });
}

/**
 * Save tasks to localStorage
 * This allows tasks to persist even after closing the browser
 */
function saveTasks() {
    localStorage.setItem('advancedTasks', JSON.stringify(tasks));
}

/**
 * Load tasks from localStorage
 * This retrieves saved tasks when the page loads
 */
function loadTasks() {
    const savedTasks = localStorage.getItem('advancedTasks');
    
    // If there are saved tasks, parse them and update the tasks array
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
    }
}

/**
 * Escape HTML special characters to prevent XSS attacks
 * @param {string} text - The text to escape
 * @returns {string} - The escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Made with Bob
