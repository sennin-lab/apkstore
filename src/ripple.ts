// .ripple クラスのある要素をタップすると波紋を出す（全体で1回だけ登録）
export function attachRipple() {
  document.addEventListener("pointerdown", e => {
    const host = (e.target as HTMLElement).closest<HTMLElement>(".ripple");
    if (!host) return;
    const r = host.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    Object.assign(wave.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${e.clientX - r.left - size / 2}px`,
      top: `${e.clientY - r.top - size / 2}px`,
    });
    host.appendChild(wave);
    wave.addEventListener("animationend", () => wave.remove());
  });
}
