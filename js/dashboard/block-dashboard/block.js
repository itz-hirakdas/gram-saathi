
import { supabase } from "../../auth/supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const LOGIN_URL = "../../../pages/auth/login.html";

    let currentUser = null;
    let currentAssignment = null;

    const $ = (id) => document.getElementById(id);

    // =========================================
    // INITIALIZATION
    // =========================================

    async function initializeDashboard() {
        try {
            const {
                data: { session },
                error
            } = await supabase.auth.getSession();

            if (error) throw error;

            if (!session) {
                window.location.replace(LOGIN_URL);
                return;
            }

            currentUser = session.user;

            await loadOfficerProfile();
            await loadOfficerAssignment();

            setupNavigation();
            setupMobileSidebar();
            setupLogout();
            updateDate();

            await loadDashboardData();

        } catch (error) {
            console.error("Block Dashboard initialization error:", error);
            alert(error.message || "Unable to load the Block Officer Dashboard.");
        }
    }

    // =========================================
    // OFFICER PROFILE
    // =========================================

    async function loadOfficerProfile() {
        const { data, error } = await supabase
            .from("profiles")
            .select("id, full_name, email, phone, role")
            .eq("id", currentUser.id)
            .single();

        if (error) throw error;

        if (!data || data.role !== "block_officer") {
            await supabase.auth.signOut();
            window.location.replace(LOGIN_URL);
            return;
        }

        const name = data.full_name || "Block Officer";

        $("officerName").textContent = name;
        $("welcomeName").textContent = name;
        $("profileName").textContent = name;
        $("profileEmail").textContent = data.email || currentUser.email || "Not available";
        $("profilePhone").textContent = data.phone || "Not available";
    }

    // =========================================
    // OFFICER ASSIGNMENT
    // =========================================

    async function loadOfficerAssignment() {
        const { data, error } = await supabase
            .from("officer_assignments")
            .select("officer_level, state, district, block")
            .eq("officer_id", currentUser.id)
            .single();

        if (error) throw error;

        if (!data || data.officer_level !== "block") {
            throw new Error("No valid Block Officer assignment was found.");
        }

        currentAssignment = data;

        $("officerState").textContent = data.state || "Not assigned";
        $("officerDistrict").textContent = data.district || "Not assigned";
        $("officerBlock").textContent = data.block || "Not assigned";

        $("profileDistrict").textContent = data.district || "Not assigned";
        $("profileBlock").textContent = data.block || "Not assigned";
    }

    // =========================================
    // DASHBOARD DATA
    // =========================================

    async function loadDashboardData() {
        await Promise.all([
            loadApplications(),
            loadComplaints(),
            loadResidents(),
            loadNotices()
        ]);
    }

    // =========================================
    // APPLICATIONS
    // =========================================

    async function loadApplications() {
        const tbody = $("applicationsTable");
        const recentBody = $("recentApplicationsTable");

        const { data, error } = await supabase
            .from("applications")
            .select("id, application_number, service_name, status, applicant_name, created_at")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Applications error:", error);
            showTableMessage(tbody, 5, "Unable to load applications.");
            showTableMessage(recentBody, 5, "Unable to load applications.");
            return;
        }

        const applications = data || [];

        $("totalApplications").textContent = applications.length;

        $("pendingApplications").textContent =
            applications.filter(item =>
                ["pending", "under_review"].includes(item.status)
            ).length;

        if (!applications.length) {
            showTableMessage(tbody, 5, "No applications found.");
            showTableMessage(recentBody, 5, "No applications found.");
            return;
        }

        tbody.innerHTML = applications.map(renderApplicationRow).join("");

        recentBody.innerHTML = applications
            .slice(0, 5)
            .map(renderApplicationRow)
            .join("");
    }

    function renderApplicationRow(item) {
        return `
            <tr>
                <td>${escapeHTML(item.application_number || "N/A")}</td>
                <td>${escapeHTML(item.applicant_name || "N/A")}</td>
                <td>${escapeHTML(item.service_name || "N/A")}</td>
                <td>${statusBadge(item.status)}</td>
                <td>${formatDate(item.created_at)}</td>
            </tr>
        `;
    }

    // =========================================
    // COMPLAINTS
    // =========================================

    async function loadComplaints() {
        const tbody = $("complaintsTable");

        const { data, error } = await supabase
            .from("complaints")
            .select("id, tracking_id, subject, status, created_at")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Complaints error:", error);
            showTableMessage(tbody, 4, "Unable to load complaints.");
            return;
        }

        const complaints = data || [];

        $("totalComplaints").textContent = complaints.length;

        $("openComplaints").textContent =
            complaints.filter(item =>
                ["open", "pending", "under_review"].includes(item.status)
            ).length;

        if (!complaints.length) {
            showTableMessage(tbody, 4, "No complaints found.");
            return;
        }

        tbody.innerHTML = complaints.map(item => `
            <tr>
                <td>${escapeHTML(item.tracking_id || "N/A")}</td>
                <td>${escapeHTML(item.subject || "N/A")}</td>
                <td>${statusBadge(item.status)}</td>
                <td>${formatDate(item.created_at)}</td>
            </tr>
        `).join("");
    }

    // =========================================
    // RESIDENTS
    // =========================================

    async function loadResidents() {
        const tbody = $("residentsTable");

        const { data, error } = await supabase
            .from("profiles")
            .select("id, full_name, email, phone")
            .eq("role", "resident")
            .order("full_name", { ascending: true });

        if (error) {
            console.error("Residents error:", error);
            showTableMessage(tbody, 3, "Unable to load residents.");
            return;
        }

        const residents = data || [];

        if (!residents.length) {
            showTableMessage(tbody, 3, "No residents found.");
            return;
        }

        tbody.innerHTML = residents.map(item => `
            <tr>
                <td>${escapeHTML(item.full_name || "N/A")}</td>
                <td>${escapeHTML(item.email || "N/A")}</td>
                <td>${escapeHTML(item.phone || "N/A")}</td>
            </tr>
        `).join("");
    }

    // =========================================
    // GRAM PANCHAYAT DIRECTORY
    // =========================================

    function loadGramPanchayats() {
        showTableMessage(
            $("gramPanchayatsTable"),
            3,
            "Gram Panchayat directory will be connected after verifying the location table columns."
        );
    }

    // =========================================
    // PUBLIC NOTICES
    // =========================================

    async function loadNotices() {
        const container = $("noticesList");

        const { data, error } = await supabase
            .from("notices")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Notices error:", error);
            container.innerHTML =
                '<p class="empty-state">Unable to load notices.</p>';
            return;
        }

        if (!data || !data.length) {
            container.innerHTML =
                '<p class="empty-state">No notices available.</p>';
            return;
        }

        container.innerHTML = data.map(notice => `
            <div class="notice-item">
                <h4>${escapeHTML(notice.title || "Public Notice")}</h4>
                <p>${escapeHTML(notice.content || notice.message || "")}</p>
                <small>${formatDate(notice.created_at)}</small>
            </div>
        `).join("");
    }

    // =========================================
    // NAVIGATION
    // =========================================

    function setupNavigation() {
        const links = document.querySelectorAll(".nav-link[data-section]");
        const sections = document.querySelectorAll(".dashboard-section");

        links.forEach(link => {
            link.addEventListener("click", event => {
                event.preventDefault();

                const section = link.dataset.section;

                links.forEach(item => item.classList.remove("active"));
                link.classList.add("active");

                sections.forEach(item => item.classList.remove("active"));

                const target = $(section + "Section");

                if (target) {
                    target.classList.add("active");
                }

                $("pageTitle").textContent =
                    link.querySelector("span").textContent;

                closeMobileSidebar();
            });
        });

        document.querySelectorAll("[data-open-section]").forEach(button => {
            button.addEventListener("click", () => {
                const section = button.dataset.openSection;

                const link = document.querySelector(
                    `.nav-link[data-section="${section}"]`
                );

                if (link) link.click();
            });
        });
    }

    // =========================================
    // MOBILE SIDEBAR
    // =========================================

    function setupMobileSidebar() {
        $("menuToggle").addEventListener("click", () => {
            $("sidebar").classList.toggle("open");
            $("sidebarOverlay").classList.toggle("show");
        });

        $("sidebarOverlay").addEventListener(
            "click",
            closeMobileSidebar
        );
    }

    function closeMobileSidebar() {
        $("sidebar").classList.remove("open");
        $("sidebarOverlay").classList.remove("show");
    }

    // =========================================
    // LOGOUT
    // =========================================

    function setupLogout() {
        $("logoutButton").addEventListener("click", async () => {
            const confirmed = confirm("Are you sure you want to logout?");

            if (!confirmed) return;

            const { error } = await supabase.auth.signOut();

            if (error) {
                console.error("Logout error:", error);
                alert("Unable to logout. Please try again.");
                return;
            }

            window.location.replace(LOGIN_URL);
        });
    }

    // =========================================
    // HELPERS
    // =========================================

    function showTableMessage(tbody, colspan, message) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${colspan}" class="empty-state">
                    ${escapeHTML(message)}
                </td>
            </tr>
        `;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function statusBadge(status) {
        const value = String(status || "unknown").toLowerCase();

        return `
            <span class="status-badge status-${escapeHTML(value)}">
                ${escapeHTML(value.replace(/_/g, " "))}
            </span>
        `;
    }

    function formatDate(value) {
        if (!value) return "N/A";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "N/A";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function updateDate() {
        $("currentDate").textContent =
            new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    }

    // =========================================
    // START DASHBOARD
    // =========================================

    initializeDashboard();
});
