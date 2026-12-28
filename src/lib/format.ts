export function safeUrl(u?: string): string {
  if (!u) return "";
  try {
    const x = new URL(u, window.location.href);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch {
    return "";
  }
}

export const fmtDate = (s?: string) => (s ? new Date(s).toLocaleDateString("ja-JP") : "未記入");

/** "1.10.0" と "1.9.0" などを数値として比較する。a<b なら負、a>b なら正 */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(/[.\-+]/);
  const pb = b.split(/[.\-+]/);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] ?? "0";
    const y = pb[i] ?? "0";
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isNaN(nx) && !Number.isNaN(ny)) {
      if (nx !== ny) return nx < ny ? -1 : 1;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}
