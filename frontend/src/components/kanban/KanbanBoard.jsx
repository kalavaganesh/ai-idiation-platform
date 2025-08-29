import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import api from '../../services/api';

export default function KanbanBoard() {
  const { projectId } = useParams();
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const processTasksIntoColumns = (tasks) => {
    const statuses = ['todo', 'in_progress', 'done'];
    const cols = {};
    statuses.forEach(s => cols[s] = { title: s.replace('_', ' ').toUpperCase(), tasks: [] });
    tasks.forEach(t => {
      const s = (t.status || 'todo').toLowerCase();
      if (!cols[s]) cols[s] = { title: s.toUpperCase(), tasks: [] };
      cols[s].tasks.push(t);
    });
    return cols;
  };

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await api.get(`/projects/${projectId}/tasks`);
        const tasks = res.data.data || res.data.tasks || [];
        setColumns(processTasksIntoColumns(tasks));
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [projectId]);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newColumns = JSON.parse(JSON.stringify(columns));
    const sourceCol = newColumns[source.droppableId];
    const destCol = newColumns[destination.droppableId];
    const [moved] = sourceCol.tasks.splice(source.index, 1);
    destCol.tasks.splice(destination.index, 0, moved);
    setColumns(newColumns);

    try {
      await api.put(`/tasks/${draggableId}`, { status: destination.droppableId, position: destination.index });
    } catch (e) {
      console.error('Update task failed', e);
    }
  };

  if (loading) return <p>Loading board...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="page-container">
      <h2>Kanban Board</h2>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-container">
          {Object.entries(columns).map(([columnId, column]) => (
            <Droppable key={columnId} droppableId={columnId}>
              {(provided) => (
                <div className="kanban-column" ref={provided.innerRef} {...provided.droppableProps}>
                  <h3>{column.title}</h3>
                  {column.tasks.map((task, index) => (
                    <Draggable key={task._id} draggableId={task._id} index={index}>
                      {(provided) => (
                        <div className="kanban-card" ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                          <strong>{task.title || 'Untitled task'}</strong>
                          <div className="meta">Assignee: {task.assignee?.name || 'Unassigned'}</div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
