const taskInput = document.getElementById('taskInput');
const dueDate = document.getElementById('dueDate');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const stats = document.getElementById('stats');
const clearAll = document.getElementById('clearAll');
const modal = document.getElementById('progressModal');
const closeBtn = document.getElementsByClassName('close')[0];
const saveProgressBtn = document.getElementById('saveProgressBtn');
const currentProgressInput = document.getElementById('currentProgress');
const totalProgressInput = document.getElementById('totalProgress');
const taskProgressPercent = document.getElementById('taskProgressPercent');
const taskProgressFill = document.getElementById('taskProgressFill');
const modalTaskTitle = document.getElementById('modalTaskTitle');

let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];
let currentEditingIndex = -1;

function renderTasks() {
    taskList.innerHTML = '';
    let overallCompleted = 0;
    let totalProgress = 0;
    
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        // Calculate task-specific progress percentage
        let taskProgressPercent = 0;
        if (task.progress && task.progress.total > 0) {
            taskProgressPercent = Math.round((task.progress.current / task.progress.total) * 100);
        }
        
        // Calculate contribution to overall progress
        let taskContribution = task.completed ? 100 : taskProgressPercent;
        totalProgress += taskContribution;
        
        const progressDisplay = task.progress && task.progress.total > 0 
            ? `<span class="task-progress">${task.progress.current}/${task.progress.total} (${taskProgressPercent}%)</span>`
            : '<span class="task-progress">No sub-tasks</span>';
        
        li.innerHTML = `
            <i class="fas ${task.completed ? 'fa-check-circle' : 'fa-circle'}" onclick="toggleTask(${index})"></i>
            <div class="task-details">
                <span class="task-text">${task.text}</span>
                <span class="task-date">${task.date}</span>
            </div>
            <div class="task-actions">
                ${progressDisplay}
                <button class="progress-btn" onclick="openProgressModal(${index})"><i class="fas fa-plus-circle"></i> Progress</button>
                <i class="fas fa-edit" onclick="editTask(${index})" title="Edit Task"></i>
                <i class="fas fa-trash" onclick="deleteTask(${index})" title="Delete Task"></i>
            </div>
        `;
        taskList.appendChild(li);
        if (task.completed) overallCompleted++;
    });
    
    const total = tasks.length;
    const overallPercent = total > 0 ? Math.round(totalProgress / total) : 0;
    progressFill.style.width = overallPercent + '%';
    progressPercent.textContent = overallPercent + '%';
    stats.textContent = `${overallCompleted} of ${total} completed`;
}

function addTask() {
    const text = taskInput.value.trim();
    const date = dueDate.value || new Date().toISOString().split('T')[0];
    if (text) {
        tasks.unshift({ text, date, completed: false, progress: { current: 0, total: 0 } });
        taskInput.value = '';
        dueDate.value = '';
        saveAndRender();
    }
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveAndRender();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveAndRender();
}

function editTask(index) {
    const newText = prompt('Edit task:', tasks[index].text);
    if (newText !== null && newText.trim()) {
        tasks[index].text = newText.trim();
        saveAndRender();
    }
}

function openProgressModal(index) {
    currentEditingIndex = index;
    const task = tasks[index];
    modalTaskTitle.textContent = task.text;
    currentProgressInput.value = task.progress.current || 0;
    totalProgressInput.value = task.progress.total || 0;
    updateProgressDisplay();
    modal.style.display = 'block';
}

function updateProgressDisplay() {
    const current = parseInt(currentProgressInput.value) || 0;
    const total = parseInt(totalProgressInput.value) || 0;
    const percent = total > 0 ? Math.round((current / total) * 100) : 0;
    
    taskProgressFill.style.width = percent + '%';
    taskProgressPercent.textContent = percent + '%';
}

function saveProgress() {
    const current = parseInt(currentProgressInput.value) || 0;
    const total = parseInt(totalProgressInput.value) || 0;
    
    if (currentEditingIndex >= 0) {
        tasks[currentEditingIndex].progress = { current, total };
        
        // Auto-mark as completed if current >= total
        if (total > 0 && current >= total) {
            tasks[currentEditingIndex].completed = true;
        }
        
        saveAndRender();
        modal.style.display = 'none';
    }
}

function saveAndRender() {
    localStorage.setItem('studyTasks', JSON.stringify(tasks));
    renderTasks();
}

function clearAllTasks() {
    if (confirm('Clear all tasks?')) {
        tasks = [];
        saveAndRender();
    }
}

// Modal event listeners
closeBtn.onclick = () => { modal.style.display = 'none'; };
window.onclick = (event) => { if (event.target === modal) modal.style.display = 'none'; };
currentProgressInput.addEventListener('change', updateProgressDisplay);
totalProgressInput.addEventListener('change', updateProgressDisplay);
saveProgressBtn.addEventListener('click', saveProgress);

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });
clearAll.addEventListener('click', clearAllTasks);

dueDate.valueAsDate = new Date();
renderTasks();
