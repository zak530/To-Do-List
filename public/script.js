const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

// Legge tutti i task
async function fetchTodos() {
  try {
    const response = await fetch("/api/todos");

    if (!response.ok) {
      throw new Error("Errore nel caricamento");
    }

    const todos = await response.json();
    todoList.innerHTML = "";

    todos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.dataset.id = todo.id;

      li.innerHTML = `
        <input type="text" disabled>
        <button onclick="editTodo(${todo.id})">Edit</button>
        <button onclick="deleteTodo(${todo.id})">Delete</button>
      `;

      li.querySelector("input").value = todo.title;
      li.dataset.completed = todo.completed;
      todoList.appendChild(li);
    });
  } catch (error) {
    console.error(error);
  }
}

// Aggiunge un task
async function addTodo(title) {
  const response = await fetch("/api/todos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    throw new Error("Errore durante l'aggiunta");
  }

  await fetchTodos();
}

// Modifica un task
async function editTodo(id) {
  const li = document.querySelector(`[data-id='${id}']`);
  const input = li.querySelector("input");

  input.disabled = false;
  input.focus();

  const button = li.querySelector("button");
  button.textContent = "Save";

  button.onclick = async function () {
    const response = await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: input.value,
        completed: Number(li.dataset.completed),
      }),
    });

    if (!response.ok) {
      alert("Errore durante la modifica");
      return;
    }

    await fetchTodos();
  };
}

// Elimina un task
async function deleteTodo(id) {
  const response = await fetch(`/api/todos/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    alert("Errore durante l'eliminazione");
    return;
  }

  await fetchTodos();
}

// Gestisce il form
todoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = todoInput.value.trim();

  if (!title) return;

  try {
    await addTodo(title);
    todoInput.value = "";
  } catch (error) {
    alert(error.message);
  }
});

fetchTodos();