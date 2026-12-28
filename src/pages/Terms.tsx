import { TERMS, TERMS_SIGNATURE, TERMS_TITLE, saveTermsAgreement } from "../content/terms";

// 初回アクセス時に利用規約を表示し、同意を求める画面
export function Terms({ onAgree }: { onAgree: () => void }) {
  return (
    <div className="terms">
      <header className="terms-head">{TERMS_TITLE}</header>
      <div className="terms-body">
        {TERMS.map(sec => (
          <section key={sec.title}>
            <h2>{sec.title}</h2>
            <p>{sec.body}</p>
          </section>
        ))}
        <p className="terms-sign">{TERMS_SIGNATURE}</p>
      </div>
      <div className="terms-foot">
        <button
          className="btn primary big ripple"
          onClick={() => {
            saveTermsAgreement();
            onAgree();
          }}
        >
          同意して利用する
        </button>
      </div>
    </div>
  );
}
