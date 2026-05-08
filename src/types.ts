export interface Prize {
  id: string;
  name: string;
  count: number;
  weight: number;
  iconType: 'fish' | 'bell' | 'mint' | 'can' | 'mouse' | 'yarn';
}

export interface LotteryProject {
  id: string;
  name: string;
  prizes: Prize[];
  createdAt: number;
  lastUsedAt: number;
}

export interface WinningRecord {
  id: string;
  projectId: string;
  prizeName: string;
  prizeIcon: string;
  timestamp: number;
}
