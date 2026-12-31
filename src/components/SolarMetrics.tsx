import { memo } from 'react'
import type { SolarTelemetry } from '../types/solar'
import { MetricCard } from './MetricCard'

export const SolarMetrics = memo(function SolarMetrics({ telemetry }: { telemetry: SolarTelemetry | null }) {
  return (
    <div className="metrics-grid">
      <MetricCard label="Power generation" value={telemetry?.generation ?? null} unit="MW" icon="↗" description="Active power output" accent="green" />
      <MetricCard label="Voltage" value={telemetry?.voltage ?? null} unit="V" icon="ϟ" description="System voltage" accent="amber" />
      <MetricCard label="Current" value={telemetry?.current ?? null} unit="A" icon="∿" description="System current" accent="blue" />
    </div>
  )
})
