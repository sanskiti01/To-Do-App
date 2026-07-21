import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function TodoDashboard() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const navigate = useNavigate();

  // Get all todos
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/todos",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message);
          return;
        }

        setTodos(data);
      } catch (error) {
        console.log(error);
        alert("Could not load todos");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, []);

  // Add new task
  const handleAddTodo = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/todos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      setTodos([...todos, data]);
      setTitle("");
    } catch (error) {
      console.log(error);
      alert("Could not add task");
    }
  };

  // Complete or undo task
  const handleToggleComplete = async (todo) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/todos/${todo._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            completed: !todo.completed,
          }),
        }
      );

      const updatedTodo = await response.json();

      if (!response.ok) {
        alert(updatedTodo.message);
        return;
      }

      setTodos(
        todos.map((item) =>
          item._id === updatedTodo._id
            ? updatedTodo
            : item
        )
      );
    } catch (error) {
      console.log(error);
      alert("Could not update task");
    }
  };

  // Start editing
  const handleEdit = (todo) => {
    setEditingId(todo._id);
    setEditTitle(todo.title);
  };

  // Save edited task
  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/todos/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editTitle,
          }),
        }
      );

      const updatedTodo = await response.json();

      if (!response.ok) {
        alert(updatedTodo.message);
        return;
      }

      setTodos(
        todos.map((todo) =>
          todo._id === id ? updatedTodo : todo
        )
      );

      setEditingId(null);
      setEditTitle("");
    } catch (error) {
      console.log(error);
      alert("Could not edit task");
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/todos/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.message);
        return;
      }

      setTodos(
        todos.filter((todo) => todo._id !== id)
      );
    } catch (error) {
      console.log(error);
      alert("Could not delete task");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Filter tasks
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") {
      return !todo.completed;
    }

    if (filter === "completed") {
      return todo.completed;
    }

    return true;
  });

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <div>

      <h1>My Todo List</h1>

      <button onClick={handleLogout}>
        Logout
      </button>

      <hr />

      {/* Add Task */}

      <form onSubmit={handleAddTodo}>
        <input
          type="text"
          placeholder="Enter a task"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
        />

        <button type="submit">
          Add Task
        </button>
      </form>

      <br />

      {/* Filters */}

      <div>
        <button onClick={() => setFilter("all")}>
          All
        </button>

        <button onClick={() => setFilter("active")}>
          Active
        </button>

        <button onClick={() => setFilter("completed")}>
          Completed
        </button>
      </div>

      <hr />

      {/* Todo List */}

      {filteredTodos.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        filteredTodos.map((todo) => (
          <div key={todo._id}>

            {editingId === todo._id ? (
              <div>

                <input
                  type="text"
                  value={editTitle}
                  onChange={(event) =>
                    setEditTitle(event.target.value)
                  }
                />

                <button
                  onClick={() =>
                    handleSaveEdit(todo._id)
                  }
                >
                  Save
                </button>

                <button
                  onClick={() => {
                    setEditingId(null);
                    setEditTitle("");
                  }}
                >
                  Cancel
                </button>

              </div>
            ) : (
              <p>
                {todo.completed ? "✓ " : ""}
                {todo.title}
              </p>
            )}

            <button
              onClick={() =>
                handleToggleComplete(todo)
              }
            >
              {todo.completed ? "Undo" : "Complete"}
            </button>

            <button
              onClick={() => handleEdit(todo)}
            >
              Edit
            </button>

            <button
              onClick={() =>
                handleDelete(todo._id)
              }
            >
              Delete
            </button>

            <hr />

          </div>
        ))
      )}

    </div>
  );
}

export default TodoDashboard;