

import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export default function ResourceChat({
  requestId,
  go,
  isAdmin = false
}) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [hidden, setHidden] = useState(false);
  const [chatDeleted, setChatDeleted] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const backPage = isAdmin
    ? "resource-requests"
    : "my-resource-requests";

  const loadMessages = useCallback(async () => {
    try {
      const data = await api(`/messages/${requestId}`);

      setMessages(data.messages || []);
      setHidden(Boolean(data.hidden));
      setChatDeleted(Boolean(data.chatDeleted));
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load messages.");
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadMessages();

    const interval = setInterval(loadMessages, 5000);

    return () => clearInterval(interval);
  }, [loadMessages]);

  async function sendMessage(e) {
    e.preventDefault();

    const messageText = text.trim();

    if (!messageText || sending || hidden || chatDeleted) return;

    try {
      setSending(true);
      setError("");

      await api(`/messages/${requestId}`, {
        method: "POST",
        body: JSON.stringify({ text: messageText })
      });

      setText("");
      await loadMessages();
    } catch (err) {
      setError(err.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  async function hideConversation() {
    if (!isAdmin) return;

    if (!window.confirm("Hide this chat from your dashboard?")) return;

    try {
      setActionLoading(true);

      await api(`/messages/${requestId}/hide`, {
        method: "PATCH"
      });

      setHidden(true);
      setMessages([]);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to hide chat.");
    } finally {
      setActionLoading(false);
    }
  }

  async function unhideConversation() {
    if (!isAdmin) return;

    try {
      setActionLoading(true);

      await api(`/messages/${requestId}/unhide`, {
        method: "PATCH"
      });

      setHidden(false);
      await loadMessages();
    } catch (err) {
      setError(err.message || "Unable to restore chat.");
    } finally {
      setActionLoading(false);
    }
  }

  async function deleteConversation() {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      "Delete this chat from your admin dashboard? The student's chat will remain unchanged."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await api(`/messages/${requestId}/chat`, {
        method: "DELETE"
      });

      go(backPage);
    } catch (err) {
      setError(err.message || "Unable to delete chat.");
      setActionLoading(false);
    }
  }

  const styles = {
    page: {
      maxWidth: "850px",
      margin: "30px auto",
      padding: "20px",
      background: "#ffffff",
      borderRadius: "14px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.07)"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      borderBottom: "1px solid #e5e7eb",
      paddingBottom: "15px",
      marginBottom: "18px"
    },
    messages: {
      minHeight: "300px",
      maxHeight: "500px",
      overflowY: "auto",
      padding: "12px",
      background: "#f8fafc",
      borderRadius: "10px",
      display: "flex",
      flexDirection: "column",
      gap: "12px"
    },
    message: {
      maxWidth: "78%",
      padding: "12px 15px",
      borderRadius: "12px",
      overflowWrap: "anywhere"
    },
    form: {
      display: "flex",
      gap: "10px",
      marginTop: "15px"
    },
    input: {
      flex: 1,
      minWidth: 0,
      padding: "13px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      fontSize: "15px"
    },
    button: {
      padding: "11px 18px",
      border: "none",
      borderRadius: "8px",
      background: "#15803d",
      color: "#ffffff",
      cursor: "pointer",
      fontWeight: "600"
    },
    secondaryButton: {
      padding: "9px 13px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      background: "#ffffff",
      cursor: "pointer"
    },
    dangerButton: {
      padding: "9px 13px",
      border: "1px solid #dc2626",
      borderRadius: "8px",
      background: "#ffffff",
      color: "#dc2626",
      cursor: "pointer"
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: "0 0 5px", color: "#166534" }}>
            Resource Request Chat
          </h2>

          <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
            Communicate privately with the StudyHub team.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => go(backPage)}
          >
            Back
          </button>

          {isAdmin && !chatDeleted && (
            <>
              {hidden ? (
                <button
                  type="button"
                  style={styles.button}
                  disabled={actionLoading}
                  onClick={unhideConversation}
                >
                  {actionLoading ? "Please wait..." : "Unhide Chat"}
                </button>
              ) : (
                <button
                  type="button"
                  style={styles.secondaryButton}
                  disabled={actionLoading}
                  onClick={hideConversation}
                >
                  Hide Chat
                </button>
              )}

              <button
                type="button"
                style={styles.dangerButton}
                disabled={actionLoading}
                onClick={deleteConversation}
              >
                Delete Chat
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "10px",
            marginBottom: "12px",
            background: "#fef2f2",
            color: "#b91c1c",
            borderRadius: "8px"
          }}
        >
          {error}
        </div>
      )}

      {chatDeleted ? (
        <div style={{ ...styles.messages, justifyContent: "center" }}>
          <p style={{ textAlign: "center", color: "#64748b" }}>
            You deleted this chat from your account.
            The other participant's chat remains unchanged.
          </p>
        </div>
      ) : hidden ? (
        <div style={{ ...styles.messages, justifyContent: "center" }}>
          <p style={{ textAlign: "center", color: "#64748b" }}>
            This chat is hidden from your dashboard.
            {isAdmin
              ? " Click Unhide Chat to restore your messages."
              : " Please contact the StudyHub admin team to restore access."}
          </p>
        </div>
      ) : (
        <>
          <div style={styles.messages}>
            {loading ? (
              <p>Loading messages...</p>
            ) : messages.length === 0 ? (
              <p style={{ color: "#64748b", textAlign: "center" }}>
                No messages yet. Send a message to start the conversation.
              </p>
            ) : (
              messages.map(message => {
                const senderIsAdmin = message.senderRole === "admin";

                return (
                  <div
                    key={message._id}
                    style={{
                      ...styles.message,
                      alignSelf: senderIsAdmin ? "flex-start" : "flex-end",
                      background: senderIsAdmin ? "#e2e8f0" : "#dcfce7",
                      color: "#1f2937"
                    }}
                  >
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "700",
                        marginBottom: "5px",
                        color: senderIsAdmin ? "#475569" : "#166534"
                      }}
                    >
                      {senderIsAdmin ? "StudyHub Admin" : "You"}
                    </div>

                    <div style={{ whiteSpace: "pre-wrap" }}>
                      {message.text}
                    </div>

                    <div
                      style={{
                        fontSize: "11px",
                        color: "#64748b",
                        marginTop: "7px",
                        textAlign: "right"
                      }}
                    >
                      {message.createdAt
                        ? new Date(message.createdAt).toLocaleString()
                        : ""}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={sendMessage} style={styles.form}>
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Write your message..."
              maxLength={5000}
              style={styles.input}
            />

            <button
              type="submit"
              disabled={sending || !text.trim() || actionLoading}
              style={{
                ...styles.button,
                opacity: sending || !text.trim() || actionLoading ? 0.6 : 1
              }}
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
