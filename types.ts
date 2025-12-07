export type ItemRule = {
  id: string;
  url: string;
  amountDrop: number;
  enabled: boolean;
  memo?: string;
};

export interface LogEntry {
  id: string;
  timestamp: string;
  itemId: string;
  oldPrice: number;
  newPrice: number;
  url: string;
  status: 'success' | 'failed' | 'skipped';
}

export type TabView = 'dashboard' | 'rules' | 'settings';
