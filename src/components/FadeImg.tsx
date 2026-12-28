import { useState } from "react";
import { safeUrl } from "../lib/format";

interface Props {
  src?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

// 読み込み完了までフェードイン。失敗時はレイアウトを保つ空の枠を出す
export function FadeImg({ src, alt, className = "", loading }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = safeUrl(src);

  if (!url || failed) return <div className={className} aria-hidden="true" />;

  return (
    <img
      className={`fade ${className} ${loaded ? "loaded" : ""}`}
      src={url}
      alt={alt}
      loading={loading}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
