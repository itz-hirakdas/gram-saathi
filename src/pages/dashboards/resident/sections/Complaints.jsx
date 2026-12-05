
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function Complaints({ resident }) {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");

    async function loadComplaints() {
        if (!resident?.id) return;

        setLoading(true);
        setError("");

        const { data, error } = await supabase
            .from("complaints")
            .select("id, tracking_id, subject, description, status, admin_reply, created_at")
            .eq("user_id", resident.id)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Complaints loading error:", error);
            setError("Unable to load complaints. Please try again.");
        } else {
            setComplaints(data || []);
        }

        setLoading(false);
    }

    useEffect(() => {
        loadComplaints();
    }, [resident?.id]);

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!resident?.id) {
            setError("Your account could not be identified. Please log in again.");
            return;
        }

        if (!subject.trim() || !description.trim()) {
            setError("Please enter both the complaint subject and description.");
            return;
        }

        if (subject.trim().length < 3 || description.trim().length < 10) {
            setError("Subject must contain at least 3 characters and description at least 10 characters.");
            return;
        }

        setSubmitting(true);

        const { data, error } = await supabase
            .from("complaints")
            .insert({
                user_id: resident.id,
                subject: subject.trim(),
                description: description.trim(),
                status: "open",
            })
            .select("tracking_id")
            .single();

        setSubmitting(false);

        if (error) {
            console.error("Complaint submission error:", error);
            setError("Unable to submit your complaint. Please try again.");
            return;
        }

        setSuccess(
            data?.tracking_id
                ? `Complaint submitted successfully. Your tracking ID is ${data.tracking_id}.`
                : "Complaint submitted successfully."
        );

        setSubject("");
        setDescription("");

        await loadComplaints();
    }

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    function statusLabel(status) {
        const labels = {
            open: "Open",
            in_progress: "In Progress",
            resolved: "Resolved",
            closed: "Closed",
        };

        return labels[status] || status;
    }

    function statusColor(status) {
        const colors = {
            open: "#b7791f",
            in_progress: "#2563eb",
            resolved: "#16803c",
            closed: "#64748b",
        };

        return colors[status] || "#64748b";
    }

    return (
        <section className="page-view active">
            <div className="content-panel">
                <h1>Complaints & Grievances</h1>
                <p>Register a complaint and track its progress.</p>

                <form onSubmit={handleSubmit} style={formStyle}>
                    <h2>Register a New Complaint</h2>

                    <label htmlFor="complaintSubject">Complaint Subject</label>
                    <input
                        id="complaintSubject"
                        type="text"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder="e.g. Street Light Not Working"
                        maxLength={150}
                        required
                    />

                    <label htmlFor="complaintDescription">Complaint Description</label>
                    <textarea
                        id="complaintDescription"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Describe your problem in detail..."
                        rows={5}
                        maxLength={3000}
                        required
                    />

                    {error && (
                        <p role="alert" style={{ color: "#dc2626" }}>{error}</p>
                    )}

                    {success && (
                        <p role="status" style={{ color: "#16803c" }}>{success}</p>
                    )}

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Submitting..." : "Submit Complaint"}
                    </button>
                </form>
            </div>

            <div className="content-panel" style={{ marginTop: "24px" }}>
                <h2>My Complaint History</h2>

                {loading ? (
                    <p>Loading your complaints...</p>
                ) : complaints.length === 0 ? (
                    <p>You haven't submitted any complaints yet.</p>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr>
                                    <th style={cellStyle}>Tracking ID</th>
                                    <th style={cellStyle}>Subject</th>
                                    <th style={cellStyle}>Date</th>
                                    <th style={cellStyle}>Status</th>
                                    <th style={cellStyle}>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {complaints.map((complaint) => (
                                    <tr key={complaint.id}>
                                        <td style={cellStyle}>
                                            {complaint.tracking_id || "Pending"}
                                        </td>
                                        <td style={cellStyle}>{complaint.subject}</td>
                                        <td style={cellStyle}>{formatDate(complaint.created_at)}</td>
                                        <td style={cellStyle}>
                                            <span style={{
                                                color: statusColor(complaint.status),
                                                fontWeight: 600,
                                            }}>
                                                {statusLabel(complaint.status)}
                                            </span>
                                        </td>
                                        <td style={cellStyle}>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedComplaint(complaint)}
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedComplaint && (
                <div
                    onClick={() => setSelectedComplaint(null)}
                    style={overlayStyle}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="complaint-details-title"
                        onClick={(event) => event.stopPropagation()}
                        style={modalStyle}
                    >
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}>
                            <h2 id="complaint-details-title">Complaint Details</h2>
                            <button
                                type="button"
                                onClick={() => setSelectedComplaint(null)}
                                aria-label="Close complaint details"
                            >
                                ✕
                            </button>
                        </div>

                        <p><strong>Tracking ID:</strong> {selectedComplaint.tracking_id || "Pending"}</p>
                        <p><strong>Subject:</strong> {selectedComplaint.subject}</p>
                        <p><strong>Date:</strong> {formatDate(selectedComplaint.created_at)}</p>

                        <p>
                            <strong>Status:</strong>{" "}
                            <span style={{
                                color: statusColor(selectedComplaint.status),
                                fontWeight: 700,
                            }}>
                                {statusLabel(selectedComplaint.status)}
                            </span>
                        </p>

                        <h3>Description</h3>
                        <p>{selectedComplaint.description}</p>

                        <h3>Administrator's Reply</h3>
                        <p>{selectedComplaint.admin_reply || "No reply from the administrator yet."}</p>
                    </div>
                </div>
            )}
        </section>
    );
}

const formStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "24px",
    maxWidth: "700px",
};

const cellStyle = {
    padding: "12px",
    borderBottom: "1px solid #e5e7eb",
    textAlign: "left",
};

const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.55)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
};

const modalStyle = {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    width: "100%",
    maxWidth: "600px",
    maxHeight: "85vh",
    overflowY: "auto",
};

export default Complaints;
