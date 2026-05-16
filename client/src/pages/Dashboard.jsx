import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, FolderOpen, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardAPI } from '../services/api';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    whileHover={{ y: -5, scale: 1.02 }}
    className="glass-card p-5 flex items-center gap-4 cursor-default relative overflow-hidden group"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center relative z-10 ${color} shadow-lg transition-transform duration-300 group-hover:scale-110`}>
      <Icon size={22} className="text-white" />
    </div>
    <div className="relative z-10">
      <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
      <p className="text-xs text-dark-muted font-medium uppercase tracking-wider mt-0.5">{label}</p>
    </div>
    {/* Subtle glow background */}
    <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 blur-xl ${color}`} />
  </motion.div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await dashboardAPI.getStats();
        setData(res.data);
      } catch { /* ignore */ }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-5 h-24 animate-pulse"><div className="w-full h-full bg-white/5 rounded-lg" /></div>
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const activity = data?.recentActivity || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-dark-muted text-sm mt-1">Overview of your workspace</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BarChart3} label="Total Tasks" value={stats.totalTasks || 0} color="bg-primary" delay={0} />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completedTasks || 0} color="bg-success" delay={0.1} />
        <StatCard icon={Clock} label="Pending" value={stats.pendingTasks || 0} color="bg-warning" delay={0.2} />
        <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdueTasks || 0} color="bg-danger" delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Pie Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white mb-4">Tasks by Status</h3>
          {(charts.tasksByStatus?.length || 0) > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={charts.tasksByStatus} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {charts.tasksByStatus.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-dark-muted text-sm">No data yet</div>
          )}
        </motion.div>

        {/* Project Bar Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white mb-4">Tasks per Project</h3>
          {(charts.tasksByProject?.length || 0) > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={charts.tasksByProject}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
                <Bar dataKey="tasks" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-dark-muted text-sm">No data yet</div>
          )}
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Stats */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><FolderOpen size={16} /> Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center"><span className="text-dark-muted text-sm">Projects</span><span className="text-white font-semibold">{stats.totalProjects || 0}</span></div>
            <div className="flex justify-between items-center"><span className="text-dark-muted text-sm">In Progress</span><span className="text-secondary font-semibold">{stats.inProgressTasks || 0}</span></div>
            <div className="flex justify-between items-center"><span className="text-dark-muted text-sm">Completion Rate</span><span className="text-success font-semibold">{stats.totalTasks ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%</span></div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><TrendingUp size={16} /> Recent Activity</h3>
          {activity.length === 0 ? (
            <p className="text-dark-muted text-sm text-center py-6">No activity yet</p>
          ) : (
            <div className="space-y-3 max-h-52 overflow-y-auto">
              {activity.map((a) => (
                <div key={a._id} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-dark-text">{a.description}</p>
                    <p className="text-[10px] text-dark-muted">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
