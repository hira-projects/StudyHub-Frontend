

import React, { useEffect, useState } from "react";
import { api } from "./api";

export default function MyResourceRequests({ go }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRequests() {
    try {
      setError("");
      const result = await api("/resource-requests/mine");
      setRequests(result.requests || []);
    } catch (err) {
      setError(err.message || "Could not load your requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  const statusLabels = {
    pending: "Pending",
    "in-progress": "In Progress",
    completed: "Completed",
    rejected: "Rejected"
  };

  const statusColors = {
    pending: "#b7791f",
    "in-progress": "#2563eb",
    completed: "#087653",
    rejected: "#dc2626"
  };

  return (
    <div className="my-resource-page">
      <style>{`
        .my-resource-page {
          max-width: 1050px;
          margin: 30px auto;
          padding: 25px;
        }
        .my-resource-page h2 {
          color: #075c4e;
          margin-bottom: 8px;
        }
        .my-resource-page .intro {
          color: #687a70;
          line-height: 1.7;
          margin-bottom: 25px;
        }
        .my-resource-card {
          background: #fff;
          border: 1px solid #e0ebe4;
          border-radius: 15px;
          padding: 21px;
          margin-bottom: 16px;
          box-shadow: 0 8px 25px rgba(0,0,0,.045);
        }
        .my-resource-card h3 {
          color: #164d3b;
          margin: 0 0 10px;
        }
        .my-resource-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 9px 18px;
          color: #65776d;
          font-size: 13px;
          margin: 12px 0;
        }
        .my-resource-status {
          display: inline-block;
          padding: 6px 11px;
          border-radius: 30px;
          background: #f1f5f2;
          font-size: 12px;
          font-weight: 800;
        }
        .my-resource-card button,
        .my-resource-back {
          border: 0;
          background: #087653;
          color: white;
          padding: 10px 16px;
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 12px;
        }
        .my-resource-back {
          background: #e9f2ed;
          color: #075c4e;
          margin: 0 0 20px;
        }
        .my-resource-empty {
          background: #fff;
          border: 1px dashed #b8d5c5;
          padding: 35px 20px;
          text-align: center;
          border-radius: 14px;
          color: #65776d;
        }
        .my-resource-error {
          color: #b42318;
          background: #fff0f0;
          padding: 12px;
          border-radius: 8px;
        }
      `}</style>

      <button
        className="my-resource-back"
        onClick={() => go("dashboard")}
      >
        ← Back to Dashboard
      </button>

      <h2>My Resource Requests</h2>

      <p className="intro">
        Track your Bachelor and Research requests and communicate
        with the StudyHub admin team.
      </p>

      {loading && <p>Loading your requests...</p>}

      {error && (
        <div className="my-resource-error">
          {error}
          <button onClick={loadRequests}>Try Again</button>
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="my-resource-empty">
          <h3>No requests submitted yet</h3>
          <p>Your submitted resource requests will appear here.</p>
          <button onClick={() => go("home")}>Explore StudyHub</button>
        </div>
      )}

      {!loading && !error && requests.map(request => (
        <article className="my-resource-card" key={request._id}>
          <h3>{request.title}</h3>

          <span
            className="my-resource-status"
            style={{
              color: statusColors[request.status] || "#555"
            }}
          >
            {statusLabels[request.status] || request.status}
          </span>

          <div className="my-resource-meta">
            <span>Type: {request.requestType}</span>
            <span>University: {request.university}</span>
            <span>Program: {request.program}</span>
            <span>Subject: {request.subject}</span>
            <span>
              Submitted: {new Date(request.createdAt).toLocaleDateString()}
            </span>
          </div>

          <p><strong>Topic:</strong> {request.topic}</p>

          {request.publishedPaper && (
            <p>
              <strong>Published resource:</strong>{" "}
              {request.publishedPaper.title}
            </p>
          )}

          <button
            onClick={() => go(`resource-chat:${request._id}`)}
          >
            Open Conversation
          </button>
        </article>
      ))}
    </div>
  );
}
