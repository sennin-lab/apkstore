import { useState, type CSSProperties, type ReactNode } from "react";
import { useAppData, useSaved, useSnack } from "../state";
import { FadeImg } from "../components/FadeImg";
import { Empty } from "../components/Empty";
import { Icon } from "../components/icons";
import { fmtDate, orDash, safeUrl } from "../lib/format";

export function AppDetail({ id }: { id: string }) {
  const { apps } = useAppData();
  const { isSaved, add, remove } = useSaved();
  const snack = useSnack();
  const [bumpKey, setBumpKey] = useState(0);

  const app = apps.find(a => a.id === id);
  if (!app) {
    return (
      <Empty text="該当するアプリが見つかりません">
        <a className="btn outlined" href="#/">一覧に戻る</a>
      </Empty>
    );
  }

  const saved = isSaved(app.id);
  const s = app.security ?? {};
  const size = app.download?.size ? `（${app.download.size}）` : "";

  const toggleSave = () => {
    if (saved) {
      remove(app.id);
      snack("保存を解除しました");
    } else {
      add(app.id);
      snack("マイアプリに保存しました");
    }
    setBumpKey(k => k + 1);
  };

  return (
    <>
      <section className="hero">
        <FadeImg className="icon-img xl" src={app.icon} alt="" />
        <h2 className="display">{app.name}</h2>
        <p className="meta">v{app.version} ・ 更新 {fmtDate(app.updated)}</p>
        <div className="chips">
          <span className="chip">配信元: {app.source?.name ?? "未記入"}</span>
          {s.sha256 ? <span className="chip ok">SHA-256登録済</span> : <span className="chip">SHA-256未登録</span>}
        </div>
        <div className="actions">
          {app.download?.url && (
            <a className="btn filled big ripple" href={safeUrl(app.download.url)} rel="noopener">
              <Icon name="download" size={20} />
              <span>ダウンロード{size}</span>
            </a>
          )}
          <button
            key={bumpKey}
            className={`btn outlined big ripple ${saved ? "is-saved" : ""} ${bumpKey > 0 ? "bump" : ""}`}
            onClick={toggleSave}
          >
            <Icon name={saved ? "bookmarkFill" : "bookmark"} size={20} />
            <span>{saved ? "保存済み" : "マイアプリに保存"}</span>
          </button>
        </div>
        <p className="meta small">ダウンロード前にセキュリティ情報を確認してください</p>
      </section>

      <Section i={0} title="紹介">
        <p>{app.summary}</p>
      </Section>
      <Section i={1} title="説明">
        <p>{app.description || "未記入"}</p>
      </Section>
      <Section i={2} title="スクリーンショット">
        {app.screenshots?.length ? (
          <div className="shots">
            {app.screenshots.map((u, idx) => (
              <FadeImg key={idx} className="shot" src={u} alt={`${app.name}のスクリーンショット`} loading="lazy" />
            ))}
          </div>
        ) : (
          <p>画像は未登録です</p>
        )}
      </Section>
      <Section i={3} title="セキュリティ情報" icon>
        <dl className="kv">
          <dt>配信元</dt>
          <dd>
            {app.source?.url ? (
              <a href={safeUrl(app.source.url)} rel="noopener">{app.source.name}</a>
            ) : (
              orDash(app.source?.name)
            )}
          </dd>
          <dt>最終確認日</dt>
          <dd>{fmtDate(s.checked)}</dd>
          <dt>SHA-256</dt>
          <dd>{s.sha256 ? <code>{s.sha256}</code> : "未登録"}</dd>
          <dt>署名者</dt>
          <dd>{orDash(s.signer)}</dd>
          <dt>要求する権限</dt>
          <dd>
            {s.permissions?.length ? (
              <ul>
                {s.permissions.map(p => <li key={p}><code>{p}</code></li>)}
              </ul>
            ) : (
              "未記入"
            )}
          </dd>
          <dt>ウイルススキャン</dt>
          <dd>{s.scan ? <a href={safeUrl(s.scan)} rel="noopener">結果を見る</a> : "未記入"}</dd>
          <dt>補足</dt>
          <dd>{orDash(s.notes)}</dd>
        </dl>
      </Section>
    </>
  );
}

function Section({
  i, title, icon, children,
}: { i: number; title: string; icon?: boolean; children: ReactNode }) {
  return (
    <section className="sec" style={{ "--i": i } as CSSProperties}>
      <h3>
        {icon && <Icon name="shield" size={20} />}
        {title}
      </h3>
      {children}
    </section>
  );
}
