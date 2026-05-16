import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { Columns3, Calendar, Paperclip, Clock } from 'lucide-react';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';
import TaskDetailsModal from '../components/ui/TaskDetailsModal';

const columns = [
  { id: 'pending', title: 'Pending', color: 'border-warning/50', bg: 'bg-warning/5' },
  { id: 'in-progress', title: 'In Progress', color: 'border-secondary/50', bg: 'bg-secondary/5' },
  { id: 'completed', title: 'Completed', color: 'border-success/50', bg: 'bg-success/5' },
];
const priorityColors = { low: 'bg-dark-muted/30 text-dark-muted', medium: 'bg-primary/20 text-primary', high: 'bg-warning/20 text-warning', urgent: 'bg-danger/20 text-danger' };

export default function KanbanBoard() {
  const [tasks, setTasks] = useState({ pending: [], 'in-progress': [], completed: [] });
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleCreated = (task) => {
      setTasks((prev) => ({
        ...prev,
        [task.status]: [task, ...(prev[task.status] || [])]
      }));
    };

    const handleUpdated = (updatedTask) => {
      setTasks((prev) => {
        // First remove from wherever it was
        const next = {
          pending: prev.pending.filter((t) => t._id !== updatedTask._id),
          'in-progress': prev['in-progress'].filter((t) => t._id !== updatedTask._id),
          completed: prev.completed.filter((t) => t._id !== updatedTask._id),
        };
        // Add to new status array
        next[updatedTask.status].push(updatedTask);
        return next;
      });

      if (selectedTask?._id === updatedTask._id) {
        setSelectedTask(updatedTask);
      }
    };

    const handleDeleted = (taskId) => {
      setTasks((prev) => ({
        pending: prev.pending.filter((t) => t._id !== taskId),
        'in-progress': prev['in-progress'].filter((t) => t._id !== taskId),
        completed: prev.completed.filter((t) => t._id !== taskId),
      }));
      if (selectedTask?._id === taskId) {
        setSelectedTask(null);
      }
    };

    socket.on('task_created', handleCreated);
    socket.on('task_updated', handleUpdated);
    socket.on('task_deleted', handleDeleted);

    return () => {
      socket.off('task_created', handleCreated);
      socket.off('task_updated', handleUpdated);
      socket.off('task_deleted', handleDeleted);
    };
  }, [socket, selectedTask]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await taskAPI.getAll({ limit: 200 });
        const grouped = { pending: [], 'in-progress': [], completed: [] };
        data.data.forEach((t) => { if (grouped[t.status]) grouped[t.status].push(t); });
        setTasks(grouped);
      } catch { /* ignore */ }
      setLoading(false);
    };
    load();
  }, []);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) return;

    const srcCol = [...tasks[source.droppableId]];
    const destCol = source.droppableId === destination.droppableId ? srcCol : [...tasks[destination.droppableId]];
    const [moved] = srcCol.splice(source.index, 1);
    moved.status = destination.droppableId;
    destCol.splice(destination.index, 0, moved);

    setTasks((prev) => ({
      ...prev,
      [source.droppableId]: srcCol,
      ...(source.droppableId !== destination.droppableId && { [destination.droppableId]: destCol }),
    }));

    try {
      await taskAPI.updateStatus(draggableId, destination.droppableId);
      toast.success(`Moved to ${destination.droppableId}`);
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Columns3 size={24} /> Kanban Board</h1>
        <p className="text-dark-muted text-sm mt-1">Drag and drop tasks between columns</p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {columns.map((col) => (
            <div key={col.id} className={`rounded-xl border ${col.color} ${col.bg} min-h-[60vh]`}>
              <div className="p-4 border-b border-dark-border/30">
                <h3 className="text-sm font-semibold text-white flex items-center justify-between">
                  {col.title}
                  <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">{tasks[col.id]?.length || 0}</span>
                </h3>
              </div>

              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}
                    className={`p-3 space-y-3 min-h-[200px] rounded-lg transition-all duration-300 ${snapshot.isDraggingOver ? 'bg-primary/10 ring-2 ring-primary/50 shadow-[inset_0_0_20px_rgba(139,92,246,0.1)]' : ''}`}>
                    {tasks[col.id]?.map((task, idx) => (
                      <Draggable key={task._id} draggableId={task._id} index={idx}>
                        {(provided, snapshot) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                            className={`glass-card p-4 cursor-grab active:cursor-grabbing transition-all duration-300 hover:border-primary/30 hover:-translate-y-1 ${snapshot.isDragging ? 'shadow-[0_20px_40px_rgba(139,92,246,0.3)] ring-2 ring-primary rotate-3 scale-105 z-50 bg-dark-card/95 backdrop-blur-2xl' : ''}`}
                            onClick={(e) => {
                              // Don't open if they're just dragging
                              if (e.defaultPrevented) return;
                              setSelectedTask(task);
                            }}>
                            <p className="text-sm text-dark-text font-medium mb-2">{task.title}</p>
                            
                            {/* Badges row: attachments & time */}
                            {(task.attachments?.length > 0 || task.timeSpent > 0 || task.timerRunning) && (
                              <div className="flex flex-wrap gap-2 mb-2">
                                {task.attachments?.length > 0 && (
                                  <span className="text-[10px] flex items-center gap-1 text-dark-muted bg-dark/50 px-1.5 py-0.5 rounded">
                                    <Paperclip size={10} /> {task.attachments.length}
                                  </span>
                                )}
                                {(task.timeSpent > 0 || task.timerRunning) && (
                                  <span className={`text-[10px] flex items-center gap-1 px-1.5 py-0.5 rounded ${task.timerRunning ? 'text-warning bg-warning/10' : 'text-dark-muted bg-dark/50'}`}>
                                    <Clock size={10} /> {Math.floor(task.timeSpent / 60)}m
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>{task.priority}</span>
                              <div className="flex items-center gap-2">
                                {task.assignedTo && (
                                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-[8px] font-bold" title={task.assignedTo.name}>
                                    {task.assignedTo.name?.charAt(0)}
                                  </div>
                                )}
                                {task.dueDate && (
                                  <span className={`text-[10px] flex items-center gap-0.5 ${new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-danger' : 'text-dark-muted'}`}>
                                    <Calendar size={8} />{new Date(task.dueDate).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {selectedTask && (
        <TaskDetailsModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}
    </div>
  );
}
