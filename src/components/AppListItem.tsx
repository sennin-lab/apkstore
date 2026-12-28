import type { CSSProperties } from "react";
import type { App, InstallStatus } from "../types";
import { FadeImg } from "./FadeImg";
import { Icon } from "./icons";

export function AppListItem({ app, index, status }: { app: App; index: number; status: InstallStatus }) {
  const meta = [app.price ?? "無料", app.download?.size].filter(Boolean).join(" ・ ");
  return (
    <a
      className="item ripple"
      href={`#/app/${encodeURIComponent(app.id)}`}
      style={{ "--i": index } as CSSProperties}
    >
      <FadeImg className="item-icon" src={app.icon} alt="" />
      <div className="item-body">
        <div className="item-title">{app.name}</div>
        <div className="item-dev">{app.developer ?? app.source?.name ?? ""}</div>
        <div className="item-meta">{meta}</div>
      </div>
      {status === "outdated" && <span className="item-tag update">更新あり</span>}
      {status === "current" && (
        <span className="item-check" aria-label="ダウンロード済み">
          <Icon name="check" size={20} />
        </span>
      )}
    </a>
  );
}
