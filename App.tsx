
import React, { useState, useMemo, createContext, useContext, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Warehouse, 
  History, 
  Search, 
  Menu, 
  X, 
  LogOut,
  Sun,
  Moon,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import Branches from './components/Branches';
import HistoryPage from './components/HistoryPage';
import Auth from './components/Auth';
import { ViewFilter, GlobalContextType, InventoryItem, Transaction } from './types';

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) throw new Error("useGlobal must be used within GlobalProvider");
  return context;
};

const App: React.FC = () => {
  const [viewFilter, setViewFilter] = useState<ViewFilter>('Both');
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Live Data States
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const fetchInventory = async () => {
    setIsLoading(true);
    setIsError(false);
    setErrorMessage(null);
    
    // Attempt paths to find the API
    const paths = ['/api/inventory', 'api/inventory'];
    let lastErrMessage = "";

    for (const path of paths) {
      try {
        console.log(`[Sync] Attempting live connection via: ${path}`);
        const response = await fetch(path);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.details || `HTTP ${response.status}`);
        }
        
        const data = await response.json();
        setInventory(data.inventory);
        setTransactions(data.transactions);
        setLastSync(data.lastSync);
        setIsError(false);
        console.log('[Sync] Live connection successful.');
        setIsLoading(false);
        return; 
      } catch (err: any) {
        lastErrMessage = err.message;
        console.warn(`[Sync] Path ${path} failed:`, err.message);
      }
    }

    // Explicitly handle failure - No more Mock Mode
    console.error('[Sync] Google Sheets synchronization failed.');
    setInventory([]);
    setTransactions([]);
    setLastSync(null);
    setIsError(true);
    setErrorMessage(lastErrMessage);
    setIsLoading(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchInventory();
    }
  }, [isAuthenticated]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  const logout = () => {
    setIsAuthenticated(false);
    setInventory([]);
    setTransactions([]);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'branches', label: 'Branches', icon: Warehouse },
    { id: 'history', label: 'Live History', icon: History },
  ];

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [activePage]);

  if (!isAuthenticated) {
    return (
      <GlobalContext.Provider value={{ 
        viewFilter, setViewFilter, activePage, setActivePage, theme, toggleTheme, logout,
        inventory: [], transactions: [], isLoading: false, isError: false, lastSync: null, refreshData: fetchInventory
      }}>
        <Auth onAuthenticated={() => setIsAuthenticated(true)} />
      </GlobalContext.Provider>
    );
  }

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-500 rounded flex items-center justify-center font-bold text-slate-900 shadow-lg shadow-sky-500/20 shrink-0">B</div>
          {(isSidebarOpen || isMobileMenuOpen) && <span className={`font-bold tracking-tight text-xl uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Bluetti<span className="text-sky-500">PRO</span></span>}
        </div>
        {isMobileMenuOpen && (
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400">
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-1 mt-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
              activePage === item.id 
                ? 'bg-sky-500/10 text-sky-500 border-l-2 border-sky-500 shadow-sm' 
                : theme === 'dark' 
                  ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <item.icon size={20} className="shrink-0" />
            {(isSidebarOpen || isMobileMenuOpen) && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={`p-4 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="hidden lg:flex w-full items-center gap-3 px-3 py-3 text-slate-400 hover:text-sky-500 transition-colors"
        >
          <Menu size={20} />
          {isSidebarOpen && <span>Collapse</span>}
        </button>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-rose-500 transition-colors"
        >
          <LogOut size={20} />
          {(isSidebarOpen || isMobileMenuOpen) && <span>Sign Out</span>}
        </button>
      </div>
    </>
  );

  return (
    <GlobalContext.Provider value={{ 
      viewFilter, setViewFilter, activePage, setActivePage, theme, toggleTheme, logout,
      inventory, transactions, isLoading, isError, lastSync, refreshData: fetchInventory
    }}>
      <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-900'}`}>
        
        <motion.aside 
          initial={false}
          animate={{ width: isSidebarOpen ? 260 : 80 }}
          className={`hidden lg:flex glass h-full border-r flex-col z-50 transition-colors duration-300 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200 bg-white/80'}`}
        >
          <SidebarContent />
        </motion.aside>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/60 z-[60] lg:hidden backdrop-blur-sm"
              />
              <motion.aside 
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className={`fixed left-0 top-0 bottom-0 w-[280px] z-[70] lg:hidden flex flex-col ${theme === 'dark' ? 'bg-slate-950 border-r border-slate-800' : 'bg-white border-r border-slate-200'}`}
              >
                <SidebarContent />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 flex flex-col min-w-0">
          <header className={`h-16 glass border-b px-4 sm:px-8 flex items-center justify-between sticky top-0 z-40 transition-colors duration-300 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200 bg-white/70'}`}>
            <div className="flex items-center gap-3 sm:gap-4">
               <button onClick={() => setIsMobileMenuOpen(true)} className={`lg:hidden p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}><Menu size={20} /></button>
               <h1 className={`text-base sm:text-lg font-semibold capitalize truncate ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>{activePage}</h1>
               {lastSync && !isLoading && !isError && (
                 <div className="hidden sm:flex items-center gap-2 ml-4 px-2 py-1 rounded-full border bg-emerald-500/10 border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse bg-emerald-500" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter text-emerald-600">Live</span>
                 </div>
               )}
            </div>

            <div className="flex items-center gap-2 sm:gap-6">
               <div className="relative group hidden md:block">
                 <input 
                  type="text" 
                  placeholder="Universal SKU Search..." 
                  className={`border rounded-full px-4 py-1.5 pl-10 text-sm focus:ring-1 focus:ring-sky-500 outline-none w-48 lg:w-64 transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'}`}
                 />
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
               </div>
               
               <div className="flex items-center gap-1 sm:gap-4">
                 <button 
                   onClick={fetchInventory}
                   className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-sky-400 hover:bg-slate-800' : 'text-slate-500 hover:text-sky-600 hover:bg-slate-100'} ${isLoading ? 'animate-spin' : ''}`}
                 >
                   <RefreshCw size={18} />
                 </button>
                 <button onClick={toggleTheme} className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:text-yellow-400 hover:bg-slate-800' : 'text-slate-500 hover:text-sky-600 hover:bg-slate-100'}`}>
                   {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                 </button>
               </div>
               
               <div className={`hidden sm:block h-8 w-px mx-2 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
               
               <button className="flex items-center gap-2 group">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors shrink-0 ${theme === 'dark' ? 'bg-slate-700 hover:bg-sky-500' : 'bg-slate-200 hover:bg-sky-500 hover:text-white'}`}>SA</div>
                 <div className="text-left hidden lg:block">
                   <p className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>Admin User</p>
                   <p className="text-[10px] text-slate-500">Global Manager</p>
                 </div>
               </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={isError ? 'error' : activePage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-7xl mx-auto"
              >
                {isLoading && inventory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-center">
                    <div className="w-12 h-12 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">Establishing Secure Connection to Google Sheets...</p>
                  </div>
                ) : isError ? (
                  <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
                    <div className="p-5 bg-rose-500/10 rounded-2xl text-rose-500 shadow-xl shadow-rose-500/5 border border-rose-500/20">
                      <AlertCircle size={48} />
                    </div>
                    <div>
                      <h2 className={`text-2xl font-black tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Synchronization Failure</h2>
                      <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
                        We encountered a critical error while communicating with the inventory backend. 
                        Live data is currently unavailable.
                      </p>
                      {errorMessage && (
                        <div className={`mt-4 px-4 py-2 rounded-lg text-xs font-mono border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-rose-400' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
                          {errorMessage}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <button 
                        onClick={fetchInventory} 
                        className="px-8 py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all shadow-xl shadow-sky-600/20 flex items-center gap-2"
                      >
                        <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                        Retry Connection
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {activePage === 'dashboard' && <Dashboard />}
                    {activePage === 'branches' && <Branches />}
                    {activePage === 'history' && <HistoryPage />}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </GlobalContext.Provider>
  );
};

export default App;
