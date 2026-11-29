export default function AuthHero() {
  return (
    <aside className="auth__hero" aria-hidden="true">
      <div className="brand brand--light">
        <img src="/logo.png" alt="logo" className="logo" />
        <span className="brand__name">Wallet</span>
      </div>

      <div className="auth__preview">
        <span className="auth__preview-label">Total balance</span>
        <span className="auth__preview-value">€12,480.50</span>
        <div className="auth__preview-rows">
          <span>
            <i className="dot dot--in" /> Salary <b>+€3,200</b>
          </span>
          <span>
            <i className="dot dot--out" /> Rent <b>−€1,150</b>
          </span>
        </div>
      </div>

      <div>
        <h2 className="auth__headline">
          Your money,
          <br />
          beautifully simple.
        </h2>
        <p className="auth__tagline">
          Transfers, loans and every movement — all in one place.
        </p>
      </div>
    </aside>
  );
}
