import { ConnectionStatus } from './components/ConnectionStatus'
import { SolarMetrics } from './components/SolarMetrics'
import { SOLAR_TOPIC, useMqtt } from './hooks/useMqtt'

function App() {
  const { status, telemetry, messageError } = useMqtt()
  const lastUpdated = telemetry
    ? new Date(telemetry.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
    : 'Waiting for telemetry'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Helio overview">
          <span className="brand-mark">✳</span>
          <span>helio<span className="brand-period">.</span></span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          <a className="nav-item active" href="#overview"><span>▦</span> Overview <span className="nav-arrow">↗</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-sun">☼</div>
          <strong>Energy in focus.</strong>
          <p>Real-time visibility into your solar operations.</p>
          <span className="sidebar-version">MONITORING POC · V1.0</span>
        </div>
      </aside>

      <main className="main" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="slash">/</span><strong>Overview</strong></div>
          <div className="topbar-right"><span className="topbar-caption">SYSTEM STATUS</span><ConnectionStatus status={status} /></div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> SOLAR OPERATIONS</div>
              <h1>Plant overview<span className="heading-period">.</span></h1>
              <p>Your solar performance, all in one place.</p>
            </div>
            <div className="live-tag"><span className={status.state === 'connected' ? 'live-dot' : 'inactive-dot'} /> LIVE MONITORING</div>
          </div>

          {status.error && (
            <div className="alert" role="alert">
              <strong>Connection notice</strong>
              <span>{status.error}. Check the broker and subscription configuration.</span>
            </div>
          )}
          {messageError && (
            <div className="alert" role="alert">
              <strong>Telemetry notice</strong>
              <span>{messageError}</span>
            </div>
          )}

          <section className="plant-panel" aria-label="Plant information">
            <div className="plant-icon" aria-hidden="true">☼</div>
            <div className="plant-info">
              <span className="section-kicker">MONITORING PLANT</span>
              <h2>{telemetry?.plantId ?? 'Awaiting plant data'}</h2>
              <span className="plant-subtitle">Solar power generation</span>
            </div>
            <div className="plant-meta">
              <span className="section-kicker">DATA SOURCE</span>
              <strong>MQTT over WebSocket</strong>
              <span className="plant-subtitle">Real-time telemetry</span>
            </div>
            <div className="plant-meta plant-meta-last">
              <span className="section-kicker">LAST UPDATED</span>
              <strong>{lastUpdated}</strong>
              <span className="plant-subtitle">{telemetry && status.state !== 'connected' ? 'Last received reading' : 'Local time'}</span>
            </div>
          </section>

          <div className="section-heading">
            <div><span className="section-kicker">AT A GLANCE</span><h2>Live performance</h2></div>
            <span className="section-note"><span className={status.state === 'connected' ? 'live-dot' : 'inactive-dot'} /> {status.state === 'connected' ? 'Listening for updates' : 'Waiting for connection'}</span>
          </div>
          <SolarMetrics telemetry={telemetry} />

          <section className="stream-panel">
            <div className="stream-icon" aria-hidden="true">⌁</div>
            <div className="stream-copy">
              <span className="section-kicker">TELEMETRY STREAM</span>
              <h2>{telemetry ? 'Latest reading received' : 'Waiting for your first reading'}</h2>
              <p>{telemetry ? 'The dashboard displays the latest valid data received from your plant.' : 'Connect a publisher to start streaming live solar data to this dashboard.'}</p>
            </div>
            <div className="stream-topic"><span>SUBSCRIBED TOPIC</span><code>{SOLAR_TOPIC}</code></div>
          </section>
          <footer><span>HELIO <span className="footer-divider">/</span> SOLAR MONITORING</span><span>Built for a brighter grid <span className="footer-sun">✳</span></span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
