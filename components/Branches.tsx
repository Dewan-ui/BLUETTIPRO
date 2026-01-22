
import React, { useState, useMemo, useEffect } from 'react';
import { MoreVertical, MapPin, Package, Zap, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import InventoryTable from './InventoryTable';
import { useGlobal } from '../App';

const Branches: React.FC = () => {
  const { viewFilter, theme, inventory } = useGlobal();
  const [selectedBranch, setSelectedBranch] = useState('');
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Initialize selected branch once inventory loads
  useEffect(() => {
    if (inventory.length > 0 && !selectedBranch) {
      setSelectedBranch(inventory[0].branch);
    }
  }, [inventory, selectedBranch]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 640;

  const branchesList = useMemo(() => Array.from(new Set(inventory.map(i => i.branch))), [inventory]);

  const branchScopedData = useMemo(() => {
    return inventory.filter(item => 
      item.branch === selectedBranch && 
      (viewFilter === 'Both' || item.category === (viewFilter === 'Power Stations' ? 'Power Station' : 'Accessory'))
    );
  }, [inventory, selectedBranch, viewFilter]);

  const highestStockItem = useMemo(() => {
    if (branchScopedData.length === 0) return null;
    return [...branchScopedData].sort((a, b) => {
      const valA = a.snapshots[a.snapshots.length - 1]?.value || 0;
      const valB = b.snapshots[b.snapshots.length - 1]?.value || 0;
      return valB - valA;
    })[0];
  }, [branchScopedData]);

  const chartData = useMemo(() => {
    const sliceCount = isMobile ? 6 : 12;
    return branchScopedData.map(item => ({
      name: item.name,
      quantity: item.snapshots[item.snapshots.length - 1]?.value || 0
    })).sort((a, b) => b.quantity - a.quantity).slice(0, sliceCount);
  }, [branchScopedData, isMobile]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-500/10 rounded-lg text-sky-500 shrink-0"><MapPin size={24} /></div>
          <div>
            <h2 className={`text-xl sm:text-2xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{selectedBranch || 'Loading...'}</h2>
            <p className="text-slate-500 text-xs sm:text-sm">Managing branch-specific logistics and SKU counts</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <div className="relative group w-full sm:w-auto">
             <button className={`w-full flex items-center justify-between sm:justify-start gap-2 border px-4 py-2 rounded-lg text-sm font-medium transition-all ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white hover:border-sky-500/50' : 'bg-white border-slate-300 text-slate-700 hover:border-sky-400 shadow-sm'}`}>
               {isMobile ? 'Change Branch' : 'Select Branch Page'}
               <MoreVertical size={16} />
             </button>
             <div className={`absolute top-full right-0 mt-2 w-full sm:w-48 border rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-1 shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {branchesList.map(branch => (
                  <button 
                    key={branch}
                    onClick={() => setSelectedBranch(branch)} 
                    className={`w-full text-left px-3 py-2 text-xs rounded transition-colors font-medium ${theme === 'dark' ? 'text-slate-300 hover:bg-sky-500/10 hover:text-sky-500' : 'text-slate-600 hover:bg-slate-50 hover:text-sky-600'}`}
                  >
                    {branch}
                  </button>
                ))}
             </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`glass p-5 sm:p-6 rounded-2xl border relative overflow-hidden group transition-all duration-500 ${theme === 'dark' ? 'border-slate-800 hover:border-emerald-500/30' : 'bg-white border-slate-200 hover:border-emerald-300 shadow-sm shadow-slate-200/50'}`}>
          <div className="absolute top-0 right-0 p-6 opacity-5 text-emerald-500 pointer-events-none transition-all group-hover:scale-110"><TrendingUp size={isMobile ? 60 : 100} /></div>
          <div className="relative z-10 flex items-center gap-4 sm:gap-6">
            <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-inner ${theme === 'dark' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}><Zap size={isMobile ? 24 : 32} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Peak Branch Stock</p>
              <h3 className={`text-lg sm:text-2xl font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{highestStockItem?.name || 'N/A'}</h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1"><span className="text-emerald-600 font-bold tabular-nums">{highestStockItem?.snapshots[highestStockItem.snapshots.length - 1]?.value || 0}</span> Units</p>
            </div>
          </div>
        </div>
      </div>

      <div className={`glass p-4 sm:p-8 rounded-2xl border transition-colors ${theme === 'dark' ? 'border-slate-800' : 'bg-white border-slate-200 shadow-lg shadow-slate-200/50'}`}>
        <div className="flex items-center justify-between mb-6 sm:mb-10">
          <div>
            <h3 className={`text-base sm:text-lg font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>Stock Distribution</h3>
            <p className="text-slate-500 text-[10px] sm:text-xs mt-1">Comparative inventory levels for top SKUs in {selectedBranch}</p>
          </div>
        </div>
        
        <div className="h-64 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: isMobile ? 5 : 20, left: isMobile ? -30 : 0, bottom: isMobile ? 50 : 40 }} barCategoryGap={isMobile ? "20%" : "40%"}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} opacity={0.5} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: isMobile ? 9 : 10, fontWeight: 500 }} interval={0} angle={-45} textAnchor="end" dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontSize: 10, tabularNums: true }} />
              <Tooltip cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }} contentStyle={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, borderRadius: '12px', fontSize: '11px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', zIndex: 100 }} itemStyle={{ color: theme === 'dark' ? '#f1f5f9' : '#0f172a', padding: '2px 0' }} labelStyle={{ color: theme === 'dark' ? '#64748b' : '#94a3b8', marginBottom: '4px', fontWeight: 'bold' }} />
              <Bar dataKey="quantity" radius={[6, 6, 2, 2]} barSize={isMobile ? 24 : 32}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.quantity > 800 ? '#10b981' : entry.quantity > 300 ? '#3b82f6' : '#f43f5e'} fillOpacity={0.8} className="hover:fill-opacity-100 transition-all duration-300" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={`space-y-4 pt-6 border-t ${theme === 'dark' ? 'border-slate-800/50' : 'border-slate-200'}`}>
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-2">Branch SKU Catalog</h3>
        <InventoryTable data={branchScopedData} />
      </div>
    </div>
  );
};

export default Branches;
