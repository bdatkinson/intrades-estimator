import { Outlet, Link } from 'react-router-dom'
import { CSSProperties } from 'react'
import { color, border, font, spacing } from '../lib/tokens'

const navStyle: CSSProperties = {
  background: color.onyx,
  borderBottom: border.structural,
  padding: `${spacing.gap} ${spacing.cell}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: spacing.gap,
  position: 'sticky',
  top: 0,
  zIndex: 100,
}
const logoStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '18px',
  color: color.hivis,
  textDecoration: 'none',
  letterSpacing: '0.05em',
}
const navLinksStyle: CSSProperties = {
  display: 'flex',
  gap: spacing.section,
}
const navLinkStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '12px',
  color: color.concreteLight,
  textDecoration: 'none',
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
}
const mainStyle: CSSProperties = {
  minHeight: 'calc(100vh - 52px)',
  background: color.concreteDark,
  padding: spacing.section,
}

export function Layout() {
  return (
    <>
      <nav style={navStyle}>
        <Link to="/" style={logoStyle}>INTRADES ESTIMATOR</Link>
        <div style={navLinksStyle}>
          <Link to="/" style={navLinkStyle}>Jobs</Link>
          <Link to="/jobs/new" style={navLinkStyle}>+ New Job</Link>
          <Link to="/graveyard" style={navLinkStyle}>Graveyard</Link>
        </div>
      </nav>
      <main style={mainStyle}>
        <Outlet />
      </main>
    </>
  )
}
