
import { useState } from 'react'
import './App.css'

const initialForm = {
  startStation: '',
  connectingStation: '',
  firstTrain: '',
  connectingTrain: '',
  arrivalTime: '',
  departureTime: '',
  delay: '20',
  transferTime: '15',
}

function App() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          arrival_time: form.arrivalTime,
          departure_time: form.departureTime,
          delay_minutes: Number(form.delay),
          transfer_minutes: Number(form.transferTime),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'The prediction request failed.')
      }

      setResult({
        ...data,
        startStation: form.startStation,
        connectingStation: form.connectingStation,
        firstTrain: form.firstTrain,
        connectingTrain: form.connectingTrain,
      })
    } catch (err) {
      setError(
        err.message || 'Unable to reach the prediction service. Check that the Python API is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  const riskClass = result?.risk?.toLowerCase().replaceAll(' ', '-')

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Fog Mode home">
          <span className="brand-mark">F</span>
          <span className="brand-name">FOG MODE</span>
          <span className="brand-divider" />
          <span className="brand-description">RAILWAY INTELLIGENCE</span>
        </a>

        <div className="topbar-right">
          <span className="system-status">
            <span className="status-dot" />
            PROTOTYPE SYSTEM
          </span>
        </div>
      </header>

      <main className="main-content" id="home">
        <section className="page-heading">
          <div>
            <p className="eyebrow">PASSENGER CONNECTION ANALYSIS</p>
            <h1>Connection Risk Assessment</h1>
            <p className="page-description">
              Evaluate your transfer window and understand how a delay
              could affect your onward journey.
            </p>
          </div>
          <div className="heading-tag">TRAVEL PLANNING / 01</div>
        </section>

        <div className="dashboard-grid">
          <section className="panel journey-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">JOURNEY DETAILS</p>
                <h2>Plan your connection</h2>
              </div>
              <span className="step-number">01</span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="section-label">
                <span className="section-line" />
                <span>ROUTE INFORMATION</span>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="startStation">Starting station</label>
                  <input
                    id="startStation"
                    name="startStation"
                    value={form.startStation}
                    onChange={handleChange}
                    placeholder="e.g. Hyderabad"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="connectingStation">Connecting station</label>
                  <input
                    id="connectingStation"
                    name="connectingStation"
                    value={form.connectingStation}
                    onChange={handleChange}
                    placeholder="e.g. New Delhi"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="firstTrain">First train number</label>
                  <input
                    id="firstTrain"
                    name="firstTrain"
                    value={form.firstTrain}
                    onChange={handleChange}
                    placeholder="e.g. 12723"
                    inputMode="numeric"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="connectingTrain">Connecting train number</label>
                  <input
                    id="connectingTrain"
                    name="connectingTrain"
                    value={form.connectingTrain}
                    onChange={handleChange}
                    placeholder="e.g. 12951"
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>

              <div className="section-label second-section">
                <span className="section-line" />
                <span>TRANSFER TIMING</span>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="arrivalTime">Scheduled arrival</label>
                  <input
                    id="arrivalTime"
                    type="time"
                    name="arrivalTime"
                    value={form.arrivalTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="departureTime">Connecting departure</label>
                  <input
                    id="departureTime"
                    type="time"
                    name="departureTime"
                    value={form.departureTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="delay">Estimated delay (minutes)</label>
                  <input
                    id="delay"
                    type="number"
                    name="delay"
                    min="0"
                    max="1440"
                    value={form.delay}
                    onChange={handleChange}
                    required
                  />
                  <span className="field-hint">Simulated input for this prototype</span>
                </div>

                <div className="field">
                  <label htmlFor="transferTime">Minimum transfer time</label>
                  <input
                    id="transferTime"
                    type="number"
                    name="transferTime"
                    min="1"
                    max="180"
                    value={form.transferTime}
                    onChange={handleChange}
                    required
                  />
                  <span className="field-hint">Assumed minutes required to transfer</span>
                </div>
              </div>

              {error && (
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}

              <button className="analyze-button" type="submit" disabled={loading}>
                <span>{loading ? 'ANALYSING CONNECTION...' : 'ANALYSE CONNECTION'}</span>
                <span className="button-arrow">→</span>
              </button>
            </form>

            <p className="form-footnote">
              All times are interpreted in the same local time zone.
            </p>
          </section>

          <aside className="right-column">
            <section className="panel result-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">PREDICTION OUTPUT</p>
                  <h2>Risk assessment</h2>
                </div>
                <span className="step-number">02</span>
              </div>

              {!result ? (
                <div className="empty-result">
                  <div className="empty-icon">01</div>
                  <h3>Awaiting journey data</h3>
                  <p>
                    Complete the journey details and run an analysis to
                    view your estimated connection risk.
                  </p>
                  <div className="empty-rule" />
                  <span>NO PREDICTION GENERATED</span>
                </div>
              ) : (
                <div className="result-content">
                  <p className="result-label">CONNECTION STATUS</p>
                  <div className={`risk-status ${riskClass}`}>
                    <span className="risk-indicator" />
                    {result.risk}
                  </div>

                  <p className="result-route">
                    {result.startStation} <span>→</span> {result.connectingStation}
                  </p>

                  <div className="metrics">
                    <div className="metric">
                      <span>ESTIMATED ARRIVAL</span>
                      <strong>{result.estimated_arrival}</strong>
                    </div>
                    <div className="metric">
                      <span>TIME REMAINING</span>
                      <strong>{result.remaining_minutes} <small>min</small></strong>
                    </div>
                    <div className="metric metric-highlight">
                      <span>SAFETY BUFFER</span>
                      <strong>{result.safety_buffer} <small>min</small></strong>
                    </div>
                  </div>

                  <div className="guidance-block">
                    <p className="result-label">RECOMMENDED ACTION</p>
                    <p>{result.guidance}</p>
                  </div>

                  <div className="train-summary">
                    <div>
                      <span>FIRST TRAIN</span>
                      <strong>{result.firstTrain}</strong>
                    </div>
                    <div>
                      <span>CONNECTING TRAIN</span>
                      <strong>{result.connectingTrain}</strong>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="notice-panel">
              <span className="notice-mark">i</span>
              <div>
                <strong>Prototype data notice</strong>
                <p>
                  Predictions currently use simulated delay inputs and
                  an assumed transfer time. They are not live railway
                  status or guaranteed connection outcomes.
                </p>
              </div>
            </section>
          </aside>
        </div>

        <footer className="app-footer">
          <span>FOG MODE <span className="footer-separator">/</span> RAILWAY CONNECTION INTELLIGENCE</span>
          <span>PROTOTYPE BUILD · 2026</span>
        </footer>
      </main>
    </div>
  )
}

export default App
