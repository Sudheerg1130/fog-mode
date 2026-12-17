
import json
from prediction import predict_connection_risk


def lambda_handler(event, context):
    try:
        body = event.get("body")

        if isinstance(body, str):
            data = json.loads(body)
        elif isinstance(body, dict):
            data = body
        else:
            data = {}

        required_fields = [
            "arrival_time",
            "departure_time",
            "delay_minutes",
            "transfer_minutes"
        ]

        for field in required_fields:
            if field not in data:
                raise ValueError(f"Missing field: {field}")

        delay = int(data["delay_minutes"])
        transfer = int(data["transfer_minutes"])

        if delay < 0 or transfer <= 0:
            raise ValueError("Delay must be non-negative and transfer time must be positive.")

        result = predict_connection_risk(
            data["arrival_time"],
            data["departure_time"],
            delay,
            transfer
        )

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps(result)
        }

    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as error:
        return {
            "statusCode": 400,
            "headers": {
                "Content-Type": "application/json"
            },
            "body": json.dumps({"error": str(error)})
        }
