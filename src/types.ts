export type InterventionStatus = 'active' | 'sent';

export interface Victim {
  id: string;
  fullName: string;
  age: string;
  condition: string;
  destination: string;
  notes: string;
  useSharedDestination: boolean;
}

export interface Intervention {
  id: string;
  date: string;
  time: string;
  location: string;
  building: string;
  buildingType?: 'building' | 'shatr';
  doorNumber: string;
  sharedDestination: string;
  generalNotes: string;
  exitTime: string | null;
  entryTime: string | null;
  dispatchTime: string | null;
  status: InterventionStatus;
  pinned: boolean;
  color: string;
  victims: Victim[];
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  cardLayout: 'list' | 'cards' | 'grid';
  statusOptions: string[];
  destinationOptions: string[];
  locationOptions: string[];
}

export interface BackupData {
  version: number;
  exportedAt: string;
  interventions: Intervention[];
  settings: AppSettings;
}
