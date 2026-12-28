import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

interface Props {
  installedVersion: string;
  redownloadUrl?: string;
  onRedownload: () => void;
  onRemove: () => void;
}

// 「ダウンロード済み」ボタンのプルダウンメニュー（Material Design のメニュー風）
export function DownloadMenu({ installedVersion, redownloadUrl, onRedownload, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={wrapRef}>
      <button
        type="button"
        className="btn tonal big dropdown-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <Icon name="check" size={20} />
        ダウンロード済み
        <Icon name="arrowDown" size={22} className="chev" />
      </button>

      {open && (
        <div className="menu" role="menu">
          {redownloadUrl && (
            <a
              role="menuitem"
              className="menu-item"
              href={redownloadUrl}
              onClick={() => {
                setOpen(false);
                onRedownload();
              }}
            >
              <Icon name="download" size={20} />
              再ダウンロード
            </a>
          )}
          <div className="menu-info" role="none">
            <Icon name="info" size={20} />
            インストール済み v{installedVersion}
          </div>
          <button
            type="button"
            role="menuitem"
            className="menu-item danger"
            onClick={() => {
              setOpen(false);
              onRemove();
            }}
          >
            <Icon name="close" size={20} />
            マイアプリから削除
          </button>
        </div>
      )}
    </div>
  );
}
