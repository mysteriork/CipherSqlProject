import React, { useEffect, useState } from "react";
import AssignmentCard from "../components/AssignmentCard";
import { fetchAssignments } from "../services/api";

const DIFFICULTY_FILTERS = ["All", "Easy", "Medium", "Hard"];

function AssignmentsPage({ onSelect }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchAssignments()
      .then(setAssignments)
      .catch((e) =>
        setError(e.response?.data?.error || "Failed to load assignments"),
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    filter === "All"
      ? assignments
      : assignments.filter((a) => a.difficulty === filter);

  const countByDifficulty = (d) =>
    assignments.filter((a) => a.difficulty === d).length;

  return (
    <main className="assignments-page">
    
      <div className="assignments-page__hero">
        <h1 className="assignments-page__title">SQL Practice Studio</h1>
        <p className="assignments-page__subtitle">
          Master SQL with hands-on assignments. Write queries, see results, get
          AI-powered hints.
        </p>
        <div className="assignments-page__stats">
          <span className="stat-pill">
            <span className="stat-pill__dot stat-pill__dot--easy" />
            {countByDifficulty("Easy")} Easy
          </span>
          <span className="stat-pill">
            <span className="stat-pill__dot stat-pill__dot--medium" />
            {countByDifficulty("Medium")} Medium
          </span>
          <span className="stat-pill">
            <span className="stat-pill__dot stat-pill__dot--hard" />
            {countByDifficulty("Hard")} Hard
          </span>
        </div>
      </div>

      {error && <div className="alert alert--error mb-4">{error}</div>}

      <div className="assignments-page__filters">
        {DIFFICULTY_FILTERS.map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "filter-btn--active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton skeleton-card" />
          ))}
        </div>
      ) : (
        <div className="assignments-grid stagger-children">
          {filtered.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
              <div className="empty-state__icon">🔍</div>
              <h3 className="empty-state__title">No assignments found</h3>
              <p className="empty-state__description">
                Try a different filter or check back later.
              </p>
            </div>
          ) : (
            filtered.map((a) => (
              <AssignmentCard key={a._id} assignment={a} onClick={onSelect} />
            ))
          )}
        </div>
      )}
    </main>
  );
}

export default AssignmentsPage;
