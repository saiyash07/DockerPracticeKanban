import { useState, useEffect, useCallback } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import Board from './components/Board';
import TaskModal from './components/TaskModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const COLUMNS = [
  { id: 'TODO',        label: 'To Do',       color: '#4f8ef7', emoji: '📋' },
  { id: 'IN_PROGRESS', label: 'In Progress',  color: '#a78bfa', emoji: '⚡' },
  { id: 'DONE',        label: 'Done',         color: '#4ade80', emoji: '✅' },
];

export default function App() {
  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [toasts,  setToasts]  = useState([]);

  // Modal state
  const [modal, setModal] = useState({ open: false, mode: 'create', task: null, defaultStatus: 'TODO' });

  // ── Toast helpers ─────────────────────────────────────────────────────────
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  // ── Fetch all tasks ───────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`${API_URL}/api/tasks`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(`Failed to load tasks: ${err.message}. Is the backend running?`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ── Create task ───────────────────────────────────────────────────────────
  const handleCreate = useCallback(async (formData) => {
    try {
      const res = await fetch(`${API_URL}/api/tasks`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(formData),
      });
      if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
      addToast('Task created successfully ✨', 'success');
      setModal({ open: false });
    } catch (err) {
      addToast(`Error: ${err.message}`, 'error');
    }
  }, [addToast]);

  // ── Update task ───────────────────────────────────────────────────────────
  const handleUpdate = useCallback(async (id, formData) => {
    try {
      const res = await fetch(`${API_URL}/api/tasks/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(formData),
      });
      if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
      addToast('Task updated ✓', 'success');
      setModal({ open: false });
    } catch (err) {
      addToast(`Error: ${err.message}`, 'error');
    }
  }, [addToast]);

  // ── Delete task ───────────────────────────────────────────────────────────
  const handleDelete = useCallback(async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      addToast('Task deleted', 'info');
    } catch (err) {
      addToast(`Error: ${err.message}`, 'error');
    }
  }, [addToast]);

  // ── Drag and drop ─────────────────────────────────────────────────────────
  const onDragEnd = useCallback(async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId    = parseInt(draggableId);
    const newStatus = destination.droppableId;

    // Optimistic update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

    try {
      const res = await fetch(`${API_URL}/api/tasks/${taskId}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      addToast(`Moved to ${COLUMNS.find(c => c.id === newStatus)?.label} ↗`, 'info');
    } catch (err) {
      // Rollback on failure
      fetchTasks();
      addToast(`Failed to move task: ${err.message}`, 'error');
    }
  }, [addToast, fetchTasks]);

  // ── Open modal helpers ────────────────────────────────────────────────────
  const openCreate = (defaultStatus = 'TODO') => {
    setModal({ open: true, mode: 'create', task: null, defaultStatus });
  };
  const openEdit = (task) => {
    setModal({ open: true, mode: 'edit', task, defaultStatus: task.status });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Connecting to backend…</span>
      </div>
    );
  }

  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter(t => t.status === col.id);
    return acc;
  }, {});

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🗂️</div>
          <div>
            <div className="header-title">KanbanBoard</div>
            <div className="header-subtitle">Docker Practice Project</div>
          </div>
        </div>
        <div className="header-actions">
          <div className="task-count-badge">
            <span>📌</span>
            <span>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
          </div>
          <button id="add-task-btn" className="btn btn-primary" onClick={() => openCreate()}>
            + New Task
          </button>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="error-banner">
          <span>⚠️</span> {error}
          <button
            onClick={fetchTasks}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'underline' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Kanban Board */}
      <main className="board-wrapper">
        <DragDropContext onDragEnd={onDragEnd}>
          <Board
            columns={COLUMNS}
            tasksByStatus={tasksByStatus}
            onAddTask={openCreate}
            onEditTask={openEdit}
            onDeleteTask={handleDelete}
          />
        </DragDropContext>
      </main>

      {/* Task Modal */}
      {modal.open && (
        <TaskModal
          mode={modal.mode}
          task={modal.task}
          defaultStatus={modal.defaultStatus}
          onClose={() => setModal({ open: false })}
          onSubmit={modal.mode === 'create'
            ? handleCreate
            : (data) => handleUpdate(modal.task.id, data)
          }
        />
      )}

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && '✓ '}
            {t.type === 'error'   && '✕ '}
            {t.type === 'info'    && 'ℹ '}
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
