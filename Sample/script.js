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
});

// Array to store all tasks
let tasks = [];

/**
 * Add a new task to the list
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
    
    // Create a new task object with unique ID and completion status
    const task = {
        id: Date.now(), // Use timestamp as unique ID
        text: taskText,
        completed: false
    };
    
    // Add the new task to the tasks array
    tasks.push(task);
    
    // Clear the input field for the next task
    taskInput.value = '';
    
    // Save tasks to localStorage
    saveTasks();
    
    // Update the display to show the new task
    renderTasks();
}

/**
 * Delete a task from the list
 * @param {number} taskId - The unique ID of the task to delete
 */
function deleteTask(taskId) {
    // Filter out the task with the matching ID
    tasks = tasks.filter(task => task.id !== taskId);
    
    // Save the updated tasks array
    saveTasks();
    
    // Update the display
    renderTasks();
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
        
        // Update the display
        renderTasks();
    }
}

/**
 * Render all tasks to the screen
 * This function creates the HTML for each task and displays it
 */
function renderTasks() {
    // Get the task list container element
    const taskList = document.getElementById('taskList');
    
    // Clear the current list
    taskList.innerHTML = '';
    
    // If there are no tasks, show an empty state message
    if (tasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">No tasks yet! Add one above to get started 🚀</div>';
        return;
    }
    
    // Loop through each task and create HTML elements
    tasks.forEach(task => {
        // Create a list item element for the task
        const li = document.createElement('li');
        li.className = 'task-item';
        
        // Add 'completed' class if the task is marked as complete
        if (task.completed) {
            li.classList.add('completed');
        }
        
        // Create the HTML structure for the task item
        li.innerHTML = `
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-buttons">
                <button class="complete-btn" onclick="toggleComplete(${task.id})">
                    ${task.completed ? '↩️ Undo' : '✓ Done'}
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">
                    🗑️ Delete
                </button>
            </div>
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
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

/**
 * Load tasks from localStorage
 * This retrieves saved tasks when the page loads
 */
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    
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
