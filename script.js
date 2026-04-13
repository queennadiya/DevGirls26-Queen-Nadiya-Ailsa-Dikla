let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

let sectionOpen = { active: true, done: true };


function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}


function getDaysLeft(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(deadline + 'T00:00:00');
  return Math.round((due - today) / 86400000);
}

function urgencyColor(days) {
  if (days <= 2)  return 'red';
  if (days <= 7)  return 'yellow';
  return 'green';
}

function dueText(days) {
  if (days < 0)   return 'overdue by ' + Math.abs(days) + 'd';
  if (days === 0)  return 'due today';
  if (days === 1)  return 'due tomorrow';
  return 'due in ' + days + ' days';
}


function addTask() {
  const name     = document.getElementById('input-name').value.trim();
  const subject  = document.getElementById('input-subject').value;
  const deadline = document.getElementById('input-deadline').value;

  if (!name) {
    document.getElementById('input-name').focus();
    return;
  }

  const task = {
    id:       Date.now().toString(),
    name,
    subject,
    deadline,
    done:     false
  };

  tasks.push(task);
  save();
  render();

  document.getElementById('input-name').value     = '';
  document.getElementById('input-subject').value  = '';
  document.getElementById('input-deadline').value = '';
  document.getElementById('input-name').focus();
}

document.getElementById('input-name').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') addTask();
});


function toggleDone(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save();
  render();
}


function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}


function toggleSection(section) {
  sectionOpen[section] = !sectionOpen[section];
  toggleSectionUI(section);
}

function syncSectionToggleUI() {
  ['active', 'done'].forEach(section => toggleSectionUI(section));
}

function toggleSectionUI(section) {
  const list = document.getElementById('list-' + section);
  const icon = document.getElementById('toggle-icon-' + section);
  if (!list || !icon) return;

  if (sectionOpen[section]) {
    list.classList.remove('collapsed');
    icon.textContent = '🌱';
  } else {
    list.classList.add('collapsed');
    icon.textContent = '🌷';
  }
}

function buildTaskCard(task) {
  const days  = task.deadline ? getDaysLeft(task.deadline) : null;
  const color = days !== null ? urgencyColor(days) : 'green';

  const div = document.createElement('div');
  div.className = 'task' + (task.done ? ' done' : '');

  div.innerHTML = `
    <span class="dot ${task.done ? 'green' : color}"></span>

    <input
      type="checkbox"
      ${task.done ? 'checked' : ''}
      onchange="toggleDone('${task.id}')"
    />

    <div class="task-body">
      <div class="task-name">${task.name}</div>
      <div class="task-meta">
        ${task.subject
          ? `<span class="badge">${task.subject}</span>`
          : ''}
        ${days !== null
          ? `<span class="deadline ${task.done ? '' : color}">${dueText(days)} · ${task.deadline}</span>`
          : ''}
      </div>
    </div>

    <button class="del-btn" onclick="deleteTask('${task.id}')" title="Delete">✕</button>
  `;

  return div;
}


function render() {
  const activeEl = document.getElementById('list-active');
  const doneEl   = document.getElementById('list-done');

  activeEl.innerHTML = '';
  doneEl.innerHTML   = '';

  let countToday     = 0;
  let countRemaining = 0;
  let countDone      = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  tasks.forEach(task => {
    const card = buildTaskCard(task);

    if (task.done) {
      countDone++;
      doneEl.appendChild(card);
    } else {
      countRemaining++;

      if (task.deadline) {
        const days = getDaysLeft(task.deadline);
        if (days === 0) countToday++;
      }

      activeEl.appendChild(card);
    }
  });

  if (activeEl.children.length === 0) {
    activeEl.innerHTML = '<p class="empty-msg">Good job, take some rest!</p>';
  }
  if (doneEl.children.length === 0) {
    doneEl.innerHTML = '<p class="empty-msg">Did you even try? heh.</p>';
  }

  document.getElementById('count-today').textContent     = countToday;
  document.getElementById('count-remaining').textContent = countRemaining;
  document.getElementById('count-done').textContent      = countDone;
}
syncSectionToggleUI();
render();
