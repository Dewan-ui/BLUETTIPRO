
import React, { useMemo } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Package, Warehouse, AlertTriangle } from 'lucide-react';
import { useGlobal } from '../App';
import { ViewFilter } from '../types';

const Dashboard: React.FC = () => {
  const { viewFilter, setViewFilter, theme, inventory, transactions } = useGlobal();

  const filteredItems = useMemo(() => {
    if (viewFilter === 'Both') return inventory;
    return inventory.filter(item => item.category === (viewFilter === 'Power Stations' ? 'Power Station' : 'Accessory'));
  }, [inventory, viewFilter]);

  const totalStock = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      const lastVal = item.snapshots[item.snapshots.length - 1]?.value || 0;
      return acc + lastVal;
    }, 0);
  }, [filteredItems]);

  const chartData = useMemo(() => {
    if (inventory.length === 0) return [];
    
    // Extract dates from the first item
    const dates = inventory[0].snapshots.map(s => s.date);
    
    return dates.map((date, idx) => {
      let inbound = 0;
      let outbound = 0;

      transactions.forEach(tx => {
        if (tx.timestamp === date) {
          const item = inventory.find(i => i.name === tx.itemName);
          const isCategoryMatch = viewFilter === 'Both' || (item && item.category === (viewFilter === 'Power Stations' ? 'Power Station' : 'Accessory'));
          
          if (isCategoryMatch) {
            if (tx.type === 'Inbound') inbound += tx.delta;
            else outbound += Math.abs(tx.delta);
          }
        }
      });

      return {
        name: date,
        inbound,
        outbound
      };
    });
  }, [inventory, transactions, viewFilter]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl lg:text-2xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Executive Summary</h2>
          <p className="text-slate-500 text-xs sm:text-sm">Real-time inventory velocity & snapshot analytics</p>
        </div>

        <div className={`flex border p-1 rounded-lg transition-colors overflow-x-auto no-scrollbar ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'}`}>
          {(['Power Stations', 'Accessories', 'Both'] as ViewFilter[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setViewFilter(filter)}
              className={`px-3 lg:px-4 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-all whitespace-nowrap ${
                viewFilter === filter 
                  ? `${theme === 'dark' ? 'bg-slate-800 text-sky-500 shadow-lg' : 'bg-white text-sky-600 shadow-sm'}` 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <SummaryCard 
          title="Total Stock (Global)" 
          value={totalStock.toLocaleString()} 
          subValue="Live aggregated count"
          icon={Package}
          color="emerald"
          theme={theme}
        />
        <SummaryCard 
          title="Main (Lagos) Stock" 
          value={filteredItems.filter(i => i.branch === 'Main (Lagos)').reduce((a, b) => a + (b.snapshots[b.snapshots.length - 1]?.value || 0), 0).toLocaleString()} 
          subValue="Branch specific volume"
          icon={Warehouse}
          color="blue"
          theme={theme}
        />
        <SummaryCard 
          title="Transactions (Period)" 
          value={transactions.length} 
          subValue="Audit log entries"
          icon={TrendingUp}
          color="emerald"
          theme={theme}
        />
        <SummaryCard 
          title="Critical SKUs" 
          value={filteredItems.filter(i => (i.snapshots[i.snapshots.length - 1]?.value || 0) < 50).length} 
          subValue="Below 50 unit threshold"
          icon={AlertTriangle}
          color="rose"
          theme={theme}
        />
      </div>

      <div className={`glass p-4 lg:p-6 rounded-2xl border transition-colors ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200 bg-white shadow-lg shadow-slate-200/50'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className={`text-base lg:text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Inbound vs Outbound Velocity</h3>
            <p className="text-slate-500 text-[10px] lg:text-xs">Daily snapshot movement delta across selected categories</p>
          </div>
          <div className="flex items-center gap-4 text-[10px] lg:text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-emerald-500"></span>
              <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}>Inbound</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-rose-500"></span>
              <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}>Outbound</span>
            </div>
          </div>
        </div>

        <div className="h-64 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: -20, right: 10 }}>
              <defs>
                <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontSize: 10 }}
                minTickGap={30}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', 
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, 
                  borderRadius: '8px', 
                  fontSize: '12px' 
                }}
                itemStyle={{ fontWeight: 'bold' }}
                labelStyle={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
              />
              <Area type="monotone" dataKey="inbound" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIn)" />
              <Area type="monotone" dataKey="outbound" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorOut)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ title, value, subValue, icon: Icon, color, theme }: any) => {
  const colorMap = {
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  };

  return (
    <div className={`glass p-4 lg:p-5 rounded-xl border transition-all group ${theme === 'dark' ? 'border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-sky-300 shadow-sm shadow-slate-200/50'}`}>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <span className="text-slate-400 text-[10px] lg:text-xs font-semibold uppercase tracking-wider">{title}</span>
        <div className={`p-1.5 lg:p-2 rounded-lg ${(colorMap as any)[color]}`}>
          <Icon size={16} className="lg:w-[18px] lg:h-[18px]" />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className={`text-xl lg:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</p>
          <p className={`text-[9px] lg:text-[10px] mt-1 font-medium ${color === 'rose' ? 'text-rose-500' : 'text-emerald-600'}`}>{subValue}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
