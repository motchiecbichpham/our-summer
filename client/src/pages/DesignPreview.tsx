import { useState } from 'react'
import { AppShell, Stage } from '../components/layout'
import {
  Button,
  Callout,
  Card,
  Checklist,
  LessonList,
  Pill,
  StatChip,
  Timeline,
  type LessonGroup,
} from '../components/ui'

// Placeholder content to preview the design system. Real lesson data comes later.
const groups: LessonGroup[] = [
  {
    id: 'cold',
    title: 'Siberia: stay warm',
    lessons: [
      { id: 'meet', title: 'Meet the family in Oymyakon', done: true },
      { id: 'sensor', title: 'Measure the cold', done: false },
      { id: 'heater', title: 'Control the heater', done: false },
    ],
  },
  {
    id: 'tet',
    title: 'Vietnam: Tet cabbage',
    lessons: [
      { id: 'soil', title: 'Read the soil', done: false },
      { id: 'water', title: 'Water on a schedule', done: false },
    ],
  },
]

const steps = ['The story', 'Add sensor', 'Connect', 'Set rule', 'Test']

/** All design-system components in one page. Open with ?preview. */
export function DesignPreview() {
  const [activeLesson, setActiveLesson] = useState('sensor')
  const [step, setStep] = useState(1)

  const indoor = 14 + step * 2

  return (
    <AppShell
      sidebar={<LessonList groups={groups} activeId={activeLesson} onSelect={setActiveLesson} />}
      rail={
        <>
          <Card title="Goals">
            <Checklist
              items={[
                { id: 'g1', label: 'Place a temperature sensor in the house', done: step > 1 },
                { id: 'g2', label: 'Connect it to the controller', done: step > 2 },
                { id: 'g3', label: 'Turn the heater on below 18°C', done: step > 3 },
              ]}
            />
          </Card>
          <Callout tone="tip" title="Tip">
            A sensor only measures. The controller decides what to do with the number.
          </Callout>
          <Callout tone="insight" title="Real world">
            In Oymyakon, winter can drop below −50°C. Homes there rely on heating that never
            stops.
          </Callout>
          <Callout tone="warn" title="Watch out">
            If the sensor sits next to the heater, it reads too warm and the house gets cold.
          </Callout>
          <div className="rail__footer">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
              ← Back
            </Button>
            <Button
              variant="pop"
              disabled={step === steps.length - 1}
              onClick={() => setStep(step + 1)}
            >
              <span>Next: {steps[Math.min(step + 1, steps.length - 1)]}</span>
              <span aria-hidden="true">→</span>
            </Button>
          </div>
        </>
      }
    >
      <div className="sheet__head">
        <p className="crumb">
          Siberia: stay warm<span className="crumb__sep">/</span>Lesson 2
        </p>
        <div className="sheet__head-row">
          <h1 className="title">Measure the cold</h1>
          <Pill kind="label" tone="blue">
            Smart home
          </Pill>
        </div>
        <p className="subtitle">Help Grandma Anya know when the house is getting too cold.</p>
      </div>

      <Stage
        hud={
          <>
            <StatChip label="Outside" value="−52°C" status="warn" />
            <StatChip label="Inside" value={`${indoor}°C`} status={indoor >= 18 ? 'ok' : 'warn'} />
            <StatChip label="Heater" value={step > 3 ? 'ON' : 'OFF'} />
          </>
        }
        tools={
          <>
            <Button variant="tool">Reset</Button>
            <Button variant="tool">Fit</Button>
          </>
        }
        legend={
          <>
            <span>● sensor</span>
            <span>■ controller</span>
            <span>▲ heater</span>
          </>
        }
      >
        <p className="muted-copy">3D scene goes here</p>
      </Stage>

      <Timeline title="Steps" steps={steps} current={step} onSelect={setStep} />
    </AppShell>
  )
}
