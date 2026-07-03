import { useState } from 'react';
import { CATEGORIES, TOOLS } from '../utils/tools';
import ToolCard from '../components/ToolCard';

export default function Home() {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? TOOLS.filter(
        (t) =>
          t.label.toLowerCase().includes(search.toLowerCase()) ||
          t.desc.toLowerCase().includes(search.toLowerCase())
      )
    : null;

  return (
    <div className="home">
      {/* ── Hero ───────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-eyebrow">100% Free · No Signup Needed · Works on Mobile</div>
          <h1 className="hero-title">
            Every PDF tool<br />
            <span className="hero-accent">you'll ever need</span>
          </h1>
          <p className="hero-sub">
            Merge, split, compress, convert, rotate, unlock and watermark PDFs.
            Simple, fast and no installation required.
          </p>

          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search tools — try 'merge', 'watermark', 'compress'…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
        </div>
      </section>

      {/* ── Tool Grid ──────────────────────────────────── */}
      <section className="tools-section">
        <div className="tools-inner">
          {filtered ? (
            <>
              <h2 className="cat-title">
                {filtered.length === 0
                  ? 'No tools found'
                  : `${filtered.length} tool${filtered.length > 1 ? 's' : ''} found`}
              </h2>
              <div className="tools-grid">
                {filtered.map((t) => <ToolCard key={t.id} tool={t} />)}
              </div>
            </>
          ) : (
            CATEGORIES.map((cat) => {
              const catTools = TOOLS.filter((t) => t.category === cat.id);
              return (
                <div key={cat.id} className="cat-block">
                  <div className="cat-header">
                    <span className="cat-dot" style={{ background: cat.color }} />
                    <h2 className="cat-title">{cat.label}</h2>
                    <span className="cat-count">{catTools.length} tools</span>
                  </div>
                  <div className="tools-grid">
                    {catTools.map((t) => <ToolCard key={t.id} tool={t} />)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ── Why Section ────────────────────────────────── */}
      <section className="why-section">
        <div className="why-inner">
          <h2 className="why-title">Why PDFForge?</h2>
          <div className="why-grid">
            {[
              { icon: '⚡', title: 'Fast Processing', desc: 'Files processed server-side in seconds, not minutes.' },
              { icon: '🔒', title: 'Secure & Private', desc: 'Files deleted from our servers 1 hour after processing.' },
              { icon: '📱', title: 'Works Everywhere', desc: 'Desktop, tablet, or mobile — same experience everywhere.' },
              { icon: '🆓', title: 'Truly Free', desc: 'No watermarks, no hidden fees, no account required.' },
            ].map((f) => (
              <div className="why-card" key={f.title}>
                <span className="why-icon">{f.icon}</span>
                <h3 className="why-card-title">{f.title}</h3>
                <p className="why-card-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        /* HERO */
        .hero {
          background: linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 100%);
          padding: 72px 24px 80px;
        }
        .hero-inner {
          max-width: 700px;
          margin: 0 auto;
          text-align: center;
        }
        .hero-eyebrow {
          display: inline-block;
          background: rgba(255,255,255,.1);
          color: rgba(255,255,255,.8);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: .06em;
          text-transform: uppercase;
          padding: 5px 14px;
          border-radius: 20px;
          margin-bottom: 24px;
        }
        .hero-title {
          font-family: var(--font-display);
          font-size: clamp(36px, 6vw, 58px);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          margin-bottom: 16px;
        }
        .hero-accent { color: var(--red-light); }
        .hero-sub {
          color: rgba(255,255,255,.65);
          font-size: 17px;
          max-width: 520px;
          margin: 0 auto 36px;
          line-height: 1.6;
        }

        /* SEARCH */
        .search-wrap {
          position: relative;
          max-width: 540px;
          margin: 0 auto;
        }
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 16px;
          pointer-events: none;
        }
        .search-input {
          width: 100%;
          padding: 16px 44px 16px 46px;
          border-radius: 50px;
          border: none;
          font-size: 15px;
          font-family: var(--font-body);
          color: var(--text);
          box-shadow: 0 8px 32px rgba(0,0,0,.25);
          outline: none;
          background: #fff;
        }
        .search-input:focus { box-shadow: 0 8px 32px rgba(0,0,0,.3), 0 0 0 3px var(--red-light); }
        .search-clear {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          background: var(--gray-2);
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          font-size: 11px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        /* TOOLS */
        .tools-section { padding: 60px 24px 80px; }
        .tools-inner { max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 52px; }
        .cat-block { display: flex; flex-direction: column; gap: 16px; }
        .cat-header { display: flex; align-items: center; gap: 10px; }
        .cat-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .cat-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; color: var(--navy); }
        .cat-count { font-size: 12px; color: var(--text-muted); background: var(--gray-1); padding: 2px 10px; border-radius: 20px; font-weight: 600; }
        .tools-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
          gap: 14px;
        }

        /* WHY */
        .why-section {
          background: var(--navy);
          padding: 72px 24px;
        }
        .why-inner { max-width: 1000px; margin: 0 auto; }
        .why-title {
          font-family: var(--font-display);
          font-size: 32px;
          font-weight: 800;
          color: #fff;
          text-align: center;
          margin-bottom: 40px;
        }
        .why-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 24px;
        }
        .why-card {
          background: rgba(255,255,255,.06);
          border: 1px solid rgba(255,255,255,.08);
          border-radius: var(--radius);
          padding: 28px 24px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .why-icon { font-size: 28px; }
        .why-card-title { color: #fff; font-size: 16px; font-weight: 700; }
        .why-card-desc { color: rgba(255,255,255,.6); font-size: 14px; line-height: 1.5; }

        @media(max-width:640px){
          .tools-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .why-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
