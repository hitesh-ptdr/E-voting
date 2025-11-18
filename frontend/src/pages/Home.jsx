import React, { useEffect, useRef, useState } from "react";
import "../styles/Home.css";

export default function Home() {
  // small slide-like color index to keep hero lively (pure CSS shapes change)
  const [tick, setTick] = useState(0);
  const tRef = useRef(null);
  useEffect(() => {
    tRef.current = setInterval(() => setTick((p) => (p + 1) % 4), 4000);
    return () => clearInterval(tRef.current);
  }, []);

  const metrics = [
    { label: "Elections held", value: 128 },
    { label: "Audits completed", value: 24 },
    { label: "Platform rating", value: 4.8 },
  ];

  const features = [
    { icon: "🔐", title: "Encrypted ballots", desc: "End-to-end encryption keeps votes private and tamper-evident." },
    { icon: "📋", title: "Easy management", desc: "Create elections, import voters, and schedule windows quickly." },
    { icon: "📊", title: "Audit-ready", desc: "Exportable logs and reports for transparent verification." },
  ];

  const snapshots = new Array(6).fill(0).map((_, i) => ({
    title: `Event ${i + 1}`,
    subtitle: `Snapshot ${i + 1}`,
    accent: i % 3,
  }));

  return (
    <div className="hp-root">
      {/* HERO (full screen) */}
      <header className={`hero hero-variant-${tick}`} role="banner" aria-label="Homepage">
        <div className="hero-overlay" />

        <div className="hero-inner">
          {/* Left card (info) */}
          <div className="hero-left">
            <div className="glass">
              <div className="brand">
                <div className="logo">EV</div>
                <div>
                  <div className="brand-title">Secure Voting Portal</div>
                  <div className="brand-sub">Government Verified · Digital Ballot</div>
                </div>
              </div>

              <h1 className="headline">E-VoteNest — Trusted elections for campuses & communities</h1>
              <p className="ksub">
                Quick setup, verifiable ballots and audit-ready exports. Run small or large elections with confidence.
              </p>

              <div className="metric-strip">
                {metrics.map((m) => (
                  <div className="metric" key={m.label}>
                    <div className="m-value">
                      {m.label === "Platform rating" ? m.value.toFixed(1) : m.value.toLocaleString()}
                    </div>
                    <div className="m-label">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="glass-footer">
                <div className="small-note">Sign in from the navbar to vote — Admin panel for organizers.</div>
              </div>
            </div>
          </div>

          {/* Right decorative column (CSS shapes, no images) */}
          <div className="hero-right" aria-hidden>
            <div className="decor">
              <div className="shape s1" />
              <div className="shape s2" />
              <div className="shape s3" />
              <div className="shape s4" />
            </div>

            <div className="dots">
              <button className="dot active" aria-hidden />
              <button className="dot" aria-hidden />
              <button className="dot" aria-hidden />
            </div>
          </div>
        </div>
      </header>

      {/* PAGE content below hero to avoid empty page */}
      <main className="page">
        <section className="section features" aria-labelledby="why-title">
          <div className="container">
            <h2 id="why-title">Why choose E-VoteNest?</h2>
            <p className="lead">Security-first design, simple workflows, and tools for transparent elections.</p>

            <div className="feature-grid">
              {features.map((f) => (
                <article className="feature" key={f.title}>
                  <div className="f-icon">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section snapshots" aria-labelledby="snap-title">
          <div className="container">
            <h3 id="snap-title">Snapshots</h3>
            <p className="lead small">Recent events and elections (visual summaries).</p>

            <div className="snap-grid">
              {snapshots.map((s, i) => (
                <div className={`snap-card accent-${s.accent}`} key={i}>
                  <div className="snap-flag">Event</div>
                  <div className="snap-title">{s.title}</div>
                  <div className="snap-sub">{s.subtitle}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="section footer">
          <div className="container footer-inner">
            <div>© {new Date().getFullYear()} E-VoteNest</div>
            <div className="footer-links">
              <a>Privacy</a>
              <a>Terms</a>
              <a>Contact</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
