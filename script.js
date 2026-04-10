const STORAGE_KEY = "pink-petal-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const count = document.getElementById("task-count");
const clearCompletedButton = document.getElementById("clear-completed");
const filters = Array.from(document.querySelectorAll(".filter"));
const template = document.getElementById("task-template");

let tasks = loadTasks();
let activeFilter = "all";

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
  });

  input.value = "";
  saveTasks();
  render();
  input.focus();
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

filters.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle("is-active", item === button));
    render();
  });
});

function render() {
  list.innerHTML = "";

  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "active") {
      return !task.completed;
    }

    if (activeFilter === "completed") {
      return task.completed;
    }

    return true;
  });

  if (visibleTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = activeFilter === "completed"
      ? "No completed tasks yet."
      : activeFilter === "active"
        ? "Everything is done. So pretty."
        : "Your list is empty. Add your first task.";
    list.append(empty);
  } else {
    visibleTasks.forEach((task) => {
      const node = template.content.firstElementChild.cloneNode(true);
      const checkbox = node.querySelector(".task-check");
      const text = node.querySelector(".task-text");
      const deleteButton = node.querySelector(".delete-button");

      checkbox.checked = task.completed;
      text.textContent = task.text;
      node.classList.toggle("is-complete", task.completed);

      checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;
        saveTasks();
        render();
      });

      deleteButton.addEventListener("click", () => {
        tasks = tasks.filter((item) => item.id !== task.id);
        saveTasks();
        render();
      });

      list.append(node);
    });
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  clearCompletedButton.disabled = tasks.every((task) => !task.completed);
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(storedTasks) ? storedTasks : [];
  } catch {
    return [];
  }
}
