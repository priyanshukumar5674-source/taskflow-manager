import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Moon, Sun, Info } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { dark, toggle } = useTheme();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-muted text-sm mt-1">Customize your experience</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-6">
        {/* Dark Mode */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {dark ? <Moon size={20} className="text-primary" /> : <Sun size={20} className="text-warning" />}
            <div>
              <p className="text-sm font-medium text-white">Dark Mode</p>
              <p className="text-xs text-dark-muted">Toggle dark and light theme</p>
            </div>
          </div>
          <button onClick={toggle}
            className={`w-12 h-6 rounded-full relative transition-colors ${dark ? 'bg-primary' : 'bg-dark-border'}`}>
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all shadow-md ${dark ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>

        <hr className="border-dark-border" />

        {/* About */}
        <div className="flex items-start gap-3">
          <Info size={20} className="text-secondary mt-0.5" />
          <div>
            <p className="text-sm font-medium text-white">About TaskFlow</p>
            <p className="text-xs text-dark-muted mt-1">Version 1.0.0</p>
            <p className="text-xs text-dark-muted">Built with React, Node.js, Express, MongoDB</p>
            <p className="text-xs text-dark-muted">Created by Priyanshu Kumar</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
