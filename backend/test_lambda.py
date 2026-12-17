
import json
from lambda_function import lambda_handler

test_cases = [
    {
        "name": "Normal connection",
        "body": {
            "arrival_time": "10:00",
            "departure_time": "11:00",
            "delay_minutes": 35,
            "transfer_minutes": 15
        },
        "expected_status": 200,
        "expected_risk": "High Risk"
    },
    {
        "name": "Midnight connection",
        "body": {
            "arrival_time": "23:30",
            "departure_time": "00:30",
            "delay_minutes": 20,
            "transfer_minutes": 15
        },
        "expected_status": 200,
        "expected_risk": "Medium Risk"
    },
    {
        "name": "Invalid time",
        "body": {
            "arrival_time": "25:70",
            "departure_time": "11:00",
            "delay_minutes": 10,
            "transfer_minutes": 15
        },
        "expected_status": 400
    },
    {
        "name": "Negative delay",
        "body": {
            "arrival_time": "10:00",
            "departure_time": "11:00",
            "delay_minutes": -10,
            "transfer_minutes": 15
        },
        "expected_status": 400
    },
    {
        "name": "Zero transfer time",
        "body": {
            "arrival_time": "10:00",
            "departure_time": "11:00",
            "delay_minutes": 10,
            "transfer_minutes": 0
        },
        "expected_status": 400
    }
]

passed = 0

for test in test_cases:
    event = {"body": json.dumps(test["body"])}
    result = lambda_handler(event, None)
    response = json.loads(result["body"])

    success = result["statusCode"] == test["expected_status"]

    if success and test["expected_status"] == 200:
        success = response["risk"] == test["expected_risk"]

    print(
        f"{'PASS' if success else 'FAIL'}: {test['name']}"
    )

    if not success:
        print("Actual response:", response)
    else:
        passed += 1

print(f"\nResults: {passed}/{len(test_cases)} tests passed.")

if passed != len(test_cases):
    raise SystemExit("Some tests failed.")
