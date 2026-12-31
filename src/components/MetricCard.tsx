import { memo } from 'react'

interface MetricCardProps {
  label: string
  value: number | null
  unit: string
  icon: string
  description: string
  accent: string
}

export const MetricCard = memo(function MetricCard({ label, value, unit, icon, description, accent }: MetricCardProps) {
  return (
    <article className={`metric-card metric-card--${accent}`}>
      <div className="metric-header">
        <span className="metric-icon" aria-hidden="true">{icon}</span>
        <span className="metric-index">LIVE READING</span>
      </div>
      <p className="metric-label">{label}</p>
      <div className="metric-value">
        {value === null ? '—' : value.toFixed(2)} <span>{unit}</span>
      </div>
      <div className="metric-footer">
        <span className="tiny-dot" />
        {description}
      </div>
    </article>
  )
})
