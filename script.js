// ==========================================
// 1. دریافت عناصر DOM
// ==========================================
const input = document.getElementById("input");
const addbtn = document.getElementById("addbtn");
const list = document.getElementById("list");
const search = document.getElementById("search");
const all = document.getElementById("all");
const active = document.getElementById("active");
const completed = document.getElementById("completed");
const counter = document.getElementById("counter");
const clearCompleted = document.getElementById("clearCompleted");
const toast = document.getElementById("toast");
const loginBox = document.getElementById("loginBox");
const firstName = document.getElementById("firstName");
const lastName = document.getElementById("lastName");
const job = document.getElementById("job");
const startBtn = document.getElementById("startBtn");
const welcome = document.getElementById("welcome");
const editModal = document.getElementById("editModal");
const editInput = document.getElementById("editInput");
const saveEdit = document.getElementById("saveEdit");
const cancelEdit = document.getElementById("cancelEdit");
const logoutBtn = document.getElementById("logoutBtn");
const category = document.getElementById("category");
const categoryFilter = document.getElementById("categoryFilter");
const priority = document.getElementById("priority");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const deadlineDate = document.getElementById("deadlineDate");
const deadlineTime = document.getElementById("deadlineTime");

// ==========================================
// 2. حالت اولیه متغیرها (State)
// ==========================================
let user = JSON.parse(localStorage.getItem("user")) || null;
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let draggedId = null;
let currentEditId = null;

// ==========================================
// 3. توابع Todo (ایجاد، ویرایش، حذف، تکمیل)
// ==========================================
function addTodo() {
  if (input.value.trim() === "") {
    return;
  }

  todos.push({
    id: Date.now(),
    text: input.value.trim(),
    completed: false,
    category: category ? category.value : "General",
    priority: priority ? priority.value : "Low",
    deadlineDate: deadlineDate ? deadlineDate.value : "",
    deadlineTime: deadlineTime ? deadlineTime.value : "",
  });

  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
  input.value = "";
  if (deadlineDate) deadlineDate.value = "";
  if (deadlineTime) deadlineTime.value = "";
  showToast("✅ Todo Added");
}

function deleteTodo(e) {
  const li = e.currentTarget.parentElement.parentElement;
  const id = Number(li.dataset.id);
  const index = todos.findIndex((todo) => todo.id === id);
  if (index !== -1) {
    todos.splice(index, 1);
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
    showToast("🗑 Todo Deleted");
  }
}

function completeTodo(e) {
  const li = e.currentTarget.parentElement.parentElement;
  const id = Number(li.dataset.id);
  const index = todos.findIndex((todo) => todo.id === id);
  if (index !== -1) {
    todos[index].completed = !todos[index].completed;
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
    showToast("✔️ Todo Completed");
  }
}

function createTodo(todo) {
  const li = document.createElement("li");
  li.draggable = true;
  li.dataset.id = todo.id;

  // اضافه کردن متن Todo
  const textSpan = document.createElement("span");
  textSpan.textContent = todo.text;
  li.appendChild(textSpan);

  if (todo.completed) {
    li.classList.add("complete");
  }

  // نشانگر اولویت
  if (todo.priority) {
    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority ${todo.priority}`;
    priorityBadge.textContent = todo.priority;
    li.prepend(priorityBadge);
  }
  // نشانگر دسته‌بندی
  if (todo.category) {
    const badge = document.createElement("span");
    badge.className = "category";
    badge.textContent = todo.category;
    li.prepend(badge);
  }

  // ددلاین
  if (todo.deadlineDate && todo.deadlineTime) {
    const deadline = document.createElement("span");
    deadline.className = "deadline";
    deadline.textContent = formatDeadline(todo);
    li.appendChild(deadline);
  }

  // دکمه‌ها
  const actions = document.createElement("div");
  actions.className = "actions";

  const completeBtn = document.createElement("button");
  completeBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
  completeBtn.className = "complete-btn";
  completeBtn.addEventListener("click", completeTodo);

  const editBtn = document.createElement("button");
  editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
  editBtn.className = "edit-btn";
  editBtn.addEventListener("click", editTodo);

  const deleteBtn = document.createElement("button");
  deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
  deleteBtn.className = "delete-btn";
  deleteBtn.addEventListener("click", deleteTodo);

  actions.appendChild(completeBtn);
  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(actions);
  list.appendChild(li);

  checkDeadline(todo, li);

  // Drag & Drop Listeners
  li.addEventListener("dragstart", dragStart);
  li.addEventListener("dragover", dragOver);
  li.addEventListener("drop", drop);
}

function renderTodos() {
  let filteredTodos = [...todos];

  if (categoryFilter && categoryFilter.value !== "All") {
    filteredTodos = filteredTodos.filter(
      (todo) => todo.category === categoryFilter.value,
    );
  }

  list.innerHTML = "";

  if (filteredTodos.length === 0) {
    list.innerHTML = "<p class='empty'>😎🎉 No Todos yet</p>";
    updateCounter();
    updateProgress();
    return;
  }

  filteredTodos.forEach((todo) => {
    createTodo(todo);
  });

  updateCounter();
  updateProgress();
}

function editTodo(e) {
  const li = e.currentTarget.parentElement.parentElement;
  currentEditId = Number(li.dataset.id);

  const todo = todos.find((todo) => todo.id === currentEditId);
  if (todo) {
    editInput.value = todo.text;
    editModal.style.display = "flex";
  }
}

function saveEditedTodo() {
  if (editInput.value.trim() === "") {
    return;
  }
  const todo = todos.find((todo) => todo.id === currentEditId);
  if (!todo) return;

  todo.text = editInput.value.trim();
  localStorage.setItem("todos", JSON.stringify(todos));
  editModal.style.display = "none";
  renderTodos();
}

function closeModal() {
  editModal.style.display = "none";
}

// ==========================================
// 4. جستجو، فیلتر و شمارنده
// ==========================================
function searchTodo() {
  const value = search.value.toLowerCase();
  list.innerHTML = "";
  const filtered = todos.filter((todo) =>
    todo.text.toLowerCase().includes(value),
  );
  filtered.forEach((todo) => createTodo(todo));
}

function filterTodo(type) {
  list.innerHTML = "";
  let filtered = [];
  if (type === "all") {
    filtered = todos;
  } else if (type === "active") {
    filtered = todos.filter((todo) => !todo.completed);
  } else if (type === "completed") {
    filtered = todos.filter((todo) => todo.completed);
  }
  filtered.forEach((todo) => createTodo(todo));
}

function updateCounter() {
  if (!counter) return;
  const total = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const activeCount = total - completedCount;
  counter.innerHTML = `
📝 ${total} Tasks
&nbsp;&nbsp;|&nbsp;&nbsp;
⏳ ${activeCount} Active
&nbsp;&nbsp;|&nbsp;&nbsp;
✅ ${completedCount} Completed`;
}

function clearCompletedTodos() {
  todos = todos.filter((todo) => !todo.completed);
  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
}
function setActiveButton(button) {
  if (!button) return;
  if (all) all.classList.remove("active");
  if (active) active.classList.remove("active");
  if (completed) completed.classList.remove("active");
  button.classList.add("active");
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

// ==========================================
// 5. قابلیت Drag & Drop
// ==========================================
function dragStart(e) {
  draggedId = Number(e.currentTarget.dataset.id);
}

function dragOver(e) {
  e.preventDefault();
}

function drop(e) {
  e.preventDefault();
  const droppedId = Number(e.currentTarget.dataset.id);
  const draggedIndex = todos.findIndex((todo) => todo.id === draggedId);
  const droppedIndex = todos.findIndex((todo) => todo.id === droppedId);

  if (draggedIndex !== -1 && droppedIndex !== -1) {
    const draggedTodo = todos.splice(draggedIndex, 1)[0];
    todos.splice(droppedIndex, 0, draggedTodo);
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
  }
}

// ==========================================
// 6. مدیریت پروفایل کاربر
// ==========================================
function checkUser() {
  const container = document.querySelector(".container");
  if (user !== null) {
    if (loginBox) loginBox.style.display = "none";
    if (container) container.style.display = "block";
    if (logoutBtn) logoutBtn.style.display = "block";
    if (welcome) {
      welcome.innerHTML = `👋 Welcome, ${user.firstName} ${user.lastName}<br>
        💼 ${user.job}<br>
        📅 Joined : ${user.joined}
        `;
    }
  } else {
    if (loginBox) loginBox.style.display = "flex";
    if (container) container.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "none";
  }
}

function saveUser() {
  if (
    firstName.value.trim() === "" ||
    lastName.value.trim() === "" ||
    job.value === ""
  ) {
    alert("Please fill all fields.");
    return;
  }

  user = {
    firstName: firstName.value.trim(),
    lastName: lastName.value.trim(),
    job: job.value,
    joined: new Date().toLocaleDateString(),
  };

  localStorage.setItem("user", JSON.stringify(user));
  checkUser();
}

function logout() {
  localStorage.removeItem("user");
  user = null;
  if (loginBox) loginBox.style.display = "flex";
  const container = document.querySelector(".container");
  if (container) container.style.display = "none";
  if (welcome) welcome.innerHTML = "";
  if (firstName) firstName.value = "";
  if (lastName) lastName.value = "";
  if (job) job.value = "";
  if (logoutBtn) logoutBtn.style.display = "none";
}

// ==========================================
// 7. تابع Progress و Deadline
// ==========================================
function updateProgress() {
  if (!progressFill || !progressText) return;
  const total = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  let percent = 0;
  if (total > 0) {
    percent = Math.round((completedCount / total) * 100);
  }
  progressFill.style.width = percent + "%";
  progressText.textContent = `${completedCount} / ${total} Completed (${percent}%)`;
}

function checkDeadline(todo, element) {
  if (!todo.deadlineDate || !todo.deadlineTime || todo.completed) {
    return;
  }
  const deadline = new Date(`${todo.deadlineDate}T${todo.deadlineTime}`);
  const now = new Date();

  if (deadline < now) {
    element.classList.add("expired");
  }
}

function formatDeadline(todo) {
  if (!todo.deadlineDate || !todo.deadlineTime) {
    return "";
  }
  const deadline = new Date(`${todo.deadlineDate}T${todo.deadlineTime}`);
  const now = new Date();

  if (deadline < now) {
    return "🔴 Expired";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const deadlineDay = new Date(deadline);
  deadlineDay.setHours(0, 0, 0, 0);
  if (deadlineDay.getTime() === today.getTime()) {
    return `⏰ Today • ${todo.deadlineTime}`;
  }

  if (deadlineDay.getTime() === tomorrow.getTime()) {
    return `⏰ Tomorrow • ${todo.deadlineTime}`;
  }

  return `⏰ ${todo.deadlineDate} • ${todo.deadlineTime}`;
}

// ==========================================
// 8. Event Listener ها و اجرای اولیه
// ==========================================
if (addbtn) addbtn.addEventListener("click", addTodo);

if (input) {
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      addTodo();
    }
  });
}

if (search) search.addEventListener("input", searchTodo);

if (all) {
  all.addEventListener("click", () => {
    filterTodo("all");
    setActiveButton(all);
  });
}

if (active) {
  active.addEventListener("click", () => {
    filterTodo("active");
    setActiveButton(active);
  });
}

if (completed) {
  completed.addEventListener("click", () => {
    filterTodo("completed");
    setActiveButton(completed);
  });
}

if (clearCompleted)
  clearCompleted.addEventListener("click", clearCompletedTodos);
if (startBtn) startBtn.addEventListener("click", saveUser);
if (saveEdit) saveEdit.addEventListener("click", saveEditedTodo);
if (cancelEdit) cancelEdit.addEventListener("click", closeModal);
if (logoutBtn) logoutBtn.addEventListener("click", logout);
if (categoryFilter) categoryFilter.addEventListener("change", renderTodos);

if (loginBox) {
  loginBox.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      saveUser();
    }
  });
}

if (editInput) {
  editInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      saveEditedTodo();
    } else if (e.key === "Escape") {
      closeModal();
    }
  });
}

// اجرای اولیه برنامه
setActiveButton(all);
checkUser();
renderTodos();

// چک کردن ددلاین‌ها به صورت دوره‌ای هر ۶ ثانیه
setInterval(() => {
  renderTodos();
}, 6000);
