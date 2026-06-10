import { Draggable } from '@hello-pangea/dnd';

const PRIORITY_ICONS = { HIGH: '🔴', MEDIUM: '🟡', LOW: '🟢' };

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function TaskCard({ task, index, onEdit, onDelete }) {
  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          id={`task-card-${task.id}`}
          className={`task-card priority-${task.priority} ${snapshot.isDragging ? 'is-dragging' : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          {/* Header row */}
          <div className="task-card-header">
            <div className="task-title">{task.title}</div>
            <div className="task-card-actions">
              <button
                id={`edit-task-${task.id}`}
                className="task-action-btn edit"
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                title="Edit task"
              >
                ✎
              </button>
              <button
                id={`delete-task-${task.id}`}
                className="task-action-btn delete"
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                title="Delete task"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          {/* Footer */}
          <div className="task-card-footer">
            <span className={`priority-badge ${task.priority}`}>
              {PRIORITY_ICONS[task.priority]} {task.priority}
            </span>
            <span className="task-date">{formatDate(task.created_at)}</span>
          </div>
        </div>
      )}
    </Draggable>
  );
}
