
import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Play, Code2 } from "lucide-react";
import API_URL from "../api";

function Compiler() {
    const [language, setLanguage] = useState("javascript");

    const [code, setCode] = useState(
        'console.log("Hello, CodeZor!");'
    );

    const [customInput, setCustomInput] = useState("");

    const [output, setOutput] = useState(
        "Your program output will appear here."
    );

    const [status, setStatus] = useState("Not executed");
    const [executionTime, setExecutionTime] = useState("N/A");
    const [memory, setMemory] = useState("N/A");
    const [loading, setLoading] = useState(false);

    const languageTemplates = {
        javascript: 'console.log("Hello, CodeZor!");',

        python: 'print("Hello, CodeZor!")',

        cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, CodeZor!" << endl;
    return 0;
}`,

        java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodeZor!");
    }
}`
    };

    const handleLanguageChange = (e) => {
        const selectedLanguage = e.target.value;

        setLanguage(selectedLanguage);
        setCode(languageTemplates[selectedLanguage]);

        setOutput("Ready to execute your code.");
        setStatus("Not executed");
        setExecutionTime("N/A");
        setMemory("N/A");
    };

    const handleRun = async () => {
        setLoading(true);
        setStatus("Running...");
        setOutput("Executing your code...");
        setExecutionTime("N/A");
        setMemory("N/A");

        try {
            const response = await fetch(
                `${API_URL}/api/run`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        code: code,
                        language: language,
                        input: customInput
                    })
                }
            );

            // Read response as text first
            const responseText = await response.text();

            console.log("HTTP STATUS:", response.status);
            console.log("RAW BACKEND RESPONSE:", responseText);

            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(
                    "Backend returned invalid JSON: " + responseText
                );
            }

            console.log("FULL BACKEND RESPONSE:", data);

            if (!data || typeof data !== "object") {
                throw new Error("Invalid backend response.");
            }

            const resultStatus =
                data.status ||
                data.status_description ||
                data.status?.description ||
                "Unknown";

            console.log("EXECUTION STATUS:", resultStatus);
            console.log("PROGRAM OUTPUT:", data.stdout);
            console.log("ERROR:", data.stderr);
            console.log("COMPILE ERROR:", data.compile_output);

            setStatus(resultStatus);

            setExecutionTime(
                data.time !== null && data.time !== undefined
                    ? `${data.time} seconds`
                    : "N/A"
            );

            setMemory(
                data.memory !== null && data.memory !== undefined
                    ? `${data.memory} KB`
                    : "N/A"
            );

            if (!response.ok || data.success === false) {
                setOutput(
                    data.message ||
                    data.stderr ||
                    data.compile_output ||
                    "Code execution failed."
                );
                return;
            }

            if (data.stdout && data.stdout.trim() !== "") {
                setOutput(data.stdout);
            } else if (data.compile_output) {
                setOutput(data.compile_output);
            } else if (data.stderr) {
                setOutput(data.stderr);
            } else if (data.message) {
                setOutput(data.message);
            } else {
                setOutput("Execution completed, but no output was returned.");
            }

        } catch (error) {
            console.error("Execution error:", error);

            setStatus("Error");
            setOutput(error.message || "Unable to execute code.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="compiler-page">

            <header className="compiler-header">
                <h2>
                    <Code2 /> CodeZor Editor
                </h2>

                <a href="/">Back to Home</a>
            </header>

            <div className="editor-toolbar">

                <select
                    value={language}
                    onChange={handleLanguageChange}
                >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                </select>

                <button
                    className="run-btn"
                    onClick={handleRun}
                    disabled={loading}
                >
                    <Play size={16} />
                    {loading ? "Running..." : "Run Code"}
                </button>

            </div>

            <div className="editor-container">

                <Editor
                    height="55vh"
                    theme="vs-dark"
                    language={language}
                    value={code}
                    onChange={(value) => setCode(value || "")}
                    options={{
                        fontSize: 15,
                        minimap: { enabled: false },
                        automaticLayout: true,
                        scrollBeyondLastLine: false
                    }}
                />

            </div>

            <div className="input-panel">
                <h3>Custom Input (stdin)</h3>

                <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter your program input here..."
                    rows={4}
                />
            </div>

            <div className="output-panel">

                <h3>Execution Result</h3>

                <p>
                    <strong>Status:</strong> {status}
                </p>

                <pre>{output}</pre>

                <p>
                    <strong>Execution Time:</strong> {executionTime}
                </p>

                <p>
                    <strong>Memory:</strong> {memory}
                </p>

            </div>

        </div>
    );
}

export default Compiler;
