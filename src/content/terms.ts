// 利用規約の本文。内容を変えたらTERMS_VERSIONも変更すると、全員に再同意を求めます。
export const TERMS_VERSION = "2026-12-28";
export const TERMS_TITLE = "利用規約";
export const TERMS_SIGNATURE = "sennin_sugar";

export const TERMS: { title: string; body: string }[] = [
  {
    title: "第1条（目的）",
    body: "本サービス「senninapkstore」は、Androidアプリの配信元の情報をまとめ、アプリのダウンロードを案内するサービスです。",
  },
  {
    title: "第2条（配信されるアプリについて）",
    body: "掲載されるアプリは各配信元が提供するものです。運営者は、アプリの安全性、動作、正確性、最新性を保証しません。セキュリティ情報は配信元の申告にもとづいて掲載しています。",
  },
  {
    title: "第3条（自己責任）",
    body: "ダウンロードおよびインストールは、利用者ご自身の責任で行ってください。アプリの不具合、データの消失、端末の損傷などが生じても、運営者は責任を負いません。",
  },
  {
    title: "第4条（禁止事項）",
    body: "次の行為を禁止します。\n・法令または公序良俗に反する目的での利用\n・第三者の権利を侵害する行為\n・不正なアプリの配布、または不正な目的でのアプリの利用\n・本サービスの運営を妨げる行為",
  },
  {
    title: "第5条（情報の取り扱い）",
    body: "本サービスは、利用者の個人情報を収集しません。マイアプリの記録などの情報は、利用しているブラウザ内にのみ保存されます。",
  },
  {
    title: "第6条（免責）",
    body: "運営者は、本サービスの中断、変更、終了、または本サービスの利用によって生じた損害について、法律で認められる範囲で責任を負いません。",
  },
  {
    title: "第7条（規約の変更）",
    body: "運営者は、必要に応じて本規約を変更することがあります。変更後に本サービスを利用した場合、変更後の規約に同意したものとみなします。",
  },
  {
    title: "附則",
    body: "本規約は2026年12月28日から適用します。",
  },
];

const CONSENT_KEY = "senninapkstore:terms";

export function hasAgreedTerms(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === TERMS_VERSION;
  } catch {
    return false;
  }
}

export function saveTermsAgreement(): void {
  try {
    localStorage.setItem(CONSENT_KEY, TERMS_VERSION);
  } catch {
    /* 保存できない環境では無視 */
  }
}
