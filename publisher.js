import mqtt from 'mqtt'

const topic = 'teqo/solar/live'
const client = mqtt.connect('mqtt://localhost:1883', {
  reconnectPeriod: 3000,
})

const randomBetween = (min, max) =>
  Number((min + Math.random() * (max - min)).toFixed(2))

client.on('connect', () => {
  console.log(`Connected to MQTT broker. Publishing to ${topic} every second.`)
})
client.on('reconnect', () => console.log('Reconnecting to MQTT broker...'))
client.on('offline', () => console.log('Broker offline; waiting to reconnect.'))
client.on('error', (error) => console.error('MQTT error:', error.message))

const timer = setInterval(() => {
  if (!client.connected) return

  const telemetry = {
    plantId: 'PLANT_001',
    generation: randomBetween(11.8, 13.2),
    voltage: randomBetween(410, 440),
    current: randomBetween(24, 27),
    timestamp: new Date().toISOString(),
  }

  client.publish(topic, JSON.stringify(telemetry), (error) => {
    if (error) console.error('Publish failed:', error.message)
    else console.log(telemetry)
  })
}, 1000)

function shutdown() {
  clearInterval(timer)
  client.end()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
