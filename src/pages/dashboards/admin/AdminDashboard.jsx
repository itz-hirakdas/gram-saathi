
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import "./admin-dashboard.css";

const adminSections = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "residents", label: "Resident Management", icon: "♙" },
    { id: "locationRequests", label: "Location Change Requests", icon: "⌖" },
    { id: "officers", label: "Officer Management", icon: "♧" },
    { id: "applications", label: "Application Management", icon: "▤" },
    { id: "complaints", label: "Complaint Management", icon: "▣" },
    { id: "schemes", label: "Government Schemes", icon: "◈" },
    { id: "notices", label: "Notice Management", icon: "▧" },
    { id: "notifications", label: "Notifications", icon: "♢" },
    { id: "reports", label: "Reports & Analytics", icon: "▥" },
    { id: "profile", label: "Admin Profile", icon: "◎" },
    { id: "help", label: "Help & Support", icon: "?" },
];

const sectionDescriptions = {
    residents: "View registered resident accounts.",
    locationRequests: "Review resident location change requests.",
    officers: "View authorized officers.",
    applications: "Review submitted service applications.",
    complaints: "Review resident complaints.",
    schemes: "Manage government scheme information.",
    notices: "Manage portal notices.",
    notifications: "Manage portal notifications.",
    reports: "View administrative statistics.",
    profile: "View administrator account information.",
    help: "Get assistance with the administration portal.",
};

const officerRoles = [
    "gp_officer",
    "block_officer",
    "district_officer",
    "state_officer",
];

function getInitials(name = "Admin") {
    return name.trim().split(/\s+/).slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "").join("");
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function displayValue(value) {
    if (value === null || value === undefined || value === "") return "—";

    if (typeof value === "object") {
        return JSON.stringify(value, null, 2);
    }

    return String(value);
}

function StatusBadge({ status }) {
    const normalized = String(status || "unknown")
        .toLowerCase().replace(/\s+/g, "_");

    return (
        <span className={`gs-admin-status gs-admin-status-${normalized}`}>
            {String(status || "Unknown").replace(/_/g, " ")}
        </span>
    );
}

function DataTable({ columns, rows, emptyMessage, onView }) {
    if (!rows.length) {
        return <div className="gs-admin-empty">{emptyMessage}</div>;
    }

    return (
        <div className="gs-admin-table-wrap">
            <table className="gs-admin-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key}>{column.label}</th>
                        ))}
                        {onView && <th>Action</th>}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id}>
                            {columns.map((column) => (
                                <td key={column.key}>
                                    {column.render
                                        ? column.render(row)
                                        : displayValue(row[column.key])}
                                </td>
                            ))}
                            {onView && (
                                <td>
                                    <button
                                        type="button"
                                        className="gs-admin-view-btn"
                                        onClick={() => onView(row)}
                                    >
                                        View details
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function DetailPanel({
    title,
    record,
    fields,
    onClose,
    actionType,
    onSave,
}) {
    const [newStatus, setNewStatus] = useState(
        record?.status || (actionType === "complaint" ? "open" : "pending")
    );
    const [message, setMessage] = useState(
        actionType === "application"
            ? record?.admin_message || ""
            : record?.admin_reply || ""
    );
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [statusChanged, setStatusChanged] = useState(false);

    if (!record) return null;

    const statusOptions = actionType === "complaint"
        ? [
            { value: "open", label: "Open" },
            { value: "in_progress", label: "In Progress" },
            { value: "resolved", label: "Resolved" },
        ]
        : [
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
        ];

    const handleSave = async () => {
        setSaveError("");

        if (
            actionType === "application" &&
            newStatus === "rejected" &&
            !message.trim()
        ) {
            setSaveError("Please provide a reason before rejecting an application.");
            return;
        }

        const originalMessage = actionType === "application"
            ? record.admin_message || ""
            : record.admin_reply || "";

        const finalStatus =
            actionType === "complaint" &&
            !["open", "in_progress", "resolved"].includes(record.status) &&
            !statusChanged
                ? record.status
                : newStatus;

        if (
            finalStatus === record.status &&
            message.trim() === originalMessage
        ) {
            setSaveError("No changes have been made.");
            return;
        }

        if (!window.confirm("Are you sure you want to save these changes?")) {
            return;
        }

        setSaving(true);

        try {
            await onSave({
                record,
                status: finalStatus,
                message: message.trim(),
            });
        } catch (err) {
            setSaveError(err?.message || "Unable to save changes.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="gs-admin-detail-overlay" onClick={onClose}>
            <section
                className="gs-admin-detail-panel"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="gs-admin-detail-header">
                    <div>
                        <span className="gs-admin-eyebrow">
                            RECORD DETAILS
                        </span>
                        <h2>{title}</h2>
                    </div>

                    <button
                        type="button"
                        className="gs-admin-close-btn"
                        onClick={onClose}
                        aria-label="Close details"
                    >
                        ×
                    </button>
                </div>

                <div className="gs-admin-detail-body">
                    {fields.map((field) => (
                        <div
                            className="gs-admin-detail-item"
                            key={field.label}
                        >
                            <span>{field.label}</span>

                            {field.key === "status" ? (
                                <StatusBadge status={record[field.key]} />
                            ) : (
                                <strong>
                                    {displayValue(
                                        field.value !== undefined
                                            ? field.value
                                            : record[field.key]
                                    )}
                                </strong>
                            )}
                        </div>
                    ))}
                </div>

                {actionType && (
                    <div style={{
                        marginTop: "24px",
                        padding: "20px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                    }}>
                        <h3 style={{ marginTop: 0 }}>
                            {actionType === "application"
                                ? "Application Action"
                                : "Update Complaint"}
                        </h3>

                        <label
                            htmlFor="admin-record-status"
                            style={{ display: "block", marginBottom: "8px" }}
                        >
                            Update Status
                        </label>

                        <select
                            id="admin-record-status"
                            value={newStatus}
                            onChange={(event) => {
                                setNewStatus(event.target.value);
                                setStatusChanged(true);
                            }}
                            style={{
                                width: "100%",
                                padding: "12px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                marginBottom: "16px",
                                background: "#fff",
                            }}
                        >
                            {statusOptions.map((option) => (
                                <option
                                    value={option.value}
                                    key={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        {actionType === "complaint" &&
                            !["open", "in_progress", "resolved"].includes(record.status) && (
                                <p style={{ color: "#92400e", fontSize: "13px" }}>
                                    This record has a legacy status. It will remain
                                    unchanged unless you select a new status.
                                </p>
                            )}

                        <label
                            htmlFor="admin-record-message"
                            style={{ display: "block", marginBottom: "8px" }}
                        >
                            {actionType === "application"
                                ? "Message to Resident"
                                : "Reply to Resident"}
                        </label>

                        <textarea
                            id="admin-record-message"
                            rows={5}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            placeholder={
                                actionType === "application"
                                    ? "Enter an update, instructions, or rejection reason..."
                                    : "Write an update or response for the resident..."
                            }
                            style={{
                                width: "100%",
                                boxSizing: "border-box",
                                padding: "12px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "8px",
                                resize: "vertical",
                                font: "inherit",
                            }}
                        />

                        <p style={{
                            fontSize: "12px",
                            color: "#64748b",
                            marginTop: "6px",
                        }}>
                            This message will be visible to the resident.
                        </p>

                        {saveError && (
                            <p style={{ color: "#dc2626", fontSize: "13px" }}>
                                {saveError}
                            </p>
                        )}

                        <button
                            type="button"
                            className="gs-admin-primary-btn"
                            onClick={handleSave}
                            disabled={saving}
                            style={{ marginTop: "12px" }}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    className="gs-admin-secondary-btn"
                    onClick={onClose}
                    style={{ marginTop: "16px" }}
                >
                    Close
                </button>
            </section>
        </div>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [residents, setResidents] = useState([]);
    const [applications, setApplications] = useState([]);
    const [complaints, setComplaints] = useState([]);

    const [activeSection, setActiveSection] = useState("dashboard");
    const [loading, setLoading] = useState(true);
    const [dataLoading, setDataLoading] = useState(false);
    const [error, setError] = useState("");
    const [sectionErrors, setSectionErrors] = useState({});
    const [signingOut, setSigningOut] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [retryKey, setRetryKey] = useState(0);

    const loadAdminDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError) throw sessionError;

            if (!session) {
                navigate("/login", { replace: true });
                return;
            }

            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();

            if (userError) throw userError;

            if (!user) {
                navigate("/login", { replace: true });
                return;
            }

            const { data: adminProfile, error: profileError } =
                await supabase
                    .from("profiles")
                    .select("id, full_name, email, phone, role")
                    .eq("id", user.id)
                    .maybeSingle();

            if (profileError) throw profileError;

            if (!adminProfile || adminProfile.role !== "admin") {
                await supabase.auth.signOut();
                navigate("/login", { replace: true });
                return;
            }

            const verifiedProfile = {
                ...adminProfile,
                email: adminProfile.email || user.email || "",
            };

            setProfile(verifiedProfile);

            await loadManagementData();
        } catch (err) {
            console.error("Admin dashboard error:", err);
            setError(err?.message || "Unable to load the admin dashboard.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    const loadManagementData = async () => {
        setDataLoading(true);
        setSectionErrors({});

        const tasks = [
            {
                name: "residents",
                request: () => supabase
                    .from("profiles")
                    .select("id, full_name, email, phone, role, created_at")
                    .order("created_at", { ascending: false }),
            },
            {
                name: "applications",
                request: () => supabase
                    .from("applications")
                    .select(`
                        id,
                        user_id,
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
                    .order("created_at", { ascending: false }),
            },
            {
                name: "complaints",
                request: () => supabase
                    .from("complaints")
                    .select(`
                        id,
                        tracking_id,
                        user_id,
                        subject,
                        description,
                        status,
                        admin_reply,
                        created_at
                    `)
                    .order("created_at", { ascending: false }),
            },
        ];

        const results = await Promise.allSettled(
            tasks.map((task) => task.request())
        );

        const nextErrors = {};

        results.forEach((result, index) => {
            const section = tasks[index].name;

            if (result.status === "rejected") {
                nextErrors[section] = result.reason?.message ||
                    "Unable to load this section.";
                return;
            }

            const { data, error: queryError } = result.value;

            if (queryError) {
                nextErrors[section] = queryError.message;
                return;
            }

            if (section === "residents") setResidents(data || []);
            if (section === "applications") setApplications(data || []);
            if (section === "complaints") setComplaints(data || []);
        });

        setSectionErrors(nextErrors);
        setDataLoading(false);
    };

    useEffect(() => {
        loadAdminDashboard();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") {
                navigate("/login", { replace: true });
            }
        });

        return () => subscription.unsubscribe();
    }, [loadAdminDashboard, retryKey]);

    useEffect(() => {
        setSearch("");
        setStatusFilter("all");
        setSelectedRecord(null);
    }, [activeSection]);

    const handleLogout = async () => {
        setSigningOut(true);

        const { error: logoutError } = await supabase.auth.signOut();

        if (logoutError) {
            setError(logoutError.message);
            setSigningOut(false);
            return;
        }

        navigate("/login", { replace: true });
    };

    const saveApplicationChanges = async ({ record, status, message }) => {
        const { error: updateError } = await supabase
            .from("applications")
            .update({
                status,
                admin_message: message || null,
                status_updated_at: new Date().toISOString(),
            })
            .eq("id", record.id);

        if (updateError) throw updateError;

        setApplications((current) =>
            current.map((item) =>
                item.id === record.id
                    ? {
                        ...item,
                        status,
                        admin_message: message || null,
                        status_updated_at: new Date().toISOString(),
                    }
                    : item
            )
        );

        // Create a notification for the resident.
        const notificationMessage =
            `Your application ${record.application_number || ""} has been updated. ` +
            `New status: ${status.replace(/_/g, " ")}.` +
            (message ? ` Message from administrator: ${message}` : "");

        const { error: notificationError } = await supabase
            .from("notifications")
            .insert({
                user_id: record.user_id,
                title: "Application Updated",
                message: notificationMessage,
                is_read: false,
            });

        setSelectedRecord(null);

        if (notificationError) {
            window.alert(
                "Application updated, but the resident notification could not be sent: " +
                notificationError.message
            );
        } else {
            window.alert("Application updated and resident notified successfully.");
        }
    };

    const saveComplaintChanges = async ({ record, status, message }) => {
        const { error: updateError } = await supabase
            .from("complaints")
            .update({
                status,
                admin_reply: message || null,
            })
            .eq("id", record.id);

        if (updateError) throw updateError;

        setComplaints((current) =>
            current.map((item) =>
                item.id === record.id
                    ? {
                        ...item,
                        status,
                        admin_reply: message || null,
                    }
                    : item
            )
        );

        setSelectedRecord(null);

        // Use the existing Supabase Edge Function for complaint email updates.
        const { data: emailData, error: emailError } =
            await supabase.functions.invoke("send-complaint-update", {
                body: {
                    complaint_id: record.id,
                },
            });

        if (emailError || emailData?.error) {
            console.error("Complaint email notification error:", emailError || emailData.error);

            window.alert(
                "Complaint updated successfully, but the email notification could not be sent."
            );
        } else {
            window.alert("Complaint updated successfully.");
        }
    };

    const adminName = profile?.full_name || "Administrator";
    const initials = getInitials(adminName);

    const residentAccounts = residents.filter(
        (person) => person.role === "resident"
    );

    const officerAccounts = residents.filter(
        (person) => officerRoles.includes(person.role)
    );

    const pendingApplications = applications.filter(
        (item) => item.status === "pending"
    ).length;

    const openComplaints = complaints.filter(
        (item) => ["open", "in_progress"].includes(item.status)
    ).length;

    const residentName = (userId) => {
        const resident = residents.find((person) => person.id === userId);
        return resident?.full_name || "Unknown resident";
    };

    const filteredApplications = applications.filter((item) => {
        const term = search.toLowerCase();

        const matchesSearch =
            (item.application_number || "").toLowerCase().includes(term) ||
            (item.service_name || "").toLowerCase().includes(term) ||
            (item.applicant_name || "").toLowerCase().includes(term);

        return matchesSearch &&
            (statusFilter === "all" || item.status === statusFilter);
    });

    const filteredComplaints = complaints.filter((item) => {
        const term = search.toLowerCase();

        const matchesSearch =
            (item.tracking_id || "").toLowerCase().includes(term) ||
            (item.subject || "").toLowerCase().includes(term) ||
            (item.description || "").toLowerCase().includes(term) ||
            residentName(item.user_id).toLowerCase().includes(term);

        return matchesSearch &&
            (statusFilter === "all" || item.status === statusFilter);
    });

    const filteredResidents = residentAccounts.filter((person) => {
        const term = search.toLowerCase();

        return (
            (person.full_name || "").toLowerCase().includes(term) ||
            (person.email || "").toLowerCase().includes(term) ||
            (person.phone || "").toLowerCase().includes(term)
        );
    });

    const openApplication = (item) => {
        const resident = residents.find(
            (person) => person.id === item.user_id
        );

        setSelectedRecord({
            title: "Application Details",
            type: "application",
            record: item,
            fields: [
                { label: "Application Number", key: "application_number" },
                { label: "Applicant Name", key: "applicant_name" },
                { label: "Applicant Phone", key: "applicant_phone" },
                {
                    label: "Registered Email",
                    value: resident?.email || "Not available",
                },
                { label: "Service", key: "service_name" },
                { label: "Status", key: "status" },
                { label: "Submitted On", value: formatDate(item.created_at) },
                { label: "Application Details", key: "application_details" },
                { label: "Admin Message", key: "admin_message" },
                { label: "Last Status Update", value: formatDate(item.status_updated_at) },
                { label: "Resident Account", key: "user_id" },
            ],
        });
    };

    const openComplaint = (item) => {
        const resident = residents.find(
            (person) => person.id === item.user_id
        );

        setSelectedRecord({
            title: "Complaint Details",
            type: "complaint",
            record: item,
            fields: [
                { label: "Tracking ID", key: "tracking_id" },
                { label: "Resident", value: residentName(item.user_id) },
                {
                    label: "Registered Email",
                    value: resident?.email || "Not available",
                },
                { label: "Subject", key: "subject" },
                { label: "Description", key: "description" },
                { label: "Status", key: "status" },
                { label: "Submitted On", value: formatDate(item.created_at) },
                { label: "Admin Reply", key: "admin_reply" },
                { label: "Resident Account", key: "user_id" },
            ],
        });
    };

    if (loading) {
        return (
            <div className="gs-admin-loading">
                <div className="gs-admin-spinner" />
                <h2>Verifying administrator access</h2>
                <p>Loading your administration portal...</p>
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="gs-admin-loading">
                <div className="gs-admin-error-card">
                    <h2>Unable to open Admin Dashboard</h2>
                    <p>{error}</p>
                    <button
                        className="gs-admin-primary-btn"
                        onClick={() => setRetryKey((value) => value + 1)}
                    >
                        Try Again
                    </button>
                    <button
                        className="gs-admin-text-btn"
                        onClick={() => navigate("/login")}
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    const currentSection = adminSections.find(
        (section) => section.id === activeSection
    );

    const sectionError = (
        <div className="gs-admin-data-error">
            <strong>Unable to load this data</strong>
            <p>{sectionErrors[activeSection]}</p>
            <small>
                Check the Supabase table permissions and Row Level Security
                policies. Do not disable RLS.
            </small>
        </div>
    );

    const searchBar = (placeholder) => (
        <input
            className="gs-admin-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={placeholder}
        />
    );

    const statusSelect = (options) => (
        <select
            className="gs-admin-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
        >
            <option value="all">All statuses</option>
            {options.map((option) => (
                <option value={option} key={option}>
                    {option.replace(/_/g, " ")}
                </option>
            ))}
        </select>
    );

    return (
        <div className="gs-admin-dashboard">
            <aside className="gs-admin-sidebar">
                <div className="gs-admin-brand">
                    <h2>Gram Saathi</h2>
                    <span>ADMINISTRATION PORTAL</span>
                </div>

                <nav className="gs-admin-navigation">
                    <p className="gs-admin-nav-heading">MAIN MENU</p>

                    {adminSections.map((section) => (
                        <button
                            key={section.id}
                            type="button"
                            className={`gs-admin-nav-link ${
                                activeSection === section.id ? "active" : ""
                            }`}
                            onClick={() => setActiveSection(section.id)}
                        >
                            <span className="gs-admin-nav-icon">
                                {section.icon}
                            </span>
                            <span>{section.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="gs-admin-sidebar-bottom">
                    <div className="gs-admin-user">
                        <div className="gs-admin-avatar">{initials}</div>
                        <div className="gs-admin-user-details">
                            <strong>{adminName}</strong>
                            <small>Administrator</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="gs-admin-logout"
                        onClick={handleLogout}
                        disabled={signingOut}
                    >
                        ↪ {signingOut ? "Signing out..." : "Logout"}
                    </button>
                </div>
            </aside>

            <main className="gs-admin-main">
                <header className="gs-admin-header">
                    <div>
                        <h2>{currentSection?.label || "Dashboard"}</h2>
                        <p>Gram Saathi · Administration</p>
                    </div>

                    <div className="gs-admin-header-profile">
                        <div className="gs-admin-avatar">{initials}</div>
                        <div>
                            <strong>{adminName}</strong>
                            <small>Administrator</small>
                        </div>
                    </div>
                </header>

                <div className="gs-admin-content">
                    {error && profile && (
                        <div className="gs-admin-alert">{error}</div>
                    )}

                    {dataLoading && (
                        <div className="gs-admin-loading-inline">
                            <div className="gs-admin-spinner small" />
                            Loading database records...
                        </div>
                    )}

                    {activeSection === "dashboard" && (
                        <>
                            <section className="gs-admin-welcome">
                                <div>
                                    <span className="gs-admin-eyebrow">
                                        ADMINISTRATION OVERVIEW
                                    </span>
                                    <h1>Welcome, {adminName}</h1>
                                    <p>
                                        Monitor Gram Saathi platform activity
                                        and manage submitted records.
                                    </p>
                                </div>
                                <div className="gs-admin-welcome-symbol">GS</div>
                            </section>

                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Platform Overview</h2>
                                    <p>Live records retrieved from Supabase.</p>
                                </div>
                                <button
                                    className="gs-admin-refresh-btn"
                                    onClick={loadManagementData}
                                    disabled={dataLoading}
                                >
                                    ↻ Refresh data
                                </button>
                            </div>

                            <div className="gs-admin-stats-grid">
                                {[
                                    ["Total Residents", residentAccounts.length, "♙"],
                                    ["Total Officers", officerAccounts.length, "♧"],
                                    ["Applications", applications.length, "▤"],
                                    ["Complaints", complaints.length, "▣"],
                                ].map(([label, value, icon]) => (
                                    <div className="gs-admin-stat-card" key={label}>
                                        <div className="gs-admin-stat-icon">{icon}</div>
                                        <div>
                                            <p>{label}</p>
                                            <h3>{value}</h3>
                                            <small>Database records</small>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="gs-admin-summary-grid">
                                <div className="gs-admin-summary-card">
                                    <span>Pending applications</span>
                                    <strong>{pendingApplications}</strong>
                                </div>
                                <div className="gs-admin-summary-card">
                                    <span>Open complaints</span>
                                    <strong>{openComplaints}</strong>
                                </div>
                            </div>

                            {(Object.keys(sectionErrors).length > 0) && (
                                <div className="gs-admin-data-error">
                                    <strong>Some database sections could not load</strong>
                                    {Object.entries(sectionErrors).map(([key, message]) => (
                                        <p key={key}>
                                            <b>{key}:</b> {message}
                                        </p>
                                    ))}
                                </div>
                            )}

                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Recent Applications</h2>
                                    <p>Latest submitted service applications.</p>
                                </div>
                                <button
                                    className="gs-admin-text-btn"
                                    onClick={() => setActiveSection("applications")}
                                >
                                    View all →
                                </button>
                            </div>

                            <DataTable
                                columns={[
                                    { key: "application_number", label: "Application No." },
                                    { key: "applicant_name", label: "Applicant" },
                                    { key: "service_name", label: "Service" },
                                    { key: "created_at", label: "Date", render: (row) => formatDate(row.created_at) },
                                    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                                ]}
                                rows={applications.slice(0, 2)}
                                emptyMessage={
                                    sectionErrors.applications ||
                                    "No applications have been submitted yet."
                                }
                                onView={openApplication}
                            />

                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Recent Complaints</h2>
                                    <p>Latest complaints submitted by residents.</p>
                                </div>
                                <button
                                    className="gs-admin-text-btn"
                                    onClick={() => setActiveSection("complaints")}
                                >
                                    View all →
                                </button>
                            </div>

                            <DataTable
                                columns={[
                                    { key: "tracking_id", label: "Tracking ID" },
                                    { key: "subject", label: "Subject" },
                                    { key: "created_at", label: "Date", render: (row) => formatDate(row.created_at) },
                                    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                                ]}
                                rows={complaints.slice(0, 2)}
                                emptyMessage={
                                    sectionErrors.complaints ||
                                    "No complaints have been submitted yet."
                                }
                                onView={openComplaint}
                            />
                        </>
                    )}

                    {activeSection === "applications" && (
                        <section className="gs-admin-data-section">
                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Application Records</h2>
                                    <p>
                                        {applications.length} application(s) found.
                                        {` ${pendingApplications} pending.`}
                                    </p>
                                </div>
                                <button
                                    className="gs-admin-refresh-btn"
                                    onClick={loadManagementData}
                                    disabled={dataLoading}
                                >
                                    ↻ Refresh
                                </button>
                            </div>

                            <div className="gs-admin-toolbar">
                                {searchBar("Search application number, applicant or service...")}
                                {statusSelect(["pending", "approved", "rejected"])}
                            </div>

                            {sectionErrors.applications ? sectionError : (
                                <DataTable
                                    columns={[
                                        { key: "application_number", label: "Application No." },
                                        { key: "applicant_name", label: "Applicant" },
                                        { key: "service_name", label: "Service" },
                                        { key: "created_at", label: "Submitted", render: (row) => formatDate(row.created_at) },
                                        { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                                    ]}
                                    rows={filteredApplications}
                                    emptyMessage="No matching applications found."
                                    onView={openApplication}
                                />
                            )}
                        </section>
                    )}

                    {activeSection === "complaints" && (
                        <section className="gs-admin-data-section">
                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Complaint Records</h2>
                                    <p>
                                        {complaints.length} complaint(s) found.
                                        {` ${openComplaints} currently open or in progress.`}
                                    </p>
                                </div>
                                <button
                                    className="gs-admin-refresh-btn"
                                    onClick={loadManagementData}
                                    disabled={dataLoading}
                                >
                                    ↻ Refresh
                                </button>
                            </div>

                            <div className="gs-admin-toolbar">
                                {searchBar("Search tracking ID, subject or resident...")}
                                {statusSelect(["open", "in_progress", "resolved"])}
                            </div>

                            {sectionErrors.complaints ? sectionError : (
                                <DataTable
                                    columns={[
                                        { key: "tracking_id", label: "Tracking ID" },
                                        { key: "subject", label: "Subject" },
                                        { key: "user_id", label: "Resident", render: (row) => residentName(row.user_id) },
                                        { key: "created_at", label: "Submitted", render: (row) => formatDate(row.created_at) },
                                        { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                                    ]}
                                    rows={filteredComplaints}
                                    emptyMessage="No matching complaints found."
                                    onView={openComplaint}
                                />
                            )}
                        </section>
                    )}

                    {activeSection === "residents" && (
                        <section className="gs-admin-data-section">
                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Registered Residents</h2>
                                    <p>{residentAccounts.length} resident account(s).</p>
                                </div>
                                <button
                                    className="gs-admin-refresh-btn"
                                    onClick={loadManagementData}
                                    disabled={dataLoading}
                                >
                                    ↻ Refresh
                                </button>
                            </div>

                            {searchBar("Search resident name, email or phone...")}

                            {sectionErrors.residents ? sectionError : (
                                <DataTable
                                    columns={[
                                        { key: "full_name", label: "Full Name" },
                                        { key: "email", label: "Email" },
                                        { key: "phone", label: "Phone" },
                                        { key: "created_at", label: "Registered", render: (row) => formatDate(row.created_at) },
                                    ]}
                                    rows={filteredResidents}
                                    emptyMessage="No matching resident accounts found."
                                />
                            )}
                        </section>
                    )}

                    {activeSection === "officers" && (
                        <section className="gs-admin-data-section">
                            <div className="gs-admin-section-heading">
                                <div>
                                    <h2>Registered Officers</h2>
                                    <p>{officerAccounts.length} officer account(s).</p>
                                </div>
                            </div>

                            {sectionErrors.residents ? sectionError : (
                                <DataTable
                                    columns={[
                                        { key: "full_name", label: "Officer Name" },
                                        { key: "email", label: "Email" },
                                        { key: "phone", label: "Phone" },
                                        { key: "role", label: "Role", render: (row) => row.role?.replace(/_/g, " ") },
                                    ]}
                                    rows={officerAccounts}
                                    emptyMessage="No officer accounts found."
                                />
                            )}
                        </section>
                    )}

                    {activeSection !== "dashboard" &&
                        !["applications", "complaints", "residents", "officers"].includes(activeSection) && (
                            <section className="gs-admin-placeholder">
                                <div className="gs-admin-placeholder-icon">
                                    {currentSection?.icon}
                                </div>
                                <span className="gs-admin-eyebrow">ADMINISTRATION</span>
                                <h1>{currentSection?.label}</h1>
                                <p>{sectionDescriptions[activeSection] || "Manage this section."}</p>

                                {activeSection === "profile" && (
                                    <div className="gs-admin-profile-details">
                                        <div><span>Full Name</span><strong>{adminName}</strong></div>
                                        <div><span>Email</span><strong>{profile.email || "—"}</strong></div>
                                        <div><span>Phone</span><strong>{profile.phone || "—"}</strong></div>
                                        <div><span>Role</span><strong>Administrator</strong></div>
                                        <div><span>Account ID</span><strong>{profile.id}</strong></div>
                                    </div>
                                )}

                                {activeSection === "help" && (
                                    <div className="gs-admin-help-card">
                                        <strong>Administrator Support</strong>
                                        <p>For technical assistance, contact the Gram Saathi support team.</p>
                                        <a href="mailto:support@gram-saathi-wb.online">
                                            support@gram-saathi-wb.online
                                        </a>
                                    </div>
                                )}

                                <div className="gs-admin-coming-soon">
                                    <strong>Further integration pending</strong>
                                    <span>
                                        This section has not been connected to its
                                        management functions yet.
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    className="gs-admin-secondary-btn"
                                    onClick={() => setActiveSection("dashboard")}
                                >
                                    ← Back to Dashboard
                                </button>
                            </section>
                        )}
                </div>

                <footer className="gs-admin-footer">
                    <span>© 2026 Gram Saathi. All rights reserved.</span>
                    <span>Administrator Portal</span>
                </footer>
            </main>

            {selectedRecord && (
                <DetailPanel
                    title={selectedRecord.title}
                    record={selectedRecord.record}
                    fields={selectedRecord.fields}
                    actionType={selectedRecord.type}
                    onSave={
                        selectedRecord.type === "application"
                            ? saveApplicationChanges
                            : saveComplaintChanges
                    }
                    onClose={() => setSelectedRecord(null)}
                />
            )}
        </div>
    );
}
