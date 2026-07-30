import { useState } from 'react'
import Landing from './Landing'
import Chat from './Chat'
import Availability from './Availability'
import Plan from './Plan'
import TaskBreakdown from './TaskBreakdown'
import { generatePlan } from './api'

const GUIDE_NAMES = { friend: 'Alex', strict: 'Sam' }

export default function App() {
  const [screen, setScreen] = useState('landing') // landing | chat | availability | plan | breakdown
  const [selectedGuide, setSelectedGuide] = useState(null)
  const [chatSessionId, setChatSessionId] = useState(null)
  const [plan, setPlan] = useState(null)
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState(null)
  const [breakdownTask, setBreakdownTask] = useState(null)

  function handleSelectGuide(guide) {
    setSelectedGuide(guide)
    setScreen('chat')
  }

  function handleRequestPlan(sessionId) {
    setChatSessionId(sessionId)
    setPlanError(null)
    setScreen('availability')
  }

  async function handleAvailabilitySubmit({ availableStart, availableEnd, availableDays }) {
    setPlanLoading(true)
    setPlanError(null)
    try {
      const data = await generatePlan({
        sessionId: chatSessionId,
        availableStart,
        availableEnd,
        availableDays,
      })
      setPlan(data)
      setScreen('plan')
    } catch (err) {
      setPlanError(err.message)
    } finally {
      setPlanLoading(false)
    }
  }

  function handleBreakDown(task) {
    setBreakdownTask(task)
    setScreen('breakdown')
  }

  if (screen === 'landing') {
    return <Landing onSelectGuide={handleSelectGuide} />
  }

  if (screen === 'chat') {
    return (
      <Chat
        guide={selectedGuide}
        onBack={() => setScreen('landing')}
        onRequestPlan={handleRequestPlan}
      />
    )
  }

  if (screen === 'availability') {
    return (
      <Availability
        guideName={GUIDE_NAMES[selectedGuide] ?? 'your guide'}
        onSubmit={handleAvailabilitySubmit}
        loading={planLoading}
        error={planError}
      />
    )
  }

  if (screen === 'plan' && plan) {
    return <Plan plan={plan} onBack={() => setScreen('chat')} onBreakDown={handleBreakDown} />
  }

  if (screen === 'breakdown' && breakdownTask) {
    return <TaskBreakdown task={breakdownTask} onBack={() => setScreen('plan')} />
  }

  return null
}
