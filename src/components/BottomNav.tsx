import { Icon, type IconName } from "./icons";

export type Tab = "home" | "search" | "apps";

const TABS: { id: Tab; href: string; label: string; icon: IconName }[] = [
  { id: "home", href: "#/", label: "ホーム", icon: "home" },
  { id: "search", href: "#/search", label: "検索", icon: "search" },
  { id: "apps", href: "#/apps", label: "マイアプリ", icon: "apps" },
];

export function BottomNav({ active, updates }: { active: Tab | null; updates: number }) {
  return (
    <nav className="bottomnav" aria-label="メインナビゲーション">
      {TABS.map(t => {
        const on = active === t.id;
        return (
          <a
            key={t.id}
            href={t.href}
            className={`navitem ${on ? "active" : ""}`}
            aria-current={on ? "page" : undefined}
          >
            <span className="ico-wrap">
              <span className="pill" />
              <Icon name={t.icon} />
              {t.id === "apps" && updates > 0 && <span className="nbadge">{updates}</span>}
            </span>
            <span className="nlabel">{t.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
