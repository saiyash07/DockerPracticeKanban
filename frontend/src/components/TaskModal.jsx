import { useState, useEffect } from 'react';

const STATUSES   = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

const STATUS_LABELS   = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };
const PRIORITY_LABELS = { LOW: '🟢 Low', MEDIUM: '🟡 Medium', HIGH: '🔴 High' };

export default function TaskModal({ mode, task, defaultStatus, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title:       '',
    description: '',
    status:      defaultStatus || 'TODO',
    priority:    'MEDIUM',
  });
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill form when editing
  useEffect(() => {
    if (mode === 'edit' && task) {
      setForm({
        title:       task.title       || '',
        description: task.description || '',
        status:      task.status      || 'TODO',
        priority:    task.priority    || 'MEDIUM',
      });
    }
  }, [mode, task]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    await onSubmit(form);
    setSubmitting(false);
  };

  // Close on overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div className="modal">
        {/* Modal Header */}
        <div className="modal-header">
          <h2 className="modal-title">
            {mode === 'create' ? '✨ New Task' : '✎ Edit Task'}
          </h2>
          <button id="modal-close-btn" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        {/* Form */}
        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">Task Title *</label>
            <input
              id="task-title"
              name="title"
              type="text"
              className="form-input"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              name="description"
              className="form-textarea"
              placeholder="Add more details…"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          {/* Status & Priority */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="task-status">Status</label>
              <select
                id="task-status"
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                name="priority"
                className="form-select"
                value={form.priority}
                onChange={handleChange}
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="modal-footer">
            <button
              id="modal-cancel-btn"
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              id="modal-submit-btn"
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !form.title.trim()}
            >
              {submitting
                ? '⏳ Saving…'
                : mode === 'create' ? '+ Create Task' : '✓ Save Changes'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
