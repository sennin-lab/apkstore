import { useState } from "react";
import { DownloadMenu } from "../components/DownloadMenu";
import { Empty } from "../components/Empty";
import { FadeImg } from "../components/FadeImg";
import { Icon, type IconName } from "../components/icons";
import { Lightbox } from "../components/Lightbox";
import { fmtDate, safeUrl } from "../lib/format";
import { isIOS } from "../lib/platform";
import { useAppData, useInstall, useSnack } from "../state";

interface SafetyRow {
  icon: IconName;
  title: string;
  sub?: string;
}

export function AppDetail({ id }: { id: string }) {
  const { apps } = useAppData();
  const { installed, statusOf, recordDownload, remove } = useInstall();
  const snack = useSnack();
  const [shotIndex, setShotIndex] = useState<number | null>(null);
  const [descOpen, setDescOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const app = apps.find(a => a.id === id);
  if (!app) {
    return (
      <Empty text="該当するアプリが見つかりません">
        <a className="btn tonal small" href="#/">ホームに戻る</a>
      </Empty>
    );
  }

  const ios = isIOS();
  const st = statusOf(app);
  const rec = installed[app.id];
  const url = safeUrl(app.download?.url);
  const s = app.security ?? {};
  const shots = app.screenshots ?? [];
  const perms = s.permissions ?? [];

  const onDownload = () => {
    recordDownload(app);
    snack(st === "outdated" ? `v${app.version} にアップデートしました` : "マイアプリに追加しました");
  };
  const onRedownload = () => {
    recordDownload(app);
    snack("再ダウンロードを記録しました");
  };
  const onRemove = () => {
    remove(app.id);
    snack("マイアプリから削除しました");
  };

  const rows: SafetyRow[] = [
    { icon: "shield", title: `配信元: ${app.source?.name ?? "未記入"}` },
    { icon: "lock", title: `署名者: ${s.signer ?? "未記入"}` },
    { icon: "list", title: perms.length ? `要求する権限: ${perms.length}件` : "要求する権限: 未記入" },
    {
      icon: "info",
      title: s.scan ? "ウイルススキャンの結果があります" : "ウイルススキャン: 未記入",
      sub: s.notes,
    },
    { icon: "calendar", title: `最終確認日: ${fmtDate(s.checked)}` },
  ];

  const renderPrimary = () => {
    if (ios) {
      return <button className="btn tonal big" disabled>利用できません</button>;
    }
    if (st === "current" && rec) {
      return (
        <DownloadMenu
          installedVersion={rec.version}
          redownloadUrl={url || undefined}
          onRedownload={onRedownload}
          onRemove={onRemove}
        />
      );
    }
    if (!url) return <button className="btn primary big" disabled>準備中</button>;
    if (st === "outdated") {
      return (
        <a className="btn primary big ripple" href={url} onClick={onDownload}>
          <Icon name="update" size={20} />アップデート
        </a>
      );
    }
    return (
      <a className="btn primary big ripple" href={url} onClick={onDownload}>
        <Icon name="download" size={20} />ダウンロード
      </a>
    );
  };

  return (
    <>
      <section className="hero">
        <FadeImg className="hero-icon" src={app.icon} alt="" />
        <div className="hero-info">
          <h1 className="hero-title">{app.name}</h1>
          <p className="dev">{app.developer ?? app.source?.name ?? ""}</p>
          {app.inAppPurchases && <p className="sub-small">アプリ内課金あり</p>}
        </div>
      </section>

      <div className="btn-row">{renderPrimary()}</div>

      {!ios && st === "outdated" && rec && (
        <div className="status-row">
          <p className="status-line">インストール済み v{rec.version} → 最新 v{app.version}</p>
          <div className="status-actions">
            <button className="text-btn danger" onClick={onRemove}>マイアプリから削除</button>
          </div>
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <span className="stat-value">{app.version}</span>
          <span className="stat-label">バージョン</span>
        </div>
        {app.ageRating && (
          <div className="stat">
            <span className="age-box">{app.ageRating}</span>
            <span className="stat-label">年齢</span>
          </div>
        )}
        <div className="stat">
          <span className="stat-value">{app.price ?? "無料"}</span>
          <span className="stat-label">価格</span>
        </div>
        {app.download?.size && (
          <div className="stat">
            <span className="stat-value"><Icon name="download" size={16} />{app.download.size}</span>
            <span className="stat-label">サイズ</span>
          </div>
        )}
      </div>

      {shots.length > 0 && (
        <div className="shots">
          {shots.map((u, i) => (
            <button
              key={i}
              className="shot-btn"
              aria-label={`スクリーンショット ${i + 1} を拡大`}
              onClick={() => setShotIndex(i)}
            >
              <FadeImg className="shot" src={u} alt={`${app.name} ${i + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <section className="block">
        <div className="block-head">
          <h2>このアプリについて</h2>
          <button
            className={`round-btn ${descOpen ? "open" : ""}`}
            aria-expanded={descOpen}
            aria-label="説明を開閉"
            onClick={() => setDescOpen(o => !o)}
          >
            <Icon name="arrow" size={22} />
          </button>
        </div>
        <p className="lead">{app.summary}</p>
        {app.description && (
          <p className={`desc ${descOpen ? "" : "clamp"}`}>{app.description}</p>
        )}
        {app.tags?.length ? (
          <div className="tags">
            {app.tags.map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        ) : null}
      </section>

      <section className="block">
        <div className="block-head">
          <h2>データ セーフティ</h2>
          <button
            className={`round-btn ${safetyOpen ? "open" : ""}`}
            aria-expanded={safetyOpen}
            aria-label="詳細を開閉"
            onClick={() => setSafetyOpen(o => !o)}
          >
            <Icon name="arrow" size={22} />
          </button>
        </div>
        <p className="lead-sub">配信元が提供している情報です。</p>
        <div className="safety-card">
          {rows.map(r => (
            <div className="safety-row" key={r.title}>
              <Icon name={r.icon} size={24} />
              <div>
                <div className="safety-title">{r.title}</div>
                {r.sub && <div className="safety-sub">{r.sub}</div>}
              </div>
            </div>
          ))}
          <button className="text-btn" onClick={() => setSafetyOpen(o => !o)}>
            {safetyOpen ? "閉じる" : "詳細を表示"}
          </button>
          {safetyOpen && (
            <div className="safety-more">
              <p><strong>要求する権限</strong></p>
              {perms.length ? (
                <ul>{perms.map(p => <li key={p}><code>{p}</code></li>)}</ul>
              ) : (
                <p>未記入</p>
              )}
              <p><strong>SHA-256</strong></p>
              <p>{s.sha256 ? <code>{s.sha256}</code> : "未登録"}</p>
              <p><strong>ウイルススキャン</strong></p>
              <p>{s.scan ? <a href={safeUrl(s.scan)} rel="noopener">結果を見る</a> : "未記入"}</p>
              <p><strong>配信元</strong></p>
              <p>
                {app.source?.url ? (
                  <a href={safeUrl(app.source.url)} rel="noopener">{app.source.name}</a>
                ) : (
                  app.source?.name ?? "未記入"
                )}
              </p>
            </div>
          )}
        </div>
      </section>

      {shotIndex !== null && (
        <Lightbox
          images={shots}
          index={shotIndex}
          alt={app.name}
          onClose={() => setShotIndex(null)}
          onIndex={setShotIndex}
        />
      )}
    </>
  );
}
