import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle, Activity, User } from 'lucide-react';
import { attendanceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const formatTimeSpent = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};

const formatTimestamp = (dateString) => {
  if (!dateString) return '--:--';
  return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function Attendance() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [productivity, setProductivity] = useState({ totalTasks: 0, completedTasks: 0, totalTimeSpent: 0 });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [attRes, prodRes] = await Promise.all([
        attendanceAPI.getAll(),
        attendanceAPI.getProductivity()
      ]);
      setRecords(attRes.data.data);
      setTodayRecord(attRes.data.todayRecord);
      setProductivity(prodRes.data.data);
    } catch (err) {
      toast.error('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async () => {
    try {
      setActionLoading(true);
      const { data } = await attendanceAPI.mark();
      setTodayRecord(data.data);
      toast.success(data.message);
      loadData(); // refresh list
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to mark attendance');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" /></div>;

  const isCheckedIn = !!todayRecord;
  const isCheckedOut = !!todayRecord?.checkOut;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Calendar size={24} /> Attendance & Productivity</h1>
        <p className="text-dark-muted text-sm mt-1">Track your daily working hours and tasks completed</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ACTION PANEL */}
        <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-dark/50 flex items-center justify-center border border-dark-border mb-2">
            <Clock size={32} className={isCheckedIn && !isCheckedOut ? 'text-primary animate-pulse' : 'text-dark-muted'} />
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-white">
              {isCheckedOut ? "You're done for today!" : isCheckedIn ? "You are checked in" : "Ready to start?"}
            </h2>
            <p className="text-sm text-dark-muted mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex gap-4 w-full mt-4">
            <div className="flex-1 bg-dark/30 p-3 rounded-lg border border-dark-border">
              <p className="text-xs text-dark-muted mb-1">Check In</p>
              <p className="text-lg font-bold text-white">{formatTimestamp(todayRecord?.checkIn)}</p>
            </div>
            <div className="flex-1 bg-dark/30 p-3 rounded-lg border border-dark-border">
              <p className="text-xs text-dark-muted mb-1">Check Out</p>
              <p className="text-lg font-bold text-white">{formatTimestamp(todayRecord?.checkOut)}</p>
            </div>
          </div>

          <button
            onClick={handleMarkAttendance}
            disabled={actionLoading || isCheckedOut}
            className={`w-full py-3 rounded-lg font-bold transition-all shadow-lg mt-4 flex justify-center items-center gap-2 ${
              isCheckedOut ? 'bg-dark-border text-dark-muted cursor-not-allowed' :
              isCheckedIn ? 'bg-warning hover:bg-warning/90 text-dark-bg shadow-warning/20' : 
              'bg-primary hover:bg-primary/90 text-white shadow-primary/20'
            }`}
          >
            {actionLoading ? <div className="w-5 h-5 border-2 border-current border-t-transparent animate-spin rounded-full" /> : null}
            {isCheckedOut ? 'Checked Out' : isCheckedIn ? 'Check Out' : 'Check In'}
          </button>
        </div>

        {/* PRODUCTIVITY WIDGET */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
            <Activity size={20} className="text-secondary" /> Work Accomplished
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-dark/30 p-5 rounded-xl border border-dark-border flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <Clock size={24} className="text-primary" />
              </div>
              <p className="text-3xl font-bold text-white">{formatTimeSpent(productivity.totalTimeSpent)}</p>
              <p className="text-sm text-dark-muted mt-1">Total Tracked Time</p>
            </div>

            <div className="bg-dark/30 p-5 rounded-xl border border-dark-border flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mb-3">
                <CheckCircle size={24} className="text-success" />
              </div>
              <p className="text-3xl font-bold text-white">{productivity.completedTasks}</p>
              <p className="text-sm text-dark-muted mt-1">Tasks Completed</p>
            </div>

            <div className="bg-dark/30 p-5 rounded-xl border border-dark-border flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-3">
                <Activity size={24} className="text-secondary" />
              </div>
              <p className="text-3xl font-bold text-white">{productivity.totalTasks}</p>
              <p className="text-sm text-dark-muted mt-1">Total Assigned</p>
            </div>
          </div>
        </div>
      </div>

      {/* ATTENDANCE LOG */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-dark-border">
          <h2 className="text-lg font-bold text-white">Attendance Log {isAdmin ? '(All Employees)' : ''}</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark/50 border-b border-dark-border">
                {isAdmin && <th className="p-4 text-xs font-semibold text-dark-muted uppercase">Employee</th>}
                <th className="p-4 text-xs font-semibold text-dark-muted uppercase">Date</th>
                <th className="p-4 text-xs font-semibold text-dark-muted uppercase">Status</th>
                <th className="p-4 text-xs font-semibold text-dark-muted uppercase">Check In</th>
                <th className="p-4 text-xs font-semibold text-dark-muted uppercase">Check Out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {records.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-dark-muted">No attendance records found.</td></tr>
              ) : (
                records.map((record) => (
                  <motion.tr key={record._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-white/5 transition-colors">
                    {isAdmin && (
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {record.user?.name?.charAt(0) || <User size={14} />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{record.user?.name}</p>
                            <p className="text-xs text-dark-muted">{record.user?.email}</p>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="p-4 text-sm text-dark-text whitespace-nowrap">
                      {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="p-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                        record.status === 'present' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-white font-medium">{formatTimestamp(record.checkIn)}</td>
                    <td className="p-4 text-sm text-white font-medium">{formatTimestamp(record.checkOut)}</td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
