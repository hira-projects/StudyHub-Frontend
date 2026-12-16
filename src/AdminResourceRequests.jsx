

import React, { useEffect, useState } from "react";
import { api } from "./api";

export default function AdminResourceRequests({ go }) {
  const [requests, setRequests] = useState([]);
  const [chatStates, setChatStates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const data = await api("/resource-requests/admin/all");
      const list = Array.isArray(data) ? data : data.requests || [];

      setRequests(list);

      const states = {};

      await Promise.all(
        list.map(async request => {
          try {
            const chat = await api(`/messages/${request._id}`);

            states[request._id] = {
              hidden: Boolean(chat.hidden),
              chatDeleted: Boolean(chat.chatDeleted)
            };
          } catch {
            states[request._id] = {
              hidden: false,
              chatDeleted: false
            };
          }
        })
      );

      setChatStates(states);
    } catch (err) {
      setError(err.message || "Could not load resource requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function updateStatus(id, status) {
    try {
      setUpdatingId(id);
      setError("");

      await api(`/resource-requests/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      await loadRequests();
    } catch (err) {
      setError(err.message || "Could not update request status.");
    } finally {
      setUpdatingId("");
    }
  }

  async function hideChat(requestId) {
    try {
      setActionLoading(requestId);

      await api(`/messages/${requestId}/hide`);

      setChatStates(prev => ({
        ...prev,
        [requestId]: {
          ...prev[requestId],
          hidden: true
        }
      }));
    } catch (err) {
      setError(err.message || "Could not hide chat.");
    } finally {
      setActionLoading("");
    }
  }

  async function unhideChat(requestId) {
    try {
      setActionLoading(requestId);

      await api(`/messages/${requestId}/unhide`);

      setChatStates(prev => ({
        ...prev,
        [requestId]: {
          ...prev[requestId],
          hidden: false
        }
      }));
    } catch (err) {
      setError(err.message || "Could not unhide chat.");
    } finally {
      setActionLoading("");
    }
  }

  async function deleteChat(requestId) {
    const confirmed = window.confirm(
      "Delete this conversation from your admin dashboard only? Student history will remain unchanged."
    );

    if (!confirmed) return;

    try {
      setActionLoading(requestId);

      await api(`/messages/${requestId}/chat`);

      setChatStates(prev => ({
        ...prev,
        [requestId]: {
          ...prev[requestId],
          hidden: false,
          chatDeleted: true
        }
      }));
    } catch (err) {
      setError(err.message || "Could not delete chat.");
    } finally {
      setActionLoading("");
    }
  }

  async function deleteRequest(requestId) {
    const confirmed = window.confirm(
      "Remove this resource request from your admin dashboard only? Student's request record will remain unchanged."
    );

    if (!confirmed) return;

    try {
      setActionLoading(requestId);

      await api(`/resource-requests/${requestId}`, {
        method: "DELETE"
      });

      setRequests(prev =>
        prev.filter(request => request._id !== requestId)
      );

      setChatStates(prev => {
        const updated = { ...prev };
        delete updated[requestId];
        return updated;
      });
    } catch (err) {
      setError(err.message || "Could not delete resource request.");
    } finally {
      setActionLoading("");
    }
  }

  const statusLabel = {
    pending: "Pending",
    "in-progress": "In Progress",
    completed: "Completed",
    rejected: "Rejected"
  };

  if (loading) {
    return <div className="panel"><p>Loading resource requests...</p></div>;
  }

  return (
    <div className="admin-resource-requests">
      <style>{`
        .admin-resource-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 18px;
        }

        .admin-resource-actions button {
          border: 0;
          border-radius: 8px;
          padding: 10px 15px;
          font-weight: 700;
          cursor: pointer;
        }

        .admin-resource-actions button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .admin-resource-chat-btn {
          background: #087653;
          color: white;
        }

        .admin-resource-hide-btn {
          background: #64748b;
          color: white;
        }

        .admin-resource-chat-delete {
          background: #b7791f;
          color: white;
        }

        .admin-resource-request-delete {
          background: #dc2626;
          color: white;
        }

        .admin-resource-chat-note {
          color: #9a6700;
          font-size: 13px;
          margin-top: 12px;
        }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <span className="admin-ref-eyebrow">STUDENT SERVICES</span>
        <h1>Resource Requests</h1>
        <p>
          Review student requirements, update progress and communicate privately.
        </p>
      </div>

      {error && (
        <div className="notice error" role="alert">
          {error}
        </div>
      )}

      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        marginBottom: 16
      }}>
        <button className="btn" onClick={loadRequests}>
          Refresh Requests
        </button>
      </div>

      {!requests.length ? (
        <div className="panel">
          <p>No resource requests have been submitted yet.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          {requests.map(request => {
            const chatState = chatStates[request._id] || {};
            const busy = actionLoading === request._id;

            return (
              <div className="panel" key={request._id}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap"
                }}>
                  <div>
                    <span className="pill green">{request.requestType}</span>
                    <h3 style={{ marginTop: 12 }}>{request.title}</h3>
                    <p>
                      <b>Student:</b>{" "}
                      {request.student?.name || "Unknown student"}
                    </p>
                    <p>
                      <b>Email:</b>{" "}
                      {request.student?.email || "Not available"}
                    </p>
                    <p>
                      <b>Submitted:</b>{" "}
                      {request.createdAt
                        ? new Date(request.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>

                  <div>
                    <label>Status</label>
                    <select
                      value={request.status}
                      disabled={updatingId === request._id}
                      onChange={e =>
                        updateStatus(request._id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="rejected">Rejected</option>
                    </select>

                    {updatingId === request._id && (
                      <small>Updating...</small>
                    )}

                    <p>
                      <span className="pill yellow">
                        {statusLabel[request.status] || request.status}
                      </span>
                    </p>
                  </div>
                </div>

                <hr />

                <p><b>University:</b> {request.university}</p>
                <p><b>Program:</b> {request.program}</p>
                <p><b>Semester:</b> {request.semester || "Not specified"}</p>
                <p><b>Subject:</b> {request.subject}</p>
                <p><b>Topic:</b> {request.topic}</p>

                <div style={{ marginTop: 12 }}>
                  <b>Course Outline</b>
                  <p style={{ whiteSpace: "pre-wrap" }}>
                    {request.courseOutline || "Not provided"}
                  </p>
                </div>

                <div style={{ marginTop: 12 }}>
                  <b>Detailed Requirements</b>
                  <p style={{ whiteSpace: "pre-wrap" }}>
                    {request.requirements}
                  </p>
                </div>

                {request.publishedPaper && (
                  <p>
                    <b>Published Paper:</b>{" "}
                    {request.publishedPaper.title || "Published"}
                  </p>
                )}

                {chatState.chatDeleted ? (
                  <p className="admin-resource-chat-note">
                    This conversation has been deleted from your admin dashboard.
                  </p>
                ) : (
                  <div className="admin-resource-actions">
                    <button
                      className="admin-resource-chat-btn"
                      disabled={busy}
                      onClick={() => go(`resource-chat:${request._id}`)}
                    >
                      Open Private Chat
                    </button>

                    {chatState.hidden ? (
                      <button
                        className="admin-resource-hide-btn"
                        disabled={busy}
                        onClick={() => unhideChat(request._id)}
                      >
                        {busy ? "Please wait..." : "Unhide Chat"}
                      </button>
                    ) : (
                      <button
                        className="admin-resource-hide-btn"
                        disabled={busy}
                        onClick={() => hideChat(request._id)}
                      >
                        {busy ? "Please wait..." : "Hide Chat"}
                      </button>
                    )}

                    <button
                      className="admin-resource-chat-delete"
                      disabled={busy}
                      onClick={() => deleteChat(request._id)}
                    >
                      Delete Chat
                    </button>
                  </div>
                )}

                <div className="admin-resource-actions">
                  <button
                    className="admin-resource-request-delete"
                    disabled={busy}
                    onClick={() => deleteRequest(request._id)}
                  >
                    {busy ? "Please wait..." : "Delete Request"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
