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
export const orDash = (v?: string | null) => (v ? v : "未記入");
