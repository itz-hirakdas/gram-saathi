
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function MyComplaints({ resident }) {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [showAll, setShowAll] = useState(false);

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

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "Not available";

        return parsed.toLocaleString("en-IN", {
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
        };

        return labels[status] || "Unknown";
    }

    function getStatusIcon(status) {
        const icons = {
            open: "fa-clock",
            in_progress: "fa-spinner",
            resolved: "fa-circle-check",
        };

        return icons[status] || "fa-circle-info";
    }

    const visibleComplaints = showAll
        ? complaints
        : complaints.slice(0, 2);

    const openCount = complaints.filter(
        (item) => item.status === "open"
    ).length;

    const progressCount = complaints.filter(
        (item) => item.status === "in_progress"
    ).length;

    const resolvedCount = complaints.filter(
        (item) => item.status === "resolved"
    ).length;

    return (
        <section className="page-view active my-complaints-page">

            <style>{`
                .my-complaints-page {
                    width: 100%;
                    animation: complaintFadeIn .3s ease;
                }

                @keyframes complaintFadeIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .mc-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                    margin-bottom: 24px;
                }

                .mc-heading h2 {
                    font-size: 25px;
                    font-weight: 750;
                    color: #173b2b;
                    margin: 0 0 7px;
                }

                .mc-heading p {
                    color: #77847d;
                    font-size: 14px;
                    margin: 0;
                }

                .mc-refresh {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    padding: 11px 17px;
                    border: 1px solid #dce8df;
                    background: #fff;
                    color: #236b45;
                    border-radius: 10px;
                    font-weight: 650;
                    cursor: pointer;
                    transition: .2s;
                }

                .mc-refresh:hover {
                    background: #eff8f1;
                    border-color: #a9d1b5;
                }

                .mc-refresh:disabled {
                    opacity: .6;
                    cursor: wait;
                }

                .mc-summary {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 28px;
                }

                .mc-summary-card {
                    background: #fff;
                    border: 1px solid #e8eee9;
                    border-radius: 15px;
                    padding: 19px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    box-shadow: 0 3px 12px rgba(25, 55, 35, .035);
                    min-width: 0;
                }

                .mc-summary-icon {
                    width: 43px;
                    height: 43px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    font-size: 17px;
                }

                .mc-summary-icon.total {
                    background: #eaf2ff;
                    color: #3972c8;
                }

                .mc-summary-icon.open {
                    background: #fff5df;
                    color: #b17b16;
                }

                .mc-summary-icon.progress {
                    background: #eaf2ff;
                    color: #3972c8;
                }

                .mc-summary-icon.resolved {
                    background: #e7f7ed;
                    color: #21864a;
                }

                .mc-summary-info span {
                    display: block;
                    color: #78857d;
                    font-size: 12px;
                    font-weight: 600;
                    margin-bottom: 5px;
                }

                .mc-summary-info strong {
                    display: block;
                    font-size: 24px;
                    line-height: 1;
                    color: #1e3328;
                }

                .mc-list-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 15px;
                }

                .mc-list-heading h3 {
                    color: #263c30;
                    font-size: 18px;
                    margin: 0;
                    font-weight: 750;
                }

                .mc-list-heading span {
                    color: #849087;
                    font-size: 12px;
                }

                .mc-list {
                    display: grid;
                    gap: 14px;
                }

                .mc-card {
                    background: #fff;
                    border: 1px solid #e7eee9;
                    border-radius: 15px;
                    padding: 20px;
                    box-shadow: 0 3px 12px rgba(25, 55, 35, .035);
                    transition: border-color .2s, box-shadow .2s, transform .2s;
                }

                .mc-card:hover {
                    border-color: #b8d9c1;
                    box-shadow: 0 8px 22px rgba(25, 75, 45, .07);
                    transform: translateY(-2px);
                }

                .mc-card-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-bottom: 15px;
                }

                .mc-reference {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #76847a;
                    font-size: 12px;
                    font-weight: 600;
                    margin-bottom: 9px;
                }

                .mc-reference i {
                    color: #47835b;
                }

                .mc-card h4 {
                    margin: 0;
                    color: #243a2c;
                    font-size: 17px;
                    font-weight: 750;
                    overflow-wrap: anywhere;
                }

                .mc-status {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    padding: 7px 11px;
                    border-radius: 30px;
                    font-size: 11px;
                    font-weight: 750;
                    white-space: nowrap;
                }

                .mc-status.open {
                    color: #96650b;
                    background: #fff4dc;
                }

                .mc-status.in_progress {
                    color: #2864a9;
                    background: #eaf3ff;
                }

                .mc-status.resolved {
                    color: #217746;
                    background: #e6f6eb;
                }

                .mc-card-description {
                    color: #6f7e73;
                    font-size: 13px;
                    line-height: 1.7;
                    margin: 0 0 18px;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    overflow-wrap: anywhere;
                }

                .mc-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                    padding-top: 14px;
                    border-top: 1px solid #edf1ed;
                }

                .mc-date {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #879188;
                    font-size: 12px;
                }

                .mc-view-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    border: none;
                    background: #edf7ef;
                    color: #246b40;
                    padding: 10px 15px;
                    border-radius: 9px;
                    font-size: 12px;
                    font-weight: 750;
                    cursor: pointer;
                    transition: .2s;
                }

                .mc-view-btn:hover {
                    background: #246b40;
                    color: #fff;
                }

                .mc-show-all {
                    display: block;
                    margin: 19px auto 0;
                    padding: 10px 20px;
                    background: #fff;
                    color: #286b43;
                    border: 1px solid #cfe1d3;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .mc-show-all:hover {
                    background: #eff8f1;
                }

                .mc-state {
                    text-align: center;
                    padding: 55px 20px;
                    background: #fff;
                    border: 1px solid #e8eee9;
                    border-radius: 16px;
                }

                .mc-state-icon {
                    width: 65px;
                    height: 65px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0 auto 17px;
                    border-radius: 18px;
                    background: #edf6ef;
                    color: #43845a;
                    font-size: 25px;
                }

                .mc-state h3 {
                    color: #263b2d;
                    margin: 0 0 8px;
                    font-size: 18px;
                }

                .mc-state p {
                    color: #819087;
                    font-size: 13px;
                    line-height: 1.7;
                    max-width: 390px;
                    margin: 0 auto 17px;
                }

                .mc-state button {
                    border: none;
                    background: #267344;
                    color: #fff;
                    padding: 10px 17px;
                    border-radius: 9px;
                    cursor: pointer;
                    font-weight: 650;
                }

                .mc-spinner {
                    width: 35px;
                    height: 35px;
                    border: 3px solid #e2eee5;
                    border-top-color: #2d8650;
                    border-radius: 50%;
                    margin: 0 auto 15px;
                    animation: mcSpin .8s linear infinite;
                }

                @keyframes mcSpin {
                    to { transform: rotate(360deg); }
                }

                .mc-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 9999;
                    background: rgba(14, 31, 21, .58);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    overflow-y: auto;
                }

                .mc-modal {
                    background: #fff;
                    width: 100%;
                    max-width: 690px;
                    max-height: 90vh;
                    overflow-y: auto;
                    border-radius: 19px;
                    box-shadow: 0 22px 70px rgba(0, 0, 0, .2);
                    animation: mcModalIn .22s ease;
                }

                @keyframes mcModalIn {
                    from { opacity: 0; transform: translateY(12px) scale(.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .mc-modal-header {
                    padding: 23px 25px;
                    background: linear-gradient(120deg, #164d32, #28764a);
                    color: #fff;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 15px;
                }

                .mc-modal-header h3 {
                    font-size: 21px;
                    margin: 0 0 7px;
                    font-weight: 750;
                }

                .mc-modal-header p {
                    font-size: 12px;
                    margin: 0;
                    color: rgba(255,255,255,.8);
                }

                .mc-modal-header strong {
                    color: #fff;
                    letter-spacing: .3px;
                }

                .mc-close {
                    width: 34px;
                    height: 34px;
                    border: 1px solid rgba(255,255,255,.3);
                    background: rgba(255,255,255,.12);
                    color: #fff;
                    border-radius: 9px;
                    cursor: pointer;
                    font-size: 16px;
                    flex-shrink: 0;
                }

                .mc-modal-body {
                    padding: 24px;
                }

                .mc-detail-status {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                    padding: 15px 17px;
                    border: 1px solid #e8eee9;
                    background: #f8fbf8;
                    border-radius: 12px;
                    margin-bottom: 22px;
                }

                .mc-detail-status span {
                    color: #78867d;
                    font-size: 12px;
                    font-weight: 650;
                }

                .mc-detail-block {
                    margin-bottom: 21px;
                }

                .mc-detail-block:last-child {
                    margin-bottom: 0;
                }

                .mc-detail-label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #789080;
                    font-size: 11px;
                    font-weight: 750;
                    text-transform: uppercase;
                    letter-spacing: .7px;
                    margin-bottom: 9px;
                }

                .mc-detail-label i {
                    color: #398052;
                }

                .mc-detail-value {
                    color: #283c30;
                    font-size: 14px;
                    line-height: 1.75;
                    overflow-wrap: anywhere;
                }

                .mc-detail-subject {
                    font-size: 18px;
                    font-weight: 750;
                }

                .mc-description-box {
                    background: #f7faf7;
                    border: 1px solid #e8eee9;
                    border-radius: 12px;
                    padding: 16px;
                    color: #526358;
                    font-size: 13px;
                    line-height: 1.8;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                }

                .mc-admin-reply {
                    background: #edf7f0;
                    border: 1px solid #d8eadc;
                    border-radius: 12px;
                    padding: 17px;
                }

                .mc-admin-reply .mc-detail-label {
                    color: #286b43;
                }

                .mc-no-reply {
                    color: #829087;
                    font-size: 13px;
                    line-height: 1.7;
                }

                .mc-modal-footer {
                    padding: 16px 24px;
                    border-top: 1px solid #edf1ed;
                    display: flex;
                    justify-content: flex-end;
                }

                .mc-back-btn {
                    padding: 11px 19px;
                    border: none;
                    background: #246b40;
                    color: #fff;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .mc-back-btn:hover {
                    background: #174d2d;
                }

                @media (max-width: 850px) {
                    .mc-summary {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 520px) {
                    .mc-heading h2 {
                        font-size: 21px;
                    }

                    .mc-summary {
                        gap: 9px;
                    }

                    .mc-summary-card {
                        padding: 13px 10px;
                        gap: 9px;
                    }

                    .mc-summary-icon {
                        width: 35px;
                        height: 35px;
                        font-size: 14px;
                    }

                    .mc-summary-info span {
                        font-size: 10px;
                    }

                    .mc-summary-info strong {
                        font-size: 20px;
                    }

                    .mc-card {
                        padding: 15px;
                    }

                    .mc-modal-overlay {
                        padding: 10px;
                    }

                    .mc-modal {
                        max-height: 94vh;
                    }

                    .mc-modal-header,
                    .mc-modal-body {
                        padding: 18px;
                    }

                    .mc-modal-header h3 {
                        font-size: 18px;
                    }
                }
            `}</style>

            <div className="mc-heading">
                <div>
                    <h2>My Complaints</h2>
                    <p>
                        Track your complaints and view updates from the
                        Gram Saathi administration team.
                    </p>
                </div>

                <button
                    type="button"
                    className="mc-refresh"
                    onClick={loadComplaints}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate"></i>
                    Refresh
                </button>
            </div>

            <div className="mc-summary">
                <div className="mc-summary-card">
                    <div className="mc-summary-icon total">
                        <i className="fa-solid fa-clipboard-list"></i>
                    </div>
                    <div className="mc-summary-info">
                        <span>Total Complaints</span>
                        <strong>{complaints.length}</strong>
                    </div>
                </div>

                <div className="mc-summary-card">
                    <div className="mc-summary-icon open">
                        <i className="fa-solid fa-clock"></i>
                    </div>
                    <div className="mc-summary-info">
                        <span>Open</span>
                        <strong>{openCount}</strong>
                    </div>
                </div>

                <div className="mc-summary-card">
                    <div className="mc-summary-icon progress">
                        <i className="fa-solid fa-spinner"></i>
                    </div>
                    <div className="mc-summary-info">
                        <span>In Progress</span>
                        <strong>{progressCount}</strong>
                    </div>
                </div>

                <div className="mc-summary-card">
                    <div className="mc-summary-icon resolved">
                        <i className="fa-solid fa-circle-check"></i>
                    </div>
                    <div className="mc-summary-info">
                        <span>Resolved</span>
                        <strong>{resolvedCount}</strong>
                    </div>
                </div>
            </div>

            <div className="mc-list-heading">
                <h3>Your Submitted Complaints</h3>
                <span>{complaints.length} record(s)</span>
            </div>

            {loading ? (
                <div className="mc-state">
                    <div className="mc-spinner"></div>
                    <p>Loading your complaints...</p>
                </div>
            ) : error ? (
                <div className="mc-state">
                    <div className="mc-state-icon">
                        <i className="fa-solid fa-circle-exclamation"></i>
                    </div>
                    <h3>Unable to Load Complaints</h3>
                    <p>{error}</p>
                    <button type="button" onClick={loadComplaints}>
                        Try Again
                    </button>
                </div>
            ) : complaints.length === 0 ? (
                <div className="mc-state">
                    <div className="mc-state-icon">
                        <i className="fa-regular fa-folder-open"></i>
                    </div>
                    <h3>No Complaints Yet</h3>
                    <p>
                        You haven't submitted any complaints yet.
                        Once you submit a complaint, you can track its
                        status and administrator response here.
                    </p>
                </div>
            ) : (
                <>
                    <div className="mc-list">
                        {visibleComplaints.map((complaint) => (
                            <article className="mc-card" key={complaint.id}>
                                <div className="mc-card-top">
                                    <div>
                                        <div className="mc-reference">
                                            <i className="fa-solid fa-hashtag"></i>
                                            {complaint.tracking_id || "Pending"}
                                        </div>
                                        <h4>{complaint.subject}</h4>
                                    </div>

                                    <span
                                        className={`mc-status ${
                                            complaint.status || "open"
                                        }`}
                                    >
                                        <i
                                            className={`fa-solid ${getStatusIcon(
                                                complaint.status
                                            )}`}
                                        ></i>
                                        {getStatusLabel(complaint.status)}
                                    </span>
                                </div>

                                <p className="mc-card-description">
                                    {complaint.description}
                                </p>

                                <div className="mc-card-footer">
                                    <div className="mc-date">
                                        <i className="fa-regular fa-calendar"></i>
                                        {formatDate(complaint.created_at)}
                                    </div>

                                    <button
                                        type="button"
                                        className="mc-view-btn"
                                        onClick={() =>
                                            setSelectedComplaint(complaint)
                                        }
                                    >
                                        View Details
                                        <i className="fa-solid fa-arrow-right"></i>
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    {complaints.length > 2 && (
                        <button
                            type="button"
                            className="mc-show-all"
                            onClick={() => setShowAll((value) => !value)}
                        >
                            {showAll ? "Show Recent Complaints" : "View Full History"}
                            <i
                                className={`fa-solid ${
                                    showAll ? "fa-chevron-up" : "fa-chevron-down"
                                }`}
                                style={{ marginLeft: 9 }}
                            ></i>
                        </button>
                    )}
                </>
            )}

            {selectedComplaint && (
                <div
                    className="mc-modal-overlay"
                    onClick={() => setSelectedComplaint(null)}
                >
                    <div
                        className="mc-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="mc-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mc-modal-header">
                            <div>
                                <h3 id="mc-modal-title">Complaint Details</h3>
                                <p>
                                    Tracking ID:{" "}
                                    <strong>
                                        {selectedComplaint.tracking_id || "Pending"}
                                    </strong>
                                </p>
                            </div>

                            <button
                                type="button"
                                className="mc-close"
                                onClick={() => setSelectedComplaint(null)}
                                aria-label="Close complaint details"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <div className="mc-modal-body">
                            <div className="mc-detail-status">
                                <span>Current Complaint Status</span>

                                <span
                                    className={`mc-status ${
                                        selectedComplaint.status || "open"
                                    }`}
                                >
                                    <i
                                        className={`fa-solid ${getStatusIcon(
                                            selectedComplaint.status
                                        )}`}
                                    ></i>
                                    {getStatusLabel(selectedComplaint.status)}
                                </span>
                            </div>

                            <div className="mc-detail-block">
                                <div className="mc-detail-label">
                                    <i className="fa-solid fa-heading"></i>
                                    Complaint Subject
                                </div>
                                <div className="mc-detail-value mc-detail-subject">
                                    {selectedComplaint.subject}
                                </div>
                            </div>

                            <div className="mc-detail-block">
                                <div className="mc-detail-label">
                                    <i className="fa-regular fa-calendar"></i>
                                    Submitted On
                                </div>
                                <div className="mc-detail-value">
                                    {formatDate(selectedComplaint.created_at)}
                                </div>
                            </div>

                            <div className="mc-detail-block">
                                <div className="mc-detail-label">
                                    <i className="fa-solid fa-align-left"></i>
                                    Complaint Description
                                </div>
                                <div className="mc-description-box">
                                    {selectedComplaint.description ||
                                        "No description available."}
                                </div>
                            </div>

                            <div className="mc-detail-block mc-admin-reply">
                                <div className="mc-detail-label">
                                    <i className="fa-solid fa-comment-dots"></i>
                                    Administrator Response
                                </div>

                                {selectedComplaint.admin_reply ? (
                                    <div className="mc-detail-value">
                                        {selectedComplaint.admin_reply}
                                    </div>
                                ) : (
                                    <div className="mc-no-reply">
                                        Your complaint has been recorded.
                                        The administrator has not added a
                                        response yet. Please check again later.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mc-modal-footer">
                            <button
                                type="button"
                                className="mc-back-btn"
                                onClick={() => setSelectedComplaint(null)}
                            >
                                <i
                                    className="fa-solid fa-arrow-left"
                                    style={{ marginRight: 8 }}
                                ></i>
                                Back to Complaints
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default MyComplaints;
