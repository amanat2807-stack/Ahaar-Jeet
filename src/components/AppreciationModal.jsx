import React from 'react';
import { X, HeartHandshake, ArrowRight, Download } from 'lucide-react';

export default function AppreciationModal({
  moment,
  onClose,
  onViewImpact,
}) {
  if (!moment) return null;

  const handleSaveCard = () => {
    const safeDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Ahaar-Jeet Appreciation Card</title>
  <style>
    body {
      font-family: Georgia, 'Times New Roman', serif;
      background: #FAF6E8;
      color: #1E1C16;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      justify-content: center;
    }
    .card {
      max-width: 560px;
      width: 100%;
      background: #FFFFFF;
      border: 2px solid #BC986A;
      border-top: 8px solid #8D8741;
      border-radius: 6px;
      padding: 32px;
    }
    .eyebrow {
      font-family: monospace;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #386F8F;
      margin-bottom: 10px;
    }
    h1 { font-size: 24px; line-height: 1.3; margin: 0 0 12px; }
    p { font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.55; color: #4D483C; }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin: 22px 0;
      padding: 16px;
      background: #FBEEC1;
      border: 1px solid #DAAD86;
      border-radius: 4px;
      font-family: system-ui, sans-serif;
    }
    .label { font-size: 11px; text-transform: uppercase; color: #706857; }
    .val { font-size: 20px; font-weight: 700; margin-top: 4px; }
    .footer {
      border-top: 1px solid #E8DCC0;
      padding-top: 14px;
      margin-top: 18px;
      font-family: monospace;
      font-size: 12px;
      color: #706857;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="eyebrow">Ahaar-Jeet · ${moment.eyebrow}</div>
    <h1>${moment.headline}</h1>
    <p>${moment.message}</p>
    <div class="stats">
      <div><div class="label">Meals Shared</div><div class="val">${moment.servings}</div></div>
      <div><div class="label">Food Weight</div><div class="val">${moment.kg} kg</div></div>
      <div><div class="label">Est. CO2e Saved</div><div class="val">${moment.co2} kg</div></div>
    </div>
    <p><em>${moment.footnote}</em></p>
    <div class="footer">
      <span>Donor: ${moment.sourceName || 'Community Kitchen'}</span>
      <span>Issued: ${safeDate}</span>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ahaar-jeet-appreciation-${Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appreciation-title"
    >
      <div className="modal-card">
        <div className="modal-header-warm">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '4px',
                backgroundColor: 'var(--accent-forest)',
                color: 'var(--text-inverse)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <HeartHandshake size={17} />
            </span>
            <div>
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {moment.eyebrow}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close appreciation note"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <h3 id="appreciation-title" className="appreciation-quote">
            {moment.headline}
          </h3>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            {moment.message}
          </p>

          <div className="appreciation-stats tabular-nums">
            <div>
              <div className="spec-label">Meals</div>
              <div className="spec-val" style={{ fontSize: '1.15rem' }}>
                {moment.servings}
              </div>
            </div>
            <div>
              <div className="spec-label">Food Weight</div>
              <div className="spec-val" style={{ fontSize: '1.15rem' }}>
                {moment.kg} kg
              </div>
            </div>
            <div>
              <div className="spec-label">Est. CO2e Saved</div>
              <div className="spec-val" style={{ fontSize: '1.15rem' }}>
                {moment.co2} kg
              </div>
            </div>
          </div>

          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              fontStyle: 'italic',
            }}
          >
            {moment.footnote}
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginTop: '20px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleSaveCard}
            >
              <Download size={14} />
              <span>Save Appreciation Card</span>
            </button>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onViewImpact}
              >
                <span>See Impact</span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
