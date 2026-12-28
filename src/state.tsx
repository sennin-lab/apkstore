import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import type { App, InstalledRecord, InstallStatus, StoreData } from "./types";
import { compareVersions } from "./lib/format";

/* ---------- アプリデータ（apps.json） ---------- */
interface AppDataState {
  status: "loading" | "ready" | "error";
  store: { name: string };
  apps: App[];
  error?: string;
}

const AppDataCtx = createContext<AppDataState>({
  status: "loading",
  store: { name: "senninapkstore" },
  apps: [],
});

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppDataState>({
    status: "loading",
    store: { name: "senninapkstore" },
    apps: [],
  });

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${import.meta.env.BASE_URL}apps.json`, { cache: "no-cache", signal: ctrl.signal })
      .then(r => {
        if (!r.ok) throw new Error(`apps.json の取得に失敗しました (${r.status})`);
        return r.json() as Promise<StoreData>;
      })
      .then(d =>
        setState({
          status: "ready",
          store: { name: d.store?.name ?? "senninapkstore" },
          apps: Array.isArray(d.apps) ? d.apps : [],
        }),
      )
      .catch(e => {
        if (!ctrl.signal.aborted) setState(s => ({ ...s, status: "error", error: e.message }));
      });
    return () => ctrl.abort();
  }, []);

  return <AppDataCtx.Provider value={state}>{children}</AppDataCtx.Provider>;
}

export const useAppData = () => useContext(AppDataCtx);

/* ---------- ダウンロード記録（マイアプリ・バージョン管理） ---------- */
const INSTALLED_KEY = "senninapkstore:installed";

interface InstallValue {
  installed: Record<string, InstalledRecord>;
  statusOf: (app: App) => InstallStatus;
  recordDownload: (app: App) => void;
  remove: (id: string) => void;
}

const InstallCtx = createContext<InstallValue | null>(null);

function readInstalled(): Record<string, InstalledRecord> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(INSTALLED_KEY) ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: Record<string, InstalledRecord> = {};
    for (const [id, rec] of Object.entries(v as Record<string, unknown>)) {
      if (rec && typeof rec === "object" && typeof (rec as InstalledRecord).version === "string") {
        const r = rec as Partial<InstalledRecord>;
        out[id] = {
          version: r.version as string,
          downloadedAt: typeof r.downloadedAt === "string" ? r.downloadedAt : "",
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function InstallProvider({ children }: { children: ReactNode }) {
  const [installed, setInstalled] = useState<Record<string, InstalledRecord>>(readInstalled);
  const ref = useRef(installed);

  const commit = useCallback((next: Record<string, InstalledRecord>) => {
    ref.current = next;
    setInstalled(next);
    try {
      localStorage.setItem(INSTALLED_KEY, JSON.stringify(next));
    } catch {
      /* 保存できない環境では無視 */
    }
  }, []);

  const recordDownload = useCallback((app: App) => {
    commit({
      ...ref.current,
      [app.id]: { version: app.version, downloadedAt: new Date().toISOString() },
    });
  }, [commit]);

  const remove = useCallback((id: string) => {
    const next = { ...ref.current };
    delete next[id];
    commit(next);
  }, [commit]);

  const value = useMemo<InstallValue>(() => ({
    installed,
    statusOf: app => {
      const rec = installed[app.id];
      if (!rec) return "none";
      return compareVersions(app.version, rec.version) > 0 ? "outdated" : "current";
    },
    recordDownload,
    remove,
  }), [installed, recordDownload, remove]);

  return <InstallCtx.Provider value={value}>{children}</InstallCtx.Provider>;
}

export function useInstall() {
  const ctx = useContext(InstallCtx);
  if (!ctx) throw new Error("useInstall は InstallProvider の中で使ってください");
  return ctx;
}

/* ---------- スナックバー ---------- */
const SnackCtx = createContext<(text: string) => void>(() => {});

export function SnackProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState("");
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((msg: string) => {
    setText(msg);
    setVisible(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setVisible(false), 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <SnackCtx.Provider value={show}>
      {children}
      <div className={`snack ${visible ? "show" : ""}`} role="status" aria-live="polite">
        {text}
      </div>
    </SnackCtx.Provider>
  );
}

export const useSnack = () => useContext(SnackCtx);
