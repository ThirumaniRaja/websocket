import { memo } from 'react'
import type { ConnectionStatus as Status } from '../services/mqtt'

const labels: Record<Status['state'], string> = {
  connecting: 'Connecting',
  connected: 'Connected',
  reconnecting: 'Reconnecting',
  disconnected: 'Disconnected',
  error: 'Connection error',
}

export const ConnectionStatus = memo(function ConnectionStatus({ status }: { status: Status }) {
  return (
    <div className={`connection connection--${status.state}`} role="status" aria-live="polite">
      <span className="status-dot" />
      <span>{labels[status.state]}</span>
    </div>
  )
})
