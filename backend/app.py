
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from dotenv import load_dotenv
import requests
import os
import time

# ==================================================
# APP SETUP
# ==================================================

load_dotenv()

app = Flask(__name__)


CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
            "http://localhost:5175",
            "http://127.0.0.1:5175",
            "https://codezor-frontend.onrender.com"
        ]
    }
})



# ==================================================
# MONGODB SETUP
# ==================================================

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("MONGO_URI is missing from your .env file")

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=10000
)

db = client["codezor"]

users_collection = db["users"]
submissions_collection = db["submissions"]

client.admin.command("ping")

users_collection.create_index("email", unique=True)

submissions_collection.create_index([
    ("email", 1),
    ("problem_id", 1)
])

print("MongoDB connected successfully!")


# ==================================================
# JUDGE0 SETUP
# ==================================================

JUDGE0_URL = "https://ce.judge0.com/submissions"

LANGUAGE_IDS = {
    "cpp": 54,
    "c++": 54,
    "python": 71,
    "python3": 71,
    "java": 62,
    "javascript": 63,
    "js": 63
}


# ==================================================
# JUDGE0 REQUEST
# ==================================================

def judge0_request(method, url, **kwargs):

    last_error = None

    for attempt in range(3):

        try:

            response = requests.request(
                method,
                url,
                **kwargs
            )

            response.raise_for_status()

            return response

        except (
            requests.exceptions.ConnectionError,
            requests.exceptions.Timeout
        ) as error:

            last_error = error

            print(
                f"Judge0 retry {attempt + 1}/3:",
                error
            )

            if attempt < 2:
                time.sleep(2)

        except requests.exceptions.RequestException:
            raise

    raise last_error


# ==================================================
# OUTPUT NORMALIZATION
# ==================================================

def normalize_output(output):

    if output is None:
        return ""

    return " ".join(str(output).strip().split())


# ==================================================
# CODE EXECUTION
# ==================================================

def execute_code(code, language, stdin=""):

    if not isinstance(code, str) or not code.strip():

        return {
            "success": False,
            "status": "Error",
            "message": "Please enter your code."
        }, 400

    if not isinstance(language, str):

        return {
            "success": False,
            "status": "Error",
            "message": "Invalid programming language."
        }, 400

    language = language.strip().lower()

    language_id = LANGUAGE_IDS.get(language)

    if language_id is None:

        return {
            "success": False,
            "status": "Error",
            "message": f"Unsupported language: {language}"
        }, 400

    payload = {
        "source_code": code,
        "language_id": language_id,
        "stdin": str(stdin)
    }

    try:

        response = judge0_request(
            "POST",
            JUDGE0_URL,
            params={
                "base64_encoded": "false",
                "wait": "false"
            },
            json=payload,
            timeout=20
        )

        submission = response.json()

        token = submission.get("token")

        if not token:

            return {
                "success": False,
                "status": "Error",
                "message": "Judge0 did not return a token."
            }, 502

        result = None
        completed = False

        for attempt in range(20):

            time.sleep(1)

            check_response = judge0_request(
                "GET",
                f"{JUDGE0_URL}/{token}",
                params={
                    "base64_encoded": "false"
                },
                timeout=15
            )

            result = check_response.json()

            status_data = result.get("status") or {}

            if status_data.get("id") not in (1, 2):

                completed = True
                break

        if not completed:

            return {
                "success": False,
                "status": "Processing",
                "message": "Execution is taking too long."
            }, 504

        status_data = result.get("status") or {}

        return {
            "success": True,
            "status": status_data.get("description", "Unknown"),
            "status_id": status_data.get("id"),
            "stdout": result.get("stdout") or "",
            "stderr": result.get("stderr") or "",
            "compile_output": result.get("compile_output") or "",
            "message": result.get("message") or "",
            "time": result.get("time"),
            "memory": result.get("memory")
        }, 200

    except requests.exceptions.RequestException as error:

        print("Judge0 error:", error)

        return {
            "success": False,
            "status": "Connection Error",
            "message": "Unable to connect to Judge0."
        }, 502

    except (ValueError, AttributeError) as error:

        print("Judge0 response error:", error)

        return {
            "success": False,
            "status": "Error",
            "message": "Invalid Judge0 response."
        }, 502


# ==================================================
# HOME ROUTE
# ==================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "CodeZor backend is running!"
    })


# ==================================================
# REGISTER ROUTE
# ==================================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:

        return jsonify({
            "success": False,
            "message": "All fields are required."
        }), 400

    if not isinstance(password, str) or len(password) < 6:

        return jsonify({
            "success": False,
            "message": "Password must contain at least 6 characters."
        }), 400

    hashed_password = generate_password_hash(
        password,
        method="scrypt"
    )

    try:

        users_collection.insert_one({
            "name": name,
            "email": email,
            "password": hashed_password
        })

        return jsonify({
            "success": True,
            "message": "Registration successful!"
        }), 201

    except DuplicateKeyError:

        return jsonify({
            "success": False,
            "message": "Email already registered."
        }), 409

    except Exception as error:

        print("Registration error:", error)

        return jsonify({
            "success": False,
            "message": "Registration failed."
        }), 500


# ==================================================
# LOGIN ROUTE
# ==================================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not email or not password:

        return jsonify({
            "success": False,
            "message": "Email and password are required."
        }), 400

    if not isinstance(password, str):

        return jsonify({
            "success": False,
            "message": "Invalid password."
        }), 400

    user = users_collection.find_one({
        "email": email
    })

    if user and check_password_hash(user["password"], password):

        return jsonify({
            "success": True,
            "message": "Login successful!",
            "user": {
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    return jsonify({
        "success": False,
        "message": "Invalid email or password."
    }), 401


# ==================================================
# DASHBOARD ROUTE
# ==================================================

@app.route("/api/dashboard", methods=["GET"])
def dashboard():

    try:

        email = request.args.get(
            "email", ""
        ).strip().lower()

        if not email:

            return jsonify({
                "success": False,
                "message": "User email is required."
            }), 400

        total_submissions = submissions_collection.count_documents({
            "email": email
        })

        accepted_submissions = submissions_collection.count_documents({
            "email": email,
            "accepted": True
        })

        solved_problems = submissions_collection.distinct(
            "problem_id",
            {
                "email": email,
                "accepted": True
            }
        )

        accuracy = (
            round(
                (accepted_submissions / total_submissions) * 100,
                2
            )
            if total_submissions > 0
            else 0
        )

        return jsonify({
            "success": True,
            "problemsSolved": len(solved_problems),
            "submissions": total_submissions,
            "accuracy": accuracy
        }), 200

    except Exception as error:

        print("Dashboard error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to load dashboard."
        }), 500


# ==================================================
# RUN CODE ROUTE
# ==================================================

@app.route("/api/run", methods=["POST"])
def run_code():

    try:

        data = request.get_json(silent=True) or {}

        code = data.get("code", "")
        language = data.get("language", "")
        custom_input = data.get("input", "")

        result, status_code = execute_code(
            code,
            language,
            custom_input
        )

        return jsonify(result), status_code

    except Exception as error:

        print("Run error:", error)

        return jsonify({
            "success": False,
            "status": "Server Error",
            "message": "Internal server error."
        }), 500


# ==================================================
# SUBMIT CODE ROUTE
# ==================================================

@app.route("/api/submit", methods=["POST"])
def submit_code():

    data = request.get_json(silent=True) or {}

    code = data.get("code", "")
    language = data.get("language", "")
    problem_id = str(data.get("problem_id", "1"))
    email = str(data.get("email", "")).strip().lower()

    if not email:

        return jsonify({
            "success": False,
            "message": "User email is required."
        }), 400

    # Confirm that the user exists
    user = users_collection.find_one({
        "email": email
    })

    if not user:

        return jsonify({
            "success": False,
            "message": "User not found. Please log in again."
        }), 401

    if problem_id != "1":

        return jsonify({
            "success": False,
            "message": "Test cases are not available for this problem yet."
        }), 404

    test_cases = [
        {
            "input": "4 2 7 11 15 9",
            "expected": "0 1"
        },
        {
            "input": "3 3 2 4 6",
            "expected": "1 2"
        }
    ]

    passed = 0
    test_results = []

    for index, test in enumerate(test_cases, start=1):

        result, status_code = execute_code(
            code,
            language,
            test["input"]
        )

        if status_code != 200 or not result.get("success"):

            test_results.append({
                "test_case": index,
                "passed": False,
                "status": result.get("status", "Error"),
                "output": result.get("stdout", ""),
                "expected": test["expected"],
                "error": (
                    result.get("stderr")
                    or result.get("compile_output")
                    or result.get("message")
                )
            })

            continue

        actual_output = normalize_output(
            result.get("stdout", "")
        )

        expected_output = normalize_output(
            test["expected"]
        )

        is_passed = actual_output == expected_output

        if is_passed:
            passed += 1

        test_results.append({
            "test_case": index,
            "passed": is_passed,
            "status": result.get("status", "Unknown"),
            "output": actual_output,
            "expected": expected_output
        })

    all_passed = passed == len(test_cases)

    # Save submission in MongoDB
    try:

        submissions_collection.insert_one({
            "email": email,
            "problem_id": problem_id,
            "language": language,
            "accepted": all_passed,
            "passed": passed,
            "total": len(test_cases),
            "created_at": time.time()
        })

    except Exception as error:

        print("Submission save error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to save submission."
        }), 500

    return jsonify({
        "success": all_passed,
        "message": (
            "Accepted"
            if all_passed
            else "Some test cases failed."
        ),
        "passed": passed,
        "total": len(test_cases),
        "test_results": test_results
    }), 200


# ==================================================
# START SERVER
# ==================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5001)),
        debug=False,
        use_reloader=False
    )
