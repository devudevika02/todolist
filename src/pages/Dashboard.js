import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import {
  FaTrash,
  FaEdit,
  FaCheck,
  FaCalendarAlt,
  FaSearch,
  FaCheckCircle, // ✅ New tick icon
} from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import "../App.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const tasksPerPage = 5;

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("loggedIn");
    if (!isLoggedIn) navigate("/login");

    api.get("csrf/")
      .then((res) => {
        api.defaults.headers.common["X-CSRFToken"] = res.data.csrfToken;
        fetchTasks();
      })
      .catch(() => toast.error("Could not load CSRF token"));
  }, []);

  useEffect(() => {
    document.body.classList.toggle("modal-open", showDeleteModal);
  }, [showDeleteModal]);

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks/");
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to fetch tasks");
    }
  };

  const handleAdd = async () => {
    if (!newTask.trim() || !dueDate) {
      toast.error("Please enter task and select date");
      return;
    }
    try {
      await api.post("/tasks/", { title: newTask, due_date: dueDate });
      toast.success("Task added!");
      setNewTask("");
      setDueDate("");
      fetchTasks();
    } catch (err) {
      toast.error("Failed to add task");
    }
  };

  const confirmDelete = (id) => {
    setTaskToDelete(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/tasks/${taskToDelete}/`);
      toast.success("Task deleted");
      setShowDeleteModal(false);
      fetchTasks();
    } catch (err) {
      toast.error("Failed to delete task");
    }
  };

  const handleToggleDone = async (task) => {
    try {
      await api.put(`/tasks/${task.id}/`, {
        ...task,
        is_completed: !task.is_completed,
      });
      fetchTasks();
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  const handleEdit = async () => {
    if (!editTitle.trim() || !editDate) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await api.put(`/tasks/${editingId}/`, {
        title: editTitle,
        due_date: editDate,
      });
      toast.success("Task updated!");
      setEditingId(null);
      fetchTasks();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleExport = async (format) => {
    try {
      const res = await fetch(`/api/export/${format}/`, {
        method: "GET",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tasks.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Export failed");
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      await api.post("/tasks/import/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Imported successfully");
      fetchTasks();
    } catch (err) {
      toast.error("Import failed");
    }
  };

  const handleLogout = async () => {
    await api.post("/logout/");
    localStorage.removeItem("loggedIn");
    navigate("/login");
  };

  const filteredTasks = tasks
    .filter((task) =>
      task?.title?.toLowerCase().includes(search.trim().toLowerCase())
    )
    .filter((task) => {
      if (filter === "pending") return !task.is_completed;
      if (filter === "completed") return task.is_completed;
      return true;
    });

  const startIndex = (currentPage - 1) * tasksPerPage;
  const paginatedTasks = filteredTasks.slice(startIndex, startIndex + tasksPerPage);
  const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);

  return (
    <div className="container py-4">
      <ToastContainer position="top-center" />

      {/* ✅ Header with Animated Logo */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <h2 className="mb-2 d-flex align-items-center animated-logo">
          <FaCheckCircle className="me-2 text-success" size={36} />
          Listö
        </h2>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      {/* ✅ Search */}
      <div className="row mb-3">
        <div className="col-12 col-md-8">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-outline-secondary" type="button">
              <FaSearch />
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Filters / Export / Import */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <div className="dropdown">
          <button className="btn btn-secondary dropdown-toggle" data-bs-toggle="dropdown">Filter</button>
          <ul className="dropdown-menu">
            <li><button className="dropdown-item" onClick={() => setFilter("all")}>All</button></li>
            <li><button className="dropdown-item" onClick={() => setFilter("pending")}>Pending</button></li>
            <li><button className="dropdown-item" onClick={() => setFilter("completed")}>Completed</button></li>
          </ul>
        </div>

        <div className="dropdown">
          <button className="btn btn-outline-primary dropdown-toggle" data-bs-toggle="dropdown">Export</button>
          <ul className="dropdown-menu">
            {["csv", "json", "xml", "sql"].map(format => (
              <li key={format}>
                <button className="dropdown-item" onClick={() => handleExport(format)}>
                  {format.toUpperCase()}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="dropdown">
          <button className="btn btn-outline-success dropdown-toggle" data-bs-toggle="dropdown">Import</button>
          <ul className="dropdown-menu p-2">
            <li className="px-2 py-1">Supported: .csv, .json, .xml, .sql</li>
            <li>
              <input
                type="file"
                accept=".csv,.json,.xml,.sql"
                className="form-control"
                onChange={(e) => handleImport(e.target.files[0])}
              />
            </li>
          </ul>
        </div>
      </div>

      {/* ✅ Add Task */}
      <div className="row mb-3">
        <div className="col-12 col-md-5 mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="New task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-4 mb-2">
          <input
            type="date"
            className="form-control"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-3 mb-2">
          <button className="btn btn-primary w-100" onClick={handleAdd}>+ Add Task</button>
        </div>
      </div>

      {/* ✅ Task List */}
      {paginatedTasks.map((task) => (
        <div key={task.id} className="border rounded p-3 mb-2 d-flex flex-column flex-md-row align-items-md-center justify-content-between">
          <span onClick={() => handleToggleDone(task)} className="me-2">
            <FaCheck className={`check-icon ${task.is_completed ? "text-success" : ""}`} />
          </span>

          {editingId === task.id ? (
            <div className="d-flex flex-column flex-md-row flex-grow-1 gap-2 mx-2">
              <input
                type="text"
                className="form-control"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <input
                type="date"
                className="form-control"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
              <button className="btn btn-success" onClick={handleEdit}>Save</button>
            </div>
          ) : (
            <>
              <span className={`flex-grow-1 mx-2 ${task.is_completed ? "text-decoration-line-through text-muted" : ""}`}>
                {task.title} <FaCalendarAlt /> {task.due_date}
              </span>
              <div className="d-flex gap-3 mt-2 mt-md-0">
                <FaEdit className="edit-icon text-primary" onClick={() => {
                  setEditingId(task.id);
                  setEditTitle(task.title);
                  setEditDate(task.due_date);
                }} />
                <FaTrash className="delete-icon text-danger" onClick={() => confirmDelete(task.id)} />
              </div>
            </>
          )}
        </div>
      ))}

      {/* ✅ Pagination */}
      <nav className="mt-4">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>
              &laquo; Previous
            </button>
          </li>
          <li className="page-item active mx-2">
            <span className="page-link">{currentPage}</span>
          </li>
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>
              Next &raquo;
            </button>
          </li>
        </ul>
      </nav>

      {/* ✅ Delete Confirmation Modal */}
      {showDeleteModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Confirm Deletion</h5>
                  <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
                </div>
                <div className="modal-body">
                  <p>Are you sure you want to delete this task?</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
                  <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
