import { CSSProperties } from 'react';

export function Footer() {
  return (
    <footer style={ft.wrap}>
      <div style={ft.inner}>
        <div style={ft.brandCol}>
          <div style={ft.brand}>
            <span style={{ width: 3, height: 20, background: 'var(--bone)', borderRadius: 2, display: 'block' }} />
            <span style={ft.brandName}>Lens</span>
          </div>
          <p style={ft.tag}>AI risk copilot for active traders.</p>
        </div>
        <div style={ft.cols}>
          <div style={ft.col}>
            <div style={ft.colH}>Product</div>
            <a href="#how" style={ft.link}>How it works</a>
            <a href="#pricing" style={ft.link}>Pricing</a>
            <a href="#faq" style={ft.link}>FAQ</a>
          </div>
          <div style={ft.col}>
            <div style={ft.colH}>Company</div>
            <a href="#" style={ft.link}>About</a>
            <a href="#" style={ft.link}>Blog</a>
            <a href="#waitlist" style={ft.link}>Waitlist</a>
          </div>
          <div style={ft.col}>
            <div style={ft.colH}>Legal</div>
            <a href="#" style={ft.link}>Privacy</a>
            <a href="#" style={ft.link}>Terms</a>
            <a href="#" style={ft.link}>Disclosures</a>
          </div>
        </div>
      </div>
      <div style={ft.bottom}>
        <span>© 2026 Lens. Educational analysis — not financial advice. Lens does not store your portfolio data.</span>
      </div>
    </footer>
  );
}

const ft: Record<string, CSSProperties> = {
  wrap: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 'var(--maxw)',
    margin: '60px auto 0',
    padding: '100px 28px 0',
  },
  inner: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 40,
    flexWrap: 'wrap',
    paddingBottom: 50,
    borderBottom: '1px solid var(--line)',
  },
  brandCol: { maxWidth: 280 },
  brand: { display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 },
  brandName: { fontFamily: 'var(--serif)', fontSize: 23, fontWeight: 600 },
  tag: { fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 },
  cols: { display: 'flex', gap: 56, flexWrap: 'wrap' },
  col: { display: 'flex', flexDirection: 'column', gap: 13 },
  colH: { fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--muted-2)', marginBottom: 4 },
  link: { fontSize: 14, color: 'var(--muted)', transition: 'color .2s' },
  bottom: { padding: '26px 0 40px', fontSize: 12.5, color: 'var(--muted-2)', fontFamily: 'var(--mono)', letterSpacing: '0.02em' },
};
