import { useEffect, useState } from 'react'
import { mqttService } from '../services/mqtt'
import type { ConnectionStatus } from '../services/mqtt'
import { parseSolarTelemetry } from '../types/solar'
import type { SolarTelemetry } from '../types/solar'

export const SOLAR_TOPIC = 'teqo/solar/live'

export function useMqtt() {
  const [status, setStatus] = useState<ConnectionStatus>({ state: 'connecting', error: null })
  const [telemetry, setTelemetry] = useState<SolarTelemetry | null>(null)
  const [messageError, setMessageError] = useState<string | null>(null)

  useEffect(() => {
    const stopObserving = mqttService.observeStatus(setStatus)
    const unsubscribe = mqttService.subscribe(SOLAR_TOPIC, (payload) => {
      try {
        setTelemetry(parseSolarTelemetry(payload))
        setMessageError(null)
      } catch {
        setMessageError('Invalid telemetry received. Showing the last valid reading.')
      }
    })
    return () => {
      stopObserving()
      unsubscribe()
    }
  }, [])

  return { status, telemetry, messageError }
}
