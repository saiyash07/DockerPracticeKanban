import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

export default function Column({ column, tasks, onAddTask, onEditTask, onDeleteTask }) {
  return (
    <div className="column">
      {/* Column Header */}
      <div className="column-header">
        <div className="column-title-group">
          <div
            className="column-dot"
            style={{ backgroundColor: column.color, boxShadow: `0 0 6px ${column.color}60` }}
          />
          <span className="column-title">{column.label}</span>
          <span className="column-count">{tasks.length}</span>
        </div>
        <button
          id={`add-task-${column.id}`}
          className="column-add-btn"
          onClick={onAddTask}
          title={`Add task to ${column.label}`}
        >
          +
        </button>
      </div>

      {/* Droppable Body */}
      <div className="column-body">
        <Droppable droppableId={column.id}>
          {(provided, snapshot) => (
            <div
              className={`column-drop-zone ${snapshot.isDraggingOver ? 'is-dragging-over' : ''}`}
              ref={provided.innerRef}
              {...provided.droppableProps}
            >
              {tasks.length === 0 && !snapshot.isDraggingOver && (
                <div className="column-empty">
                  <div className="column-empty-icon">{column.emoji}</div>
                  <span>No tasks here</span>
                  <span>Drop tasks or click + to add</span>
                </div>
              )}

              {tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onEdit={() => onEditTask(task)}
                  onDelete={() => onDeleteTask(task.id)}
                />
              ))}

              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
}
