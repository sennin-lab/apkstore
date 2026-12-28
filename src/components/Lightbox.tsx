import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { safeUrl } from "../lib/format";

interface Props {
  images: string[];
  index: number;
  alt: string;
  onClose: () => void;
  onIndex: (i: number) => void;
}

// スクリーンショットの全画面表示。body直下に描画して、親の位置・重なりの影響を受けないようにする
export function Lightbox({ images, index, alt, onClose, onIndex }: Props) {
  const count = images.length;
  const go = (d: number) => onIndex((index + d + count) % count);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % count);
      if (e.key === "ArrowLeft") onIndex((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [count, index, onClose, onIndex]);

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${alt} のスクリーンショット`} onClick={onClose}>
      <button className="icon-btn close-btn" aria-label="閉じる" onClick={onClose}>
        <Icon name="close" />
      </button>
      <img
        className="lightbox-img"
        src={safeUrl(images[index])}
        alt={`${alt} ${index + 1} / ${count}`}
        onClick={e => e.stopPropagation()}
        draggable={false}
      />
      {count > 1 && (
        <>
          <button className="nav-btn prev" aria-label="前の画像" onClick={e => { e.stopPropagation(); go(-1); }}>
            <Icon name="chevronLeft" />
          </button>
          <button className="nav-btn next" aria-label="次の画像" onClick={e => { e.stopPropagation(); go(1); }}>
            <Icon name="chevronRight" />
          </button>
          <div className="counter">{index + 1} / {count}</div>
        </>
      )}
    </div>,
    document.body,
  );
}
