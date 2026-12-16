
import React, { useState } from "react";
import { api } from "./api";

export default function ResourceRequestForm({ requestType, go, setNotice }) {
  const [form, setForm] = useState({
    title: "",
    university: "",
    program: "",
    semester: "",
    subject: "",
    topic: "",
    courseOutline: "",
    requirements: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (loading) return;

    setLoading(true);

    try {
      const result = await api("/resource-requests", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          requestType
        })
      });

      setNotice?.(result.message || "Request submitted successfully.");
      go("my-resource-requests");
    } catch (err) {
      setError(err.message || "Unable to submit your request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="resource-request-page">
      <style>{`
        .resource-request-page {
          max-width: 850px;
          margin: 30px auto;
          padding: 28px;
          background: #fff;
          border: 1px solid #e1eee7;
          border-radius: 18px;
          box-shadow: 0 12px 35px rgba(0,0,0,.06);
        }
        .resource-request-page h2 {
          color: #075c4e;
          margin: 0 0 8px;
        }
        .resource-request-page p {
          color: #64756d;
          line-height: 1.7;
        }
        .resource-request-form {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
          margin-top: 24px;
        }
        .resource-request-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .resource-request-field.full {
          grid-column: 1 / -1;
        }
        .resource-request-field label {
          color: #164d3b;
          font-weight: 700;
          font-size: 13px;
        }
        .resource-request-field input,
        .resource-request-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #d5e4dc;
          border-radius: 9px;
          font: inherit;
          outline: none;
        }
        .resource-request-field input:focus,
        .resource-request-field textarea:focus {
          border-color: #087653;
          box-shadow: 0 0 0 3px rgba(8,118,83,.09);
        }
        .resource-request-field textarea {
          min-height: 110px;
          resize: vertical;
        }
        .resource-request-actions {
          grid-column: 1 / -1;
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .resource-request-actions button {
          border: 0;
          border-radius: 9px;
          padding: 12px 20px;
          background: #087653;
          color: white;
          font-weight: 750;
          cursor: pointer;
        }
        .resource-request-actions button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }
        .resource-request-actions .back {
          background: #e9f2ed;
          color: #075c4e;
        }
        .resource-request-error {
          padding: 11px;
          background: #fff0f0;
          color: #b42318;
          border-radius: 8px;
          margin-top: 15px;
        }
        @media(max-width:600px) {
          .resource-request-page { margin: 15px; padding: 19px; }
          .resource-request-form { grid-template-columns: 1fr; }
          .resource-request-field.full { grid-column: auto; }
        }
      `}</style>

      <button
        type="button"
        onClick={() => go("home")}
        style={{
          border: 0,
          background: "transparent",
          color: "#087653",
          cursor: "pointer",
          marginBottom: 20
        }}
      >
        ← Back to Home
      </button>

      <h2>{requestType} Resource Request</h2>

      <p>
        Submit your academic requirements. The StudyHub admin team
        will review your request and communicate with you through
        your private request conversation.
      </p>

      <form className="resource-request-form" onSubmit={submit}>
        <div className="resource-request-field full">
          <label>Request Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="e.g. Semester 4 Database Management Notes"
            required
            maxLength={200}
          />
        </div>

        <div className="resource-request-field">
          <label>University *</label>
          <input
            name="university"
            value={form.university}
            onChange={updateField}
            placeholder="University name"
            required
          />
        </div>

        <div className="resource-request-field">
          <label>Program / Degree *</label>
          <input
            name="program"
            value={form.program}
            onChange={updateField}
            placeholder="e.g. BS Computer Science"
            required
          />
        </div>

        <div className="resource-request-field">
          <label>Semester</label>
          <input
            name="semester"
            value={form.semester}
            onChange={updateField}
            placeholder="e.g. 4th Semester"
          />
        </div>

        <div className="resource-request-field">
          <label>Subject *</label>
          <input
            name="subject"
            value={form.subject}
            onChange={updateField}
            placeholder="Subject name"
            required
          />
        </div>

        <div className="resource-request-field full">
          <label>Topic / Research Title *</label>
          <input
            name="topic"
            value={form.topic}
            onChange={updateField}
            placeholder="Enter your topic or research title"
            required
          />
        </div>

        <div className="resource-request-field full">
          <label>Course Outline</label>
          <textarea
            name="courseOutline"
            value={form.courseOutline}
            onChange={updateField}
            placeholder="Paste your course outline or syllabus here..."
          />
        </div>

        <div className="resource-request-field full">
          <label>Detailed Requirements *</label>
          <textarea
            name="requirements"
            value={form.requirements}
            onChange={updateField}
            placeholder="Explain exactly what material, chapters, format or research support you need..."
            required
            maxLength={10000}
          />
        </div>

        {error && (
          <div className="resource-request-error">
            {error}
          </div>
        )}

        <div className="resource-request-actions">
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
          </button>

          <button
            type="button"
            className="back"
            onClick={() => go("home")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
