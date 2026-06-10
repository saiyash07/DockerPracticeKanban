import Column from './Column';

export default function Board({ columns, tasksByStatus, onAddTask, onEditTask, onDeleteTask }) {
  return (
    <div className="board">
      {columns.map(col => (
        <Column
          key={col.id}
          column={col}
          tasks={tasksByStatus[col.id] || []}
          onAddTask={() => onAddTask(col.id)}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </div>
  );
}
