import { CSSProperties, useState } from 'react'
import { useAssumptions } from '../hooks/useAssumptions'
import { AssumptionNode } from './AssumptionNode'
import { color, border, font, spacing } from '../lib/tokens'

interface AssumptionLedgerProps {
  jobId: string
}

const ledgerHeaderStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '14px',
  color: color.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  marginBottom: spacing.gap,
}
const addBtnStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
  background: 'none',
  border: `1px solid ${color.muted}`,
  padding: '4px 12px',
  cursor: 'pointer',
  textTransform: 'uppercase',
  marginTop: spacing.gap,
}
const inputStyle: CSSProperties = {
  flex: 1,
  background: color.onyx,
  border: border.structural,
  color: color.concreteLight,
  fontFamily: font.mono,
  fontSize: '13px',
  padding: spacing.gap,
  outline: 'none',
}
const confirmAddBtnStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.hivis,
  background: 'none',
  border: `1px solid ${color.hivis}`,
  padding: '4px 12px',
  cursor: 'pointer',
  textTransform: 'uppercase',
}

export function AssumptionLedger({ jobId }: AssumptionLedgerProps) {
  const { assumptions, addAssumption } = useAssumptions(jobId)
  const [newDesc, setNewDesc] = useState('')
  const [showForm, setShowForm] = useState(false)

  const handleAdd = () => {
    if (!newDesc.trim()) return
    addAssumption(newDesc)
      .then(() => {
        setNewDesc('')
        setShowForm(false)
      })
      .catch(console.error)
  }

  return (
    <div>
      <div style={ledgerHeaderStyle}>
        Assumption Ledger ({assumptions.length})
      </div>
      {assumptions.map((a) => (
        <AssumptionNode key={a.id} assumption={a} />
      ))}
      <button
        style={addBtnStyle}
        onClick={() => setShowForm((s) => !s)}
        type="button"
      >
        + Add Assumption
      </button>
      {showForm && (
        <div style={{ marginTop: spacing.gap, display: 'flex', gap: spacing.gap }}>
          <input
            style={inputStyle}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="What are you assuming about this job?"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd()
            }}
          />
          <button style={confirmAddBtnStyle} onClick={handleAdd} type="button">
            Add
          </button>
        </div>
      )}
    </div>
  )
}
