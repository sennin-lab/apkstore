import { useEffect, type ReactNode } from "react";
import { useHash } from "./hooks/useHash";
import { AppDataProvider, SavedProvider, SnackProvider, useAppData } from "./state";
import { AppBar } from "./components/AppBar";
import { BottomNav } from "./components/BottomNav";
import { Empty } from "./components/Empty";
import { Home } from "./pages/Home";
import { MyApps } from "./pages/MyApps";
import { AppDetail } from "./pages/AppDetail";

type Route = { name: "home" } | { name: "apps" } | { name: "detail"; id: string };

function parseRoute(hash: string): Route {
  if (hash === "#/apps") return { name: "apps" };
  const m = hash.match(/^#\/app\/(.+)$/);
  if (m) {
    try {
      return { name: "detail", id: decodeURIComponent(m[1]) };
    } catch {
      return { name: "home" };
    }
  }
  return { name: "home" };
}

export default function App() {
  return (
    <AppDataProvider>
      <SavedProvider>
        <SnackProvider>
          <Shell />
        </SnackProvider>
      </SavedProvider>
    </AppDataProvider>
  );
}

function Shell() {
  const hash = useHash();
  const { status, error, store, apps } = useAppData();
  const route = parseRoute(hash);
  const isDetail = route.name === "detail";
  const routeKey = route.name === "detail" ? `detail-${route.id}` : route.name;
  const detailApp = route.name === "detail" ? apps.find(a => a.id === route.id) : undefined;

  useEffect(() => {
    document.title = store.name;
  }, [store.name]);

  useEffect(() => {
    document.body.classList.toggle("is-detail", isDetail);
  }, [isDetail]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [routeKey]);

  let title = store.name;
  if (route.name === "apps") title = "マイアプリ";
  if (route.name === "detail") title = detailApp?.name ?? "見つかりません";

  let content: ReactNode;
  if (status === "error") {
    content = (
      <Empty text={error ?? "読み込みに失敗しました"}>
        <p className="meta">ローカルで開く場合はHTTPサーバー経由で開いてください</p>
      </Empty>
    );
  } else if (status === "loading") {
    content = <Empty text="読み込み中…" />;
  } else if (route.name === "apps") {
    content = <MyApps />;
  } else if (route.name === "detail") {
    content = <AppDetail id={route.id} />;
  } else {
    content = <Home />;
  }

  return (
    <>
      <AppBar title={title} back={isDetail} />
      <main key={routeKey} className={`view ${isDetail ? "enter-right" : "enter-up"}`}>
        {content}
      </main>
      <BottomNav active={route.name === "detail" ? null : route.name} />
    </>
  );
}
