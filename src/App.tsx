import { useEffect, useState, type ReactNode } from "react";
import { useHash } from "./hooks/useHash";
import { AppDataProvider, InstallProvider, SnackProvider, useAppData, useInstall } from "./state";
import { AppBar } from "./components/AppBar";
import { BottomNav, type Tab } from "./components/BottomNav";
import { Empty } from "./components/Empty";
import { hasAgreedTerms } from "./content/terms";
import { Intro } from "./pages/Intro";
import { Terms } from "./pages/Terms";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { MyApps } from "./pages/MyApps";
import { AppDetail } from "./pages/AppDetail";

type Phase = "intro" | "terms" | "app";

type Route =
  | { name: "home" }
  | { name: "search" }
  | { name: "apps" }
  | { name: "detail"; id: string };

function parseRoute(hash: string): Route {
  if (hash === "#/search") return { name: "search" };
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
  // アクセスのたびに最初の画面を表示し、進むで利用規約（未同意の場合）→ ストア へ進む
  const [phase, setPhase] = useState<Phase>("intro");

  if (phase === "intro") {
    return <Intro onNext={() => setPhase(hasAgreedTerms() ? "app" : "terms")} />;
  }
  if (phase === "terms") {
    return <Terms onAgree={() => setPhase("app")} />;
  }

  return (
    <AppDataProvider>
      <InstallProvider>
        <SnackProvider>
          <Shell />
        </SnackProvider>
      </InstallProvider>
    </AppDataProvider>
  );
}

function Shell() {
  const hash = useHash();
  const { status, error, store, apps } = useAppData();
  const { statusOf } = useInstall();
  const route = parseRoute(hash);
  const isDetail = route.name === "detail";
  const routeKey = route.name === "detail" ? `detail-${route.id}` : route.name;
  const detailApp = route.name === "detail" ? apps.find(a => a.id === route.id) : undefined;
  const updates = apps.filter(a => statusOf(a) === "outdated").length;

  useEffect(() => {
    document.title = detailApp ? `${detailApp.name} | ${store.name}` : store.name;
  }, [detailApp, store.name]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [routeKey]);

  let title = store.name;
  if (route.name === "search") title = "検索";
  if (route.name === "apps") title = "マイアプリ";
  if (route.name === "detail") title = "";

  let content: ReactNode;
  if (status === "error") {
    content = (
      <Empty text={error ?? "読み込みに失敗しました"}>
        <p className="meta">ローカルで開く場合はHTTPサーバー経由で開いてください</p>
      </Empty>
    );
  } else if (status === "loading") {
    content = <Empty text="読み込み中…" />;
  } else if (route.name === "search") {
    content = <Search />;
  } else if (route.name === "apps") {
    content = <MyApps />;
  } else if (route.name === "detail") {
    content = <AppDetail id={route.id} />;
  } else {
    content = <Home />;
  }

  const navActive: Tab | null = route.name === "detail" ? null : route.name;

  return (
    <>
      <AppBar title={title} back={isDetail} />
      <main key={routeKey} className={`view ${isDetail ? "enter-right" : "enter-up"}`}>
        {content}
      </main>
      <BottomNav active={navActive} updates={updates} />
    </>
  );
}
