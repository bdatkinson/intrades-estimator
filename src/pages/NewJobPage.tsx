import { CSSProperties, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { VoiceTextField } from '../components/VoiceTextField'
import { SymptomBriefCard } from '../components/SymptomBriefCard'
import { useSymptomBriefs } from '../hooks/useSymptomBriefs'
import { useJobEstimates } from '../hooks/useJobEstimates'
import { useAssumptions } from '../hooks/useAssumptions'
import { getOrCreateUserProfile } from '../lib/userProfile'
import { color, font, spacing } from '../lib/tokens'
import type { SymptomBrief, UserProfile, JobEstimate } from '../lib/types/estimator'

const headingStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '24px',
  color: color.concreteLight,
  textTransform: 'uppercase',
  marginBottom: spacing.section,
}
const stepLabelStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '10px',
  color: color.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  marginBottom: '4px',
}
const stepQuestionStyle: CSSProperties = {
  fontFamily: font.header,
  fontWeight: 700,
  fontSize: '18px',
  color: color.concreteLight,
  marginBottom: spacing.gap,
}
const stepBlockStyle: CSSProperties = { marginBottom: spacing.section }
const gateNoteStyle: CSSProperties = {
  fontFamily: font.mono,
  fontSize: '11px',
  color: color.caution,
  marginTop: '4px',
}

function submitBtnStyle(enabled: boolean): CSSProperties {
  return {
    fontFamily: font.mono,
    fontSize: '14px',
    fontWeight: 700,
    background: enabled ? color.hivis : color.muted,
    color: color.concreteDark,
    padding: `${spacing.gap} ${spacing.section}`,
    border: 'none',
    cursor: enabled ? 'pointer' : 'not-allowed',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginTop: spacing.gap,
  }
}

// Internal component to create initial assumption after job is created
function InitialAssumptionCreator({
  job,
  hypothesis,
  onDone,
}: {
  job: JobEstimate
  hypothesis: string
  onDone: () => void
}) {
  const { addAssumption } = useAssumptions(job.id)
  useEffect(() => {
    addAssumption(hypothesis, true)
      .then(onDone)
      .catch(console.error)
  // only run once
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

export function NewJobPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [description, setDescription] = useState('')
  const [hypothesis, setHypothesis] = useState('')
  const [goLookPlan, setGoLookPlan] = useState('')
  const [matchedBriefs, setMatchedBriefs] = useState<SymptomBrief[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [createdJob, setCreatedJob] = useState<JobEstimate | null>(null)
  const { matchBriefs } = useSymptomBriefs()
  const { createJob } = useJobEstimates(profile?.id ?? null)

  useEffect(() => {
    getOrCreateUserProfile().then(setProfile).catch(console.error)
  }, [])

  useEffect(() => {
    if (description.length < 15) {
      setMatchedBriefs([])
      return
    }
    const t = setTimeout(() => {
      matchBriefs(description).then(setMatchedBriefs).catch(console.error)
    }, 600)
    return () => clearTimeout(t)
  }, [description, matchBriefs])

  const canSubmit =
    description.trim().length >= 10 &&
    hypothesis.trim().length >= 5 &&
    goLookPlan.trim().length >= 5 &&
    !!profile

  const handleSubmit = async () => {
    if (!canSubmit || !profile) return
    setSubmitting(true)
    try {
      const job = await createJob({
        customer_description: description,
        user_id: profile.id,
      })
      setCreatedJob(job)
    } catch (e) {
      console.error(e)
      setSubmitting(false)
    }
  }

  if (createdJob) {
    return (
      <InitialAssumptionCreator
        job={createdJob}
        hypothesis={hypothesis}
        onDone={() => navigate(`/jobs/${createdJob.id}`)}
      />
    )
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={headingStyle}>Describe the Job</h1>

      <div style={stepBlockStyle}>
        <div style={stepLabelStyle}>Step 1 of 3</div>
        <div style={stepQuestionStyle}>
          What did the customer tell you was wrong — in their words?
        </div>
        <VoiceTextField
          value={description}
          onChange={setDescription}
          placeholder="e.g. back door sticks on the bottom..."
          minRows={3}
        />
        {matchedBriefs.map((b) => (
          <SymptomBriefCard key={b.id} brief={b} />
        ))}
      </div>

      <div style={stepBlockStyle}>
        <div style={stepLabelStyle}>Step 2 of 3</div>
        <div style={stepQuestionStyle}>What do you think is causing that?</div>
        <VoiceTextField
          value={hypothesis}
          onChange={setHypothesis}
          placeholder="Commit your hypothesis before you see a price..."
          minRows={2}
        />
        {hypothesis.trim().length > 0 && hypothesis.trim().length < 5 && (
          <div style={gateNoteStyle}>Keep going — what's your best guess at the cause?</div>
        )}
      </div>

      <div style={stepBlockStyle}>
        <div style={stepLabelStyle}>Step 3 of 3</div>
        <div style={stepQuestionStyle}>How will you confirm before you quote?</div>
        <VoiceTextField
          value={goLookPlan}
          onChange={setGoLookPlan}
          placeholder="What will you go look at, test, or measure?"
          minRows={2}
        />
      </div>

      <button
        style={submitBtnStyle(canSubmit && !submitting)}
        onClick={() => void handleSubmit()}
        disabled={!canSubmit || submitting}
        type="button"
      >
        {submitting ? 'Creating...' : 'Go Look — Create Job →'}
      </button>
      {!canSubmit && (
        <div style={gateNoteStyle}>
          Complete all 3 steps to continue. No price appears until you confirm
          what you found.
        </div>
      )}
    </div>
  )
}
