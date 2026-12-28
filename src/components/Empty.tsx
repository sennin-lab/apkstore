import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function Empty({ icon, text, children }: { icon?: IconName; text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      {icon && <Icon name={icon} size={88} />}
      <p>{text}</p>
      {children}
    </div>
  );
}
