

const STORAGE_KEY = "ajit_study_planner_tasks_v1";

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

const $ = id => document.getElementById(id);

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function dateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function today() {
  return dateString(new Date());
}

function formatDate(value) {
  if (!value) return "No deadline";
  return new Date(value + "T00:00:00").toLocaleDateString(
    undefined,
    { day: "numeric", month: "short", year: "numeric" }
  );
}

function updateDate() {
  $("todayDate").textContent = new Date().toLocaleDateString(
    undefined,
    { weekday: "short", day: "numeric", month: "short", year: "numeric" }
  );
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  $("totalTasks").textContent = total;
  $("completedTasks").textContent = completed;
  $("pendingTasks").textContent = pending;
  $("productivity").textContent = percent + "%";
  $("allCount").textContent = total;

  $("progressPercent").textContent = percent + "%";
  $("progressFill").style.width = percent + "%";

  if (!total) {
    $("progressMessage").textContent = "Start with your first task today.";
  } else if (percent === 100) {
    $("progressMessage").textContent = "Amazing! All your tasks are completed. 🎉";
  } else {
    $("progressMessage").textContent =
      `${completed} of ${total} tasks completed. Keep going!`;
  }
}

function renderTasks() {
  updateStats();

  const search = $("searchInput").value.toLowerCase().trim();

  let filtered = tasks.filter(task => {
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "pending" && !task.completed) ||
      (currentFilter === "completed" && task.completed);

    const matchesSearch =
      task.title.toLowerCase().includes(search) ||
      task.subject.toLowerCase().includes(search);

    return matchesFilter && matchesSearch;
  });

  filtered.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.date.localeCompare(b.date);
  });

  if (!filtered.length) {
    $("taskList").innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">✦</div>
        <h3>${search ? "No matching tasks" : "Nothing here yet"}</h3>
        <p>${search ? "Try another search." : "Add a task and start making progress."}</p>
      </div>`;
    return;
  }

  $("taskList").innerHTML = filtered.map(task => {
    const isOverdue = !task.completed && task.date < today();
    const priorityClass = task.priority.toLowerCase();

    return `
      <article class="task-card ${task.completed ? "done" : ""}">
        <input
          class="task-check"
          type="checkbox"
          data-action="toggle"
          data-id="${task.id}"
          ${task.completed ? "checked" : ""}
          aria-label="Mark ${escapeHTML(task.title)} as completed"
        >

        <div class="task-info">
          <h3>${escapeHTML(task.title)}</h3>
          <div class="task-meta">
            <span class="subject-tag">${escapeHTML(task.subject)}</span>
            <span class="priority ${priorityClass}">
              ${escapeHTML(task.priority)} priority
            </span>
            <span class="${isOverdue ? "overdue" : ""}">
              ${isOverdue ? "⚠ Overdue · " : "◷ "}
              ${formatDate(task.date)}
            </span>
          </div>
        </div>

        <div class="task-actions">
          <button class="action-btn" data-action="edit" data-id="${task.id}" aria-label="Edit task">✎</button>
          <button class="action-btn delete" data-action="delete" data-id="${task.id}" aria-label="Delete task">✕</button>
        </div>
      </article>`;
  }).join("");
}

function openModal(task = null) {
  editingId = task ? task.id : null;

  $("modalTitle").textContent = task ? "Edit task" : "Create a task";
  $("saveTask").textContent = task ? "Update Task →" : "Save Task →";

  $("taskTitle").value = task ? task.title : "";
  $("taskSubject").value = task ? task.subject : "Programming";
  $("taskPriority").value = task ? task.priority : "Medium";
  $("taskDate").value = task ? task.date : today();

  $("taskModal").classList.add("show");
  $("taskTitle").focus();
}

function closeModal() {
  $("taskModal").classList.remove("show");
  editingId = null;
  $("taskForm").reset();
}

$("openModal").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);

$("taskModal").addEventListener("click", event => {
  if (event.target === $("taskModal")) closeModal();
});

$("taskForm").addEventListener("submit", event => {
  event.preventDefault();

  const title = $("taskTitle").value.trim();
  const subject = $("taskSubject").value;
  const priority = $("taskPriority").value;
  const date = $("taskDate").value;

  if (!title || !date) return;

  if (editingId !== null) {
    const task = tasks.find(item => item.id === editingId);
    if (task) {
      task.title = title;
      task.subject = subject;
      task.priority = priority;
      task.date = date;
    }
  } else {
    tasks.push({
      id: Date.now(),
      title,
      subject,
      priority,
      date,
      completed: false
    });
  }

  saveTasks();
  closeModal();
  renderTasks();
});

$("taskList").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const task = tasks.find(item => item.id === id);

  if (!task) return;

  if (action === "edit") {
    openModal(task);
  }

  if (action === "delete") {
    if (confirm("Delete this task?")) {
      tasks = tasks.filter(item => item.id !== id);
      saveTasks();
      renderTasks();
    }
  }
});

$("taskList").addEventListener("change", event => {
  const checkbox = event.target.closest('[data-action="toggle"]');
  if (!checkbox) return;

  const id = Number(checkbox.dataset.id);
  const task = tasks.find(item => item.id === id);

  if (task) {
    task.completed = checkbox.checked;
    saveTasks();
    renderTasks();
  }
});

function setFilter(filter) {
  currentFilter = filter;

  document.querySelectorAll("[data-filter]").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });

  renderTasks();
}

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

$("searchInput").addEventListener("input", renderTasks);

updateDate();
renderTasks();
