import { SmoothScrollLink } from '@/components/ui/SmoothScrollLink'

export function ServicesHeroCopy() {
  return (
    <div className="gi-hero-inner gi-sec" style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '112px 56px 96px', minHeight: 640 }}>
      <h1 className="gi-display-2" style={{ color: 'var(--paper)', marginTop: 0, maxWidth: '16ch', '--d': 0 } as React.CSSProperties}>
        Disrupt from within. Reinvent the product. Change the market.
      </h1>
      <p className="gi-body-lg" style={{ color: 'rgba(255,255,255,0.78)', marginTop: 28, maxWidth: '58ch', '--d': 2 } as React.CSSProperties}>
        We help you move fast, reduce risk, and deliver better systems across healthcare, government, enterprise, and AI. Tell us about your project and where GoInvo can help.
      </p>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 44, flexWrap: 'wrap', '--d': 3 } as React.CSSProperties}>
        <SmoothScrollLink href="#book" className="gi-btn gi-btn-primary">Schedule a chat <span>→</span></SmoothScrollLink>
        <a href="mailto:info@goinvo.com" style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600, fontSize: 15, textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.4)', paddingBottom: 2 }}>
          Or email info@goinvo.com
        </a>
      </div>
    </div>
  )
}
