import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function AppBar({ title, back }: { title: string; back: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`appbar ${scrolled ? "scrolled" : ""}`}>
      {back && (
        <button className="icon-btn ripple" aria-label="戻る" onClick={() => (location.hash = "#/")}>
          <Icon name="back" />
        </button>
      )}
      {/* key を付けてタイトル変更時にフェードを再生 */}
      <div className="title" key={title}>{title}</div>
    </header>
  );
}
