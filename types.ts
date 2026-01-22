
export type Category = 'Power Station' | 'Accessory';

export interface StockSnapshot {
  date: string;
  value: number;
}

export interface InventoryItem {
  id: number;
  name: string;
  category: Category;
  branch: string;
  snapshots: StockSnapshot[];
}

export interface Transaction {
  id: string;
  timestamp: string;
  itemName: string;
  branchName: string;
  originDestination: string;
  previousValue: number;
  newValue: number;
  delta: number;
  type: 'Inbound' | 'Outbound';
}

export type ViewFilter = 'Power Stations' | 'Accessories' | 'Both';

export interface GlobalContextType {
  viewFilter: ViewFilter;
  setViewFilter: (filter: ViewFilter) => void;
  activePage: string;
  setActivePage: (page: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  logout: () => void;
  inventory: InventoryItem[];
  transactions: Transaction[];
  isLoading: boolean;
  isError: boolean;
  lastSync: string | null;
  refreshData: () => Promise<void>;
}
