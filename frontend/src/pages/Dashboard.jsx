import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [editingTaskId, setEditingTaskId] = useState(null);

  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editDueDate, setEditDueDate] = useState("");
  

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;
  const pendingTasks = tasks.filter(t => t.status === "Pending").length;
  const completionPercentage =
  totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);
  
  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Fetch Tasks
 const fetchTasks = async () => {
  try {
    const token = localStorage.getItem("token");


    const res = await API.get("/tasks", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setTasks(res.data || []);
  } catch (error) {

    toast.error("Failed to fetch tasks");
  }
};

  // Create Task
  const createTask = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/tasks",
        { title, description, priority, dueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Task Created");

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

      fetchTasks();
    } catch (error) {
      toast.error("Failed to create task");
    }
  };

  // Start Edit
  const startEdit = (task) => {
    setEditingTaskId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);

    if (task.dueDate) {
      setEditDueDate(task.dueDate.split("T")[0]);
    }
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle("");
    setEditDescription("");
    setEditPriority("Medium");
    setEditDueDate("");
  };

  // Update Task
  const updateTask = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/tasks/${id}`,
        {
          title: editTitle,
          description: editDescription,
          priority: editPriority,
          dueDate: editDueDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Task Updated");

      cancelEdit();
      fetchTasks();
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  // Delete Task
  const deleteTask = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.delete(`/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.error("Task Deleted");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  // Complete Task
  const completeTask = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.patch(
        `/tasks/${id}/status`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Task Completed");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  // Filters
    const filteredTasks = tasks.filter((task) => {
    const statusMatch =
      statusFilter === "All" || task.status === statusFilter;

    const priorityMatch =
      priorityFilter === "All" || task.priority === priorityFilter;

    const searchMatch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())

    return statusMatch && priorityMatch && searchMatch;
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="section greeting-card">
      <h2>Welcome Back, {user?.name} !</h2>
      <p>Stay organized, stay productive, and finish your goals today.</p>
    </div>

      {/* HEADER */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Task Dashboard</h1>
        <button className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>
        {/* Stats */}
      <div className="section stats-row">
        <div className="task-card stat-card">
        <h3>Total</h3>
        <h2>{totalTasks}</h2>
        </div>

        <div className="task-card stat-card">
            <h3>Pending</h3>
            <h2>{pendingTasks}</h2>
        </div>

        <div className="task-card stat-card">
            <h3>Completed</h3>
            <h2>{completedTasks}</h2>
        </div>
    </div>

      <div className="section">
        <div className="progress-header">
          <h3>Task Progress</h3>
          <span>{completionPercentage}% Completed</span>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>
      {/* CREATE TASK */}
      <div className="section">
        <h2>Create Task</h2>

        <form onSubmit={createTask}>
          <input
            className="input"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            className="input"
            placeholder="Task Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <select
            className="input"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <input
            className="input"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />

          <button className="btn btn-primary" type="submit">
            Create Task
          </button>
        </form>
      </div>

      {/* SEARCH */}
      <div className="section">
        <div className="search-container">
          <input
            className="input"
            type="text"
            placeholder="Search tasks by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setSearchQuery(searchTerm);
              }
            }}
          />

          <button
            className="btn btn-primary"
            onClick={() => setSearchQuery(searchTerm)}
          >
            Search
          </button>

          <button
            className="btn btn-danger"
            onClick={() => {
              setSearchTerm("");
              setSearchQuery("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="section filters">
        <div>
          <label>Status</label>
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label>Priority</label>
          <select
            className="input"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* TASK LIST */}
      {filteredTasks.length === 0 ? (
        <div className="task-card empty">
          <h2>No Tasks Yet</h2>
        </div>
      ) : (
        filteredTasks.map((task) => (
          <div key={task._id} className="task-card">

            {editingTaskId === task._id ? (
              <>
                <input
                  className="input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />

                <textarea
                  className="input"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />

                <select
                  className="input"
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                <input
                  className="input"
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                />

                <button className="btn btn-primary" onClick={() => updateTask(task._id)}>
                  Save
                </button>

                <button className="btn" onClick={cancelEdit}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <h3 className="task-title"> {task.title}</h3>

                <p className="task-description">
                  {task.description}
                </p>

                <div className="task-meta">
                  <span
                    className={`priority-badge priority-${task.priority.toLowerCase()}`}
                  >
                    {task.priority} Priority
                  </span>

                  <span
                    className={`status-badge status-${task.status.toLowerCase()}`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="due-date">
                  Due:{" "}
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "N/A"}
                </div>

                <div className="task-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => startEdit(task)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-success"
                    onClick={() => completeTask(task._id)}
                  >
                    Complete
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => deleteTask(task._id)}
                  >
                     Delete
                  </button>
                </div>
              </>
                
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default Dashboard;