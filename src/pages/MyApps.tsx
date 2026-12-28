import { useMemo, useState, type CSSProperties } from "react";
import { useAppData, useSaved, useSnack } from "../state";
import type { App } from "../types";
import { FadeImg } from "../components/FadeImg";
import { Empty } from "../components/Empty";
import { Icon } from "../components/icons";

export function MyApps() {
  const { apps } = useAppData();
  const { saved, remove } = useSaved();
  const snack = useSnack();
  const [leavingId, setLeavingId] = useState<string | null>(null);

  const items = useMemo(
    () =>
      saved
        .slice()
        .reverse()
        .map(id => apps.find(a => a.id === id))
        .filter((a): a is App => Boolean(a)),
    [saved, apps],
  );

  const onRemove = (app: App) => {
    if (leavingId) return;
    setLeavingId(app.id);
    window.setTimeout(() => {
      remove(app.id);
      setLeavingId(null);
      snack("マイアプリから削除しました");
    }, 260);
  };

  if (items.length === 0) {
    return (
      <Empty icon="bookmark" text="保存したアプリがここに表示されます">
        <a className="btn outlined ripple" href="#/">アプリを探す</a>
      </Empty>
    );
  }

  return (
    <div className="list stagger">
      {items.map((app, i) => (
        <div
          key={app.id}
          className={`card ${leavingId === app.id ? "leaving" : ""}`}
          style={{ "--i": i } as CSSProperties}
        >
          <a className="row-main" href={`#/app/${encodeURIComponent(app.id)}`}>
            <FadeImg className="icon-img" src={app.icon} alt="" />
            <div className="card-body">
              <h3>{app.name}</h3>
              <p className="support">{app.summary}</p>
              <div className="meta">v{app.version}</div>
            </div>
          </a>
          <button
            className="icon-btn ripple"
            aria-label={`${app.name}を削除`}
            onClick={() => onRemove(app)}
          >
            <Icon name="close" />
          </button>
        </div>
      ))}
    </div>
  );
}
