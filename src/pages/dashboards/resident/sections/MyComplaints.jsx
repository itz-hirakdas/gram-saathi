
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function MyComplaints({ resident }) {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const loadComplaints = useCallback(async () => {
        if (!resident?.id) {
            setComplaints([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const { data, error } = await supabase
                .from("complaints")
                .select(
                    "id, tracking_id, subject, description, status, admin_reply, created_at"
                )
                .eq("user_id", resident.id)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setComplaints(data || []);
        } catch (error) {
            console.error("Unable to load complaints:", error);
            setError("Unable to load your complaints. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [resident?.id]);

    useEffect(() => {
        loadComplaints();
    }, [loadComplaints]);

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function getStatusLabel(status) {
        const labels = {
            open: "Open",
            in_progress: "In Progress",
            resolved: "Resolved",
            closed: "Closed",
        };

        return labels[status] || status || "Unknown";
    }

    function getStatusIcon(status) {
        const icons = {
            open: "fa-clock",
            in_progress: "fa-spinner",
            resolved: "fa-circle-check",
            closed: "fa-lock",
        };

        return icons[status] || "fa-circle-info";
    }

    return (
        <section className="page-view active my-complaints-page">
            <div className="section-heading">
                <div>
                    <h2>My Complaints</h2>
                    <p>
                        Track your submitted complaints and review
                        administrator responses.
                    </p>
                </div>

                <button
                    type="button"
                    className="complaint-refresh-button"
                    onClick={loadComplaints}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate"></i>
                    Refresh
                </button>
            </div>

            <div className="complaint-summary">
                <div className="complaint-summary-item">
                    <span>Total Complaints</span>
                    <strong>{complaints.length}</strong>
                </div>

                <div className="complaint-summary-item">
                    <span>Open</span>
                    <strong>
                        {complaints.filter((item) => item.status === "open").length}
                    </strong>
                </div>

                <div className="complaint-summary-item">
                    <span>In Progress</span>
                    <strong>
                        {complaints.filter((item) => item.status === "in_progress").length}
                    </strong>
                </div>

                <div className="complaint-summary-item">
                    <span>Resolved</span>
                    <strong>
                        {complaints.filter((item) => item.status === "resolved").length}
                    </strong>
                </div>
            </div>

            {loading ? (
                <div className="complaints-state">
                    <div className="loading-spinner"></div>
                    <p>Loading your complaints...</p>
                </div>
            ) : error ? (
                <div className="complaints-state complaints-error">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <p>{error}</p>
                    <button type="button" onClick={loadComplaints}>
                        Try Again
                    </button>
                </div>
            ) : complaints.length === 0 ? (
                <div className="complaints-state complaints-empty">
                    <div className="complaints-empty-icon">
                        <i className="fa-regular fa-folder-open"></i>
                    </div>
                    <h3>No Complaints Yet</h3>
                    <p>
                        You have not submitted any complaints. Your submitted
                        complaints will appear here.
                    </p>
                </div>
            ) : (
                <div className="content-panel complaints-panel">
                    <div className="applications-table-wrapper">
                        <table className="applications-table complaints-table">
                            <thead>
                                <tr>
                                    <th>Tracking ID</th>
                                    <th>Subject</th>
                                    <th>Submitted On</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {complaints.map((complaint) => (
                                    <tr key={complaint.id}>
                                        <td className="applications-cell">
                                            <strong>
                                                {complaint.tracking_id || "Pending"}
                                            </strong>
                                        </td>

                                        <td className="applications-cell">
                                            {complaint.subject}
                                        </td>

                                        <td className="applications-cell">
                                            {formatDate(complaint.created_at)}
                                        </td>

                                        <td className="applications-cell">
                                            <span
                                                className={`complaint-status status-${complaint.status}`}
                                            >
                                                <i
                                                    className={`fa-solid ${getStatusIcon(
                                                        complaint.status
                                                    )}`}
                                                ></i>
                                                {getStatusLabel(complaint.status)}
                                            </span>
                                        </td>

                                        <td className="applications-cell">
                                            <button
                                                type="button"
                                                className="application-view-button"
                                                onClick={() =>
                                                    setSelectedComplaint(complaint)
                                                }
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {selectedComplaint && (
                <div
                    className="application-modal-overlay"
                    onClick={() => setSelectedComplaint(null)}
                >
                    <div
                        className="application-modal complaint-detail-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="complaintModalTitle"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="application-modal-header">
                            <div>
                                <h3 id="complaintModalTitle">Complaint Details</h3>
                                <p>
                                    Tracking ID:{" "}
                                    <strong>
                                        {selectedComplaint.tracking_id || "Pending"}
                                    </strong>
                                </p>
                            </div>

                            <button
                                type="button"
                                className="application-modal-close"
                                onClick={() => setSelectedComplaint(null)}
                                aria-label="Close complaint details"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <div className="application-modal-details">
                            <div className="application-detail-section">
                                <span>Complaint Subject</span>
                                <strong>{selectedComplaint.subject}</strong>
                            </div>

                            <div className="application-detail-section">
                                <span>Submitted On</span>
                                <strong>
                                    {formatDate(selectedComplaint.created_at)}
                                </strong>
                            </div>

                            <div className="application-detail-section">
                                <span>Current Status</span>
                                <strong>
                                    {getStatusLabel(selectedComplaint.status)}
                                </strong>
                            </div>

                            <div className="application-detail-section">
                                <span>Complaint Description</span>
                                <p>{selectedComplaint.description}</p>
                            </div>

                            <div className="application-detail-section complaint-admin-reply">
                                <span>Administrator Response</span>
                                <p>
                                    {selectedComplaint.admin_reply ||
                                        "No response has been added by the administrator yet."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default MyComplaints;
