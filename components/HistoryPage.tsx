
import React from 'react';
import { Clock, Filter, ArrowUpRight, ArrowDownRight, ArrowRight, MapPin } from 'lucide-react';
import { useGlobal } from '../App';

const HistoryPage: React.FC = () => {
  const { theme, transactions } = useGlobal();

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Activity Stream</h2>
          <p className="text-slate-500 text-sm">Transactional audit log with origin/destination tracking</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
           <h3 className={`text-lg font-bold flex items-center gap-2 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
             <Clock size={18} className="text-sky-500" />
             Live Feed
           </h3>
           <button className={`p-2 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-800'}`}>
              <Filter size={18} />
           </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {transactions.length === 0 ? (
            <div className="py-20 text-center text-slate-500 font-medium">No activity recorded for the current period.</div>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className={`glass p-4 rounded-xl border transition-all group cursor-default flex items-center justify-between ${theme === 'dark' ? 'border-slate-800 hover:bg-white/[0.02]' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm shadow-slate-200/50'}`}>
                <div className="flex items-center gap-4 flex-1">
                   <div className={`p-2 rounded-lg shrink-0 ${tx.type === 'Inbound' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                      {tx.type === 'Inbound' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                   </div>
                   <div className="min-w-0">
                      <p className={`font-bold truncate ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{tx.itemName}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${theme === 'dark' ? 'text-slate-500 bg-slate-900/50 border-slate-800' : 'text-slate-500 bg-slate-100 border-slate-200'}`}>
                          <MapPin size={10} />
                          {tx.branchName}
                        </span>
                        <ArrowRight size={12} className="text-slate-400 dark:text-slate-700" />
                        <span className={`px-2 py-0.5 rounded border transition-colors ${
                          tx.type === 'Inbound' 
                            ? (theme === 'dark' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500/80' : 'bg-emerald-50 border-emerald-200 text-emerald-600')
                            : (theme === 'dark' ? 'bg-sky-500/5 border-sky-500/20 text-sky-500/80' : 'bg-sky-50 border-sky-200 text-sky-600')
                        }`}>
                          {tx.type === 'Inbound' ? `From: ${tx.originDestination}` : `To: ${tx.originDestination}`}
                        </span>
                      </div>
                   </div>
                </div>

                <div className="text-right ml-4">
                   <p className={`text-lg font-bold tabular-nums ${tx.type === 'Inbound' ? 'text-emerald-600' : 'text-rose-600'}`}>
                     {tx.delta > 0 ? '+' : ''}{tx.delta}
                     <span className="text-[10px] ml-1 uppercase font-semibold">{tx.type}</span>
                   </p>
                   <div className="flex flex-col items-end">
                      <p className="text-[10px] text-slate-500 font-medium">{tx.timestamp}</p>
                      <p className="text-[10px] text-slate-400">Stock: {tx.previousValue} → {tx.newValue}</p>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
