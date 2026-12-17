#  Fog Mode
### Railway Connection Risk Prediction System

**Predict connection risks. Make smarter railway travel decisions.**

Fog Mode is a railway connection risk prediction prototype that helps passengers understand whether a delay in their first train could cause them to miss their connecting train.

It calculates estimated arrival time, remaining connection time, safety buffer and connection risk to help passengers make more informed travel decisions.

##  The Problem

When travelling through multiple trains, a delay in the first train can put the entire onward journey at risk. Passengers may not know whether they have enough time to reach their connecting train.

**Fog Mode turns train timing information into a clear, understandable connection-risk assessment.**

##  Key Features

- Connection risk prediction based on train timings and delay inputs.
- Estimated arrival time calculation.
- Remaining connection time and safety buffer analysis.
- Four risk categories with passenger guidance.
- Midnight and next-day connection handling.
- Input validation for times, delays and transfer duration.
- Responsive React dashboard.
- Python prediction engine running through an AWS Lambda function.

##  How It Works

1. Enter starting and connecting stations.
2. Provide the first and connecting train details.
3. Enter scheduled arrival and departure times.
4. Enter the expected delay and minimum transfer time.
5. Fog Mode estimates the arrival time and calculates the safety buffer.
6. View the connection risk and suggested guidance.

##  Risk Classification

| Safety Buffer | Risk |
|---|---|
| 30 minutes or more | 🟢 Low Risk |
| 15–29 minutes | 🟡 Medium Risk |
| 1–14 minutes | 🟠 High Risk |
| 0 minutes or less | 🔴 Likely Missed |

*These thresholds are prototype assumptions, not validated railway safety probabilities.*

##  Architecture

```text
       Passenger
           |
           v
     React Frontend
        (Vite)
           |
       HTTP POST
           |
           v
     AWS SAM Local API
           |
           v
    Python Lambda Function
           |
           v
      Prediction Engine
           |
           v
     Risk Assessment
           |
           v
     React Dashboard
```

##  Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend interface |
| Vite | Frontend development |
| Python | Prediction logic |
| AWS Lambda | Serverless prediction function |
| AWS SAM CLI | Local build and execution |
| Docker | Local Lambda runtime |
| Git & GitHub | Version control |

##  AWS Integration

Fog Mode uses **AWS SAM CLI**, an AWS open-source development tool, to build and run its Lambda function locally.

Docker provides the local Lambda execution environment, while the SAM local API exposes the prediction endpoint to the React frontend.

**Deployment status:** The Lambda function currently runs locally through AWS SAM CLI and Docker. It has not been deployed to AWS Cloud.

##  Run Locally

### Prerequisites

- Node.js and npm
- Python
- Docker Desktop
- AWS SAM CLI

### 1. Clone the repository

```powershell
git clone https://github.com/Sudheerg1130/fog-mode.git
cd fog-mode
```

### 2. Install frontend dependencies

```powershell
npm install
```

### 3. Build the SAM application

```powershell
sam build --build-dir .aws-sam/build-new
```

### 4. Start the backend

```powershell
sam local start-api --template .aws-sam/build-new/template.yaml --port 8001
```

The prediction API will be available at:

`http://127.0.0.1:8001/predict`

### 5. Start the frontend

Open a second terminal:

```powershell
npm.cmd run dev
```

Open the application in your browser:

`http://localhost:5173`

##  Testing

The backend regression tests cover:

- Normal connection prediction.
- Midnight connection handling.
- Invalid time formats.
- Negative delay values.
- Zero transfer time.

**Previously verified result: 5/5 tests passed.**

##  Current Scope

- Delay values are simulated user inputs.
- Minimum transfer time is supplied by the user.
- Live Indian Railways tracking is not currently integrated.
- Predictions are estimates and do not guarantee successful boarding.
- Risk thresholds are prototype assumptions.

##  Future Scope

- Integration with authorized live railway data providers.
- Automatic train delay retrieval.
- Real-time connection-risk updates.
- Improved station transfer-time estimation.
- Passenger notifications and alternative connection suggestions.

---

**Project:** Fog Mode  
**Category:** Railway Technology / Travel Assistance  
**Repository:** [github.com/Sudheerg1130/fog-mode](https://github.com/Sudheerg1130/fog-mode)

*Built to explore smarter and more informed railway travel decisions.*