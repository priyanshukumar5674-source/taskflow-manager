import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Clock, Paperclip, Download, Trash2, Play, Square, Loader } from 'lucide-react';
import { taskAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function TaskDetailsModal({ task, onClose }) {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [localTask, setLocalTask] = useState(task);

  const handleToggleTimer = async () => {
    try {
      const { data } = await taskAPI.toggleTimer(localTask._id);
      setLocalTask(data.data);
      toast.success(data.data.timerRunning ? 'Timer started' : 'Timer stopped');
    } catch (err) {
      toast.error('Failed to toggle timer');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    try {
      const { data } = await taskAPI.uploadAttachment(localTask._id, formData);
      setLocalTask(data.data);
      toast.success('File uploaded');
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!confirm('Delete this file?')) return;
    try {
      const { data } = await taskAPI.deleteAttachment(localTask._id, attachmentId);
      setLocalTask(data.data);
      toast.success('File deleted');
    } catch (err) {
      toast.error('Failed to delete file');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="glass-panel border border-white/10 flex flex-col w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dark-border">
          <div>
            <h2 className="text-xl font-bold text-white">{localTask.title}</h2>
            <p className="text-sm text-dark-muted mt-1">Project: {localTask.project?.title}</p>
          </div>
          <button onClick={onClose} className="p-2 text-dark-muted hover:text-white rounded-lg hover:bg-white/5">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Description</h3>
            <p className="text-sm text-dark-text whitespace-pre-wrap">{localTask.description || 'No description provided.'}</p>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-dark/30 rounded-lg border border-dark-border">
            <div>
              <p className="text-xs text-dark-muted">Status</p>
              <p className="text-sm font-medium capitalize mt-1 text-white">{localTask.status.replace('-', ' ')}</p>
            </div>
            <div>
              <p className="text-xs text-dark-muted">Priority</p>
              <p className="text-sm font-medium capitalize mt-1 text-white">{localTask.priority}</p>
            </div>
            <div>
              <p className="text-xs text-dark-muted">Assignee</p>
              <p className="text-sm font-medium mt-1 text-white">{localTask.assignedTo?.name || 'Unassigned'}</p>
            </div>
            <div>
              <p className="text-xs text-dark-muted">Due Date</p>
              <p className="text-sm font-medium mt-1 text-white">
                {localTask.dueDate ? new Date(localTask.dueDate).toLocaleDateString() : 'None'}
              </p>
            </div>
          </div>

          {/* Time Tracking */}
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Clock size={16} className="text-primary" /> Time Tracking
            </h3>
            <div className="flex items-center justify-between p-4 bg-dark/50 border border-dark-border rounded-lg">
              <div>
                <p className="text-xs text-dark-muted">Total Time Spent</p>
                <p className="text-2xl font-mono font-bold text-white mt-1">
                  {formatTime(localTask.timeSpent)}
                </p>
              </div>
              <button
                onClick={handleToggleTimer}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg glow-btn ${
                  localTask.timerRunning 
                    ? 'bg-warning text-dark-bg shadow-warning/20 hover:bg-warning/90' 
                    : 'bg-primary text-white shadow-primary/20 hover:bg-primary/90'
                }`}
              >
                {localTask.timerRunning ? <><Square size={16} fill="currentColor" /> Stop Timer</> : <><Play size={16} fill="currentColor" /> Start Timer</>}
              </button>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Paperclip size={16} className="text-secondary" /> Attachments
              </h3>
              <label className="cursor-pointer text-xs flex items-center gap-1 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-white transition-colors">
                {loading ? <Loader size={14} className="animate-spin" /> : <Paperclip size={14} />}
                {loading ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={handleFileUpload} disabled={loading} />
              </label>
            </div>

            {localTask.attachments?.length === 0 ? (
              <p className="text-sm text-dark-muted italic py-2">No attachments yet.</p>
            ) : (
              <div className="space-y-2">
                {localTask.attachments?.map((file) => (
                  <div key={file._id} className="flex items-center justify-between p-3 bg-dark/30 border border-dark-border rounded-lg">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-2 bg-dark-card rounded flex-shrink-0 text-dark-muted">
                        <Paperclip size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{file.originalName}</p>
                        <p className="text-xs text-dark-muted">{(file.size / 1024).toFixed(1)} KB • {new Date(file.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a 
                        href={`http://localhost:5001/${file.path}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-1.5 text-dark-muted hover:text-primary transition-colors"
                        title="Download"
                      >
                        <Download size={16} />
                      </a>
                      {isAdmin && (
                        <button 
                          onClick={() => handleDeleteAttachment(file._id)}
                          className="p-1.5 text-dark-muted hover:text-danger transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
