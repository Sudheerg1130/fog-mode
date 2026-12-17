
import json
from lambda_function import lambda_handler

event = {
    "body": json.dumps({
        "arrival_time": "10:00",
        "departure_time": "11:00",
        "delay_minutes": 35,
        "transfer_minutes": 15
    })
}

response = lambda_handler(event, None)

print("HTTP Status:", response["statusCode"])
print("Prediction:", json.loads(response["body"]))
