import { useMemo, useState, type CSSProperties } from "react";
import { useAppData } from "../state";
import type { App } from "../types";
import { FadeImg } from "../components/FadeImg";
import { Empty } from "../components/Empty";
import { Icon } from "../components/icons";
import { fmtDate } from "../lib/format";

export function Home() {
  const { apps } = useAppData();
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(a => [a.name, a.summary, a.source?.name].join(" ").toLowerCase().includes(q));
  }, [apps, query]);

  return (
    <>
      <label className="search">
        <Icon name="search" />
        <input
          type="search"
          placeholder="アプリを検索"
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="アプリを検索"
        />
      </label>

      {apps.length === 0 ? (
        <Empty icon="bookmark" text="掲載中のアプリはありません" />
      ) : list.length === 0 ? (
        <Empty text="該当するアプリがありません" />
      ) : (
        <div className="list stagger">
          {list.map((app, i) => (
            <AppCard key={app.id} app={app} index={i} />
          ))}
        </div>
      )}
    </>
  );
}

function AppCard({ app, index }: { app: App; index: number }) {
  return (
    <a
      className="card ripple"
      href={`#/app/${encodeURIComponent(app.id)}`}
      style={{ "--i": index } as CSSProperties}
    >
      <FadeImg className="icon-img" src={app.icon} alt="" />
      <div className="card-body">
        <h3>{app.name}</h3>
        <p className="support">{app.summary}</p>
        <div className="meta">v{app.version} ・ 更新 {fmtDate(app.updated)}</div>
        <div className="chips">
          <span className="chip">配信元: {app.source?.name ?? "未記入"}</span>
          {app.security?.sha256 && <span className="chip ok">SHA-256登録済</span>}
        </div>
      </div>
    </a>
  );
}
