
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function Applications({ resident }) {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedApplication, setSelectedApplication] = useState(null);

    useEffect(() => {
        if (!resident?.id) {
            setLoading(false);
            return;
        }

        async function loadApplications() {
            setLoading(true);
            setError("");

            const { data, error } = await supabase
                .from("applications")
                .select(`
                    id,
                    application_number,
                    service_name,
                    status,
                    applicant_name,
                    applicant_phone,
                    application_details,
                    admin_message,
                    status_updated_at,
                    created_at
                `)
                .eq("user_id", resident.id)
                .order("created_at", { ascending: false });

            if (error) {
                console.error("Applications loading error:", error);
                setError("Unable to load your applications. Please try again.");
            } else {
                setApplications(data || []);
            }

            setLoading(false);
        }

        loadApplications();
    }, [resident?.id]);

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    function getStatusLabel(status) {
        const labels = {
            pending: "Pending",
            approved: "Approved",
            rejected: "Rejected",
            under_review: "Under Review",
        };

        return labels[status] || status;
    }

    if (loading) {
        return (
            <section className="page-view active">
                <h1>My Applications</h1>
                <p>Loading your applications...</p>
            </section>
        );
    }

    return (
        <section className="page-view active">
            <div className="content-panel applications-panel">
                <h1>My Applications</h1>
                <p>
                    Track your submitted applications and their latest status.
                </p>

                {error && (
                    <p className="applications-error" role="alert">
                        {error}
                    </p>
                )}

                {!error && applications.length === 0 && (
                    <div className="applications-empty">
                        <h3>No applications yet</h3>
                        <p>Your submitted applications will appear here.</p>
                    </div>
                )}

                {applications.length > 0 && (
                    <div className="applications-table-wrapper">
                        <table className="applications-table">
                            <thead>
                                <tr>
                                    <th className="applications-cell">
                                        Application Number
                                    </th>
                                    <th className="applications-cell">Service</th>
                                    <th className="applications-cell">Date</th>
                                    <th className="applications-cell">Status</th>
                                    <th className="applications-cell">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {applications.map((application) => (
                                    <tr key={application.id}>
                                        <td className="applications-cell">
                                            {application.application_number}
                                        </td>

                                        <td className="applications-cell">
                                            {application.service_name}
                                        </td>

                                        <td className="applications-cell">
                                            {formatDate(application.created_at)}
                                        </td>

                                        <td className="applications-cell">
                                            <span
                                                className={`application-status status-${application.status}`}
                                            >
                                                {getStatusLabel(application.status)}
                                            </span>
                                        </td>

                                        <td className="applications-cell">
                                            <button
                                                type="button"
                                                className="application-view-button"
                                                onClick={() =>
                                                    setSelectedApplication(application)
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
                )}
            </div>

            {selectedApplication && (
                <div
                    className="application-modal-overlay"
                    onClick={() => setSelectedApplication(null)}
                >
                    <div
                        className="application-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="application-details-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="application-modal-header">
                            <h2 id="application-details-title">
                                Application Details
                            </h2>

                            <button
                                type="button"
                                className="application-modal-close"
                                onClick={() => setSelectedApplication(null)}
                                aria-label="Close application details"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="application-modal-details">
                            <p>
                                <strong>Application Number:</strong>{" "}
                                {selectedApplication.application_number}
                            </p>

                            <p>
                                <strong>Service:</strong>{" "}
                                {selectedApplication.service_name}
                            </p>

                            <p>
                                <strong>Applicant:</strong>{" "}
                                {selectedApplication.applicant_name}
                            </p>

                            <p>
                                <strong>Phone:</strong>{" "}
                                {selectedApplication.applicant_phone}
                            </p>

                            <p>
                                <strong>Submitted:</strong>{" "}
                                {formatDate(selectedApplication.created_at)}
                            </p>

                            <p>
                                <strong>Status:</strong>{" "}
                                <span
                                    className={`application-status status-${selectedApplication.status}`}
                                >
                                    {getStatusLabel(selectedApplication.status)}
                                </span>
                            </p>

                            <div className="application-detail-section">
                                <h3>Application Description</h3>
                                <p>
                                    {selectedApplication.application_details ||
                                        "No details provided."}
                                </p>
                            </div>

                            <div className="application-detail-section">
                                <h3>Administrator's Message</h3>
                                <p>
                                    {selectedApplication.admin_message ||
                                        "No message from the administrator yet."}
                                </p>
                            </div>

                            <p>
                                <strong>Last Updated:</strong>{" "}
                                {formatDate(selectedApplication.status_updated_at)}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default Applications;
