const API = "/api/tasks";

let tasks = [];
let filter = "all";

async function fetchTasks() {
  const res = await fetch(API);
  tasks = await res.json();
  render();
}

async function addTask(text) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) return;
  const task = await res.json();
  tasks.push(task);
  render();
}

async function toggleTask(id) {
  const res = await fetch(`${API}/${id}`, { method: "PATCH" });
  if (!res.ok) return;
  const updated = await res.json();
  tasks = tasks.map((t) => (t.id === id ? updated : t));
  render();
}

async function deleteTask(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add("removing");
    await new Promise((r) => setTimeout(r, 200));
  }
  await fetch(`${API}/${id}`, { method: "DELETE" });
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

function visibleTasks() {
  if (filter === "active") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

function render() {
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty-state");
  const subtitle = document.getElementById("subtitle");

  const remaining = tasks.filter((t) => !t.completed).length;
  subtitle.textContent =
    remaining === 1 ? "1 task remaining" : `${remaining} tasks remaining`;

  const visible = visibleTasks();
  list.innerHTML = "";

  if (visible.length === 0) {
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    visible.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item${task.completed ? " completed" : ""}`;
      li.dataset.id = task.id;
      li.innerHTML = `
        <input type="checkbox" class="task-check" ${task.completed ? "checked" : ""} aria-label="Toggle task" />
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="task-delete" aria-label="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>`;

      li.querySelector(".task-check").addEventListener("change", () => toggleTask(task.id));
      li.querySelector(".task-delete").addEventListener("click", () => deleteTask(task.id));

      list.appendChild(li);
    });
  }
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

document.getElementById("task-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("task-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  await addTask(text);
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

fetchTasks();
