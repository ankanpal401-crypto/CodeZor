
import requests
import json

url = "http://127.0.0.1:5001/api/run"

data = {
    "code": "console.log(123);",
    "language": "javascript",
    "input": ""
}

try:
    response = requests.post(
        url,
        json=data,
        timeout=60
    )

    print("HTTP STATUS:", response.status_code)

    print("\nBACKEND RESPONSE:")

    print(json.dumps(
        response.json(),
        indent=4
    ))

except Exception as error:
    print("ERROR:", error)
