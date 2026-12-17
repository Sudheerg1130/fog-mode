
import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8001/predict";

function formatTime(time) {
  if (!time) return "--:--";
  const [hours, minutes] = time.split(":").map(Number);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function addMinutes(time, minutesToAdd) {
  const [hours, minutes] = time.split(":").map(Number);
  const total = hours * 60 + minutes + minutesToAdd;
  const dayOffset = Math.floor(total / 1440);
  const normalized = ((total % 1440) + 1440) % 1440;

  return {
    time: `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`,
    dayOffset,
  };
}

function formatDuration(minutes) {
  const sign = minutes < 0 ? "-" : "";
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const mins = absolute % 60;

  if (hours === 0) return `${sign}${mins} min`;
  return `${sign}${hours}h ${mins}m`;
}

function RiskBadge({ risk }) {
  const className = (risk || "").toLowerCase().replaceAll(" ", "-");
  return <span className={`risk-badge ${className}`}>{risk}</span>;
}

function Metric({ label, value, description }) {
  return (
    <div className="metric-card">
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-description">{description}</span>
    </div>
  );
}

function ConnectionTimeline({ arrivalTime, departureTime, delay, transfer, prediction }) {
  const scheduledArrival = addMinutes(arrivalTime, 0);
  const estimatedArrival = addMinutes(arrivalTime, delay);
  const scheduledDeparture = addMinutes(departureTime, 0);

  const arrivalMinutes = Number(arrivalTime.slice(0, 2)) * 60 + Number(arrivalTime.slice(3));
  let departureMinutes = Number(departureTime.slice(0, 2)) * 60 + Number(departureTime.slice(3));

  if (departureMinutes <= arrivalMinutes) departureMinutes += 1440;

  const estimatedMinutes = arrivalMinutes + delay;
  const totalWindow = Math.max(departureMinutes - arrivalMinutes, 1);
  const estimatedPosition = Math.min(
    100,
    Math.max(0, ((estimatedMinutes - arrivalMinutes) / totalWindow) * 100)
  );

  const buffer = prediction.safety_buffer;
  const bufferClass =
    buffer <= 0 ? "danger" : buffer < 15 ? "high" : buffer < 30 ? "medium" : "safe";

  return (
    <section className="timeline-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">JOURNEY VISUALIZATION</span>
          <h2>Connection timeline</h2>
        </div>
        <span className="timeline-tag">Simulated journey</span>
      </div>

      <div className="timeline">
        <div className="timeline-track">
          <div className="timeline-track-base" />
          <div
            className={`timeline-track-progress ${bufferClass}`}
            style={{ width: `${estimatedPosition}%` }}
          />
          <div
            className="timeline-marker scheduled-marker"
            style={{ left: "0%" }}
          />
          <div
            className={`timeline-marker estimated-marker ${bufferClass}`}
            style={{ left: `${estimatedPosition}%` }}
          />
          <div className="timeline-marker departure-marker" style={{ left: "100%" }} />
        </div>

        <div className="timeline-events">
          <div className="timeline-event">
            <span className="event-dot scheduled-dot" />
            <span className="event-label">Scheduled arrival</span>
            <strong>{formatTime(scheduledArrival.time)}</strong>
            <small>First train</small>
          </div>

          <div className="timeline-event estimated-event">
            <span className={`event-dot estimated-dot ${bufferClass}`} />
            <span className="event-label">Estimated arrival</span>
            <strong>{formatTime(estimatedArrival.time)}</strong>
            <small>{delay} min simulated delay</small>
          </div>

          <div className="timeline-event departure-event">
            <span className="event-dot departure-dot" />
            <span className="event-label">Connecting departure</span>
            <strong>{formatTime(scheduledDeparture.time)}</strong>
            <small>Second train</small>
          </div>
        </div>
      </div>

      <div className="timeline-summary">
        <div>
          <span>Time remaining</span>
          <strong>{formatDuration(prediction.remaining_minutes)}</strong>
        </div>
        <div>
          <span>Transfer required</span>
          <strong>{formatDuration(transfer)}</strong>
        </div>
        <div className={`buffer-summary ${bufferClass}`}>
          <span>Safety buffer</span>
          <strong>{formatDuration(buffer)}</strong>
        </div>
      </div>

      <p className="timeline-note">
        {estimatedArrival.dayOffset > 0
          ? "Estimated arrival falls on the following day. "
          : ""}
        The timeline uses your entered schedule and simulated delay. It does not
        represent live railway tracking.
      </p>
    </section>
  );
}

export default function App() {
  const [form, setForm] = useState({
    startingStation: "HYDERABAD",
    connectingStation: "DELHI",
    firstTrain: "",
    connectingTrain: "",
    arrivalTime: "10:00",
    departureTime: "11:00",
    delay: 35,
    transfer: 15,
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: ["delay", "transfer"].includes(name) ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          arrival_time: form.arrivalTime,
          departure_time: form.departureTime,
          delay_minutes: form.delay,
          transfer_minutes: form.transfer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to calculate connection risk.");
      }

      setPrediction(data);
    } catch (err) {
      setError(
        err.message.includes("Failed to fetch")
          ? "Cannot connect to the Python backend. Make sure the backend server is running on port 8000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setPrediction(null);
    setError("");
  }

  const estimatedDay = prediction
    ? addMinutes(form.arrivalTime, form.delay).dayOffset
    : 0;

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div>
            <div className="brand-name">FOG MODE</div>
            <div className="brand-subtitle">RAILWAY INTELLIGENCE</div>
          </div>
        </div>

        <div className="nav-status">
          <span className="status-indicator" />
          LOCAL PREDICTION SYSTEM
        </div>
      </header>

      <main className="main-content">
        <section className="page-heading">
          <div>
            <span className="eyebrow">PASSENGER CONNECTION ASSISTANCE</span>
            <h1>Connection Risk Assessment</h1>
            <p>
              Understand how delays on your first train could affect your
              connecting journey.
            </p>
          </div>
          <div className="prototype-label">PROTOTYPE · SIMULATED DATA</div>
        </section>

        <div className="dashboard-grid">
          <section className="form-card">
            <div className="card-heading">
              <div className="card-icon">01</div>
              <div>
                <h2>Journey details</h2>
                <p>Enter your train schedule and transfer assumptions.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <span className="form-section-title">ROUTE INFORMATION</span>

                <div className="input-group">
                  <label htmlFor="startingStation">Starting station</label>
                  <input
                    id="startingStation"
                    name="startingStation"
                    value={form.startingStation}
                    onChange={handleChange}
                    placeholder="e.g. Hyderabad"
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="connectingStation">Connecting station</label>
                  <input
                    id="connectingStation"
                    name="connectingStation"
                    value={form.connectingStation}
                    onChange={handleChange}
                    placeholder="e.g. Delhi"
                    required
                  />
                </div>

                <div className="input-row">
                  <div className="input-group">
                    <label htmlFor="firstTrain">First train number</label>
                    <input
                      id="firstTrain"
                      name="firstTrain"
                      value={form.firstTrain}
                      onChange={handleChange}
                      placeholder="Train number"
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="connectingTrain">Connecting train</label>
                    <input
                      id="connectingTrain"
                      name="connectingTrain"
                      value={form.connectingTrain}
                      onChange={handleChange}
                      placeholder="Train number"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <span className="form-section-title">SCHEDULE INFORMATION</span>

                <div className="input-row">
                  <div className="input-group">
                    <label htmlFor="arrivalTime">Scheduled arrival</label>
                    <input
                      id="arrivalTime"
                      name="arrivalTime"
                      type="time"
                      value={form.arrivalTime}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="departureTime">Connecting departure</label>
                    <input
                      id="departureTime"
                      name="departureTime"
                      type="time"
                      value={form.departureTime}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <span className="form-section-title">DELAY & TRANSFER ASSUMPTIONS</span>

                <div className="input-group">
                  <label htmlFor="delay">
                    Simulated first-train delay
                    <strong className="input-value">{form.delay} min</strong>
                  </label>
                  <input
                    id="delay"
                    name="delay"
                    type="range"
                    min="0"
                    max="1440"
                    step="5"
                    value={form.delay}
                    onChange={handleChange}
                  />
                  <div className="range-labels">
                    <span>0 min</span>
                    <span>1440 min</span>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="transfer">Minimum transfer time (minutes)</label>
                  <input
                    id="transfer"
                    name="transfer"
                    type="number"
                    min="1"
                    max="180"
                    value={form.transfer}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button className="predict-button" type="submit" disabled={loading}>
                {loading ? "Calculating risk..." : "Calculate connection risk"}
                <span>→</span>
              </button>

              <button className="reset-button" type="button" onClick={resetForm}>
                Clear previous prediction
              </button>
            </form>
          </section>

          <section className="results-column">
            {!prediction && !loading && (
              <div className="empty-state">
                <div className="empty-icon">↗</div>
                <span className="eyebrow">PREDICTION WORKSPACE</span>
                <h2>Your connection analysis will appear here.</h2>
                <p>
                  Enter your journey details and calculate the estimated
                  connection risk to view the timeline and passenger guidance.
                </p>
                <div className="empty-divider" />
                <div className="empty-feature">
                  <span>01</span>
                  <div>
                    <strong>Arrival estimation</strong>
                    <small>Calculate the delayed arrival time.</small>
                  </div>
                </div>
                <div className="empty-feature">
                  <span>02</span>
                  <div>
                    <strong>Connection assessment</strong>
                    <small>Measure the remaining transfer buffer.</small>
                  </div>
                </div>
                <div className="empty-feature">
                  <span>03</span>
                  <div>
                    <strong>Passenger guidance</strong>
                    <small>Understand the estimated risk.</small>
                  </div>
                </div>
              </div>
            )}

            {loading && (
              <div className="loading-card">
                <div className="loader" />
                <h2>Assessing your connection</h2>
                <p>Calculating arrival time and safety buffer...</p>
              </div>
            )}

            {error && (
              <div className="error-card">
                <strong>Prediction unavailable</strong>
                <p>{error}</p>
              </div>
            )}

            {prediction && (
              <>
                <div className="result-card">
                  <div className="result-topline">
                    <span className="eyebrow">PREDICTION RESULT</span>
                    <RiskBadge risk={prediction.risk} />
                  </div>

                  <div className="route-heading">
                    <span>{form.startingStation || "START"}</span>
                    <span className="route-arrow">→</span>
                    <span>{form.connectingStation || "CONNECTION"}</span>
                  </div>

                  <div className="estimated-arrival">
                    <span>ESTIMATED ARRIVAL</span>
                    <strong>{prediction.estimated_arrival}</strong>
                    {estimatedDay > 0 && <small>Following day</small>}
                  </div>

                  <div className="metrics-grid">
                    <Metric
                      label="Time remaining"
                      value={formatDuration(prediction.remaining_minutes)}
                      description="Until connecting departure"
                    />
                    <Metric
                      label="Safety buffer"
                      value={formatDuration(prediction.safety_buffer)}
                      description="After transfer allowance"
                    />
                  </div>

                  <div className="guidance-panel">
                    <span className="guidance-label">PASSENGER GUIDANCE</span>
                    <p>{prediction.guidance}</p>
                  </div>
                </div>

                <ConnectionTimeline
                  arrivalTime={form.arrivalTime}
                  departureTime={form.departureTime}
                  delay={form.delay}
                  transfer={form.transfer}
                  prediction={prediction}
                />

                <div className="train-summary">
                  <span className="eyebrow">JOURNEY SUMMARY</span>
                  <div className="train-summary-row">
                    <div>
                      <small>FIRST TRAIN</small>
                      <strong>{form.firstTrain || "Not provided"}</strong>
                      <span>{form.startingStation} → {form.connectingStation}</span>
                    </div>
                    <div>
                      <small>CONNECTING TRAIN</small>
                      <strong>{form.connectingTrain || "Not provided"}</strong>
                      <span>Departure at {form.departureTime}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        <div className="data-disclaimer">
          <span>i</span>
          <p>
            <strong>Prototype data notice:</strong> Delay values are simulated
            inputs. Transfer time is an assumption supplied by the user. Fog
            Mode currently does not use live Indian Railways tracking data.
            Predictions are estimates, not guarantees of successful boarding.
          </p>
        </div>
      </main>

      <footer className="footer">
        <span>FOG MODE · RAILWAY CONNECTION RISK PREDICTION</span>
        <span>DEVELOPED FOR BHARAT BUILDS / WINTER HACKS 2026</span>
      </footer>
    </div>
  );
}
