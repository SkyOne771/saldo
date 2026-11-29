import React, { useEffect, useState } from 'react';
import { roundMoney } from './model.mjs';

export default function FolioOverview({ profile, debtBalance, api }) {
  const [view, setView] = useState(null);
  const [pairing, setPairing] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const path = 'folio/' + encodeURIComponent(profile);
  useEffect(() => {
    let active = true;
    async function refresh() {
      if (document.hidden) return;
      try {
        const next = await api(path);
        if (active) setView(next);
      } catch {
        // Keep the last timestamp and totals visible during temporary outages.
      }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [api, path]);

  async function pair(disconnect = false) {
    setBusy(true);
    setError('');
    try {
      const result = await api(path, { method: 'POST', body: JSON.stringify({ disconnect }) });
      setPairing(result.token || '');
      setView(await api(path));
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  if (!view?.enabled) return null;
  const snapshot = view.snapshot;
  const debtMinusPortfolio =
    snapshot?.currency === 'PLN' && snapshot.portfolio !== null
      ? roundMoney(debtBalance - roundMoney(snapshot.portfolio))
      : null;
  const format = (value) =>
    value == null
      ? 'Unavailable'
      : new Intl.NumberFormat(undefined, { style: 'currency', currency: snapshot.currency }).format(
          value,
        );
  return (
    <section className="panel folio-overview">
      <h3>Investments</h3>
      {snapshot && (
        <>
          <dl>
            <div>
              <dt>Invested</dt>
              <dd>{format(snapshot.invested)}</dd>
            </div>
            <div>
              <dt>Portfolio value</dt>
              <dd>{format(snapshot.portfolio)}</dd>
            </div>
            <div>
              <dt>Debt minus portfolio value</dt>
              <dd>{format(debtMinusPortfolio)}</dd>
            </div>
          </dl>
          {snapshot.currency !== 'PLN' && (
            <p>Set Folio’s display currency to PLN to compare it with your debt.</p>
          )}
          <p>Last synced {new Date(snapshot.updatedAt).toLocaleString()}</p>
        </>
      )}
      {!snapshot && (
        <p>
          {view.connected
            ? 'Waiting for Folio’s first sync.'
            : 'Connect Folio to see your investment totals.'}
        </p>
      )}
      {pairing && (
        <label>
          Paste this private code into Folio’s Saldo connection settings.
          <input
            aria-label="Folio pairing code"
            readOnly
            value={pairing}
            onFocus={(event) => event.target.select()}
          />
        </label>
      )}
      <div className="form-actions">
        <button className="secondary" disabled={busy} onClick={() => pair()}>
          {view.connected ? 'Generate new code' : 'Connect Folio'}
        </button>
        {view.connected && (
          <button className="text-btn" disabled={busy} onClick={() => pair(true)}>
            Disconnect
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
