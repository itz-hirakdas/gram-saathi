import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import "./admin-dashboard.css";

const adminSections = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "residents", label: "Resident Management", icon: "♙" },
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

const officerRoles = ["gp_officer", "block_officer", "district_officer", "state_officer"];
const complaintStatuses = ["open", "in_progress", "resolved"];
const applicationStatuses = ["pending", "approved", "rejected"];

const roleLabels = {
    gp_officer: "Gram Panchayat Officer",
    block_officer: "Block Officer",
    district_officer: "District Officer",
    state_officer: "State Officer",
};

const inputStyle = {
    width: "100%", boxSizing: "border-box", padding: "11px 12px",
    border: "1px solid #cbd5e1", borderRadius: "8px", background: "#fff",
    color: "#1f2937", font: "inherit",
};

const fieldLabelStyle = {
    display: "block", fontSize: "13px", fontWeight: 600,
    color: "#475569", marginBottom: "6px",
};

function getInitials(name = "Admin") {
    return name.trim().split(/\s+/).slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "").join("");
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
    });
}

function formatDateTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}

function displayValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "object") return JSON.stringify(value, null, 2);
    return String(value);
}

function StatusBadge({ status }) {
    const normalized = String(status || "unknown").toLowerCase().replace(/\s+/g, "_");
    return (
        <span className={`gs-admin-status gs-admin-status-${normalized}`}>
            {String(status || "Unknown").replace(/_/g, " ")}
        </span>
    );
}

function DataTable({ columns, rows, emptyMessage, onView, viewLabel = "View details" }) {
    if (!rows.length) return <div className="gs-admin-empty">{emptyMessage}</div>;
    return (
        <div className="gs-admin-table-wrap">
            <table className="gs-admin-table">
                <thead><tr>
                    {columns.map((column) => <th key={column.key}>{column.label}</th>)}
                    {onView && <th>Action</th>}
                </tr></thead>
                <tbody>
                    {rows.map((row) => <tr key={row.id}>
                        {columns.map((column) => <td key={column.key}>
                            {column.render ? column.render(row) : displayValue(row[column.key])}
                        </td>)}
                        {onView && <td>
                            <button type="button" className="gs-admin-view-btn"
                                onClick={() => onView(row)}>{viewLabel}</button>
                        </td>}
                    </tr>)}
                </tbody>
            </table>
        </div>
    );
}

function Modal({ title, onClose, children, wide = false }) {
    return (
        <div className="gs-admin-detail-overlay" onClick={onClose}>
            <section className="gs-admin-detail-panel"
                style={{ width: wide ? "min(760px, 96vw)" : undefined, maxWidth: wide ? "760px" : undefined }}
                onClick={(event) => event.stopPropagation()}>
                <div className="gs-admin-detail-header">
                    <div><span className="gs-admin-eyebrow">GRAM SAATHI ADMINISTRATION</span><h2>{title}</h2></div>
                    <button type="button" className="gs-admin-close-btn" onClick={onClose}
                        aria-label="Close">×</button>
                </div>
                <div className="gs-admin-detail-body">{children}</div>
            </section>
        </div>
    );
}

function FormField({ label, children, required = false }) {
    return <div style={{ marginBottom: "15px" }}>
        <label style={fieldLabelStyle}>{label}{required ? " *" : ""}</label>
        {children}
    </div>;
}

function DetailPanel({ title, record, fields, onClose, actionType, onSave }) {
    const [newStatus, setNewStatus] = useState(record?.status || (actionType === "complaint" ? "open" : "pending"));
    const [message, setMessage] = useState(actionType === "application"
        ? record?.admin_message || "" : record?.admin_reply || "");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [statusChanged, setStatusChanged] = useState(false);

    if (!record) return null;
    const statusOptions = actionType === "complaint" ? complaintStatuses : applicationStatuses;

    const handleSave = async () => {
        setSaveError("");
        if (actionType === "application" && newStatus === "rejected" && !message.trim()) {
            setSaveError("Please provide a reason before rejecting an application.");
            return;
        }
        const originalMessage = actionType === "application"
            ? record.admin_message || "" : record.admin_reply || "";
        const finalStatus = actionType === "complaint" &&
            !complaintStatuses.includes(record.status) && !statusChanged
            ? record.status : newStatus;

        if (finalStatus === record.status && message.trim() === originalMessage) {
            setSaveError("No changes have been made.");
            return;
        }
        if (!window.confirm("Save these changes?")) return;
        setSaving(true);
        try {
            await onSave({ record, status: finalStatus, message: message.trim() });
        } catch (error) {
            setSaveError(error?.message || "Unable to save changes.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal title={title} onClose={onClose} wide>
            <div className="gs-admin-detail-body">
                {fields.map((field) => <div className="gs-admin-detail-item" key={field.label}>
                    <span>{field.label}</span>
                    {field.key === "status" ? <StatusBadge status={record[field.key]} /> :
                        <strong style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                            {displayValue(field.value !== undefined ? field.value : record[field.key])}
                        </strong>}
                </div>)}
            </div>
            {actionType === "application" && Array.isArray(record.supporting_documents) &&
                record.supporting_documents.length > 0 && (
                <div style={{ marginTop: 18 }}>
                    <h3>Supporting Documents</h3>
                    {record.supporting_documents.map((doc, index) => {
                        const path = typeof doc === "string" ? doc : doc?.path || doc?.url;
                        const name = typeof doc === "string" ? doc : doc?.name || doc?.file_name || `Document ${index + 1}`;
                        return <div key={`${name}-${index}`} style={{ margin: "8px 0" }}>
                            {path?.startsWith("http") ? <a href={path} target="_blank" rel="noreferrer">{name}</a> :
                                <span>{name} {path ? `(${path})` : ""}</span>}
                        </div>;
                    })}
                </div>
            )}
            {["application", "complaint"].includes(actionType) && (
                <div style={{ marginTop: 24, padding: 20, background: "#f8fafc",
                    border: "1px solid #e2e8f0", borderRadius: 12 }}>
                    <h3 style={{ marginTop: 0 }}>{actionType === "application" ? "Application Action" : "Update Complaint"}</h3>
                    <FormField label="Update Status">
                        <select style={inputStyle} value={newStatus}
                            onChange={(event) => { setNewStatus(event.target.value); setStatusChanged(true); }}>
                            {statusOptions.map((status) => <option key={status} value={status}>
                                {status.replace(/_/g, " ")}
                            </option>)}
                        </select>
                    </FormField>
                    <FormField label={actionType === "application" ? "Message to Resident" : "Reply to Resident"}>
                        <textarea style={{ ...inputStyle, resize: "vertical" }} rows={5}
                            value={message} onChange={(event) => setMessage(event.target.value)}
                            placeholder="Write a message visible to the resident..." />
                    </FormField>
                    <p style={{ fontSize: 12, color: "#64748b" }}>This message will be visible to the resident.</p>
                    {saveError && <p style={{ color: "#dc2626" }}>{saveError}</p>}
                    <button type="button" className="gs-admin-primary-btn" onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            )}
            <button type="button" className="gs-admin-secondary-btn" onClick={onClose}
                style={{ marginTop: 16 }}>Close</button>
        </Modal>
    );
}

function SectionHeading({ title, description, action }) {
    return <div className="gs-admin-section-heading">
        <div><h2>{title}</h2><p>{description}</p></div>{action}
    </div>;
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [residents, setResidents] = useState([]);
    const [applications, setApplications] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [officerAssignments, setOfficerAssignments] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [notices, setNotices] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [locations, setLocations] = useState([]);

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
    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [officerForm, setOfficerForm] = useState({
        full_name: "", email: "", password: "", phone: "", officer_level: "gp",
        state: "West Bengal", district: "", block: "", gram_panchayat: "",
    });
    const [schemeForm, setSchemeForm] = useState({
        id: "", title: "", description: "", eligibility: "", benefits: "",
        documents_required: "", application_link: "", category: "", published: false,
    });
    const [noticeForm, setNoticeForm] = useState({ id: "", title: "", description: "", published: false });
    const [notificationForm, setNotificationForm] = useState({
        recipient: "all", user_id: "", title: "", message: "",
    });

    const loadManagementData = useCallback(async () => {
        setDataLoading(true);
        setSectionErrors({});
        const tasks = [
            ["residents", () => supabase.from("profiles")
                .select("id, full_name, email, phone, role, state, district, block, gram_panchayat, village, village_lgd_code, created_at")
                .order("created_at", { ascending: false })],
            ["applications", () => supabase.from("applications")
                .select("id,user_id,application_number,service_name,status,applicant_name,applicant_phone,application_details,admin_message,status_updated_at,created_at,applicant_father_name,applicant_village,applicant_post_office,applicant_police_station,applicant_gram_panchayat,applicant_district,applicant_state,supporting_documents,issued_certificate_path")
                .order("created_at", { ascending: false })],
            ["complaints", () => supabase.from("complaints")
                .select("id,tracking_id,user_id,subject,description,status,admin_reply,created_at")
                .order("created_at", { ascending: false })],
            ["officerAssignments", () => supabase.from("officer_assignments")
                .select("id,officer_id,officer_level,state,district,block,gram_panchayat,created_at")
                .order("created_at", { ascending: false })],
            ["schemes", () => supabase.from("government_schemes")
                .select("id,title,description,eligibility,benefits,documents_required,application_link,category,published,created_at")
                .order("created_at", { ascending: false })],
            ["notices", () => supabase.from("notices")
                .select("id,title,description,published,created_at")
                .order("created_at", { ascending: false })],
            ["notifications", () => supabase.from("notifications")
                .select("id,user_id,title,message,is_read,created_at")
                .order("created_at", { ascending: false }).limit(300)],
            ["districts", () => supabase.from("wb_districts").select("district").order("district")],
            ["locations", () => supabase.from("wb_locations")
                .select("district,block,gram_panchayat").order("district").order("block")],
        ];
        const results = await Promise.allSettled(tasks.map(([, request]) => request()));
        const nextErrors = {};
        results.forEach((result, index) => {
            const [name] = tasks[index];
            if (result.status === "rejected") {
                nextErrors[name] = result.reason?.message || "Unable to load this section.";
                return;
            }
            const { data, error: queryError } = result.value;
            if (queryError) {
                nextErrors[name] = queryError.message;
                return;
            }
            const value = data || [];
            if (name === "residents") setResidents(value);
            if (name === "applications") setApplications(value);
            if (name === "complaints") setComplaints(value);
            if (name === "officerAssignments") setOfficerAssignments(value);
            if (name === "schemes") setSchemes(value);
            if (name === "notices") setNotices(value);
            if (name === "notifications") setNotifications(value);
            if (name === "districts") setDistricts(value);
            if (name === "locations") setLocations(value);
        });
        setSectionErrors(nextErrors);
        setDataLoading(false);
    }, []);

    const loadAdminDashboard = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) throw sessionError;
            if (!session) { navigate("/login", { replace: true }); return; }
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;
            if (!user) { navigate("/login", { replace: true }); return; }
            const { data: adminProfile, error: profileError } = await supabase
                .from("profiles").select("id,full_name,email,phone,role")
                .eq("id", user.id).maybeSingle();
            if (profileError) throw profileError;
            if (!adminProfile || adminProfile.role !== "admin") {
                await supabase.auth.signOut();
                navigate("/login", { replace: true });
                return;
            }
            setProfile({ ...adminProfile, email: adminProfile.email || user.email || "" });
            await loadManagementData();
        } catch (loadError) {
            console.error("Admin dashboard error:", loadError);
            setError(loadError?.message || "Unable to load the admin dashboard.");
        } finally {
            setLoading(false);
        }
    }, [navigate, loadManagementData]);

    useEffect(() => {
        loadAdminDashboard();
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_OUT") navigate("/login", { replace: true });
        });
        return () => subscription.unsubscribe();
    }, [loadAdminDashboard, retryKey, navigate]);

    useEffect(() => {
        setSearch("");
        setStatusFilter("all");
        setSelectedRecord(null);
        setActionError("");
        setSuccessMessage("");
    }, [activeSection]);

    const runAction = async (operation, successText) => {
        setSaving(true);
        setActionError("");
        setSuccessMessage("");
        try {
            await operation();
            setSuccessMessage(successText);
            await loadManagementData();
            return true;
        } catch (operationError) {
            console.error("Admin action failed:", operationError);
            setActionError(operationError?.message || "The operation could not be completed.");
            return false;
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        setSigningOut(true);
        const { error: logoutError } = await supabase.auth.signOut();
        if (logoutError) { setError(logoutError.message); setSigningOut(false); return; }
        navigate("/login", { replace: true });
    };

    const saveApplicationChanges = async ({ record, status, message }) => {
        const { error: updateError } = await supabase.from("applications").update({
            status, admin_message: message || null, status_updated_at: new Date().toISOString(),
        }).eq("id", record.id);
        if (updateError) throw updateError;
        const { error: notificationError } = await supabase.from("notifications").insert({
            user_id: record.user_id, title: "Application Updated",
            message: `Your application ${record.application_number || ""} has been updated. New status: ${status.replace(/_/g, " ")}.` +
                (message ? ` Message from administrator: ${message}` : ""),
            is_read: false,
        });
        setSelectedRecord(null);
        await loadManagementData();
        window.alert(notificationError
            ? `Application updated, but notification failed: ${notificationError.message}`
            : "Application updated and resident notified successfully.");
    };

    const saveComplaintChanges = async ({ record, status, message }) => {
        const { error: updateError } = await supabase.from("complaints").update({
            status, admin_reply: message || null,
        }).eq("id", record.id);
        if (updateError) throw updateError;
        const { error: notificationError } = await supabase.from("notifications").insert({
            user_id: record.user_id, title: "Complaint Updated",
            message: `Your complaint ${record.tracking_id || ""} has been updated. New status: ${status.replace(/_/g, " ")}.` +
                (message ? ` Reply from administrator: ${message}` : ""),
            is_read: false,
        });
        setSelectedRecord(null);
        await loadManagementData();
        window.alert(notificationError
            ? `Complaint updated, but resident notification failed: ${notificationError.message}`
            : "Complaint updated and resident notified successfully.");
    };

    const residentAccounts = useMemo(() => residents.filter((person) => person.role === "resident"), [residents]);
    const officerAccounts = useMemo(() => residents.filter((person) => officerRoles.includes(person.role)), [residents]);
    const pendingApplications = applications.filter((item) => item.status === "pending").length;
    const openComplaints = complaints.filter((item) => ["open", "in_progress"].includes(item.status)).length;
    const residentName = (userId) => residents.find((person) => person.id === userId)?.full_name || "Unknown resident";
    const officerName = (officerId) => residents.find((person) => person.id === officerId)?.full_name || "Officer account";

    const term = search.trim().toLowerCase();
    const filteredResidents = residentAccounts.filter((person) =>
        [person.full_name, person.email, person.phone, person.village, person.gram_panchayat, person.block, person.district]
            .some((value) => String(value || "").toLowerCase().includes(term)));
    const filteredApplications = applications.filter((item) =>
        [item.application_number, item.service_name, item.applicant_name, item.applicant_phone]
            .some((value) => String(value || "").toLowerCase().includes(term)) &&
        (statusFilter === "all" || item.status === statusFilter));
    const filteredComplaints = complaints.filter((item) =>
        [item.tracking_id, item.subject, item.description, residentName(item.user_id)]
            .some((value) => String(value || "").toLowerCase().includes(term)) &&
        (statusFilter === "all" || item.status === statusFilter));
    const filteredOfficers = officerAccounts.filter((person) =>
        [person.full_name, person.email, person.phone, person.role, person.district, person.block, person.gram_panchayat]
            .some((value) => String(value || "").toLowerCase().includes(term)));
    const filteredSchemes = schemes.filter((item) =>
        [item.title, item.category, item.description].some((value) => String(value || "").toLowerCase().includes(term)));
    const filteredNotices = notices.filter((item) =>
        [item.title, item.description].some((value) => String(value || "").toLowerCase().includes(term)));

    const openResident = (resident) => setSelectedRecord({
        title: "Resident Profile Details", type: "resident", record: resident,
        fields: [
            { label: "Full Name", key: "full_name" }, { label: "Email Address", key: "email" },
            { label: "Phone Number", key: "phone" }, { label: "Account Role", value: "Resident" },
            { label: "Account ID", key: "id" }, { label: "Registration Date", value: formatDateTime(resident.created_at) },
            { label: "State", key: "state" }, { label: "District", key: "district" },
            { label: "Block", key: "block" }, { label: "Gram Panchayat", key: "gram_panchayat" },
            { label: "Village", key: "village" }, { label: "Village LGD Code", key: "village_lgd_code" },
        ],
    });

    const openApplication = (item) => {
        const resident = residents.find((person) => person.id === item.user_id);
        setSelectedRecord({
            title: "Application Details", type: "application", record: item,
            fields: [
                { label: "Application Number", key: "application_number" },
                { label: "Applicant Name", key: "applicant_name" },
                { label: "Father's Name", key: "applicant_father_name" },
                { label: "Applicant Phone", key: "applicant_phone" },
                { label: "Registered Email", value: resident?.email || "Not available" },
                { label: "Service", key: "service_name" }, { label: "Status", key: "status" },
                { label: "Submitted On", value: formatDateTime(item.created_at) },
                { label: "Application Details", key: "application_details" },
                { label: "Village", key: "applicant_village" },
                { label: "Post Office", key: "applicant_post_office" },
                { label: "Police Station", key: "applicant_police_station" },
                { label: "Gram Panchayat", key: "applicant_gram_panchayat" },
                { label: "District", key: "applicant_district" },
                { label: "State", key: "applicant_state" },
                { label: "Admin Message", key: "admin_message" },
                { label: "Issued Certificate Path", key: "issued_certificate_path" },
                { label: "Last Status Update", value: formatDateTime(item.status_updated_at) },
                { label: "Resident Account", key: "user_id" },
            ],
        });
    };

    const openComplaint = (item) => {
        const resident = residents.find((person) => person.id === item.user_id);
        setSelectedRecord({
            title: "Complaint Details", type: "complaint", record: item,
            fields: [
                { label: "Tracking ID", key: "tracking_id" },
                { label: "Resident", value: residentName(item.user_id) },
                { label: "Registered Email", value: resident?.email || "Not available" },
                { label: "Subject", key: "subject" }, { label: "Description", key: "description" },
                { label: "Status", key: "status" }, { label: "Submitted On", value: formatDateTime(item.created_at) },
                { label: "Admin Reply", key: "admin_reply" }, { label: "Resident Account", key: "user_id" },
            ],
        });
    };

    const openOfficer = (person) => {
        const assignment = officerAssignments.find((item) => item.officer_id === person.id);
        setSelectedRecord({
            title: "Officer Account Details", type: "resident", record: person,
            fields: [
                { label: "Officer Name", key: "full_name" }, { label: "Email", key: "email" },
                { label: "Phone", key: "phone" }, { label: "Role", value: roleLabels[person.role] || person.role },
                { label: "State", key: "state" }, { label: "District", key: "district" },
                { label: "Block", key: "block" }, { label: "Gram Panchayat", key: "gram_panchayat" },
                { label: "Assignment Level", value: assignment?.officer_level || "Assignment not found" },
                { label: "Account ID", key: "id" }, { label: "Created", value: formatDateTime(person.created_at) },
            ],
        });
    };

    const openResidentModal = () => setModal({ type: "resident-notification" });
    const saveOfficer = async (event) => {
        event.preventDefault();
        const form = officerForm;
        if (form.password.length < 8) { setActionError("Password must contain at least 8 characters."); return; }
        const payload = {
            full_name: form.full_name.trim(), email: form.email.trim().toLowerCase(),
            password: form.password, phone: form.phone.trim(), officer_level: form.officer_level,
            state: "West Bengal",
            district: form.officer_level === "state" ? "" : form.district,
            block: ["gp", "block"].includes(form.officer_level) ? form.block : "",
            gram_panchayat: form.officer_level === "gp" ? form.gram_panchayat : "",
        };
        const ok = await runAction(async () => {
            const { data, error: invokeError } = await supabase.functions.invoke("create-officer", { body: payload });
            if (invokeError) throw invokeError;
            if (data?.error || !data?.success) throw new Error(data?.error || "Officer account creation failed.");
            setModal(null);
            setOfficerForm({ full_name: "", email: "", password: "", phone: "", officer_level: "gp",
                state: "West Bengal", district: "", block: "", gram_panchayat: "" });
        }, "Officer account created successfully.");
        if (ok) setActionError("");
    };

    const saveScheme = async (event) => {
        event.preventDefault();
        const payload = {
            title: schemeForm.title.trim(), description: schemeForm.description.trim(),
            eligibility: schemeForm.eligibility.trim() || null, benefits: schemeForm.benefits.trim() || null,
            documents_required: schemeForm.documents_required.trim() || null,
            application_link: schemeForm.application_link.trim() || null,
            category: schemeForm.category.trim() || null, published: !!schemeForm.published,
        };
        const ok = await runAction(async () => {
            const query = schemeForm.id
                ? supabase.from("government_schemes").update(payload).eq("id", schemeForm.id)
                : supabase.from("government_schemes").insert(payload);
            const { error: saveError } = await query;
            if (saveError) throw saveError;
            setModal(null);
        }, schemeForm.id ? "Scheme updated successfully." : "Scheme created successfully.");
        if (ok) setSchemeForm({ id: "", title: "", description: "", eligibility: "", benefits: "",
            documents_required: "", application_link: "", category: "", published: false });
    };

    const saveNotice = async (event) => {
        event.preventDefault();
        const payload = { title: noticeForm.title.trim(), description: noticeForm.description.trim(), published: !!noticeForm.published };
        const ok = await runAction(async () => {
            const query = noticeForm.id
                ? supabase.from("notices").update(payload).eq("id", noticeForm.id)
                : supabase.from("notices").insert(payload);
            const { error: saveError } = await query;
            if (saveError) throw saveError;
            setModal(null);
        }, noticeForm.id ? "Notice updated successfully." : "Notice created successfully.");
        if (ok) setNoticeForm({ id: "", title: "", description: "", published: false });
    };

    const sendNotification = async (event) => {
        event.preventDefault();
        const recipients = notificationForm.recipient === "all"
            ? residentAccounts.map((person) => person.id)
            : [notificationForm.user_id];
        if (!recipients.length || recipients.some((id) => !id)) {
            setActionError("Please select a valid resident recipient.");
            return;
        }
        const rows = recipients.map((user_id) => ({
            user_id, title: notificationForm.title.trim(), message: notificationForm.message.trim(), is_read: false,
        }));
        await runAction(async () => {
            const { error: insertError } = await supabase.from("notifications").insert(rows);
            if (insertError) throw insertError;
            setModal(null);
            setNotificationForm({ recipient: "all", user_id: "", title: "", message: "" });
        }, `Notification sent to ${recipients.length} resident(s).`);
    };

    const togglePublished = async (table, record) => {
        await runAction(async () => {
            const { error: updateError } = await supabase.from(table)
                .update({ published: !record.published }).eq("id", record.id);
            if (updateError) throw updateError;
        }, `${record.published ? "Unpublished" : "Published"} successfully.`);
    };

    const deleteRecord = async (table, record, label) => {
        if (!window.confirm(`Permanently delete this ${label}? This cannot be undone.`)) return;
        await runAction(async () => {
            const { error: deleteError } = await supabase.from(table).delete().eq("id", record.id);
            if (deleteError) throw deleteError;
        }, `${label} deleted successfully.`);
    };

    const openSchemeEditor = (record = null) => {
        setSchemeForm(record ? {
            id: record.id, title: record.title || "", description: record.description || "",
            eligibility: record.eligibility || "", benefits: record.benefits || "",
            documents_required: record.documents_required || "", application_link: record.application_link || "",
            category: record.category || "", published: !!record.published,
        } : { id: "", title: "", description: "", eligibility: "", benefits: "",
            documents_required: "", application_link: "", category: "", published: false });
        setModal({ type: "scheme" });
    };

    const openNoticeEditor = (record = null) => {
        setNoticeForm(record ? { id: record.id, title: record.title || "",
            description: record.description || "", published: !!record.published }
            : { id: "", title: "", description: "", published: false });
        setModal({ type: "notice" });
    };

    if (loading) return <div className="gs-admin-loading">
        <div className="gs-admin-spinner" /><h2>Verifying administrator access</h2>
        <p>Loading your administration portal...</p>
    </div>;

    if (error && !profile) return <div className="gs-admin-loading">
        <div className="gs-admin-error-card"><h2>Unable to open Admin Dashboard</h2><p>{error}</p>
            <button className="gs-admin-primary-btn" onClick={() => setRetryKey((value) => value + 1)}>Try Again</button>
            <button className="gs-admin-text-btn" onClick={() => navigate("/login")}>Return to Login</button>
        </div>
    </div>;
    if (!profile) return null;

    const currentSection = adminSections.find((section) => section.id === activeSection);
    const sectionError = (key) => sectionErrors[key] ? <div className="gs-admin-data-error">
        <strong>Unable to load this data</strong><p>{sectionErrors[key]}</p>
        <small>Check Supabase table permissions and Row Level Security policies. Do not disable RLS.</small>
    </div> : null;
    const searchBar = (placeholder) => <input className="gs-admin-search" value={search}
        onChange={(event) => setSearch(event.target.value)} placeholder={placeholder} />;
    const statusSelect = (options) => <select className="gs-admin-filter" value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value)}>
        <option value="all">All statuses</option>
        {options.map((option) => <option value={option} key={option}>{option.replace(/_/g, " ")}</option>)}
    </select>;

    const adminName = profile.full_name || "Administrator";
    const initials = getInitials(adminName);
    const blocks = [...new Set(locations.filter((item) => item.district === officerForm.district)
        .map((item) => item.block).filter(Boolean))].sort();
    const gramPanchayats = [...new Set(locations.filter((item) =>
        item.district === officerForm.district && item.block === officerForm.block)
        .map((item) => item.gram_panchayat).filter(Boolean))].sort();

    return (
        <div className="gs-admin-dashboard">
            <aside className="gs-admin-sidebar">
                <div className="gs-admin-brand"><h2>Gram Saathi</h2><span>ADMINISTRATION PORTAL</span></div>
                <nav className="gs-admin-navigation">
                    <p className="gs-admin-nav-heading">MAIN MENU</p>
                    {adminSections.map((section) => <button key={section.id} type="button"
                        className={`gs-admin-nav-link ${activeSection === section.id ? "active" : ""}`}
                        onClick={() => setActiveSection(section.id)}>
                        <span className="gs-admin-nav-icon">{section.icon}</span><span>{section.label}</span>
                    </button>)}
                </nav>
                <div className="gs-admin-sidebar-bottom">
                    <div className="gs-admin-user"><div className="gs-admin-avatar">{initials}</div>
                        <div className="gs-admin-user-details"><strong>{adminName}</strong><small>Administrator</small></div>
                    </div>
                    <button type="button" className="gs-admin-logout" onClick={handleLogout} disabled={signingOut}>
                        ↪ {signingOut ? "Signing out..." : "Logout"}
                    </button>
                </div>
            </aside>

            <main className="gs-admin-main">
                <header className="gs-admin-header">
                    <div><h2>{currentSection?.label || "Dashboard"}</h2><p>Gram Saathi · Administration</p></div>
                    <div className="gs-admin-header-profile"><div className="gs-admin-avatar">{initials}</div>
                        <div><strong>{adminName}</strong><small>Administrator</small></div></div>
                </header>

                <div className="gs-admin-content">
                    {error && profile && <div className="gs-admin-alert">{error}</div>}
                    {successMessage && <div className="gs-admin-alert" role="status">{successMessage}</div>}
                    {actionError && <div className="gs-admin-data-error"><p>{actionError}</p>
                        <button className="gs-admin-text-btn" onClick={() => setActionError("")}>Dismiss</button></div>}
                    {dataLoading && <div className="gs-admin-loading-inline"><div className="gs-admin-spinner small" />Loading database records...</div>}

                    {activeSection === "dashboard" && <>
                        <section className="gs-admin-welcome"><div><span className="gs-admin-eyebrow">ADMINISTRATION OVERVIEW</span>
                            <h1>Welcome, {adminName}</h1><p>Monitor Gram Saathi platform activity and manage submitted records.</p></div>
                            <div className="gs-admin-welcome-symbol">GS</div>
                        </section>
                        <SectionHeading title="Platform Overview" description="Live records retrieved from Supabase."
                            action={<button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh data</button>} />
                        <div className="gs-admin-stats-grid">
                            {[
                                ["Total Residents", residentAccounts.length, "♙"],
                                ["Total Officers", officerAccounts.length, "♧"],
                                ["Applications", applications.length, "▤"],
                                ["Complaints", complaints.length, "▣"],
                            ].map(([label, value, icon]) => <div className="gs-admin-stat-card" key={label}>
                                <div className="gs-admin-stat-icon">{icon}</div><div><p>{label}</p><h3>{value}</h3><small>Database records</small></div>
                            </div>)}
                        </div>
                        <div className="gs-admin-summary-grid">
                            <div className="gs-admin-summary-card"><span>Pending applications</span><strong>{pendingApplications}</strong></div>
                            <div className="gs-admin-summary-card"><span>Open complaints</span><strong>{openComplaints}</strong></div>
                            <div className="gs-admin-summary-card"><span>Published schemes</span><strong>{schemes.filter((item) => item.published).length}</strong></div>
                            <div className="gs-admin-summary-card"><span>Published notices</span><strong>{notices.filter((item) => item.published).length}</strong></div>
                        </div>
                        {Object.keys(sectionErrors).length > 0 && <div className="gs-admin-data-error">
                            <strong>Some database sections could not load</strong>
                            {Object.entries(sectionErrors).map(([key, message]) => <p key={key}><b>{key}:</b> {message}</p>)}
                        </div>}
                        <SectionHeading title="Recent Applications" description="Latest submitted service applications."
                            action={<button className="gs-admin-text-btn" onClick={() => setActiveSection("applications")}>View all →</button>} />
                        <DataTable columns={[
                            { key: "application_number", label: "Application No." }, { key: "applicant_name", label: "Applicant" },
                            { key: "service_name", label: "Service" }, { key: "created_at", label: "Date", render: (row) => formatDate(row.created_at) },
                            { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                        ]} rows={applications.slice(0, 5)} emptyMessage="No applications have been submitted yet." onView={openApplication} />
                        <SectionHeading title="Recent Complaints" description="Latest complaints submitted by residents."
                            action={<button className="gs-admin-text-btn" onClick={() => setActiveSection("complaints")}>View all →</button>} />
                        <DataTable columns={[
                            { key: "tracking_id", label: "Tracking ID" }, { key: "subject", label: "Subject" },
                            { key: "created_at", label: "Date", render: (row) => formatDate(row.created_at) },
                            { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                        ]} rows={complaints.slice(0, 5)} emptyMessage="No complaints have been submitted yet." onView={openComplaint} />
                    </>}

                    {activeSection === "residents" && <section className="gs-admin-data-section">
                        <SectionHeading title="Registered Residents" description={`${residentAccounts.length} resident account(s).`}
                            action={<button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button>} />
                        {searchBar("Search resident name, email, phone, village or district...")}
                        {sectionError("residents") || <DataTable columns={[
                            { key: "full_name", label: "Full Name" }, { key: "email", label: "Email" },
                            { key: "phone", label: "Phone" }, { key: "village", label: "Village" },
                            { key: "district", label: "District" }, { key: "created_at", label: "Registered", render: (row) => formatDate(row.created_at) },
                        ]} rows={filteredResidents} emptyMessage="No matching resident accounts found." onView={openResident} />}
                    </section>}

                    {activeSection === "officers" && <section className="gs-admin-data-section">
                        <SectionHeading title="Officer Management" description={`${officerAccounts.length} officer account(s) and their jurisdiction assignments.`}
                            action={<button className="gs-admin-primary-btn" onClick={() => { setActionError(""); setModal({ type: "officer" }); }}>+ Create Officer</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search officer name, email, phone or jurisdiction...")}
                            <button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button></div>
                        {sectionError("residents") || sectionError("officerAssignments") || <DataTable columns={[
                            { key: "full_name", label: "Officer Name" }, { key: "email", label: "Email" },
                            { key: "phone", label: "Phone" }, { key: "role", label: "Role", render: (row) => roleLabels[row.role] || row.role },
                            { key: "district", label: "District" }, { key: "block", label: "Block" },
                            { key: "gram_panchayat", label: "Gram Panchayat" },
                        ]} rows={filteredOfficers} emptyMessage="No officer accounts found." onView={openOfficer} />}
                        <SectionHeading title="Officer Assignments" description="Jurisdictions saved in officer_assignments." />
                        <DataTable columns={[
                            { key: "officer_id", label: "Officer", render: (row) => officerName(row.officer_id) },
                            { key: "officer_level", label: "Level" }, { key: "state", label: "State" },
                            { key: "district", label: "District" }, { key: "block", label: "Block" },
                            { key: "gram_panchayat", label: "Gram Panchayat" },
                            { key: "created_at", label: "Assigned", render: (row) => formatDate(row.created_at) },
                        ]} rows={officerAssignments} emptyMessage="No officer assignments found." />
                    </section>}

                    {activeSection === "applications" && <section className="gs-admin-data-section">
                        <SectionHeading title="Application Records" description={`${applications.length} application(s) found. ${pendingApplications} pending.`}
                            action={<button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search application number, applicant or service...")}
                            {statusSelect(applicationStatuses)}</div>
                        {sectionError("applications") || <DataTable columns={[
                            { key: "application_number", label: "Application No." }, { key: "applicant_name", label: "Applicant" },
                            { key: "service_name", label: "Service" }, { key: "created_at", label: "Submitted", render: (row) => formatDate(row.created_at) },
                            { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                        ]} rows={filteredApplications} emptyMessage="No matching applications found." onView={openApplication} />}
                    </section>}

                    {activeSection === "complaints" && <section className="gs-admin-data-section">
                        <SectionHeading title="Complaint Records" description={`${complaints.length} complaint(s); ${openComplaints} open or in progress.`}
                            action={<button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search tracking ID, subject or resident...")}
                            {statusSelect(complaintStatuses)}</div>
                        {sectionError("complaints") || <DataTable columns={[
                            { key: "tracking_id", label: "Tracking ID" }, { key: "subject", label: "Subject" },
                            { key: "user_id", label: "Resident", render: (row) => residentName(row.user_id) },
                            { key: "created_at", label: "Submitted", render: (row) => formatDate(row.created_at) },
                            { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
                        ]} rows={filteredComplaints} emptyMessage="No matching complaints found." onView={openComplaint} />}
                    </section>}

                    {activeSection === "schemes" && <section className="gs-admin-data-section">
                        <SectionHeading title="Government Schemes" description={`${schemes.length} scheme record(s).`}
                            action={<button className="gs-admin-primary-btn" onClick={() => openSchemeEditor()}>+ Add Scheme</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search scheme title, category or description...")}
                            <button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button></div>
                        {sectionError("schemes") || <DataTable columns={[
                            { key: "title", label: "Scheme" }, { key: "category", label: "Category" },
                            { key: "published", label: "Visibility", render: (row) => <StatusBadge status={row.published ? "published" : "draft"} /> },
                            { key: "created_at", label: "Created", render: (row) => formatDate(row.created_at) },
                            { key: "actions", label: "Manage", render: (row) => <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button className="gs-admin-view-btn" onClick={() => openSchemeEditor(row)}>Edit</button>
                                <button className="gs-admin-view-btn" onClick={() => togglePublished("government_schemes", row)}>{row.published ? "Unpublish" : "Publish"}</button>
                                <button className="gs-admin-view-btn" onClick={() => deleteRecord("government_schemes", row, "scheme")}>Delete</button>
                            </div> },
                        ]} rows={filteredSchemes} emptyMessage="No schemes found." />}
                    </section>}

                    {activeSection === "notices" && <section className="gs-admin-data-section">
                        <SectionHeading title="Notice Management" description={`${notices.length} notice(s) found.`}
                            action={<button className="gs-admin-primary-btn" onClick={() => openNoticeEditor()}>+ Create Notice</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search notice title or description...")}
                            <button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button></div>
                        {sectionError("notices") || <DataTable columns={[
                            { key: "title", label: "Notice Title" },
                            { key: "published", label: "Visibility", render: (row) => <StatusBadge status={row.published ? "published" : "draft"} /> },
                            { key: "created_at", label: "Created", render: (row) => formatDate(row.created_at) },
                            { key: "actions", label: "Manage", render: (row) => <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button className="gs-admin-view-btn" onClick={() => openNoticeEditor(row)}>Edit</button>
                                <button className="gs-admin-view-btn" onClick={() => togglePublished("notices", row)}>{row.published ? "Unpublish" : "Publish"}</button>
                                <button className="gs-admin-view-btn" onClick={() => deleteRecord("notices", row, "notice")}>Delete</button>
                            </div> },
                        ]} rows={filteredNotices} emptyMessage="No notices found." />}
                    </section>}

                    {activeSection === "notifications" && <section className="gs-admin-data-section">
                        <SectionHeading title="Notifications" description="Send in-app notifications to residents and review recent notification records."
                            action={<button className="gs-admin-primary-btn" onClick={() => { setActionError(""); setModal({ type: "notification" }); }}>+ Send Notification</button>} />
                        <div className="gs-admin-toolbar">{searchBar("Search notification title or message...")}
                            <button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button></div>
                        {sectionError("notifications") || <DataTable columns={[
                            { key: "title", label: "Title" }, { key: "message", label: "Message" },
                            { key: "user_id", label: "Recipient", render: (row) => residentName(row.user_id) },
                            { key: "is_read", label: "Read", render: (row) => <StatusBadge status={row.is_read ? "read" : "unread"} /> },
                            { key: "created_at", label: "Sent", render: (row) => formatDateTime(row.created_at) },
                        ]} rows={notifications.filter((row) =>
                            [row.title, row.message, residentName(row.user_id)].some((value) => String(value || "").toLowerCase().includes(term)))}
                        emptyMessage="No notifications found." />}
                    </section>}

                    {activeSection === "reports" && <section className="gs-admin-data-section">
                        <SectionHeading title="Reports & Analytics" description="Summary calculated from the records currently loaded from Supabase."
                            action={<button className="gs-admin-refresh-btn" onClick={loadManagementData} disabled={dataLoading}>↻ Refresh</button>} />
                        <div className="gs-admin-stats-grid">
                            {[
                                ["Residents", residentAccounts.length], ["Officers", officerAccounts.length],
                                ["Applications", applications.length], ["Pending", pendingApplications],
                                ["Approved", applications.filter((item) => item.status === "approved").length],
                                ["Rejected", applications.filter((item) => item.status === "rejected").length],
                                ["Complaints", complaints.length], ["Resolved complaints", complaints.filter((item) => item.status === "resolved").length],
                            ].map(([label, value]) => <div className="gs-admin-stat-card" key={label}>
                                <div><p>{label}</p><h3>{value}</h3><small>Current database records</small></div>
                            </div>)}
                        </div>
                        <SectionHeading title="Application Status Breakdown" description="Counts by current application status." />
                        <DataTable columns={[{ key: "status", label: "Status" }, { key: "count", label: "Applications" }]}
                            rows={applicationStatuses.map((status) => ({ id: status, status, count: applications.filter((item) => item.status === status).length }))}
                            emptyMessage="No application data." />
                        <SectionHeading title="Complaint Status Breakdown" description="Counts by current complaint status." />
                        <DataTable columns={[{ key: "status", label: "Status" }, { key: "count", label: "Complaints" }]}
                            rows={complaintStatuses.map((status) => ({ id: status, status, count: complaints.filter((item) => item.status === status).length }))}
                            emptyMessage="No complaint data." />
                        <p style={{ color: "#64748b", fontSize: 12 }}>These are live counts from the records returned by current Supabase queries; they are not an export or a date-filtered audit report.</p>
                    </section>}

                    {activeSection === "profile" && <section className="gs-admin-placeholder">
                        <div className="gs-admin-placeholder-icon">◎</div><span className="gs-admin-eyebrow">ADMINISTRATION</span>
                        <h1>Admin Profile</h1><p>Administrator account information.</p>
                        <div className="gs-admin-profile-details">
                            <div><span>Full Name</span><strong>{adminName}</strong></div>
                            <div><span>Email</span><strong>{profile.email || "—"}</strong></div>
                            <div><span>Phone</span><strong>{profile.phone || "—"}</strong></div>
                            <div><span>Role</span><strong>Administrator</strong></div>
                            <div><span>Account ID</span><strong>{profile.id}</strong></div>
                        </div>
                    </section>}

                    {activeSection === "help" && <section className="gs-admin-placeholder">
                        <div className="gs-admin-placeholder-icon">?</div><span className="gs-admin-eyebrow">ADMINISTRATION</span>
                        <h1>Help & Support</h1><p>Get assistance with the administration portal.</p>
                        <div className="gs-admin-help-card"><strong>Administrator Support</strong>
                            <p>For technical assistance, contact the Gram Saathi support team.</p>
                            <a href="mailto:support@gram-saathi-wb.online">support@gram-saathi-wb.online</a>
                        </div>
                    </section>}
                </div>
                <footer className="gs-admin-footer"><span>© 2026 Gram Saathi. All rights reserved.</span><span>Administrator Portal</span></footer>
            </main>

            {selectedRecord && <DetailPanel title={selectedRecord.title} record={selectedRecord.record}
                fields={selectedRecord.fields} actionType={selectedRecord.type}
                onSave={selectedRecord.type === "application" ? saveApplicationChanges :
                    selectedRecord.type === "complaint" ? saveComplaintChanges : undefined}
                onClose={() => setSelectedRecord(null)} />}

            {modal?.type === "officer" && <Modal title="Create Officer Account" onClose={() => setModal(null)} wide>
                <form onSubmit={saveOfficer}>
                    <FormField label="Officer Full Name" required><input style={inputStyle} required value={officerForm.full_name}
                        onChange={(e) => setOfficerForm({ ...officerForm, full_name: e.target.value })} /></FormField>
                    <FormField label="Email Address" required><input style={inputStyle} type="email" required value={officerForm.email}
                        onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })} /></FormField>
                    <FormField label="Temporary Password (minimum 8 characters)" required><input style={inputStyle} type="password" minLength={8} required value={officerForm.password}
                        onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })} /></FormField>
                    <FormField label="Phone Number" required><input style={inputStyle} required value={officerForm.phone}
                        onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })} /></FormField>
                    <FormField label="Officer Level" required><select style={inputStyle} value={officerForm.officer_level}
                        onChange={(e) => setOfficerForm({ ...officerForm, officer_level: e.target.value, district: "", block: "", gram_panchayat: "" })}>
                        <option value="gp">Gram Panchayat Officer</option><option value="block">Block Officer</option>
                        <option value="district">District Officer</option><option value="state">State Officer</option>
                    </select></FormField>
                    <FormField label="State"><input style={inputStyle} value="West Bengal" disabled /></FormField>
                    {officerForm.officer_level !== "state" && <FormField label="District" required>
                        <select style={inputStyle} required value={officerForm.district}
                            onChange={(e) => setOfficerForm({ ...officerForm, district: e.target.value, block: "", gram_panchayat: "" })}>
                            <option value="">Select district</option>{districts.map((item) => <option key={item.district} value={item.district}>{item.district}</option>)}
                        </select>
                    </FormField>}
                    {["gp", "block"].includes(officerForm.officer_level) && <FormField label="Block" required>
                        <select style={inputStyle} required value={officerForm.block}
                            onChange={(e) => setOfficerForm({ ...officerForm, block: e.target.value, gram_panchayat: "" })}>
                            <option value="">Select block</option>{blocks.map((block) => <option key={block} value={block}>{block}</option>)}
                        </select>
                    </FormField>}
                    {officerForm.officer_level === "gp" && <FormField label="Gram Panchayat" required>
                        <select style={inputStyle} required value={officerForm.gram_panchayat}
                            onChange={(e) => setOfficerForm({ ...officerForm, gram_panchayat: e.target.value })}>
                            <option value="">Select Gram Panchayat</option>{gramPanchayats.map((gp) => <option key={gp} value={gp}>{gp}</option>)}
                        </select>
                    </FormField>}
                    {sectionErrors.districts && <p style={{ color: "#b45309" }}>District list could not load: {sectionErrors.districts}</p>}
                    {sectionErrors.locations && <p style={{ color: "#b45309" }}>Block/GP list could not load: {sectionErrors.locations}</p>}
                    <p style={{ fontSize: 12, color: "#64748b" }}>The account is created through your existing create-officer Edge Function. The password is not displayed again after submission.</p>
                    <button className="gs-admin-primary-btn" type="submit" disabled={saving}>{saving ? "Creating..." : "Create Officer"}</button>
                </form>
            </Modal>}

            {modal?.type === "scheme" && <Modal title={schemeForm.id ? "Edit Government Scheme" : "Add Government Scheme"} onClose={() => setModal(null)} wide>
                <form onSubmit={saveScheme}>
                    <FormField label="Scheme Title" required><input style={inputStyle} required value={schemeForm.title}
                        onChange={(e) => setSchemeForm({ ...schemeForm, title: e.target.value })} /></FormField>
                    <FormField label="Description" required><textarea style={{ ...inputStyle, resize: "vertical" }} rows={4} required value={schemeForm.description}
                        onChange={(e) => setSchemeForm({ ...schemeForm, description: e.target.value })} /></FormField>
                    <FormField label="Category"><input style={inputStyle} value={schemeForm.category}
                        onChange={(e) => setSchemeForm({ ...schemeForm, category: e.target.value })} /></FormField>
                    <FormField label="Eligibility"><textarea style={inputStyle} rows={3} value={schemeForm.eligibility}
                        onChange={(e) => setSchemeForm({ ...schemeForm, eligibility: e.target.value })} /></FormField>
                    <FormField label="Benefits"><textarea style={inputStyle} rows={3} value={schemeForm.benefits}
                        onChange={(e) => setSchemeForm({ ...schemeForm, benefits: e.target.value })} /></FormField>
                    <FormField label="Documents Required"><textarea style={inputStyle} rows={3} value={schemeForm.documents_required}
                        onChange={(e) => setSchemeForm({ ...schemeForm, documents_required: e.target.value })} /></FormField>
                    <FormField label="Application Link"><input style={inputStyle} type="url" value={schemeForm.application_link}
                        onChange={(e) => setSchemeForm({ ...schemeForm, application_link: e.target.value })} /></FormField>
                    <FormField label="Publication"><label><input type="checkbox" checked={schemeForm.published}
                        onChange={(e) => setSchemeForm({ ...schemeForm, published: e.target.checked })} /> Publish immediately</label></FormField>
                    <button className="gs-admin-primary-btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Save Scheme"}</button>
                </form>
            </Modal>}

            {modal?.type === "notice" && <Modal title={noticeForm.id ? "Edit Notice" : "Create Notice"} onClose={() => setModal(null)} wide>
                <form onSubmit={saveNotice}>
                    <FormField label="Notice Title" required><input style={inputStyle} required value={noticeForm.title}
                        onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} /></FormField>
                    <FormField label="Notice Description" required><textarea style={inputStyle} rows={5} required value={noticeForm.description}
                        onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })} /></FormField>
                    <FormField label="Publication"><label><input type="checkbox" checked={noticeForm.published}
                        onChange={(e) => setNoticeForm({ ...noticeForm, published: e.target.checked })} /> Publish immediately</label></FormField>
                    <button className="gs-admin-primary-btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Save Notice"}</button>
                </form>
            </Modal>}

            {modal?.type === "notification" && <Modal title="Send Resident Notification" onClose={() => setModal(null)} wide>
                <form onSubmit={sendNotification}>
                    <FormField label="Recipients" required><select style={inputStyle} value={notificationForm.recipient}
                        onChange={(e) => setNotificationForm({ ...notificationForm, recipient: e.target.value, user_id: "" })}>
                        <option value="all">All residents ({residentAccounts.length})</option><option value="single">One resident</option>
                    </select></FormField>
                    {notificationForm.recipient === "single" && <FormField label="Select Resident" required>
                        <select style={inputStyle} required value={notificationForm.user_id}
                            onChange={(e) => setNotificationForm({ ...notificationForm, user_id: e.target.value })}>
                            <option value="">Select resident</option>{residentAccounts.map((person) =>
                                <option key={person.id} value={person.id}>{person.full_name} — {person.email || person.phone || person.id}</option>)}
                        </select>
                    </FormField>}
                    <FormField label="Notification Title" required><input style={inputStyle} required maxLength={150}
                        value={notificationForm.title} onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })} /></FormField>
                    <FormField label="Message" required><textarea style={inputStyle} rows={5} required
                        value={notificationForm.message} onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })} /></FormField>
                    <p style={{ fontSize: 12, color: "#64748b" }}>This sends an in-app notification. It does not send an email or SMS.</p>
                    <button className="gs-admin-primary-btn" type="submit" disabled={saving || !residentAccounts.length}>
                        {saving ? "Sending..." : "Send Notification"}
                    </button>
                </form>
            </Modal>}
        </div>
    );
}
