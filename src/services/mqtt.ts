import mqtt from 'mqtt'
import type { MqttClient } from 'mqtt'

export type ConnectionState = 'connecting' | 'connected' | 'reconnecting' | 'disconnected' | 'error'
export interface ConnectionStatus {
  state: ConnectionState
  error: string | null
}

type MessageListener = (payload: string) => void
type StatusListener = (status: ConnectionStatus) => void

class MqttService {
  private client: MqttClient | null = null
  private removeClientListeners: (() => void) | null = null
  private topics = new Map<string, Set<MessageListener>>()
  private statusListeners = new Set<StatusListener>()
  private status: ConnectionStatus = { state: 'connecting', error: null }

  observeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener)
    listener(this.status)
    return () => { this.statusListeners.delete(listener) }
  }

  subscribe(topic: string, listener: MessageListener): () => void {
    let listeners = this.topics.get(topic)
    const isNewTopic = !listeners
    if (!listeners) {
      listeners = new Set()
      this.topics.set(topic, listeners)
    }
    listeners.add(listener)

    if (!this.client) this.connect()
    else if (isNewTopic && this.client.connected) this.subscribeTopic(topic)

    return () => this.unsubscribe(topic, listener)
  }

  unsubscribe(topic: string, listener: MessageListener): void {
    const listeners = this.topics.get(topic)
    if (!listeners) return
    listeners.delete(listener)
    if (listeners.size > 0) return

    this.topics.delete(topic)
    if (this.topics.size === 0) {
      this.disconnect()
    } else if (this.client?.connected) {
      this.client.unsubscribe(topic, (error) => {
        if (error) this.updateStatus('error', `Unsubscribe failed: ${error.message}`)
      })
    }
  }

  private updateStatus(state: ConnectionState, error: string | null = this.status.error): void {
    if (this.status.state === state && this.status.error === error) return
    this.status = { state, error }
    this.statusListeners.forEach((listener) => listener(this.status))
  }

  private connect(): void {
    this.updateStatus('connecting', null)
    const client = mqtt.connect('ws://localhost:9001', {
      clientId: `solar_dashboard_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`,
      reconnectPeriod: 3000,
      resubscribe: false,
    })
    this.client = client

    const onConnect = () => {
      this.updateStatus('connected', null)
      this.topics.forEach((_listeners, topic) => this.subscribeTopic(topic))
    }
    const onMessage = (topic: string, payload: { toString(): string }) => {
      this.topics.get(topic)?.forEach((listener) => listener(payload.toString()))
    }
    const onReconnect = () => this.updateStatus('reconnecting')
    const onOffline = () => this.updateStatus('disconnected')
    const onError = (error: Error) => this.updateStatus('error', error.message)
    client.on('connect', onConnect)
    client.on('message', onMessage)
    client.on('reconnect', onReconnect)
    client.on('offline', onOffline)
    client.on('disconnect', onOffline)
    client.on('close', onOffline)
    client.on('error', onError)
    this.removeClientListeners = () => {
      client.removeListener('connect', onConnect)
      client.removeListener('message', onMessage)
      client.removeListener('reconnect', onReconnect)
      client.removeListener('offline', onOffline)
      client.removeListener('disconnect', onOffline)
      client.removeListener('close', onOffline)
      client.removeListener('error', onError)
    }
  }

  private subscribeTopic(topic: string): void {
    this.client?.subscribe(topic, (error, granted) => {
      if (error || granted?.some((entry) => entry.qos === 128)) {
        this.updateStatus('error', `Subscription to ${topic} failed${error ? `: ${error.message}` : '.'}`)
      }
    })
  }

  private disconnect(): void {
    const client = this.client
    if (!client) return
    this.client = null
    client.end(true)
    this.removeClientListeners?.()
    this.removeClientListeners = null
    this.updateStatus('disconnected', null)
  }
}

export const mqttService = new MqttService()
