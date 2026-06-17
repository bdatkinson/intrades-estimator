import { CSSProperties, useState } from 'react'
import type { Assumption } from '../lib/types/estimator'
import { useLineItems } from '../hooks/useLineItems'
import { LineItemRow } from './LineItemRow'
import { color, border, font, spacing } from '../lib/tokens'

interface AssumptionNodeProps {
  assumption: Assumption
}

const statusColors: Record<string, string> = {
  DIAGNOSTIC: '#FF6B00',
  CONFIRMED: '#00E676',
  REVISED: '#555555',
  REPLACED: '#FF1744',
}

const nodeStyle: CSSProperties = {
  border: '3px solid #1A1A1A',
  background: '#1A1A1A',
  marginBottom: '12px',
}
const nodeHeaderStyle: CSSProperties = {
  padding: '16px',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '12px',
}
const assumptionTextStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '13px',
  color: color.concreteLight,
  flex: 1,
  lineHeight: 1.5,
}
const kindLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  color: color.muted,
  marginBottom: '2px',
  textTransform: 'uppercase',
}
const confirmNoteStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.hivis,
  marginTop: '4px',
  fontStyle: 'italic',
}
const lineItemAreaStyle: CSSProperties = {
  borderTop: border.structural,
  padding: spacing.cell,
}
const addBtnStyle = (enabled: boolean): CSSProperties => ({
  fontFamily: font.mono,
  fontSize: '11px',
  color: enabled ? color.hivis : color.muted,
  background: 'none',
  border: `1px solid ${enabled ? color.hivis : color.muted}`,
  padding: '4px 12px',
  cursor: enabled ? 'pointer' : 'not-allowed',
  textTransform: 'uppercase',
  marginTop: spacing.gap,
})
const inputStyle: CSSProperties = {
  flex: 1,
  background: color.concreteDark,
  border: border.structural,
  color: color.concreteLight,
  fontFamily: font.mono,
  fontSize: '13px',
  padding: spacing.gap,
  outline: 'none',
}
const lockedMsgStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.muted,
  paddingTop: '4px',
}

function statusTagStyle(status: string): CSSProperties {
  const c = statusColors[status] ?? '#555555'
  return {
    fontFamily: font.mono,
    fontSize: '10px',
    color: c,
    border: `1px solid ${c}`,
    padding: '2px 8px',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  }
}

export function AssumptionNode({ assumption }: AssumptionNodeProps) {
  const isConfirmed = assumption.status === 'CONFIRMED'
  const { lineItems, addLineItem } = useLineItems(assumption.id)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newDesc, setNewDesc] = useState('')

  const handleAddLineItem = () => {
    if (!newDesc.trim()) return
    addLineItem({
      assumption_id: assumption.id,
      description: newDesc,
      quantity_low: 1,
      quantity_likely: 1,
      quantity_high: 1,
      unit: 'each',
      material_cost_low: 0,
      material_cost_likely: 0,
      material_cost_high: 0,
      labor_hours_low: 0,
      labor_hours_likely: 0,
      labor_hours_high: 0,
      labor_rate: 45,
    })
      .then(() => {
        setNewDesc('')
        setShowAddForm(false)
      })
      .catch(console.error)
  }

  return (
    <div style={nodeStyle}>
      <div style={nodeHeaderStyle}>
        <div style={assumptionTextStyle}>
          <div style={kindLabelStyle}>ASSUMPTION</div>
          {assumption.description}
          {assumption.confirmation_note && (
            <div style={confirmNoteStyle}>✓ {assumption.confirmation_note}</div>
          )}
        </div>
        <span style={statusTagStyle(assumption.status)}>{assumption.status}</span>
      </div>
      <div style={lineItemAreaStyle}>
        {lineItems.map((li) => (
          <LineItemRow key={li.id} item={li} />
        ))}
        {isConfirmed ? (
          <>
            <button
              style={addBtnStyle(true)}
              onClick={() => setShowAddForm((s) => !s)}
              type="button"
            >
              + Add Line Item
            </button>
            {showAddForm && (
              <div style={{ marginTop: spacing.gap, display: 'flex', gap: spacing.gap }}>
                <input
                  style={inputStyle}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe this line item..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddLineItem()
                  }}
                />
                <button
                  style={addBtnStyle(!!newDesc.trim())}
                  onClick={handleAddLineItem}
                  type="button"
                >
                  Add
                </button>
              </div>
            )}
          </>
        ) : (
          <div style={lockedMsgStyle}>
            ⟳ Confirm this assumption first — then line items unlock
          </div>
        )}
      </div>
    </div>
  )
}
