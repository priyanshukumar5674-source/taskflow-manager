import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, Calendar, Plus, Trash2, UserPlus, X, Sparkles, Loader } from 'lucide-react';
import { projectAPI, taskAPI, userAPI, aiAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import TaskDetailsModal from '../components/ui/TaskDetailsModal';
import toast from 'react-hot-toast';

const priorityColors = { low: 'bg-dark-muted/20 text-dark-muted', medium: 'bg-primary/20 text-primary', high: 'bg-warning/20 text-warning', urgent: 'bg-danger/20 text-danger' };
const statusColors = { pending: 'bg-warning/20 text-warning', 'in-progress': 'bg-secondary/20 text-secondary', completed: 'bg-success/20 text-success' };

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', dueDate: '', priority: 'medium' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleCreated = (task) => {
      if (task.project?._id === id || task.project === id) {
        setTasks((prev) => [task, ...prev]);
      }
    };

    const handleUpdated = (updatedTask) => {
      if (updatedTask.project?._id === id || updatedTask.project === id) {
        setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
        if (selectedTask?._id === updatedTask._id) {
          setSelectedTask(updatedTask);
        }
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
  }, [socket, id, selectedTask]);

  const load = async () => {
    try {
      const [pRes, tRes, uRes] = await Promise.all([
        projectAPI.getOne(id),
        taskAPI.getAll({ project: id, limit: 100 }),
        userAPI.getAll({ limit: 100 }),
      ]);
      setProject(pRes.data.data);
      setTasks(tRes.data.data);
      setAllUsers(uRes.data.data);
    } catch { navigate('/projects'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.create({ ...taskForm, project: id });
      toast.success('Task created');
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', assignedTo: '', dueDate: '', priority: 'medium' });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleAIGenerate = async () => {
    if (!taskForm.title) return toast.error('Please enter a title first');
    setIsGenerating(true);
    try {
      const { data } = await aiAPI.generateTask(taskForm.title);
      setTaskForm(prev => ({
        ...prev,
        description: data.data.description,
        priority: data.data.priority
      }));
      toast.success('Generated successfully!');
    } catch (err) {
      toast.error('Failed to generate task details');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await projectAPI.addMember(id, userId);
      toast.success('Member added');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await projectAPI.removeMember(id, userId);
      toast.success('Member removed');
      load();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" /></div>;
  if (!project) return null;

  const nonMembers = allUsers.filter((u) => !project.members?.some((m) => m._id === u._id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/projects')} className="p-2 text-dark-muted hover:text-white rounded-lg hover:bg-white/5"><ArrowLeft size={20} /></button>
        <div>
          <h1 className="text-2xl font-bold text-white">{project.title}</h1>
          <p className="text-dark-muted text-sm">{project.description || 'No description'}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center"><p className="text-2xl font-bold text-white">{tasks.length}</p><p className="text-xs text-dark-muted">Total Tasks</p></div>
        <div className="glass-card p-4 text-center"><p className="text-2xl font-bold text-success">{tasks.filter((t) => t.status === 'completed').length}</p><p className="text-xs text-dark-muted">Completed</p></div>
        <div className="glass-card p-4 text-center"><p className="text-2xl font-bold text-warning">{tasks.filter((t) => t.status === 'pending').length}</p><p className="text-xs text-dark-muted">Pending</p></div>
        <div className="glass-card p-4 text-center"><p className="text-2xl font-bold text-white flex items-center justify-center gap-1"><Users size={18} />{project.members?.length || 0}</p><p className="text-xs text-dark-muted">Members</p></div>
      </div>

      {/* Members */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Team Members</h3>
          {isAdmin && <button onClick={() => setShowMemberModal(true)} className="text-xs text-primary hover:text-primary-light flex items-center gap-1"><UserPlus size={14} /> Add Member</button>}
        </div>
        <div className="flex flex-wrap gap-2">
          {project.members?.map((m) => (
            <div key={m._id} className="flex items-center gap-2 bg-dark/50 border border-dark-border rounded-lg px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-[10px] font-bold">{m.name?.charAt(0)}</div>
              <span className="text-xs text-dark-text">{m.name}</span>
              {isAdmin && m._id !== user._id && <button onClick={() => handleRemoveMember(m._id)} className="text-dark-muted hover:text-danger ml-1"><X size={12} /></button>}
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Tasks ({tasks.length})</h3>
          {isAdmin && <button onClick={() => setShowTaskModal(true)} className="flex items-center gap-1 text-xs px-3 py-1.5 bg-primary text-white rounded-lg hover:opacity-90"><Plus size={14} /> New Task</button>}
        </div>
        {tasks.length === 0 ? (
          <p className="text-dark-muted text-sm text-center py-8">No tasks yet</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((t) => (
              <div key={t._id} 
                className="flex items-center justify-between bg-dark/30 border border-dark-border rounded-lg px-4 py-3 cursor-pointer hover:bg-white/5"
                onClick={() => setSelectedTask(t)}>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[t.status]}`}>{t.status}</span>
                  <span className="text-sm text-dark-text">{t.title}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${priorityColors[t.priority]}`}>{t.priority}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-dark-muted">
                  {t.assignedTo && <span>{t.assignedTo.name}</span>}
                  {t.dueDate && <span className="flex items-center gap-1"><Calendar size={10} />{new Date(t.dueDate).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-md">
            <div className="flex justify-between mb-4"><h3 className="text-lg font-semibold text-white">New Task</h3><button onClick={() => setShowTaskModal(false)} className="text-dark-muted hover:text-white"><X size={18} /></button></div>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div className="flex gap-2">
                <input type="text" placeholder="Task title (e.g. Build Login API)" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required className="flex-1 px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary" />
                <button 
                  type="button" 
                  onClick={handleAIGenerate}
                  disabled={isGenerating || !taskForm.title}
                  className="px-3 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Generate description with AI"
                >
                  {isGenerating ? <Loader size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  AI
                </button>
              </div>
              <textarea placeholder="Description" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} rows={2} className="w-full px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary resize-none" />
              <select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })} className="w-full px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary">
                <option value="">Unassigned</option>
                {project.members?.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className="px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary">
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
                </select>
                <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowTaskModal(false)} className="flex-1 py-2 border border-dark-border text-dark-muted rounded-lg text-sm">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90">Create</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-sm">
            <div className="flex justify-between mb-4"><h3 className="text-lg font-semibold text-white">Add Member</h3><button onClick={() => setShowMemberModal(false)} className="text-dark-muted hover:text-white"><X size={18} /></button></div>
            {nonMembers.length === 0 ? (
              <p className="text-dark-muted text-sm text-center py-4">All users are already members</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {nonMembers.map((u) => (
                  <button key={u._id} onClick={() => { handleAddMember(u._id); setShowMemberModal(false); }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors text-left">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">{u.name?.charAt(0)}</div>
                    <div><p className="text-sm text-dark-text">{u.name}</p><p className="text-xs text-dark-muted">{u.email}</p></div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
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
