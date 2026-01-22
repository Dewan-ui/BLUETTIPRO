
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sun, Moon } from 'lucide-react';
import { useGlobal } from '../App';

interface AuthProps {
  onAuthenticated: () => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthenticated }) => {
  const [view, setView] = useState<'login' | 'signup'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const { theme, toggleTheme } = useGlobal();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Technical mock delay
    setTimeout(() => {
      setIsLoading(false);
      onAuthenticated();
    }, 1200);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 sm:p-6 transition-colors duration-500 relative overflow-hidden ${theme === 'dark' ? 'bg-[#020617]' : 'bg-slate-50'}`}>
      
      {/* Background Decorative Grid */}
      <div className={`absolute inset-0 opacity-[0.03] pointer-events-none ${theme === 'dark' ? 'invert' : ''}`} 
           style={{ backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />

      {/* Theme Toggle in Auth Screen */}
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
        <button 
          onClick={toggleTheme}
          className={`p-2.5 sm:p-3 rounded-xl transition-all shadow-xl ${theme === 'dark' ? 'bg-slate-900 text-slate-400 hover:text-yellow-400' : 'bg-white text-slate-500 hover:text-sky-600 border border-slate-200'}`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md my-8"
      >
        <div className={`glass p-6 sm:p-10 rounded-2xl border transition-all duration-300 ${theme === 'dark' ? 'border-slate-800' : 'bg-white border-slate-200 shadow-2xl shadow-slate-200/50'}`}>
          <div className="flex flex-col items-center mb-8 lg:mb-10">
            <h1 className={`text-2xl sm:text-3xl font-black tracking-tighter uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Bluetti<span className="text-sky-500">PRO</span>
            </h1>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <form onSubmit={handleAuth} className="space-y-4 lg:space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider ml-1">Email Address</label>
                  <div className="relative">
                    <input 
                      type="email" 
                      required
                      className={`w-full border rounded-xl py-2.5 sm:py-3 pl-11 pr-4 text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                      placeholder="admin@bluettipro.com"
                    />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Password</label>
                  </div>
                  <div className="relative">
                    <input 
                      type="password" 
                      required
                      className={`w-full border rounded-xl py-2.5 sm:py-3 pl-11 pr-4 text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                      placeholder="••••••••"
                    />
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  </div>
                </div>

                <button 
                  disabled={isLoading}
                  type="submit"
                  className="w-full bg-sky-600 hover:bg-sky-500 text-white rounded-xl py-3.5 sm:py-4 font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs transition-all shadow-xl shadow-sky-600/20 flex items-center justify-center gap-3 relative overflow-hidden group disabled:opacity-50 mt-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {view === 'login' ? 'Login' : 'Sign up'}
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </AnimatePresence>

          <div className={`mt-8 lg:mt-10 pt-6 lg:pt-8 border-t flex flex-col items-center ${theme === 'dark' ? 'border-slate-800/20' : 'border-slate-200/50'}`}>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-4">
              {view === 'login' ? 'New user?' : 'Already have an account?'}
            </p>
            <button 
              onClick={() => setView(view === 'login' ? 'signup' : 'login')}
              className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all ${theme === 'dark' ? 'bg-slate-800 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'}`}
            >
              {view === 'login' ? 'Create Account' : 'Back to Login'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
