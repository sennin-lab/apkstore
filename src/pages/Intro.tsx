// アクセス時に表示する最初の画面（毎回表示）
export function Intro({ onNext }: { onNext: () => void }) {
  return (
    <div className="intro">
      <div className="intro-main">
        <img
          className="intro-logo"
          src={`${import.meta.env.BASE_URL}icons/icon-512.png`}
          alt="senninapkstore"
        />
        <p className="intro-text">
          senninapkstoreでは、Androidアプリの配信元の情報を確認して、アプリをダウンロードできます。
        </p>
      </div>
      <div className="intro-foot">
        <button className="btn primary intro-btn ripple" onClick={onNext}>
          進む
        </button>
      </div>
    </div>
  );
}
