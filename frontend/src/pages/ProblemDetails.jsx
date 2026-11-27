
import { useState } from "react";
import Editor from "@monaco-editor/react";
import API_URL from "../api";
import {
  Code2,
  Play,
  Send,
  RotateCcw,
  Terminal,
  CheckCircle2,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

// ==================================================
// PROBLEM DATA
// ==================================================

const problems = {
  1: {
    title: "Two Sum",
    difficulty: "Easy",
    topic: "Array",
    description:
      "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.",
    examples: [
      {
        input: "4\n2 7 11 15\n9",
        output: "0 1",
        explanation: "nums[0] + nums[1] = 2 + 7 = 9.",
      },
      {
        input: "3\n3 2 4\n6",
        output: "1 2",
        explanation: "nums[1] + nums[2] = 2 + 4 = 6.",
      },
    ],
  },

  2: {
    title: "Reverse a String",
    difficulty: "Easy",
    topic: "String",
    description:
      "Write a program that reads a string and prints the string in reverse order.",
    examples: [
      {
        input: "hello",
        output: "olleh",
        explanation: "The characters are printed in reverse order.",
      },
    ],
  },

  3: {
    title: "Palindrome Number",
    difficulty: "Easy",
    topic: "Math",
    description:
      "Given an integer x, determine whether it reads the same forward and backward.",
    examples: [
      {
        input: "121",
        output: "true",
        explanation: "121 reads the same forward and backward.",
      },
    ],
  },

  4: {
    title: "Maximum Subarray",
    difficulty: "Medium",
    topic: "Array",
    description:
      "Given an integer array, find the contiguous subarray with the largest sum and return its sum.",
    examples: [
      {
        input: "5\n-2 1 -3 4 -1",
        output: "4",
        explanation: "The maximum sum is from the subarray containing 4.",
      },
    ],
  },

  5: {
    title: "Binary Search",
    difficulty: "Easy",
    topic: "Searching",
    description:
      "Given a sorted array and a target value, return the index of the target. Return -1 if it is not found.",
    examples: [
      {
        input: "5\n1 2 3 4 5\n3",
        output: "2",
        explanation: "The target 3 is at index 2.",
      },
    ],
  },
};

// ==================================================
// STARTER CODE
// ==================================================

const templates = {
  cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, target;
    cin >> n;

    vector<int> nums(n);

    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    cin >> target;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                cout << i << " " << j;
                return 0;
            }
        }
    }

    return 0;
}`,

  python: `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

for i in range(n):
    for j in range(i + 1, n):
        if nums[i] + nums[j] == target:
            print(i, j)
            break`,

  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        int n = sc.nextInt();
        int[] nums = new int[n];

        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }

        int target = sc.nextInt();

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (nums[i] + nums[j] == target) {
                    System.out.println(i + " " + j);
                    return;
                }
            }
        }
    }
}`,

  javascript: `const fs = require("fs");

const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);

const n = input[0];
const nums = input.slice(1, n + 1);
const target = input[n + 1];

for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
        if (nums[i] + nums[j] === target) {
            console.log(i, j);
            process.exit(0);
        }
    }
}`
};

// ==================================================
// MAIN COMPONENT
// ==================================================

function ProblemDetails() {
  const { id } = useParams();

  const problem = problems[id];

  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState(templates.cpp);
  const [stdin, setStdin] = useState("4\n2 7 11 15\n9");

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("console");
  const [testResults, setTestResults] = useState([]);

  // ==================================================
  // CHANGE LANGUAGE
  // ==================================================

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setCode(templates[newLanguage]);
    setOutput("");
    setTestResults([]);
  };

  // ==================================================
  // RUN CODE
  // ==================================================

  const handleRunCode = async () => {
    if (!code.trim()) {
      setOutput("Please write some code first.");
      setActiveTab("console");
      return;
    }

    setLoading(true);
    setActiveTab("console");
    setOutput("Running your code...");
    setTestResults([]);

    try {
      const response = await fetch(
        `${API_URL}/api/run`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code,
            language: language,
            input: stdin,
          }),
        }
      );

      const result = await response.json();

      console.log("CODEZOR RUN RESPONSE:", result);

      if (!response.ok) {
        throw new Error(
          result.message || "Code execution failed."
        );
      }

      let resultText = `Status: ${result.status || "Unknown"}\n\n`;

      if (result.stdout) {
        resultText += `Output:\n${result.stdout}\n`;
      }

      if (result.stderr) {
        resultText += `\nError:\n${result.stderr}\n`;
      }

      if (result.compile_output) {
        resultText += `\nCompilation Error:\n${result.compile_output}\n`;
      }

      if (
        !result.stdout &&
        !result.stderr &&
        !result.compile_output &&
        !result.message
      ) {
        resultText += "\nNo output produced.\n";
      }

      if (result.message) {
        resultText += `\nMessage: ${result.message}\n`;
      }

      if (result.time != null) {
        resultText += `\nExecution Time: ${result.time} seconds\n`;
      }

      if (result.memory != null) {
        resultText += `Memory: ${result.memory} KB`;
      }

      setOutput(resultText);

    } catch (error) {
      console.error("Run error:", error);
      setOutput("Error:\n" + error.message);

    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // SUBMIT CODE - FIXED
  // ==================================================

  const handleSubmit = async () => {
    if (!code.trim()) {
      setOutput("Please write your solution first.");
      setActiveTab("test");
      return;
    }

    // Get logged-in user from sessionStorage
    let user = {};

    try {
      user = JSON.parse(
        sessionStorage.getItem("codezorUser") || "{}"
      );
    } catch (error) {
      console.error("Unable to read login information:", error);
      user = {};
    }

    // Check email
    const email = user.email?.trim().toLowerCase();

    if (!email) {
      setOutput(
        "User email not found. Please log out and log in again."
      );
      setActiveTab("test");
      return;
    }

    setLoading(true);
    setActiveTab("test");
    setOutput("Submitting your solution...");
    setTestResults([]);

    try {
      const response = await fetch(
        `${API_URL}/api/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code,
            language: language,
            problem_id: id,
            email: email,
          }),
        }
      );

      const result = await response.json();

      console.log("CODEZOR SUBMIT RESPONSE:", result);

      if (!response.ok) {
        throw new Error(
          result.message || "Submission failed."
        );
      }

      const tests = result.test_results || [];

      setTestResults(tests);

      let resultText =
        `${result.message || "Submission completed"}\n\n` +
        `Passed: ${result.passed}/${result.total}\n`;

      tests.forEach((test) => {
        resultText +=
          `\nTest Case ${test.test_case}: ${
            test.status || (test.passed ? "Passed" : "Failed")
          }\n`;

        if (test.expected !== undefined) {
          resultText += `Expected: ${test.expected}\n`;
        }

        resultText +=
          `Output: ${
            test.output || test.error || "No output"
          }\n`;
      });

      setOutput(resultText);

    } catch (error) {
      console.error("Submit error:", error);
      setOutput("Submission Error:\n" + error.message);

    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // RESET CODE
  // ==================================================

  const handleReset = () => {
    setCode(templates[language]);
    setOutput("");
    setTestResults([]);
  };

  // ==================================================
  // PROBLEM NOT FOUND
  // ==================================================

  if (!problem) {
    return (
      <div className="lc-page">
        <h2>Problem not found</h2>
        <Link to="/problems">Back to Problems</Link>
      </div>
    );
  }

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="lc-page">

      <style>{`
        .lc-page {
          min-height: 100vh;
          padding: 24px;
          background: var(--background, #0f172a);
          color: var(--text, #f8fafc);
          box-sizing: border-box;
        }

        .lc-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .lc-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--text, #f8fafc);
          text-decoration: none;
        }

        .lc-workspace {
          display: grid;
          grid-template-columns: minmax(280px, 0.85fr) minmax(400px, 1.5fr);
          gap: 18px;
        }

        .lc-panel {
          min-width: 0;
          overflow: hidden;
          border: 1px solid var(--border, #334155);
          border-radius: 12px;
          background: var(--surface, #1e293b);
        }

        .lc-panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 16px;
          border-bottom: 1px solid var(--border, #334155);
        }

        .lc-panel-body {
          padding: 18px;
        }

        .lc-description {
          line-height: 1.7;
          color: var(--text, #e2e8f0);
        }

        .lc-example {
          margin-top: 16px;
          padding: 14px;
          border-radius: 8px;
          background: var(--background, #0f172a);
          overflow-wrap: anywhere;
        }

        .lc-example pre {
          white-space: pre-wrap;
        }

        .lc-badge {
          display: inline-block;
          padding: 5px 10px;
          margin-right: 8px;
          border-radius: 20px;
          background: rgba(34, 197, 94, 0.15);
          color: #4ade80;
          font-size: 12px;
        }

        .lc-select {
          padding: 9px 12px;
          border: 1px solid var(--border, #475569);
          border-radius: 7px;
          background: var(--background, #0f172a);
          color: var(--text, #f8fafc);
        }

        .lc-editor {
          height: 460px;
        }

        .lc-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding: 12px;
          border-top: 1px solid var(--border, #334155);
        }

        .lc-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 15px;
          border: 0;
          border-radius: 7px;
          cursor: pointer;
          font-weight: 600;
        }

        .lc-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .lc-run {
          background: #2563eb;
          color: white;
        }

        .lc-submit {
          background: #16a34a;
          color: white;
        }

        .lc-reset {
          background: var(--background, #0f172a);
          color: var(--text, #f8fafc);
          border: 1px solid var(--border, #475569);
        }

        .lc-input {
          width: 100%;
          min-height: 75px;
          padding: 12px;
          box-sizing: border-box;
          resize: vertical;
          border: 1px solid var(--border, #475569);
          border-radius: 7px;
          background: var(--background, #0f172a);
          color: var(--text, #f8fafc);
          font-family: monospace;
        }

        .lc-tabs {
          display: flex;
          gap: 18px;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border, #334155);
        }

        .lc-tab {
          padding: 5px 0;
          border: 0;
          background: transparent;
          color: var(--text, #cbd5e1);
          cursor: pointer;
        }

        .lc-tab.active {
          color: #60a5fa;
          border-bottom: 2px solid #60a5fa;
        }

        .lc-output {
          min-height: 100px;
          padding: 16px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          font-family: monospace;
          line-height: 1.6;
        }

        .lc-test {
          margin: 12px 16px;
          padding: 12px;
          border: 1px solid var(--border, #334155);
          border-radius: 8px;
        }

        .lc-test.passed {
          border-color: #16a34a;
        }

        .lc-test.failed {
          border-color: #dc2626;
        }

        @media (max-width: 850px) {
          .lc-workspace {
            grid-template-columns: 1fr;
          }

          .lc-page {
            padding: 14px;
          }
        }
      `}</style>

      {/* TOP BAR */}

      <div className="lc-topbar">
        <Link to="/problems" className="lc-back">
          <ArrowLeft size={18} />
          Back to Problems
        </Link>

        <span>CodeZor</span>
      </div>

      <div className="lc-workspace">

        {/* PROBLEM DESCRIPTION */}

        <section className="lc-panel">
          <div className="lc-panel-header">
            <h2>{problem.title}</h2>
            <Code2 size={20} />
          </div>

          <div className="lc-panel-body">

            <div>
              <span className="lc-badge">
                {problem.difficulty}
              </span>

              <span className="lc-badge">
                {problem.topic}
              </span>
            </div>

            <h3>Problem Description</h3>

            <p className="lc-description">
              {problem.description}
            </p>

            <h3>Examples</h3>

            {problem.examples.map((example, index) => (
              <div className="lc-example" key={index}>
                <strong>Example {index + 1}</strong>

                <p>Input:</p>
                <pre>{example.input}</pre>

                <p>Output:</p>
                <pre>{example.output}</pre>

                <p>Explanation:</p>
                <p>{example.explanation}</p>
              </div>
            ))}

            <h3>Custom Input</h3>

            <textarea
              className="lc-input"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="Enter your input here..."
            />

          </div>
        </section>

        {/* CODE EDITOR */}

        <section className="lc-panel">

          <div className="lc-panel-header">
            <strong>Code Editor</strong>

            <div style={{ display: "flex", gap: "8px" }}>
              <select
                className="lc-select"
                value={language}
                onChange={(e) =>
                  handleLanguageChange(e.target.value)
                }
              >
                <option value="cpp">C++</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="javascript">JavaScript</option>
              </select>

              <button
                className="lc-button lc-reset"
                onClick={handleReset}
                title="Reset code"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>

          <div className="lc-editor">
            <Editor
              height="100%"
              language={
                language === "cpp"
                  ? "cpp"
                  : language === "javascript"
                  ? "javascript"
                  : language
              }
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                tabSize: 4,
              }}
            />
          </div>

          {/* TOOLBAR */}

          <div className="lc-toolbar">

            <button
              className="lc-button lc-run"
              onClick={handleRunCode}
              disabled={loading}
            >
              {loading ? (
                <Loader2 size={16} />
              ) : (
                <Play size={16} />
              )}

              Run Code ➤
            </button>

            <button
              className="lc-button lc-submit"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <Loader2 size={16} />
              ) : (
                <Send size={16} />
              )}

              Submit
            </button>

          </div>

          {/* OUTPUT SECTION */}

          <div className="lc-panel">

            <div className="lc-tabs">

              <button
                className={`lc-tab ${
                  activeTab === "console" ? "active" : ""
                }`}
                onClick={() => setActiveTab("console")}
              >
                <Terminal
                  size={15}
                  style={{ verticalAlign: "middle" }}
                />{" "}
                Console
              </button>

              <button
                className={`lc-tab ${
                  activeTab === "test" ? "active" : ""
                }`}
                onClick={() => setActiveTab("test")}
              >
                <CheckCircle2
                  size={15}
                  style={{ verticalAlign: "middle" }}
                />{" "}
                Test Result
              </button>

            </div>

            {activeTab === "console" && (
              <div className="lc-output">
                {output ||
                  "Your program output will appear here."}
              </div>
            )}

            {activeTab === "test" && (
              <div>

                {output && (
                  <div className="lc-output">
                    {output}
                  </div>
                )}

                {testResults.map((test) => (
                  <div
                    key={test.test_case}
                    className={`lc-test ${
                      test.passed ? "passed" : "failed"
                    }`}
                  >
                    <strong>
                      {test.passed ? "✓" : "✗"} Test Case{" "}
                      {test.test_case}:{" "}
                      {test.status ||
                        (test.passed ? "Passed" : "Failed")}
                    </strong>

                    {test.expected !== undefined && (
                      <p>Expected: {test.expected}</p>
                    )}

                    <p>
                      Output:{" "}
                      {test.output ||
                        test.error ||
                        "No output"}
                    </p>
                  </div>
                ))}

                {!output && testResults.length === 0 && (
                  <div className="lc-output">
                    Submit your solution to see test results.
                  </div>
                )}

              </div>
            )}

          </div>

        </section>
      </div>
    </div>
  );
}

export default ProblemDetails;
