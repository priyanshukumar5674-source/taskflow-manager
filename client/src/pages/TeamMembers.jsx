import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Shield, User } from 'lucide-react';
import { userAPI } from '../services/api';

export default function TeamMembers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await userAPI.getAll({ search, limit: 100 });
        setUsers(data.data);
      } catch { /* ignore */ }
      setLoading(false);
    };
    load();
  }, [search]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Team Members</h1><p className="text-dark-muted text-sm mt-1">{users.length} members</p></div>

      <div className="flex items-center gap-2 bg-dark-card border border-dark-border rounded-lg px-3 py-2 w-full max-w-md">
        <Search size={16} className="text-dark-muted" />
        <input type="text" placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent text-sm text-dark-text placeholder-dark-muted/50 outline-none w-full" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (<div key={i} className="glass-card p-6 h-32 animate-pulse"><div className="w-full h-full bg-white/5 rounded-lg" /></div>))}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20"><Users size={48} className="mx-auto text-dark-muted/30 mb-4" /><p className="text-dark-muted">No members found</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((u, i) => (
            <motion.div key={u._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg flex-shrink-0">{u.name?.charAt(0)?.toUpperCase()}</div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{u.name}</p>
                <p className="text-xs text-dark-muted truncate">{u.email}</p>
                <span className={`inline-flex items-center gap-1 text-[10px] mt-1 px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-warning/20 text-warning' : 'bg-primary/20 text-primary'}`}>
                  {u.role === 'admin' ? <Shield size={10} /> : <User size={10} />}{u.role}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
