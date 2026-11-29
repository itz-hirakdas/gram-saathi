
import { supabase } from "../../auth/supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    "use strict";


    // =========================================
    // MOBILE SIDEBAR NAVIGATION
    // =========================================

    const mobileMenuToggle = document.getElementById("mobileMenuToggle");
    const residentSidebar = document.getElementById("residentSidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    function openMobileMenu() {
        if (!mobileMenuToggle || !residentSidebar || !sidebarOverlay) return;

        residentSidebar.classList.add("mobile-open");
        sidebarOverlay.classList.add("active");
        document.body.classList.add("sidebar-menu-open");

        mobileMenuToggle.setAttribute("aria-expanded", "true");
        mobileMenuToggle.setAttribute("aria-label", "Close navigation menu");

        mobileMenuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    }

    function closeMobileMenu() {
        if (!mobileMenuToggle || !residentSidebar || !sidebarOverlay) return;

        residentSidebar.classList.remove("mobile-open");
        sidebarOverlay.classList.remove("active");
        document.body.classList.remove("sidebar-menu-open");

        mobileMenuToggle.setAttribute("aria-expanded", "false");
        mobileMenuToggle.setAttribute("aria-label", "Open navigation menu");

        mobileMenuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }

    mobileMenuToggle?.addEventListener("click", () => {
        const isOpen = residentSidebar?.classList.contains("mobile-open");

        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    sidebarOverlay?.addEventListener("click", closeMobileMenu);

    residentSidebar?.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
    });


    const logoutButton = document.getElementById("logoutButton");
    const dashboardMessage = document.getElementById("dashboardMessage");

    const LOGIN_URL = "../../../pages/auth/login.html";

    let redirecting = false;
    let currentUserId = null;
    let currentProfile = null;
    let isEditingProfile = false;

    // =========================================
    // HELPER FUNCTIONS
    // =========================================

    function showMessage(message) {
        if (!dashboardMessage) return;

        dashboardMessage.hidden = false;
        dashboardMessage.textContent = message;
    }

    function hideMessage() {
        if (dashboardMessage) {
            dashboardMessage.hidden = true;
        }
    }

    function logSupabaseError(section, error) {
        console.error(`${section} Supabase error:`, {
            message: error?.message,
            details: error?.details,
            hint: error?.hint,
            code: error?.code,
            error
        });
    }

    function getInitials(name) {
        return (name || "Resident")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");
    }

    function redirectToLogin() {
        if (redirecting) return;

        redirecting = true;
        window.location.replace(LOGIN_URL);
    }

    function setText(selector, value) {
        document.querySelectorAll(selector).forEach(element => {
            element.textContent = value;
        });
    }

    function formatDate(date) {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function setCount(id, count) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = count;
        }
    }

    // =========================================
    // CURRENT DATE
    // =========================================

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // =========================================
    // AUTHENTICATION
    // =========================================

    const {
        data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || !session) {
            redirectToLogin();
        }
    });

    // =========================================
    // LOAD RESIDENT PROFILE
    // =========================================

    
        async function loadProfile(user) {
            const { data: profile, error } = await supabase
                .from("profiles")
                .select("full_name, phone, email, role")
                .eq("id", user.id)
                .single();

            if (error) {
                logSupabaseError("Profile", error);
                throw error;
            }

            if (!profile || profile.role !== "resident") {
                throw new Error("Resident profile not found or unauthorized.");
            }

            currentUserId = user.id;
            currentProfile = profile;

            renderProfile(profile);

            const fullName = profile.full_name || "Resident";

            setText("[data-resident-name]", fullName);
            setText("#welcomeResidentName", fullName);
            setText(".resident-initials", getInitials(fullName));

            const locationElement = document.querySelector(".welcome-location span");

            if (locationElement) {
                locationElement.textContent =
                    "Welcome to your Gram Saathi resident portal.";
            }

            return profile;
        }

        // =========================================
        // RENDER PROFILE DETAILS
        // =========================================

        function renderProfile(profile) {
            const fullName = document.getElementById("profileFullName");
            const email = document.getElementById("profileEmail");
            const phone = document.getElementById("profilePhone");

            if (fullName) {
                fullName.textContent = profile.full_name || "Not provided";
            }

            if (email) {
                email.textContent = profile.email || "Not provided";
            }

            if (phone) {
                phone.textContent = profile.phone || "Not provided";
            }

            document.getElementById("editFullName").value =
                profile.full_name || "";

            document.getElementById("editEmail").value =
                profile.email || "";

            document.getElementById("editPhone").value =
                profile.phone || "";
        }

        // =========================================
        // PROFILE EDIT MODE
        // =========================================

        function setProfileEditing(editing) {
            isEditingProfile = editing;

            ["profileFullName", "profileEmail", "profilePhone"]
                .forEach(id => {
                    document.getElementById(id).hidden = editing;
                });

            ["editFullName", "editEmail", "editPhone"]
                .forEach(id => {
                    document.getElementById(id).hidden = !editing;
                });

            document.getElementById("profileActions").hidden = !editing;
            document.getElementById("editProfileButton").hidden = editing;

            const message = document.getElementById("profileMessage");

            if (message) {
                message.hidden = true;
            }
        }

        // =========================================
        // PROFILE MESSAGE
        // =========================================

        function showProfileMessage(message, success = true) {
            const element = document.getElementById("profileMessage");

            if (!element) return;

            element.hidden = false;
            element.textContent = message;
            element.className = success
                ? "profile-message success"
                : "profile-message error";
        }

        // =========================================
        // SAVE PROFILE
        // =========================================

        async function saveProfile() {
            if (!currentUserId || !currentProfile) return;

            const nameInput = document.getElementById("editFullName");
            const emailInput = document.getElementById("editEmail");
            const phoneInput = document.getElementById("editPhone");

            const fullName = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();

            if (!fullName) {
                showProfileMessage("Please enter your full name.", false);
                nameInput.focus();
                return;
            }

            if (!emailInput.checkValidity()) {
                showProfileMessage("Please enter a valid email address.", false);
                emailInput.focus();
                return;
            }

            const saveButton = document.getElementById("saveProfileButton");

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            try {
                const { data, error } = await supabase
                    .from("profiles")
                    .update({
                        full_name: fullName,
                        email: email || null,
                        phone: phone || null
                    })
                    .eq("id", currentUserId)
                    .select("full_name, phone, email, role")
                    .single();

                if (error) {
                    logSupabaseError("Save Profile", error);
                    throw error;
                }

                currentProfile = data;

                renderProfile(data);

                setText("[data-resident-name]", data.full_name);
                setText("#welcomeResidentName", data.full_name);
                setText(".resident-initials", getInitials(data.full_name));

                setProfileEditing(false);

                showProfileMessage("Your profile has been updated successfully!");

            } catch (error) {
                console.error("Profile update failed:", error);

                showProfileMessage(
                    error.message || "Unable to update your profile. Please try again.",
                    false
                );

            } finally {
                saveButton.disabled = false;
                saveButton.textContent = "Save Changes";
            }
        }


    // =========================================
    // LOAD APPLICATIONS
    // =========================================

    
    async function loadApplications(userId) {
        const { data, error } = await supabase
            .from("applications")
            .select(`
                id,
                application_number,
                service_name,
                status,
                application_details,
                admin_message,
                status_updated_at,
                created_at
            `)
            .eq("user_id", userId)
            .order("created_at", { ascending: false });

        if (error) {
            logSupabaseError("Applications", error);
            throw error;
        }

        const applications = data || [];
        
        window._residentApplications = applications;

        const total = applications.length;

        const pending = applications.filter(item =>
            item.status === "pending"
        ).length;

        const approved = applications.filter(item =>
            item.status === "approved"
        ).length;

        const statCards = document.querySelectorAll(".stat-card");

        if (statCards.length >= 2) {
            const totalElement = statCards[0].querySelector("h2");
            const pendingElement = statCards[1].querySelector("h2");

            if (totalElement) totalElement.textContent = total;
            if (pendingElement) pendingElement.textContent = pending;
        }

        if (statCards.length >= 3) {
            const approvedElement = statCards[2].querySelector("h2");

            if (approvedElement) {
                approvedElement.textContent = approved;
            }
        }

        renderApplications(applications);
    }

    // =========================================
    // RENDER RECENT APPLICATIONS
    // =========================================

    
    function renderApplications(applications) {
        const tbody = document.querySelector("#applications tbody");

        if (!tbody) return;

        // Add the View heading if it does not already exist.
        const headerRow = document.querySelector("#applications thead tr");

        if (headerRow && !headerRow.querySelector(".application-view-heading")) {
            const heading = document.createElement("th");
            heading.className = "application-view-heading";
            heading.textContent = "Details";
            headerRow.appendChild(heading);
        }

        tbody.replaceChildren();

        if (!applications.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "You have not submitted any applications yet.";
            cell.style.textAlign = "center";

            row.appendChild(cell);
            tbody.appendChild(row);

            return;
        }

        applications.forEach(application => {
            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = application.application_number || "N/A";

            const serviceCell = document.createElement("td");
            serviceCell.textContent = application.service_name || "N/A";

            const dateCell = document.createElement("td");
            dateCell.textContent = formatDate(application.created_at);

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            const status = (application.status || "pending").toLowerCase();

            statusBadge.className = "status";

            if (status === "approved") {
                statusBadge.classList.add("approved");
            } else if (status === "rejected") {
                statusBadge.classList.add("rejected");
            } else if (status === "in_progress" || status === "under_review") {
                statusBadge.classList.add("in-progress");
            } else {
                statusBadge.classList.add("pending");
            }

            statusBadge.textContent = status
                .replace(/_/g, " ")
                .replace(/\b\w/g, letter => letter.toUpperCase());

            statusCell.appendChild(statusBadge);

            const actionCell = document.createElement("td");

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "btn-secondary";
            viewButton.textContent = "View";
            viewButton.dataset.applicationId = application.id;
            viewButton.addEventListener("click", () => {
                console.log("VIEW BUTTON CLICKED:", application.id);
                console.log("APPLICATION DATA:", window._residentApplications);
                showApplicationDetails(application.id);
            });

            actionCell.appendChild(viewButton);

            row.append(
                idCell,
                serviceCell,
                dateCell,
                statusCell,
                actionCell
            );

            tbody.appendChild(row);
        });
    }


    
    function showApplicationDetails(applicationId) {
        const applications = window._residentApplications || [];

        const application = applications.find(item =>
            item.id === applicationId
        );

        if (!application) {
            console.error("Application not found:", applicationId);
            return;
        }

        const section = document.getElementById("applications");

        if (!section) {
            console.error("Applications section not found");
            return;
        }

        // Create overlay if it does not exist
        let overlay = document.getElementById("applicationDetailsOverlay");

        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "applicationDetailsOverlay";
            overlay.hidden = true;
            document.body.appendChild(overlay);
        }

        // Create popup if it does not exist
        let panel = document.getElementById("residentApplicationDetails");

        if (!panel) {
            panel = document.createElement("div");
            panel.id = "residentApplicationDetails";
            panel.className = "content-panel";
            panel.hidden = true;
            section.appendChild(panel);
        }

        panel.replaceChildren();

        function addDetail(label, value) {
            const paragraph = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = label;

            const span = document.createElement("span");
            span.textContent = value || "Not provided";

            paragraph.append(strong, span);
            panel.appendChild(paragraph);
        }

        // Popup heading
        const heading = document.createElement("h2");
        heading.textContent = "Application Details";

        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "btn-secondary";
        closeButton.textContent = "✕ Close";

        function closeDetails() {
            panel.hidden = true;
            overlay.hidden = true;
        }

        closeButton.addEventListener("click", closeDetails);
        overlay.onclick = closeDetails;

        panel.append(heading, closeButton);

        // Application information
        addDetail("Application Number", application.application_number);
        addDetail("Service", application.service_name);
        addDetail("Submitted", formatDate(application.created_at));
        addDetail("Application Description", application.application_details);

        addDetail(
            "Current Status",
            (application.status || "pending")
                .replace(/_/g, " ")
                .replace(/\b\w/g, letter => letter.toUpperCase())
        );

        addDetail(
            "Last Updated",
            formatDate(application.status_updated_at)
        );

        // Administrator message
        const divider = document.createElement("hr");
        panel.appendChild(divider);

        const messageHeading = document.createElement("h3");
        messageHeading.textContent = "Message from Administrator";

        const message = document.createElement("p");
        message.className = "application-admin-message";
        message.textContent = application.admin_message ||
            "No message or remarks have been provided by the administrator yet.";

        panel.append(messageHeading, message);

        // Show popup and blurred background
        overlay.hidden = false;
        panel.hidden = false;
    }

    

    // =========================================
    // LOAD COMPLAINTS
    // =========================================

    async function loadComplaints(userId) {
        const { data, error } = await supabase
            .from("complaints")
            .select("id, status")
            .eq("user_id", userId);

        if (error) {
            logSupabaseError("Complaints", error);
            throw error;
        }

        const openComplaints = (data || []).filter(item =>
            ["open", "in_progress"].includes(item.status)
        ).length;

        const statCards = document.querySelectorAll(".stat-card");

        if (statCards.length >= 4) {
            const element = statCards[3].querySelector("h2");

            if (element) {
                element.textContent = openComplaints;
            }
        }
    }

    // =========================================
    // LOAD NOTIFICATIONS
    // =========================================

    async function loadNotifications(userId) {
        const { data, error } = await supabase
            .from("notifications")
            .select("id, is_read")
            .eq("user_id", userId);

        if (error) {
            logSupabaseError("Notifications", error);
            throw error;
        }

        const unread = (data || []).filter(item =>
            !item.is_read
        ).length;

        setCount("notificationCount", unread);

        const badge = document.querySelector(".nav-badge");

        if (badge) {
            badge.textContent = unread;
            badge.hidden = unread === 0;
        }

        const dot = document.querySelector(".notification-dot");

        if (dot) {
            dot.hidden = unread === 0;
        }
    }



        async function loadPersonalNotifications() {
            const notificationList = document.getElementById("personalNotificationList");

            if (!notificationList || !currentUserId) return;

            notificationList.textContent = "Loading notifications...";

            try {
                const { data, error } = await supabase
                    .from("notifications")
                    .select("id, title, message, is_read, created_at")
                    .eq("user_id", currentUserId)
                    .order("created_at", { ascending: false });

                if (error) throw error;

                notificationList.replaceChildren();

                if (!data || data.length === 0) {
                    notificationList.textContent = "You have no notifications yet.";
                    return;
                }

                data.forEach(notification => {
                    const item = document.createElement("div");
                    item.className = `notification-item ${notification.is_read ? "" : "unread"}`;

                    const icon = document.createElement("div");
                    icon.className = "notification-item-icon";
                    icon.innerHTML = '<i class="fa-solid fa-bell"></i>';

                    const content = document.createElement("div");
                    content.className = "notification-item-content";

                    const heading = document.createElement("h4");
                    heading.textContent = notification.title || "Notification";

                    const message = document.createElement("p");
                    message.textContent = notification.message || "";

                    const date = document.createElement("small");
                    date.textContent = formatDate(notification.created_at);

                    content.append(heading, message, date);
                    item.append(icon, content);

                    if (!notification.is_read) {
                        const readButton = document.createElement("button");
                        readButton.type = "button";
                        readButton.className = "notification-read-button";
                        readButton.textContent = "Mark as Read";
                        readButton.dataset.notificationId = notification.id;

                        item.appendChild(readButton);
                    }

                    notificationList.appendChild(item);
                });

            } catch (error) {
                console.error("Personal notifications error:", error);
                notificationList.textContent = "Unable to load your notifications.";
            }
        }


        // Mark individual notification as read
        document.addEventListener("click", async event => {
            const button = event.target.closest(".notification-read-button");

            if (!button || !currentUserId) return;

            const notificationId = button.dataset.notificationId;

            button.disabled = true;
            button.textContent = "Updating...";

            try {
                const { error } = await supabase
                    .from("notifications")
                    .update({ is_read: true })
                    .eq("id", notificationId)
                    .eq("user_id", currentUserId);

                if (error) throw error;

                await loadPersonalNotifications();
                await loadNotifications(currentUserId);

            } catch (error) {
                console.error("Mark notification as read error:", error);
                alert("Unable to update notification. Please try again.");
                button.disabled = false;
                button.textContent = "Mark as Read";
            }
        });


        // Mark all notifications as read
        const markAllNotificationsButton = document.getElementById("markAllNotificationsRead");

        if (markAllNotificationsButton) {
            markAllNotificationsButton.addEventListener("click", async () => {
                if (!currentUserId) return;

                markAllNotificationsButton.disabled = true;
                markAllNotificationsButton.textContent = "Updating...";

                try {
                    const { error } = await supabase
                        .from("notifications")
                        .update({ is_read: true })
                        .eq("user_id", currentUserId)
                        .eq("is_read", false);

                    if (error) throw error;

                    await loadPersonalNotifications();
                    await loadNotifications(currentUserId);

                } catch (error) {
                    console.error("Mark all notifications as read error:", error);
                    alert("Unable to update notifications. Please try again.");
                } finally {
                    markAllNotificationsButton.disabled = false;
                    markAllNotificationsButton.textContent = "Mark All as Read";
                }
            });
        }


    // =========================================
    // LOAD PUBLIC NOTICES
    // =========================================

    async function loadNotices() {
        const { data, error } = await supabase
            .from("notices")
            .select("id, title, description, created_at")
            .eq("published", true)
            .order("created_at", { ascending: false })
            .limit(3);

        if (error) {
            logSupabaseError("Notices", error);
            throw error;
        }

        const noticeList = document.querySelector(".notice-list");

        if (!noticeList) return;

        noticeList.replaceChildren();

        if (!data || data.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No new announcements available.";
            empty.style.color = "#687582";

            noticeList.appendChild(empty);
            return;
        }

        data.forEach(notice => {
            const item = document.createElement("div");
            item.className = "notice-item";

            const icon = document.createElement("div");
            icon.className = "notice-icon notice-blue";

            const iconElement = document.createElement("i");
            iconElement.className = "fa-solid fa-bullhorn";

            icon.appendChild(iconElement);

            const content = document.createElement("div");
            content.className = "notice-content";

            const title = document.createElement("h3");
            title.textContent = notice.title || "Announcement";

            const description = document.createElement("p");
            description.textContent = notice.description || "";

            const date = document.createElement("span");
            date.textContent = formatDate(notice.created_at);

            content.append(title, description, date);
            item.append(icon, content);

            noticeList.appendChild(item);
        });
    }


    // ==========================================
    // LOAD GOVERNMENT SCHEMES
    // ==========================================

    async function loadGovernmentSchemes() {
        const schemesContainer = document.getElementById("governmentSchemesList");

        if (!schemesContainer) return;

        schemesContainer.textContent = "Loading government schemes...";

        try {
            const { data, error } = await supabase
                .from("government_schemes")
                .select("*")
                .eq("published", true)
                .order("created_at", { ascending: false });

            if (error) throw error;

            schemesContainer.replaceChildren();

            if (!data || data.length === 0) {
                schemesContainer.textContent = "No government schemes are currently available.";
                return;
            }

            data.forEach(scheme => {
                const card = document.createElement("div");
                card.className = "content-panel scheme-card";

                const category = document.createElement("span");
                category.className = "scheme-category";
                category.textContent = scheme.category || "General";

                const title = document.createElement("h3");
                title.textContent = scheme.title;

                const description = document.createElement("p");
                description.textContent = scheme.description;

                const details = document.createElement("div");
                details.className = "scheme-details";

                if (scheme.eligibility) {
                    const eligibility = document.createElement("p");
                    eligibility.textContent = "Eligibility: " + scheme.eligibility;
                    details.appendChild(eligibility);
                }

                if (scheme.benefits) {
                    const benefits = document.createElement("p");
                    benefits.textContent = "Benefits: " + scheme.benefits;
                    details.appendChild(benefits);
                }

                if (scheme.documents_required) {
                    const documents = document.createElement("p");
                    documents.textContent = "Documents Required: " + scheme.documents_required;
                    details.appendChild(documents);
                }

                card.append(category, title, description, details);

                if (scheme.application_link) {
                    try {
                        const url = new URL(scheme.application_link);

                        if (url.protocol === "https:" || url.protocol === "http:") {
                            const link = document.createElement("a");
                            link.href = url.href;
                            link.target = "_blank";
                            link.rel = "noopener noreferrer";
                            link.className = "btn-primary";
                            link.textContent = "Apply Now";
                            card.appendChild(link);
                        }
                    } catch {
                        console.warn("Invalid application link for scheme:", scheme.title);
                    }
                }

                schemesContainer.appendChild(card);
            });

        } catch (error) {
            console.error("Government schemes loading error:", error);
            schemesContainer.textContent = "Unable to load government schemes. Please try again later.";
        }
    }




    // =========================================
    // LOAD COMPLETE DASHBOARD
    // =========================================

    async function loadDashboard() {
        try {
            showMessage("Loading your dashboard...");

            const {
                data: { user },
                error: authError
            } = await supabase.auth.getUser();

            if (authError) {
                logSupabaseError("Authentication", authError);
                redirectToLogin();
                return;
            }

            if (!user) {
                redirectToLogin();
                return;
            }

            await loadProfile(user);

            const tasks = [
                ["Applications", loadApplications(user.id)],
                ["Complaints", loadComplaints(user.id)],
                ["Complaint History", loadResidentComplaints()],
                ["Notifications", loadNotifications(user.id)],
                ["Personal Notifications", loadPersonalNotifications()],
                ["Notices", loadNotices()],
                ["Government Schemes", loadGovernmentSchemes()]
            ];

            const results = await Promise.allSettled(
                tasks.map(([, task]) => task)
            );

            const failedSections = [];

            results.forEach((result, index) => {
                if (result.status === "rejected") {
                    console.error(
                        `${tasks[index][0]} loading failed:`,
                        result.reason
                    );

                    failedSections.push(tasks[index][0]);
                }
            });

            if (failedSections.length > 0) {
                showMessage(
                    `Unable to load: ${failedSections.join(", ")}. Please try again later.`
                );
            } else {
                hideMessage();
                console.log("Gram Saathi dashboard loaded successfully.");
            }

        } catch (error) {
            console.error("Dashboard loading error:", error);

            showMessage(
                "Unable to load your dashboard. Please refresh or contact support."
            );
        }
    }



    // =========================================
    // SERVICE APPLICATION SUBMISSION
    // =========================================

    const serviceApplicationCard = document.getElementById("serviceApplicationCard");
    const serviceApplicationForm = document.getElementById("serviceApplicationForm");
    const applicationService = document.getElementById("applicationService");
    const applicationApplicantName = document.getElementById("applicationApplicantName");
    const applicationApplicantPhone = document.getElementById("applicationApplicantPhone");
    const applicationDetails = document.getElementById("applicationDetails");
    const applicationFormMessage = document.getElementById("applicationFormMessage");
    const submitApplicationButton = document.getElementById("submitApplicationButton");

    function showApplicationMessage(message, success = true) {
        if (!applicationFormMessage) return;

        applicationFormMessage.hidden = false;
        applicationFormMessage.textContent = message;
        applicationFormMessage.className = success
            ? "profile-message success"
            : "profile-message error";
    }

    // Open form when resident selects a service
    document.querySelectorAll(".apply-service-btn").forEach(button => {
        button.addEventListener("click", () => {
            if (!currentUserId) {
                alert("Please wait while your account loads.");
                return;
            }

            applicationService.value = button.dataset.service || "";

            applicationApplicantName.value =
                currentProfile?.full_name || "";

            applicationApplicantPhone.value =
                currentProfile?.phone || "";

            applicationDetails.value = "";

            applicationFormMessage.hidden = true;
            serviceApplicationCard.hidden = false;

            serviceApplicationCard.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    });

    // Cancel application
    document.getElementById("cancelApplicationButton")
        ?.addEventListener("click", () => {
            serviceApplicationForm.reset();
            serviceApplicationCard.hidden = true;
            applicationFormMessage.hidden = true;
        });

    // Generate application number
    function generateApplicationNumber() {
        const date = new Date();
        const datePart = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("");

        const randomPart = crypto.randomUUID()
            .replace(/-/g, "")
            .substring(0, 8)
            .toUpperCase();

        return `GS-${datePart}-${randomPart}`;
    }

    // Submit application to Supabase
    serviceApplicationForm?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentUserId) {
            showApplicationMessage(
                "Your account is not loaded. Please refresh the page.",
                false
            );
            return;
        }

        const applicantName = applicationApplicantName.value.trim();
        const applicantPhone = applicationApplicantPhone.value.trim();
        const serviceName = applicationService.value.trim();
        const details = applicationDetails.value.trim();

        if (!applicantName || !applicantPhone || !serviceName || !details) {
            showApplicationMessage(
                "Please complete all required fields.",
                false
            );
            return;
        }

        if (!/^[0-9]{10}$/.test(applicantPhone)) {
            showApplicationMessage(
                "Please enter a valid 10-digit phone number.",
                false
            );
            return;
        }

        submitApplicationButton.disabled = true;
        submitApplicationButton.textContent = "Submitting...";

        try {
            const applicationNumber = generateApplicationNumber();

            const { error } = await supabase
                .from("applications")
                .insert({
                    user_id: currentUserId,
                    application_number: applicationNumber,
                    service_name: serviceName,
                    status: "pending",
                    applicant_name: applicantName,
                    applicant_phone: applicantPhone,
                    application_details: details
                });

            if (error) {
                logSupabaseError("Submit Application", error);
                throw error;
            }

            showApplicationMessage(
                `Application submitted successfully! Your application number is ${applicationNumber}. Please save this number for future reference.`,
                true
            );

            serviceApplicationForm.reset();

            // Refresh application statistics and list
            await loadApplications(currentUserId);

        } catch (error) {
            console.error("Application submission failed:", error);

            showApplicationMessage(
                error.message || "Unable to submit your application. Please try again.",
                false
            );

        } finally {
            submitApplicationButton.disabled = false;
            submitApplicationButton.textContent = "Submit Application";
        }
    });



    // =========================================
    // COMPLAINT MANAGEMENT
    // =========================================

    const complaintForm = document.getElementById("complaintForm");
    const complaintSubject = document.getElementById("complaintSubject");
    const complaintDescription = document.getElementById("complaintDescription");
    const complaintMessage = document.getElementById("complaintMessage");
    const complaintsTableBody = document.getElementById("complaintsTableBody");
    const submitComplaintButton = document.getElementById("submitComplaintButton");

    function showComplaintMessage(message, success = true) {
        if (!complaintMessage) return;

        complaintMessage.hidden = false;
        complaintMessage.textContent = message;
        complaintMessage.className = success
            ? "profile-message success"
            : "profile-message error";
    }

    // Load resident complaints

    
    async function loadResidentComplaints() {
        if (!currentUserId || !complaintsTableBody) return;

        complaintsTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    Loading complaints...
                </td>
            </tr>
        `;

        const { data, error } = await supabase
            .from("complaints")
            .select("id, tracking_id, subject, description, status, created_at")
            .eq("user_id", currentUserId)
            .order("created_at", { ascending: false });

        if (error) {
            logSupabaseError("Complaint History", error);

            complaintsTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center;">
                        Unable to load complaints.
                    </td>
                </tr>
            `;
            return;
        }

        window._residentComplaints = data || [];
        complaintsTableBody.replaceChildren();

        if (!data || data.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "You have not submitted any complaints yet.";
            cell.style.textAlign = "center";

            row.appendChild(cell);
            complaintsTableBody.appendChild(row);
            return;
        }

        data.forEach(complaint => {
            const row = document.createElement("tr");

            const trackingCell = document.createElement("td");
            const trackingBadge = document.createElement("span");

            trackingBadge.className = "complaint-tracking-id";
            trackingBadge.textContent = complaint.tracking_id || "Generating...";
            trackingCell.appendChild(trackingBadge);

            const subjectCell = document.createElement("td");
            subjectCell.textContent = complaint.subject || "N/A";

            const descriptionCell = document.createElement("td");
            descriptionCell.textContent = complaint.description || "N/A";

            const dateCell = document.createElement("td");
            dateCell.textContent = formatDate(complaint.created_at);

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");

            const status = (complaint.status || "open").toLowerCase();

            badge.className = "status";

            if (status === "resolved" || status === "closed") {
                badge.classList.add("approved");
            } else if (status === "open") {
                badge.classList.add("pending");
            } else {
                badge.classList.add("review");
            }

            badge.textContent = status
                .replace(/_/g, " ")
                .replace(/\b\w/g, letter => letter.toUpperCase());

            statusCell.appendChild(badge);

            const actionCell = document.createElement("td");
            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.className = "btn-secondary";
            viewButton.textContent = "View";

            viewButton.addEventListener("click", () => {
                showComplaintDetails(complaint.id);
            });

            actionCell.appendChild(viewButton);

            row.append(
                trackingCell,
                subjectCell,
                descriptionCell,
                dateCell,
                statusCell,
                actionCell
            );

            complaintsTableBody.appendChild(row);
        });
    }



    function showComplaintDetails(complaintId) {
        const complaints = window._residentComplaints || [];

        const complaint = complaints.find(item =>
            item.id === complaintId
        );

        if (!complaint) {
            console.error("Complaint not found:", complaintId);
            return;
        }

        const section = document.getElementById("complaints");

        if (!section) return;

        // Create unique overlay
        let overlay = document.getElementById(
            "residentComplaintDetailsOverlay"
        );

        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "residentComplaintDetailsOverlay";
            overlay.className = "resident-complaint-details-overlay";
            overlay.hidden = true;
            document.body.appendChild(overlay);
        }

        // Create unique details panel
        let panel = document.getElementById(
            "residentComplaintDetails"
        );

        if (!panel) {
            panel = document.createElement("div");
            panel.id = "residentComplaintDetails";
            panel.className = "resident-complaint-details-panel content-panel";
            panel.hidden = true;
            section.appendChild(panel);
        }

        panel.replaceChildren();

        // Heading
        const heading = document.createElement("h2");
        heading.textContent = "Complaint Details";

        // Close button
        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "btn-secondary";
        closeButton.textContent = "✕ Close";

        function closeDetails() {
            panel.hidden = true;
            overlay.hidden = true;
        }

        closeButton.addEventListener("click", closeDetails);

        overlay.onclick = closeDetails;

        // Detail rows
        function addDetail(label, value) {
            const wrapper = document.createElement("div");
            wrapper.className = "complaint-detail-row";

            const strong = document.createElement("strong");
            strong.textContent = label;

            const paragraph = document.createElement("p");
            paragraph.textContent = value || "Not provided";

            wrapper.append(strong, paragraph);
            panel.appendChild(wrapper);
        }

        panel.append(heading, closeButton);

        addDetail("Tracking ID", complaint.tracking_id);
        addDetail("Subject", complaint.subject);
        addDetail("Description", complaint.description);
        addDetail("Date Submitted", formatDate(complaint.created_at));

        addDetail(
            "Current Status",
            (complaint.status || "open")
                .replace(/_/g, " ")
                .replace(/\b\w/g, letter => letter.toUpperCase())
        );

        // Show popup
        overlay.hidden = false;
        panel.hidden = false;

        panel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }



    // Submit new complaint
    complaintForm?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentUserId) {
            showComplaintMessage(
                "Your account is still loading. Please refresh the page.",
                false
            );
            return;
        }

        const subject = complaintSubject.value.trim();
        const description = complaintDescription.value.trim();

        if (!subject || !description) {
            showComplaintMessage(
                "Please complete all complaint fields.",
                false
            );
            return;
        }

        submitComplaintButton.disabled = true;
        submitComplaintButton.textContent = "Submitting...";

        try {
            const { data: newComplaint, error } = await supabase
                .from("complaints")
                .insert({
                    user_id: currentUserId,
                    subject,
                    description,
                    status: "open"
                })
                .select("tracking_id")
                .single();

            if (error) {
                logSupabaseError("Submit Complaint", error);
                throw error;
            }

            const trackingId = newComplaint?.tracking_id || "Not available";

            complaintForm.reset();

            showComplaintMessage(
                `Complaint submitted successfully! Your Tracking ID is ${trackingId}. Please save it for future reference.`,
                true
            );

            await loadResidentComplaints();
            await loadComplaints(currentUserId);

        } catch (error) {
            console.error("Complaint submission failed:", error);

            showComplaintMessage(
                error.message || "Unable to submit your complaint. Please try again.",
                false
            );

        } finally {
            submitComplaintButton.disabled = false;
            submitComplaintButton.textContent = "Submit Complaint";
        }
    });




    // =========================================
    // SPA PAGE NAVIGATION
    // =========================================

    function initializePageNavigation() {

        const pageViews = document.querySelectorAll(".page-view");
        const navLinks = document.querySelectorAll(".nav-link[data-page]");
        const pageTitle = document.getElementById("currentPageTitle");

        function showPage(pageId) {

            const selectedPage = document.getElementById(pageId);

            if (!selectedPage || !selectedPage.classList.contains("page-view")) {
                return;
            }

            // Hide all pages and show selected page
            pageViews.forEach(page => {
                page.classList.toggle("active", page.id === pageId);
            });

            // Update sidebar navigation
            navLinks.forEach(link => {
                const isActive = link.dataset.page === pageId;

                link.classList.toggle("active", isActive);

                if (isActive) {
                    link.setAttribute("aria-current", "page");
                } else {
                    link.removeAttribute("aria-current");
                }
            });

            // Update breadcrumb
            if (pageTitle) {
                pageTitle.textContent =
                    selectedPage.dataset.title || "Dashboard";
            }

            // Scroll main content to top
            const mainContent = document.querySelector(".main-content");

            if (mainContent) {
                mainContent.scrollTop = 0;
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }

        // Handle sidebar, header and service links
        document.addEventListener("click", event => {

            const link = event.target.closest('a[href^="#"]');

            if (!link) return;

            const pageId = link.getAttribute("href").substring(1);

            const targetPage = document.getElementById(pageId);

            if (!targetPage || !targetPage.classList.contains("page-view")) {
                return;
            }

            event.preventDefault();

            if (window.location.hash === `#${pageId}`) {
                showPage(pageId);
            } else {
                window.location.hash = pageId;
            }
        });

        // Browser back and forward support
        window.addEventListener("hashchange", () => {

            const pageId = window.location.hash.substring(1) || "dashboard";

            showPage(pageId);
        });

        // Open correct page when dashboard loads
        let initialPage = window.location.hash.substring(1);

        if (!initialPage || !document.getElementById(initialPage)?.classList.contains("page-view")) {
            initialPage = "dashboard";
            history.replaceState(null, "", "#dashboard");
        }

        showPage(initialPage);

    }


    // =========================================
    // LOGOUT
    // =========================================

    logoutButton?.addEventListener("click", async event => {
        event.preventDefault();

        if (redirecting) return;

        logoutButton.style.pointerEvents = "none";
        logoutButton.style.opacity = "0.6";

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                logSupabaseError("Logout", error);
                throw error;
            }

            redirectToLogin();

        } catch (error) {
            console.error("Logout error:", error);

            logoutButton.style.pointerEvents = "auto";
            logoutButton.style.opacity = "1";

            alert("Unable to logout. Please try again.");
        }
    });


        // =========================================
    // PROFILE BUTTON EVENTS
    // =========================================

    document.getElementById("editProfileButton")
        ?.addEventListener("click", () => {
            if (!currentProfile) return;

            renderProfile(currentProfile);
            setProfileEditing(true);
        });

    document.getElementById("cancelProfileButton")
        ?.addEventListener("click", () => {
            if (currentProfile) {
                renderProfile(currentProfile);
            }

            setProfileEditing(false);
        });

    document.getElementById("saveProfileButton")
        ?.addEventListener("click", saveProfile);

    // =========================================
    // INITIALIZE
    // =========================================
    initializePageNavigation();
    loadDashboard();

    window.addEventListener("pagehide", () => {
        subscription.unsubscribe();
    });

});

