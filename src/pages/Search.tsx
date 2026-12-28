import { useMemo, useState } from "react";
import { AppListItem } from "../components/AppListItem";
import { Empty } from "../components/Empty";
import { Icon } from "../components/icons";
import { useAppData, useInstall } from "../state";

export function Search() {
  const { apps } = useAppData();
  const { statusOf } = useInstall();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const list = useMemo(
    () =>
      q
        ? apps.filter(a =>
            [a.name, a.summary, a.developer ?? "", a.source?.name ?? ""].join(" ").toLowerCase().includes(q),
          )
        : [],
    [apps, q],
  );

  return (
    <>
      <label className="searchbar">
        <Icon name="search" />
        <input
          type="search"
          autoFocus
          placeholder="アプリを検索"
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="アプリを検索"
        />
      </label>

      {!q ? (
        <p className="hint">アプリ名・開発者・配信元で検索できます</p>
      ) : list.length ? (
        <div className="list-plain stagger">
          {list.map((a, i) => (
            <AppListItem key={a.id} app={a} index={i} status={statusOf(a)} />
          ))}
        </div>
      ) : (
        <Empty text="該当するアプリがありません" />
      )}
    </>
  );
}
