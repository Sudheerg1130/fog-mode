
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from lambda_function import lambda_handler


class FogModeAPI(BaseHTTPRequestHandler):

    def send_json(self, status, data):
        response = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "http://localhost:5173")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_json(200, {"message": "CORS enabled"})

    def do_POST(self):
        if self.path != "/predict":
            self.send_json(404, {"error": "Endpoint not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length))

            event = {"body": json.dumps(data)}
            result = lambda_handler(event, None)

            self.send_json(
                result["statusCode"],
                json.loads(result["body"])
            )

        except (ValueError, TypeError, json.JSONDecodeError):
            self.send_json(400, {"error": "Invalid request data"})


server = HTTPServer(("localhost", 8000), FogModeAPI)

print("Fog Mode Python API is running!")
print("API address: http://localhost:8000/predict")

server.serve_forever()
