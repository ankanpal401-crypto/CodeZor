
import { useState } from "react";
import {
  Search,
  Code2,
  CheckCircle2,
  Circle,
  Filter
} from "lucide-react";

const questions = [
  { id: 1, title: "Two Sum", difficulty: "Easy", topic: "Array" },
  { id: 2, title: "Reverse a String", difficulty: "Easy", topic: "String" },
  { id: 3, title: "Palindrome Number", difficulty: "Easy", topic: "Math" },
  { id: 4, title: "Maximum Subarray", difficulty: "Medium", topic: "Array" },
  { id: 5, title: "Binary Search", difficulty: "Medium", topic: "Searching" },
  { id: 6, title: "Valid Parentheses", difficulty: "Easy", topic: "Stack" },
  { id: 7, title: "Merge Intervals", difficulty: "Medium", topic: "Array" },
  { id: 8, title: "Longest Substring", difficulty: "Medium", topic: "String" },
  { id: 9, title: "Climbing Stairs", difficulty: "Easy", topic: "Dynamic Programming" },
  { id: 10, title: "Graph Traversal", difficulty: "Hard", topic: "Graph" }
];

function Problems() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All");

  const filteredQuestions = questions.filter((q) => {
    return (
      q.title.toLowerCase().includes(search.toLowerCase()) &&
      (difficulty === "All" || q.difficulty === difficulty) &&
      (topic === "All" || q.topic === topic)
    );
  });

  return (
    <div className="problems-page">

      <header className="problems-header">
        <a href="/" className="problem-logo">
          <Code2 /> CodeZor
        </a>
        <a href="/compiler" className="editor-link">Open Editor</a>
      </header>

      <section className="problems-hero">
        <span>YOUR CODING JOURNEY</span>
        <h1>Practice Problems</h1>
        <p>Improve your problem-solving skills one challenge at a time.</p>
      </section>

      <section className="problem-stats">
        <div><h2>10</h2><p>Total Questions</p></div>
        <div><h2>5</h2><p>Easy Questions</p></div>
        <div><h2>4</h2><p>Medium Questions</p></div>
        <div><h2>1</h2><p>Hard Question</p></div>
      </section>

      <section className="problem-container">

        <div className="problem-controls">
          <div className="search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option value="All">All Topics</option>
            <option value="Array">Array</option>
            <option value="String">String</option>
            <option value="Math">Math</option>
            <option value="Searching">Searching</option>
            <option value="Stack">Stack</option>
            <option value="Dynamic Programming">Dynamic Programming</option>
            <option value="Graph">Graph</option>
          </select>
        </div>

        <div className="problem-table">
          <div className="problem-table-heading">
            <span>Status</span>
            <span>Problem</span>
            <span>Topic</span>
            <span>Difficulty</span>
          </div>

          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => (
              <div className="problem-row" key={q.id}>
                <span className="problem-status">
                  <Circle size={17} />
                </span>
                <a href={`/problems/${q.id}`}>{q.title}</a>
                <span className="topic-label">{q.topic}</span>
                <span className={`difficulty ${q.difficulty.toLowerCase()}`}>
                  {q.difficulty}
                </span>
              </div>
            ))
          ) : (
            <p className="no-results">No problems found.</p>
          )}
        </div>

      </section>

    </div>
  );
}

export default Problems
