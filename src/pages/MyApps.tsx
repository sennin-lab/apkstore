import { useMemo, useState, type CSSProperties } from "react";
import { Empty } from "../components/Empty";
import { FadeImg } from "../components/FadeImg";
import { Icon } from "../components/icons";
import { safeUrl } from "../lib/format";
import { isIOS } from "../lib/platform";
import { useAppData, useInstall, useSnack } from "../state";
import type { App, InstalledRecord } from "../types";

export function MyApps() {
  const { apps } = useAppData();
  const { installed, statusOf, recordDownload, remove } = useInstall();
  const snack = useSnack();
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const ios = isIOS();

  const items = useMemo(
    () =>
      Object.entries(installed)
        .map(([id, rec]) => ({ app: apps.find(a => a.id === id), rec }))
        .filter((x): x is { app: App; rec: InstalledRecord } => x.app !== undefined)
        .sort((a, b) => b.rec.downloadedAt.localeCompare(a.rec.downloadedAt)),
    [apps, installed],
  );

  const updateCount = ios ? 0 : items.filter(x => statusOf(x.app) === "outdated").length;

  const onRemove = (app: App) => {
    if (leavingId) return;
    setLeavingId(app.id);
    window.setTimeout(() => {
      remove(app.id);
      setLeavingId(null);
      snack("マイアプリから削除しました");
    }, 260);
  };

  if (!items.length) {
    return (
      <Empty icon="apps" text="ダウンロードしたアプリがここに表示されます">
        <a className="btn tonal small" href="#/">アプリを探す</a>
      </Empty>
    );
  }

  return (
    <>
      {updateCount > 0 && <p className="section-label">アップデートあり（{updateCount}）</p>}
      <div className="list-plain stagger">
        {items.map(({ app, rec }, i) => {
          const st = statusOf(app);
          const url = safeUrl(app.download?.url);
          return (
            <div
              key={app.id}
              className={`item-row ${leavingId === app.id ? "leaving" : ""}`}
              style={{ "--i": i } as CSSProperties}
            >
              <a className="item-main ripple" href={`#/app/${encodeURIComponent(app.id)}`}>
                <FadeImg className="item-icon" src={app.icon} alt="" />
                <div className="item-body">
                  <div className="item-title">{app.name}</div>
                  <div className="item-dev">
                    {st === "outdated" && !ios
                      ? `v${rec.version} → v${app.version}`
                      : `インストール済み v${rec.version}`}
                  </div>
                  <div className="item-meta">
                    {ios && st === "outdated"
                      ? "利用できません"
                      : st === "outdated"
                        ? "新しいバージョンがあります"
                        : "最新バージョンです"}
                  </div>
                </div>
              </a>
              {st === "outdated" && !ios && url && (
                <a
                  className="btn primary small"
                  href={url}
                  onClick={() => {
                    recordDownload(app);
                    snack(`v${app.version} にアップデートしました`);
                  }}
                >
                  <Icon name="update" size={18} />
                  アップデート
                </a>
              )}
              <button className="icon-btn ripple" aria-label={`${app.name}を削除`} onClick={() => onRemove(app)}>
                <Icon name="close" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
