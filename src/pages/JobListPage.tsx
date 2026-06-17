import { CSSProperties, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { color, border, font, spacing } from '../lib/tokens'
import { getOrCreateUserProfile } from '../lib/userProfile'
import { useJobEstimates } from '../hooks/useJobEstimates'
import type { UserProfile, JobEstimate } from '../lib/types/estimator'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '28px',
  color: color.concreteLight,
  marginBottom: spacing.section,
  textTransform: 'uppercase',
}
const ctaBtnStyle: CSSProperties = {
  display: 'inline-block',
  fontFamily: font.mono,
  fontSize: '14px',
  fontWeight: 700,
  background: color.hivis,
  color: color.concreteDark,
  padding: `${spacing.gap} ${spacing.section}`,
  border: 'none',
  cursor: 'pointer',
  textDecoration: 'none',
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
}
const jobCardStyle: CSSProperties = {
  background: color.onyx,
  border: border.structural,
  padding: spacing.cell,
  marginBottom: spacing.gap,
  display: 'block',
  textDecoration: 'none',
}
const jobTitleStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '14px',
  color: color.concreteLight,
  marginBottom: '4px',
}
const jobMetaStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
}
const emptyStyle: CSSProperties = {
  fontFamily: font.mono,
  color: color.muted,
  marginTop: spacing.section,
}

function statusBadgeStyle(status: string): CSSProperties {
  const isOpen = status === 'OPEN'
  return {
    display: 'inline-block',
    fontFamily: font.mono,
    fontSize: '11px',
    color: isOpen ? color.hivis : color.caution,
    border: `1px solid ${isOpen ? color.hivis : color.caution}`,
    padding: '2px 6px',
    marginLeft: spacing.gap,
  }
}

export function JobListPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  useEffect(() => {
    getOrCreateUserProfile().then(setProfile).catch(console.error)
  }, [])
  const { jobs, loading } = useJobEstimates(profile?.id ?? null)

  return (
    <div>
      <h1 style={headingStyle}>Your Estimates</h1>
      <Link to="/jobs/new" style={ctaBtnStyle}>+ Describe a New Job</Link>
      <div style={{ marginTop: spacing.section }}>
        {loading && <p style={emptyStyle}>Loading...</p>}
        {!loading && jobs.length === 0 && (
          <p style={emptyStyle}>No estimates yet. Start by describing a job.</p>
        )}
        {jobs.map((job: JobEstimate) => (
          <Link key={job.id} to={`/jobs/${job.id}`} style={jobCardStyle}>
            <div style={jobTitleStyle}>
              {job.customer_description.slice(0, 80)}
              {job.customer_description.length > 80 ? '...' : ''}
              <span style={statusBadgeStyle(job.status)}>{job.status}</span>
            </div>
            <div style={jobMetaStyle}>
              {new Date(job.created_at).toLocaleDateString()}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
