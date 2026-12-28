import { useSaved } from "../state";
import { Icon, type IconName } from "./icons";

export function BottomNav({ active }: { active: "home" | "apps" | null }) {
  const { saved } = useSaved();
  return (
    <nav className="bottomnav" aria-label="メインナビゲーション">
      <NavItem href="#/" label="ホーム" icon="home" active={active === "home"} />
      <NavItem href="#/apps" label="マイアプリ" icon="apps" active={active === "apps"} badge={saved.length} />
    </nav>
  );
}

function NavItem({
  href, label, icon, active, badge = 0,
}: { href: string; label: string; icon: IconName; active: boolean; badge?: number }) {
  return (
    <a href={href} className={`navitem ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
      <span className="ico-wrap">
        <span className="pill" />
        <Icon name={icon} />
      </span>
      <span>{label}</span>
      {badge > 0 && <span className="nbadge">{badge}</span>}
    </a>
  );
}
