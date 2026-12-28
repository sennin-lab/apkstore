import { AppListItem } from "../components/AppListItem";
import { Empty } from "../components/Empty";
import { useAppData, useInstall } from "../state";

export function Home() {
  const { apps } = useAppData();
  const { statusOf } = useInstall();

  if (!apps.length) return <Empty icon="apps" text="掲載中のアプリはありません" />;

  return (
    <>
      <p className="section-label">すべてのアプリ（{apps.length}）</p>
      <div className="list-plain stagger">
        {apps.map((app, i) => (
          <AppListItem key={app.id} app={app} index={i} status={statusOf(app)} />
        ))}
      </div>
    </>
  );
}
