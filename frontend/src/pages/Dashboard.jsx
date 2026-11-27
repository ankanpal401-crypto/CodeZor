
import { useEffect, useState } from "react";
import API_URL from "../api";

function Dashboard() {
  const [stats, setStats] = useState({
    problemsSolved: 0,
    submissions: 0,
    accuracy: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError("");

        const response = await fetch(
          `${API_URL}/api/dashboard`
        );

        const data = await response.json();

        console.log("Dashboard API Response:", data);

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load dashboard"
          );
        }

        setStats({
          problemsSolved: Number(data.problemsSolved ?? 0),
          submissions: Number(data.submissions ?? 0),
          accuracy: Number(data.accuracy ?? 0),
        });

      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    const interval = setInterval(fetchStats, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="dashboard">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>My Dashboard</h1>
      <p>Welcome to your coding progress dashboard.</p>

      {error && (
        <p style={{ color: "red" }}>
          Dashboard Error: {error}
        </p>
      )}

      <div className="dashboard-stats">
        <div className="stat-card">
          <h2>{stats.problemsSolved}</h2>
          <p>Problems Solved</p>
        </div>

        <div className="stat-card">
          <h2>{stats.submissions}</h2>
          <p>Total Submissions</p>
        </div>

        <div className="stat-card">
          <h2>{stats.accuracy}%</h2>
          <p>Accuracy</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
