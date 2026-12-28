import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import type { App, StoreData } from "./types";

/* ---------- アプリデータ ---------- */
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

/* ---------- マイアプリ（localStorage） ---------- */
const SAVED_KEY = "senninapkstore:saved";

interface SavedCtxValue {
  saved: string[];
  isSaved: (id: string) => boolean;
  add: (id: string) => void;
  remove: (id: string) => void;
}

const SavedCtx = createContext<SavedCtxValue | null>(null);

function readSaved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(readSaved);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {
      /* 保存できない環境では無視 */
    }
  }, [saved]);

  const value = useMemo<SavedCtxValue>(
    () => ({
      saved,
      isSaved: id => saved.includes(id),
      add: id => setSaved(p => (p.includes(id) ? p : [...p, id])),
      remove: id => setSaved(p => p.filter(x => x !== id)),
    }),
    [saved],
  );

  return <SavedCtx.Provider value={value}>{children}</SavedCtx.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedCtx);
  if (!ctx) throw new Error("useSaved は SavedProvider の中で使ってください");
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
