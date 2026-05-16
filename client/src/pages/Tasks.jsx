import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, CheckSquare, Calendar, Trash2 } from 'lucide-react';
import { taskAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';
import TaskDetailsModal from '../components/ui/TaskDetailsModal';

const priorityColors = { low: 'bg-dark-muted/20 text-dark-muted', medium: 'bg-primary/20 text-primary', high: 'bg-warning/20 text-warning', urgent: 'bg-danger/20 text-danger' };
const statusColors = { pending: 'bg-warning/20 text-warning', 'in-progress': 'bg-secondary/20 text-secondary', completed: 'bg-success/20 text-success' };

export default function Tasks() {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleCreated = (task) => {
      // Basic filtering to decide if we should show the new task
      if (statusFilter && task.status !== statusFilter) return;
      if (priorityFilter && task.priority !== priorityFilter) return;
      setTasks((prev) => [task, ...prev]);
    };

    const handleUpdated = (updatedTask) => {
      setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
      if (selectedTask?._id === updatedTask._id) {
        setSelectedTask(updatedTask);
      }
    };

    const handleDeleted = (taskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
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
  }, [socket, selectedTask, statusFilter, priorityFilter]);

  const load = async () => {
    try {
      const params = { limit: 100 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const { data } = await taskAPI.getAll(params);
      setTasks(data.data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, statusFilter, priorityFilter]);

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskAPI.updateStatus(taskId, status);
      toast.success(`Status updated to ${status}`);
      load();
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try { await taskAPI.delete(id); toast.success('Task deleted'); load(); } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Tasks</h1>
        <p className="text-dark-muted text-sm mt-1">{tasks.length} tasks</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-dark-card border border-dark-border rounded-lg px-3 py-2 flex-1 max-w-md">
          <Search size={16} className="text-dark-muted" />
          <input type="text" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent text-sm text-dark-text placeholder-dark-muted/50 outline-none w-full" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 bg-dark-card border border-dark-border rounded-lg text-dark-text text-sm outline-none">
          <option value="">All Status</option><option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="completed">Completed</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 bg-dark-card border border-dark-border rounded-lg text-dark-text text-sm outline-none">
          <option value="">All Priority</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => (<div key={i} className="glass-card p-4 h-16 animate-pulse"><div className="w-full h-full bg-white/5 rounded-lg" /></div>))}</div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20"><CheckSquare size={48} className="mx-auto text-dark-muted/30 mb-4" /><p className="text-dark-muted">No tasks found</p></div>
      ) : (
        <div className="space-y-2">
          {tasks.map((t, i) => (
            <motion.div key={t._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} 
              className="glass-card p-4 flex items-center justify-between cursor-pointer hover:bg-white/5"
              onClick={() => setSelectedTask(t)}>
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <select value={t.status} onChange={(e) => { e.stopPropagation(); handleStatusChange(t._id, e.target.value); }} onClick={e => e.stopPropagation()} className={`text-[11px] px-2 py-1 rounded-full font-medium border-none outline-none cursor-pointer ${statusColors[t.status]}`}>
                  <option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="completed">Completed</option>
                </select>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${t.status === 'completed' ? 'text-dark-muted line-through' : 'text-dark-text'}`}>{t.title}</p>
                  <p className="text-xs text-dark-muted truncate">{t.project?.title || 'No project'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${priorityColors[t.priority]}`}>{t.priority}</span>
                {t.assignedTo && <span className="text-xs text-dark-muted hidden sm:block">{t.assignedTo.name}</span>}
                {t.dueDate && (
                  <span className={`text-xs flex items-center gap-1 ${new Date(t.dueDate) < new Date() && t.status !== 'completed' ? 'text-danger' : 'text-dark-muted'}`}>
                    <Calendar size={10} />{new Date(t.dueDate).toLocaleDateString()}
                  </span>
                )}
                {isAdmin && <button onClick={(e) => { e.stopPropagation(); handleDelete(t._id); }} className="text-dark-muted hover:text-danger"><Trash2 size={14} /></button>}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {selectedTask && (
        <TaskDetailsModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}
    </div>
  );
}
