export interface AppSecurity {
  checked?: string;
  sha256?: string;
  signer?: string;
  permissions?: string[];
  scan?: string;
  notes?: string;
}

export interface App {
  id: string;
  name: string;
  version: string;
  updated: string;
  summary: string;
  description?: string;
  icon?: string;
  screenshots?: string[];
  download?: { url?: string; size?: string };
  source?: { name: string; url?: string };
  security?: AppSecurity;
}

export interface StoreData {
  store?: { name?: string };
  apps: App[];
}
