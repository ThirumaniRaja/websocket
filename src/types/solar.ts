export interface SolarTelemetry {
  plantId: string
  generation: number
  voltage: number
  current: number
  timestamp: string
}

export function parseSolarTelemetry(payload: string): SolarTelemetry {
  const value: unknown = JSON.parse(payload)
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Telemetry must be a JSON object.')
  }

  const data = value as Record<string, unknown>
  if (
    typeof data.plantId !== 'string' ||
    !data.plantId.trim() ||
    typeof data.generation !== 'number' ||
    !Number.isFinite(data.generation) ||
    data.generation < 0 ||
    typeof data.voltage !== 'number' ||
    !Number.isFinite(data.voltage) ||
    data.voltage < 0 ||
    typeof data.current !== 'number' ||
    !Number.isFinite(data.current) ||
    data.current < 0 ||
    typeof data.timestamp !== 'string' ||
    !data.timestamp.trim() ||
    !Number.isFinite(Date.parse(data.timestamp))
  ) {
    throw new Error('Telemetry contains missing or invalid fields.')
  }

  return {
    plantId: data.plantId,
    generation: data.generation,
    voltage: data.voltage,
    current: data.current,
    timestamp: data.timestamp,
  }
}
