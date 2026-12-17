
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <h1>🌫️ Fog Mode</h1>
        <span>Railway Connection Risk Predictor</span>
      </header>

      <main className="container">
        <section className="hero">
          <h2>Never Miss Your Connecting Train</h2>
          <p>
            Predict railway delays, calculate connection safety,
            and make smarter travel decisions.
          </p>
        </section>

        <section className="form-card">
          <h2>Check Your Connection Risk</h2>
          <p>Enter your train journey details below.</p>

          <form>
            <div className="form-grid">
              <div className="field">
                <label>Starting Station</label>
                <input placeholder="e.g. Hyderabad" />
              </div>

              <div className="field">
                <label>Connecting Station</label>
                <input placeholder="e.g. Delhi" />
              </div>

              <div className="field">
                <label>First Train Number</label>
                <input placeholder="e.g. 12723" />
              </div>

              <div className="field">
                <label>Connecting Train Number</label>
                <input placeholder="e.g. 12951" />
              </div>

              <div className="field">
                <label>Scheduled Arrival Time</label>
                <input type="time" />
              </div>

              <div className="field">
                <label>Connecting Train Departure</label>
                <input type="time" />
              </div>
            </div>

            <button type="button">
              Predict Connection Risk →
            </button>
          </form>
        </section>

        <footer>
          <p>Fog Mode © 2026 | Smart Railway Travel Assistant</p>
          <small>Prototype uses simulated delay data.</small>
        </footer>
      </main>
    </div>
  )
}

export default App
