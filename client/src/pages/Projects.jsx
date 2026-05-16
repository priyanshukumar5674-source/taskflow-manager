import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, FolderOpen, Calendar, Users, Trash2, Edit2, X } from 'lucide-react';
import { projectAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', deadline: '' });

  const load = async () => {
    try {
      const { data } = await projectAPI.getAll({ search, limit: 50 });
      setProjects(data.data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editProject) {
        await projectAPI.update(editProject._id, form);
        toast.success('Project updated');
      } else {
        await projectAPI.create(form);
        toast.success('Project created');
      }
      setShowModal(false);
      setEditProject(null);
      setForm({ title: '', description: '', deadline: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await projectAPI.delete(id);
      toast.success('Project deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const openEdit = (p) => {
    setEditProject(p);
    setForm({ title: p.title, description: p.description || '', deadline: p.deadline?.split('T')[0] || '' });
    setShowModal(true);
  };

  const statusColors = { active: 'bg-success/20 text-success', completed: 'bg-primary/20 text-primary', archived: 'bg-dark-muted/20 text-dark-muted' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-dark-muted text-sm mt-1">{projects.length} projects</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setEditProject(null); setForm({ title: '', description: '', deadline: '' }); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-dark-card border border-dark-border rounded-lg px-3 py-2 w-full max-w-md">
        <Search size={16} className="text-dark-muted" />
        <input type="text" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent text-sm text-dark-text placeholder-dark-muted/50 outline-none w-full" />
      </div>

      {/* Project Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (<div key={i} className="glass-card p-6 h-48 animate-pulse"><div className="w-full h-full bg-white/5 rounded-lg" /></div>))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpen size={48} className="mx-auto text-dark-muted/30 mb-4" />
          <p className="text-dark-muted">No projects found</p>
          {isAdmin && <p className="text-dark-muted/50 text-sm mt-1">Create your first project to get started</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/projects/${p._id}`} className="glass-card p-6 block hover:border-primary/30 transition-colors group">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-base font-semibold text-white group-hover:text-primary transition-colors">{p.title}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[p.status] || ''}`}>{p.status}</span>
                </div>
                <p className="text-dark-muted text-xs line-clamp-2 mb-4">{p.description || 'No description'}</p>
                <div className="flex items-center justify-between text-xs text-dark-muted">
                  <span className="flex items-center gap-1"><Users size={12} />{p.members?.length || 0} members</span>
                  {p.deadline && <span className="flex items-center gap-1"><Calendar size={12} />{new Date(p.deadline).toLocaleDateString()}</span>}
                </div>
                {isAdmin && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-dark-border">
                    <button onClick={(e) => { e.preventDefault(); openEdit(p); }} className="text-xs text-dark-muted hover:text-primary flex items-center gap-1"><Edit2 size={12} /> Edit</button>
                    <button onClick={(e) => { e.preventDefault(); handleDelete(p._id); }} className="text-xs text-dark-muted hover:text-danger flex items-center gap-1"><Trash2 size={12} /> Delete</button>
                  </div>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="glass-card p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">{editProject ? 'Edit Project' : 'New Project'}</h3>
                <button onClick={() => setShowModal(false)} className="text-dark-muted hover:text-white"><X size={18} /></button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm text-dark-muted mb-1">Title</label>
                  <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required
                    className="w-full px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm text-dark-muted mb-1">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                    className="w-full px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary resize-none" />
                </div>
                <div>
                  <label className="block text-sm text-dark-muted mb-1">Deadline</label>
                  <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-dark/50 border border-dark-border rounded-lg text-dark-text text-sm outline-none focus:border-primary" />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border border-dark-border text-dark-muted rounded-lg text-sm hover:bg-white/5">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90">{editProject ? 'Update' : 'Create'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
