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
  developer?: string;
  icon?: string;
  screenshots?: string[];
  tags?: string[];
  price?: string;
  ageRating?: string;
  inAppPurchases?: boolean;
  download?: { url?: string; size?: string };
  source?: { name: string; url?: string };
  security?: AppSecurity;
}

export interface StoreData {
  store?: { name?: string };
  apps: App[];
}

/** ダウンロード（インストール）を記録した情報 */
export interface InstalledRecord {
  version: string;
  downloadedAt: string;
}

export type InstallStatus = "none" | "current" | "outdated";
