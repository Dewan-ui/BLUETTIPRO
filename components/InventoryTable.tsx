
import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, MoreHorizontal, ArrowUpDown } from 'lucide-react';
import { InventoryItem } from '../types';
import { useGlobal } from '../App';

interface InventoryTableProps {
  data: InventoryItem[];
  isLoading?: boolean;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ data, isLoading = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const { theme } = useGlobal();
  const itemsPerPage = 8;

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (isLoading) {
    return <TableSkeleton theme={theme} />;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className={`w-full border rounded-lg py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-colors ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        </div>
        
        <div className="flex items-center gap-2">
           <button className={`flex-1 sm:flex-none px-3 py-1.5 border rounded-lg text-xs font-medium transition-colors ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900'}`}>Export CSV</button>
           <button className="flex-1 sm:flex-none px-3 py-1.5 bg-sky-600 rounded-lg text-xs font-semibold text-white hover:bg-sky-500 transition-colors shadow-lg shadow-sky-600/20">Add Item</button>
        </div>
      </div>

      <div className={`glass rounded-xl border transition-colors ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200 bg-white shadow-lg shadow-slate-200/40'}`}>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-sm min-w-[700px]">
            <thead className={`border-b transition-colors ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
              <tr>
                <th className="px-6 py-4 font-semibold">Item Name</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Stock Level</th>
                <th className="px-6 py-4 font-semibold">Growth Rate</th>
                <th className="px-6 py-4 font-semibold">Last Updated</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y transition-colors ${theme === 'dark' ? 'divide-slate-800/50' : 'divide-slate-100'}`}>
              {paginatedData.map((item) => {
                 const latest = item.snapshots[item.snapshots.length - 1].value;
                 const prev = item.snapshots[item.snapshots.length - 2]?.value || 0;
                 const delta = latest - prev;
                 
                 return (
                  <tr key={item.id} className={`transition-colors group ${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className={`font-semibold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{item.name}</span>
                        <span className="text-[10px] text-slate-500">SKU: BLU-{item.id.toString().padStart(4, '0')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        item.category === 'Power Station' ? 'bg-amber-500/10 text-amber-600' : 'bg-blue-500/10 text-blue-600'
                      }`}>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className={`font-medium min-w-[3ch] ${theme === 'dark' ? 'text-slate-100' : 'text-slate-700'}`}>{latest}</span>
                        <div className={`w-20 lg:w-24 h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                           <div className={`h-full rounded-full ${latest < 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (latest / 1500) * 100)}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1 font-medium ${delta >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                         {delta > 0 ? '+' : ''}{delta}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {item.snapshots[item.snapshots.length - 1].date}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className={`p-1 rounded-md transition-colors ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                        <MoreHorizontal size={18} className="text-slate-500" />
                      </button>
                    </td>
                  </tr>
                 );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <p className="text-xs text-slate-500 order-2 sm:order-1">
          Showing <span className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'} font-medium`}>{(currentPage - 1) * itemsPerPage + 1}</span> to <span className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'} font-medium`}>{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> of <span className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'} font-medium`}>{filteredData.length}</span>
        </p>
        <div className="flex items-center gap-2 order-1 sm:order-2">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className={`p-1.5 border rounded-lg transition-colors disabled:opacity-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-500 hover:text-slate-900'}`}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[120px] sm:max-w-none">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-all shrink-0 ${currentPage === i + 1 ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' : theme === 'dark' ? 'bg-slate-900 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className={`p-1.5 border rounded-lg transition-colors disabled:opacity-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-500 hover:text-slate-900'}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const TableSkeleton = ({ theme }: any) => (
  <div className="w-full space-y-4 animate-pulse">
    <div className={`h-10 w-72 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
    <div className={`h-96 w-full rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
  </div>
);

export default InventoryTable;
