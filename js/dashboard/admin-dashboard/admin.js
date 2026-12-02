
import { supabase } from "../../auth/supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // =========================================
    // CONFIGURATION & STATE
    // =========================================

    const LOGIN_URL = "../../../pages/auth/login.html";

    let currentUser = null;
    let currentAdmin = null;
    let redirecting = false;

    let residents = [];
    let applications = [];
    let complaints = [];
    let schemes = [];
    let notices = [];
    let officers = [];
    let wbLocations = [];
    let wbDistricts = [];

    const $ = id => document.getElementById(id);

    // =========================================
    // HELPERS
    // =========================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "N/A";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function initials(name) {
        return (name || "Admin")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word[0].toUpperCase())
            .join("");
    }

    function showDashboardMessage(message, isError = false) {
        const element = $("dashboardMessage");
        if (!element) return;

        element.hidden = false;
        element.textContent = message;
        element.className = isError
            ? "dashboard-message error"
            : "dashboard-message";
    }

    function hideDashboardMessage() {
        const element = $("dashboardMessage");
        if (element) element.hidden = true;
    }

    function showFormMessage(id, message, success = true) {
        const element = $(id);
        if (!element) return;

        element.hidden = false;
        element.textContent = message;
        element.className = success
            ? "profile-message success"
            : "profile-message error";
    }

    function logError(section, error) {
        console.error(`${section} error:`, {
            message: error?.message,
            details: error?.details,
            hint: error?.hint,
            code: error?.code
        });
    }

    function setCount(id, value) {
        const element = $(id);
        if (element) element.textContent = value;
    }

    function statusBadge(status) {
        const normalizedStatus = (status || "pending").toLowerCase();

        let badgeClass = "pending";

        if (["approved", "published", "resolved", "closed"].includes(normalizedStatus)) {
            badgeClass = "approved";
        } else if (normalizedStatus === "rejected") {
            badgeClass = "rejected";
        } else if (
            ["in_progress", "under_review"].includes(normalizedStatus)
        ) {
            badgeClass = "in-progress";
        } else if (["admin", "resident"].includes(normalizedStatus)) {
            badgeClass = `role-${normalizedStatus}`;
        }

        const label = normalizedStatus
            .replace(/_/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

        return `<span class="status ${badgeClass}">${escapeHTML(label)}</span>`;
    }

    function setButtonLoading(button, loading, text) {
        if (!button) return;

        button.disabled = loading;
        button.textContent = loading ? "Please wait..." : text;
    }

    // =========================================
    // DATE
    // =========================================

    if ($("currentDate")) {
        $("currentDate").textContent = formatDate(new Date());
    }

    // =========================================
    // AUTHENTICATION & ADMIN VERIFICATION
    // =========================================

    const { data: authListener } = supabase.auth.onAuthStateChange(
        (event, session) => {
            if (event === "SIGNED_OUT" || !session) {
                redirectToLogin();
            }
        }
    );

    function redirectToLogin() {
        if (redirecting) return;

        redirecting = true;
        window.location.replace(LOGIN_URL);
    }

    async function verifyAdmin() {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            redirectToLogin();
            return false;
        }

        const { data: profile, error } = await supabase
            .from("profiles")
            .select("id, full_name, email, phone, role")
            .eq("id", user.id)
            .maybeSingle();


        

        if (error) throw error;

        if (!profile) {
            console.error("Admin profile not found for Auth UID:", user.id);

            alert("Your Google account is authenticated, but its admin profile was not found.");
            await supabase.auth.signOut();
            redirectToLogin();
            return false;
        }

        if (profile.role !== "admin") {
            alert("Access denied. Administrator privileges are required.");
            await supabase.auth.signOut();
            redirectToLogin();
            return false;
        }

        currentUser = user;
        currentAdmin = profile;

        renderAdminProfile(profile);

        return true;
    }

    function renderAdminProfile(profile) {
        const name = profile.full_name || "Administrator";

        document.querySelectorAll("[data-admin-name]").forEach(element => {
            element.textContent = name;
        });

        document.querySelectorAll(".resident-initials").forEach(element => {
            element.textContent = initials(name);
        });

        setCount("welcomeAdminName", name);

        if ($("adminProfileName")) {
            $("adminProfileName").textContent = name;
        }

        if ($("adminProfileEmail")) {
            $("adminProfileEmail").textContent = profile.email || "Not provided";
        }

        if ($("adminProfilePhone")) {
            $("adminProfilePhone").textContent = profile.phone || "Not provided";
        }
    }



    // =========================================
    // OFFICER MANAGEMENT
    // =========================================

    const officerRoleLabels = {
        gp: "GP Officer",
        block: "Block Officer",
        district: "District Officer",
        state: "State Officer"
    };



    async function loadWestBengalLocations() {
        try {
            const { data: districtData, error: districtError } =
                await supabase
                    .from("wb_districts")
                    .select("district")
                    .order("district");

            if (districtError) throw districtError;

            const { data: locationData, error: locationError } =
                await supabase
                    .from("wb_locations")
                    .select("district, block, gram_panchayat")
                    .order("district")
                    .order("block")
                    .order("gram_panchayat");

            if (locationError) throw locationError;

            wbDistricts = districtData || [];
            wbLocations = locationData || [];

            const districtSelect = $("officerDistrict");

            if (districtSelect) {
                districtSelect.innerHTML =
                    '<option value="">Select District</option>';

                wbDistricts.forEach(item => {
                    const option = document.createElement("option");
                    option.value = item.district;
                    option.textContent = item.district;
                    districtSelect.appendChild(option);
                });

                districtSelect.disabled = false;
            }

        } catch (error) {
            logError("Load West Bengal locations", error);

            showFormMessage(
                "officerMessage",
                "Unable to load West Bengal locations. Please refresh the page.",
                false
            );
        }
    }

    $("officerDistrict")?.addEventListener("change", () => {
        const selectedDistrict = $("officerDistrict").value;

        const blockSelect = $("officerBlock");
        const gpSelect = $("officerGP");

        blockSelect.innerHTML =
            '<option value="">Select Block</option>';

        gpSelect.innerHTML =
            '<option value="">Select Gram Panchayat</option>';

        blockSelect.disabled = true;
        gpSelect.disabled = true;

        if (!selectedDistrict) return;

        const blocks = [
            ...new Set(
                wbLocations
                    .filter(item => item.district === selectedDistrict)
                    .map(item => item.block)
            )
        ].sort();

        blocks.forEach(block => {
            const option = document.createElement("option");
            option.value = block;
            option.textContent = block;
            blockSelect.appendChild(option);
        });

        blockSelect.disabled = false;
    });

    $("officerBlock")?.addEventListener("change", () => {
        const selectedDistrict = $("officerDistrict").value;
        const selectedBlock = $("officerBlock").value;

        const gpSelect = $("officerGP");

        gpSelect.innerHTML =
            '<option value="">Select Gram Panchayat</option>';

        gpSelect.disabled = true;

        if (!selectedDistrict || !selectedBlock) return;

        const gramPanchayats = [
            ...new Set(
                wbLocations
                    .filter(item =>
                        item.district === selectedDistrict &&
                        item.block === selectedBlock
                    )
                    .map(item => item.gram_panchayat)
            )
        ].sort();

        gramPanchayats.forEach(gp => {
            const option = document.createElement("option");
            option.value = gp;
            option.textContent = gp;
            gpSelect.appendChild(option);
        });

        gpSelect.disabled = false;
    });



    function updateOfficerJurisdictionFields() {
        const level = $("officerLevel")?.value || "";

        const fields = {
            officerDistrictGroup: ["gp", "block", "district"].includes(level),
            officerBlockGroup: ["gp", "block"].includes(level),
            officerGPGroup: level === "gp"
        };

        Object.entries(fields).forEach(([id, visible]) => {
            const group = $(id);
            if (group) group.hidden = !visible;
        });

        // Clear jurisdiction fields that are not required
        if (!fields.officerDistrictGroup) {
            $("officerDistrict").value = "";
        }

        if (!fields.officerBlockGroup) {
            $("officerBlock").value = "";
        }

        if (!fields.officerGPGroup) {
            $("officerGP").value = "";
        }

        // Reset dependent dropdowns
        if (!fields.officerBlockGroup) {
            $("officerBlock").disabled = true;
        }

        if (!fields.officerGPGroup) {
            $("officerGP").disabled = true;
        }




        if ($("officerDistrict")) {
            $("officerDistrict").required = fields.officerDistrictGroup;
        }

        if ($("officerBlock")) {
            $("officerBlock").required = fields.officerBlockGroup;
        }

        if ($("officerGP")) {
            $("officerGP").required = fields.officerGPGroup;
        }
    }







    $("officerLevel")?.addEventListener(
        "change",
        updateOfficerJurisdictionFields
    );

    updateOfficerJurisdictionFields();

    async function createOfficer(event) {
        event.preventDefault();

        const level = $("officerLevel").value;

        const payload = {
            full_name: $("officerFullName").value.trim(),
            email: $("officerEmail").value.trim(),
            password: $("officerPassword").value,
            phone: $("officerPhone").value.trim(),
            officer_level: level,
            state: $("officerState").value.trim(),
            district: $("officerDistrict").value.trim(),
            block: $("officerBlock").value.trim(),
            gram_panchayat: $("officerGP").value.trim()
        };

        if (!level) {
            showFormMessage(
                "officerMessage",
                "Please select an officer level.",
                false
            );
            return;
        }

        const button = $("createOfficerButton");

        setButtonLoading(button, true, "Create Officer Account");

        try {
            const { data, error } = await supabase.functions.invoke(
                "create-officer",
                { body: payload }
            );

            if (error) throw error;

            if (!data?.success) {
                throw new Error(data?.error || "Officer creation failed.");
            }

            $("officerForm").reset();
            updateOfficerJurisdictionFields();

            showFormMessage(
                "officerMessage",
                `${officerRoleLabels[level]} account created successfully.`
            );

            await loadOfficers();

        } catch (error) {
            logError("Create officer", error);

            showFormMessage(
                "officerMessage",
                error.message || "Unable to create officer account.",
                false
            );

        } finally {
            setButtonLoading(button, false, "Create Officer Account");
        }
    }

    $("officerForm")?.addEventListener("submit", createOfficer);

    
    async function loadOfficers() {
        const tbody = $("officersTableBody");

        if (tbody) {
            tbody.innerHTML = `
                <tr><td colspan="4">Loading officers...</td></tr>
            `;
        }

        try {
            // Fetch officer assignments
            const { data: assignmentData, error: assignmentError } =
                await supabase
                    .from("officer_assignments")
                    .select(`
                        id,
                        officer_id,
                        officer_level,
                        state,
                        district,
                        block,
                        gram_panchayat,
                        created_at
                    `)
                    .order("created_at", { ascending: false });

            if (assignmentError) throw assignmentError;

            const assignments = assignmentData || [];
            let profilesById = {};

            // Fetch officer profiles separately
            if (assignments.length > 0) {
                const officerIds = assignments.map(item => item.officer_id);

                const { data: profileData, error: profileError } =
                    await supabase
                        .from("profiles")
                        .select("id, full_name, email")
                        .in("id", officerIds);

                if (profileError) throw profileError;

                profilesById = Object.fromEntries(
                    (profileData || []).map(profile => [
                        profile.id,
                        profile
                    ])
                );
            }

            officers = assignments.map(item => ({
                ...item,
                profile: profilesById[item.officer_id] || null
            }));

            renderOfficers();

        } catch (error) {
            logError("Load officers", error);

            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4">Unable to load officers.</td>
                    </tr>
                `;
            }

            throw error;
        }
    }


    function renderOfficers() {
        const tbody = $("officersTableBody");
        if (!tbody) return;

        tbody.replaceChildren();

        if (!officers.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4">No officers registered yet.</td>
                </tr>
            `;
            return;
        }

        officers.forEach(item => {
            const profile = item.profile || {};

            const jurisdiction = [
                item.gram_panchayat,
                item.block,
                item.district,
                item.state
            ].filter(Boolean).join(", ");

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(profile.full_name || "N/A")}</td>
                <td>${escapeHTML(profile.email || "N/A")}</td>
                <td>${escapeHTML(officerRoleLabels[item.officer_level] || item.officer_level)}</td>
                <td>${escapeHTML(jurisdiction || "N/A")}</td>
            `;

            tbody.appendChild(row);
        });
    }



    // =========================================
    // LOAD RESIDENTS
    // =========================================

    async function loadResidents() {
        const { data, error } = await supabase
            .from("profiles")
            .select("id, full_name, email, phone, role, created_at")
            .order("created_at", { ascending: false });

        if (error) throw error;

        residents = data || [];

        const residentAccounts = residents.filter(item =>
            item.role === "resident"
        );

        setCount("totalResidents", residentAccounts.length);

        renderResidents();
        populateNotificationAudience(residentAccounts);
    }



    async function loadLocationRequests() {
        const tableBody = $("locationRequestsTableBody");
        if (!tableBody) return;

        const statusFilter =
            $("locationRequestStatusFilter")?.value || "pending";

        let query = supabase
            .from("resident_location_change_requests")
            .select("*")
            .order("created_at", { ascending: false });

        if (statusFilter !== "all") {
            query = query.eq("status", statusFilter);
        }

        const { data: requests, error } = await query;

        if (error) throw error;

        if (!requests || requests.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No location change requests found.</td>
                </tr>
            `;
            return;
        }

        const residentIds = [
            ...new Set(requests.map(request => request.resident_id))
        ];

        const { data: residentProfiles, error: profileError } = await supabase
            .from("profiles")
            .select("id, full_name, email")
            .in("id", residentIds);

        if (profileError) throw profileError;

        const residentMap = new Map(
            (residentProfiles || []).map(profile => [
                profile.id,
                profile
            ])
        );

        const formatLocation = (request, prefix) => {
            const fields = [
                request[`${prefix}_village`],
                request[`${prefix}_gram_panchayat`],
                request[`${prefix}_block`],
                request[`${prefix}_district`],
                request[`${prefix}_state`]
            ];

            return fields
                .filter(Boolean)
                .map(value => escapeHTML(value))
                .join(", ");
        };

        tableBody.innerHTML = requests.map(request => {
            const resident = residentMap.get(request.resident_id);

            const residentName = resident?.full_name || "Unknown Resident";
            const residentEmail = resident?.email || "No email";

            const submittedDate = request.created_at
                ? new Date(request.created_at).toLocaleDateString("en-IN")
                : "—";

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(residentName)}</strong><br>
                        <small>${escapeHTML(residentEmail)}</small>
                    </td>

                    <td>${formatLocation(request, "current")}</td>

                    <td>${formatLocation(request, "requested")}</td>

                    <td>${submittedDate}</td>

                    <td>
                        <span class="status-badge ${escapeHTML(request.status)}">
                            ${escapeHTML(request.status)}
                        </span>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="btn btn-primary"
                            data-location-request-id="${escapeHTML(request.id)}">
                            Review
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }



    async function reviewLocationRequest(requestId) {
        const detailsPanel = $("locationRequestDetailsPanel");
        const detailsContent = $("locationRequestDetailsContent");

        if (!detailsPanel || !detailsContent) return;

        detailsContent.innerHTML = "Loading request details...";
        detailsPanel.hidden = false;

        const { data: request, error } = await supabase
            .from("resident_location_change_requests")
            .select("*")
            .eq("id", requestId)
            .single();

        if (error) {
            console.error("Unable to load location request:", error);
            detailsContent.textContent = "Unable to load request details.";
            return;
        }

        const { data: resident, error: residentError } = await supabase
            .from("profiles")
            .select("full_name, email, phone")
            .eq("id", request.resident_id)
            .maybeSingle();

        if (residentError) {
            console.error("Unable to load resident:", residentError);
        }

        const showLocation = (prefix) => {
            const fields = [
                request[`${prefix}_village`],
                request[`${prefix}_gram_panchayat`],
                request[`${prefix}_block`],
                request[`${prefix}_district`],
                request[`${prefix}_state`]
            ];

            return fields
                .filter(Boolean)
                .map(value => escapeHTML(value))
                .join(", ");
        };

        const isPending = request.status === "pending";

        detailsContent.innerHTML = `
            <div class="request-details">

                <h3>Resident Information</h3>
                <p><strong>Name:</strong> ${escapeHTML(resident?.full_name || "Unknown")}</p>
                <p><strong>Email:</strong> ${escapeHTML(resident?.email || "Not available")}</p>
                <p><strong>Phone:</strong> ${escapeHTML(resident?.phone || "Not available")}</p>

                <hr>

                <h3>Current Location</h3>
                <p>${showLocation("current")}</p>

                <h3>Requested Location</h3>
                <p>${showLocation("requested")}</p>

                <p><strong>Status:</strong> ${escapeHTML(request.status)}</p>

                ${isPending ? `
                    <label for="locationRequestAdminMessage">
                        Admin Message (optional for approval, required for rejection)
                    </label>

                    <textarea
                        id="locationRequestAdminMessage"
                        rows="3"
                        placeholder="Enter a message for the resident..."
                    ></textarea>

                    <div class="admin-toolbar">
                        <button
                            type="button"
                            class="btn btn-primary"
                            data-approve-location-request="${escapeHTML(request.id)}">
                            Approve Request
                        </button>

                        <button
                            type="button"
                            class="btn btn-danger"
                            data-reject-location-request="${escapeHTML(request.id)}">
                            Reject Request
                        </button>
                    </div>
                ` : `
                    <p><strong>Admin Message:</strong>
                        ${escapeHTML(request.admin_message || "No message")}
                    </p>
                `}

            </div>
        `;
    }



    async function approveLocationRequest(requestId) {
        const confirmed = confirm(
            "Are you sure you want to approve this location change?"
        );

        if (!confirmed) return;

        try {
            const { data: request, error: requestError } = await supabase
                .from("resident_location_change_requests")
                .select("*")
                .eq("id", requestId)
                .eq("status", "pending")
                .single();

            if (requestError) throw requestError;

            // Update the resident's location.
            const { data: updatedProfile, error: profileError } = await supabase
                .from("profiles")
                .update({
                    state: request.requested_state,
                    district: request.requested_district,
                    block: request.requested_block,
                    gram_panchayat: request.requested_gram_panchayat,
                    village: request.requested_village,
                    village_lgd_code: null
                })
                .eq("id", request.resident_id)
                .select("id, state, district, block, gram_panchayat, village")
                .maybeSingle();

            if (profileError) throw profileError;

            if (!updatedProfile) {
                throw new Error(
                    "No resident profile was updated. Please check the admin permissions and resident ID."
                );
            }
            // Mark the request as approved.
            const { error: updateError } = await supabase
                .from("resident_location_change_requests")
                .update({
                    status: "approved",
                    reviewed_by: currentAdmin.id,
                    reviewed_at: new Date().toISOString(),
                    admin_message:
                        $("locationRequestAdminMessage")?.value.trim() || null
                })
                .eq("id", requestId)
                .eq("status", "pending");

            if (updateError) {
                throw new Error(
                    "The resident's location was updated, but the request status could not be updated. Please check Supabase."
                );
            }

            alert("Location change request approved successfully!");

            await loadLocationRequests();

            $("locationRequestDetailsPanel").hidden = true;

        } catch (error) {
            console.error("Approval error:", error);
            alert(error.message || "Unable to approve this request.");
        }
    }




    async function rejectLocationRequest(requestId) {
        const message =
            $("locationRequestAdminMessage")?.value.trim() || "";

        if (!message) {
            alert("Please enter a reason before rejecting this request.");
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to reject this location change request?"
        );

        if (!confirmed) return;

        try {
            const { data, error: requestError } = await supabase
                .from("resident_location_change_requests")
                .select("id")
                .eq("id", requestId)
                .eq("status", "pending")
                .single();

            if (requestError) throw requestError;

            const { error } = await supabase
                .from("resident_location_change_requests")
                .update({
                    status: "rejected",
                    admin_message: message,
                    reviewed_by: currentAdmin.id,
                    reviewed_at: new Date().toISOString()
                })
                .eq("id", data.id)
                .eq("status", "pending");

            if (error) throw error;

            alert("Location change request rejected successfully!");

            await loadLocationRequests();

            $("locationRequestDetailsPanel").hidden = true;

        } catch (error) {
            console.error("Rejection error:", error);
            alert(error.message || "Unable to reject this request.");
        }
    }








    function renderResidents() {
        const tbody = $("residentsTableBody");
        if (!tbody) return;

        const search = ($("residentSearch")?.value || "").toLowerCase();
        const role = $("residentRoleFilter")?.value || "all";

        const filtered = residents.filter(person => {
            const matchesSearch =
                (person.full_name || "").toLowerCase().includes(search) ||
                (person.email || "").toLowerCase().includes(search);

            const matchesRole =
                role === "all" || person.role === role;

            return matchesSearch && matchesRole;
        });

        tbody.replaceChildren();

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr><td colspan="5">No matching accounts found.</td></tr>
            `;
            return;
        }

        filtered.forEach(person => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(person.full_name || "Not provided")}</td>
                <td>${escapeHTML(person.email || "N/A")}</td>
                <td>${escapeHTML(person.phone || "N/A")}</td>
                <td></td>
                <td>${formatDate(person.created_at)}</td>
            `;

            row.children[3].innerHTML = statusBadge(person.role);

            tbody.appendChild(row);
        });
    }

    $("residentSearch")?.addEventListener("input", renderResidents);
    $("residentRoleFilter")?.addEventListener("change", renderResidents);

    // =========================================
    // LOAD APPLICATIONS
    // =========================================

    async function loadApplications() {
        const { data, error } = await supabase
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
            .order("created_at", { ascending: false });

        if (error) throw error;

        applications = data || [];

        const pending = applications.filter(item =>
            item.status === "pending"
        ).length;

        setCount("totalApplications", applications.length);
        setCount("pendingApplications", pending);
        setCount("reportApproved", applications.filter(item =>
            item.status === "approved"
        ).length);
        setCount("reportRejected", applications.filter(item =>
            item.status === "rejected"
        ).length);

        renderApplications();
        renderRecentApplications();
        renderApplicationReport();
    }

    function getResidentName(userId) {
        const person = residents.find(item => item.id === userId);
        return person?.full_name || userId || "Unknown";
    }

    function renderApplications() {
        const tbody = $("applicationsTableBody");
        if (!tbody) return;

        const search = ($("applicationSearch")?.value || "").toLowerCase();
        const status = $("applicationStatusFilter")?.value || "all";

        const filtered = applications.filter(item => {
            const matchesSearch =
                (item.application_number || "").toLowerCase().includes(search) ||
                (item.service_name || "").toLowerCase().includes(search) ||
                (item.applicant_name || "").toLowerCase().includes(search);

            const matchesStatus =
                status === "all" || item.status === status;

            return matchesSearch && matchesStatus;
        });

        tbody.replaceChildren();

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr><td colspan="6">No applications found.</td></tr>
            `;
            return;
        }

        filtered.forEach(item => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.application_number || "N/A")}</td>
                <td>${escapeHTML(item.applicant_name || getResidentName(item.user_id))}</td>
                <td>${escapeHTML(item.service_name || "N/A")}</td>
                <td>${formatDate(item.created_at)}</td>
                <td>${statusBadge(item.status)}</td>
                <td>
                    <button class="btn-secondary admin-action"
                        data-action="view-application"
                        data-id="${escapeHTML(item.id)}">
                        View
                    </button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    function renderRecentApplications() {
        const tbody = $("recentApplicationsBody");
        if (!tbody) return;

        tbody.replaceChildren();

        const recent = applications.slice(0, 5);

        if (!recent.length) {
            tbody.innerHTML = `
                <tr><td colspan="4">No applications available.</td></tr>
            `;
            return;
        }

        recent.forEach(item => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.application_number || "N/A")}</td>
                <td>${escapeHTML(item.service_name || "N/A")}</td>
                <td>${formatDate(item.created_at)}</td>
                <td>${statusBadge(item.status)}</td>
            `;

            tbody.appendChild(row);
        });
    }

    function renderApplicationReport() {
        const container = $("applicationReport");
        if (!container) return;

        const statuses = ["pending", "in_progress", "approved", "rejected"];

        container.innerHTML = statuses.map(status => {
            const count = applications.filter(item =>
                item.status === status
            ).length;

            return `
                <div class="report-row">
                    <span>${escapeHTML(status.replace("_", " ").toUpperCase())}</span>
                    <strong>${count}</strong>
                </div>
            `;
        }).join("");
    }

    $("applicationSearch")?.addEventListener("input", renderApplications);
    $("applicationStatusFilter")?.addEventListener("change", renderApplications);

    
    // =========================================
    // VIEW AND UPDATE APPLICATION DETAILS
    // =========================================

    async function viewApplication(id) {
        const item = applications.find(app => app.id === id);
        if (!item) return;

        const panel = $("applicationDetailsPanel");
        const content = $("applicationDetailsContent");

        if (!panel || !content) {
            alert("Application details panel was not found.");
            return;
        }

        content.innerHTML = `
            <div class="admin-detail">

                <div class="application-detail-header">
                    <h3>Application Information</h3>
                    <button type="button"
                        class="btn-secondary"
                        id="closeApplicationDetails">
                        Close
                    </button>
                </div>

                <p><strong>Application Number:</strong>
                    ${escapeHTML(item.application_number || "N/A")}
                </p>

                <p><strong>Resident:</strong>
                    ${escapeHTML(item.applicant_name || getResidentName(item.user_id))}
                </p>

                <p><strong>Phone:</strong>
                    ${escapeHTML(item.applicant_phone || "N/A")}
                </p>

                <p><strong>Service:</strong>
                    ${escapeHTML(item.service_name || "N/A")}
                </p>

                <p><strong>Submitted:</strong>
                    ${formatDate(item.created_at)}
                </p>

                <p><strong>Application Details:</strong></p>

                <div class="application-description">
                    ${escapeHTML(item.application_details || "No details provided.")}
                </div>

                <p><strong>Current Status:</strong>
                    ${statusBadge(item.status)}
                </p>

                <p><strong>Last Updated:</strong>
                    ${formatDate(item.status_updated_at)}
                </p>

                <hr>

                <h3>Update Application</h3>

                <label for="applicationNewStatus">Application Status</label>

                <select id="applicationNewStatus">
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>

                <label for="applicationAdminMessage">
                    Message / Remarks for Resident
                </label>

                <textarea
                    id="applicationAdminMessage"
                    rows="5"
                    placeholder="Enter an update, instructions, or rejection reason..."
                ></textarea>

                <p class="application-message-note">
                    This message will be visible to the resident.
                </p>

                <div class="application-detail-actions">

                    <button type="button"
                        class="btn-primary"
                        id="updateApplicationStatus">
                        Save Changes
                    </button>

                    <button type="button"
                        class="btn-secondary"
                        id="cancelApplicationDetails">
                        Cancel
                    </button>

                </div>

                <p id="applicationUpdateMessage" hidden></p>

            </div>
        `;

        $("applicationNewStatus").value = item.status || "pending";
        $("applicationAdminMessage").value = item.admin_message || "";

        panel.hidden = false;

        function closeDetails() {
            panel.hidden = true;
        }

        $("closeApplicationDetails").addEventListener("click", closeDetails);
        $("cancelApplicationDetails").addEventListener("click", closeDetails);

        $("updateApplicationStatus").addEventListener("click", async () => {

            const newStatus = $("applicationNewStatus").value;
            const newMessage = $("applicationAdminMessage").value.trim();

            const statusChanged = newStatus !== item.status;
            const messageChanged = newMessage !== (item.admin_message || "");

            if (!statusChanged && !messageChanged) {
                alert("No changes have been made.");
                return;
            }

            if (
                newStatus === "rejected" &&
                !newMessage
            ) {
                alert("Please provide a reason before rejecting an application.");
                $("applicationAdminMessage").focus();
                return;
            }

            const confirmed = confirm(
                `Save application changes?\n\nNew status: ${newStatus.replace("_", " ")}`
            );

            if (!confirmed) return;

            const button = $("updateApplicationStatus");
            const messageElement = $("applicationUpdateMessage");

            setButtonLoading(button, true, "Save Changes");

            try {

                const { error } = await supabase
                    .from("applications")
                    .update({
                        status: newStatus,
                        admin_message: newMessage || null,
                        status_updated_at: new Date().toISOString()
                    })
                    .eq("id", id);

                if (error) throw error;

                // Notify the resident only when something changes.
                const notificationTitle = "Application Updated";

                const notificationMessage =
                    `Your application ${item.application_number || ""} has been updated. ` +
                    `New status: ${newStatus.replace("_", " ")}.` +
                    (newMessage ? ` Message from administrator: ${newMessage}` : "");

                const { error: notificationError } = await supabase
                    .from("notifications")
                    .insert({
                        user_id: item.user_id,
                        title: notificationTitle,
                        message: notificationMessage,
                        is_read: false
                    });

                await loadApplications();

                if (notificationError) {
                    logError("Application notification", notificationError);

                    alert(
                        "Application updated successfully, but the resident notification could not be sent: " +
                        notificationError.message
                    );
                } else {
                    alert("Application updated and resident notified successfully.");
                }

                closeDetails();

            } catch (error) {

                logError("Application update", error);

                messageElement.hidden = false;
                messageElement.textContent =
                    error.message || "Unable to update application.";

                messageElement.className = "profile-message error";

            } finally {
                if (button.isConnected) {
                    setButtonLoading(button, false, "Save Changes");
                }
            }
        });

        panel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }


    // =========================================
    // LOAD COMPLAINTS
    // =========================================

    async function loadComplaints() {
        const { data, error } = await supabase
            .from("complaints")
            .select("id, tracking_id, user_id, subject, description, status, admin_reply, created_at")
            .order("created_at", { ascending: false });

        if (error) throw error;

        complaints = data || [];
        console.log("ADMIN COMPLAINT DATA:", data);
        console.log("TOTAL COMPLAINTS:", complaints.length);

        const openCount = complaints.filter(item =>
            ["open", "in_progress"].includes(item.status)
        ).length;

        setCount("openComplaints", openCount);

        setCount("reportResolved", complaints.filter(item =>
            ["resolved", "closed"].includes(item.status)
        ).length);

        renderComplaints();
    }

    
    function renderComplaints() {
        const tbody = $("complaintsTableBody");
        if (!tbody) return;

        const search = ($("complaintSearch")?.value || "").toLowerCase();
        const status = $("complaintStatusFilter")?.value || "all";

        const filtered = complaints.filter(item => {
            const matchesSearch =
                (item.tracking_id || "").toLowerCase().includes(search) ||
                (item.subject || "").toLowerCase().includes(search) ||
                (item.description || "").toLowerCase().includes(search);

            return matchesSearch &&
                (status === "all" || item.status === status);
        });

        tbody.replaceChildren();

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr><td colspan="6">No complaints found.</td></tr>
            `;
            return;
        }

        filtered.forEach(item => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <span class="complaint-tracking-id">
                        ${escapeHTML(item.tracking_id || "N/A")}
                    </span>
                </td>
                <td>${escapeHTML(item.subject || "N/A")}</td>
                <td>${escapeHTML(getResidentName(item.user_id))}</td>
                <td>${formatDate(item.created_at)}</td>
                <td>${statusBadge(item.status)}</td>
                <td>
                    <button class="btn-secondary admin-action"
                        data-action="view-complaint"
                        data-id="${escapeHTML(item.id)}">
                        View
                    </button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }


    $("complaintSearch")?.addEventListener("input", renderComplaints);
    $("complaintStatusFilter")?.addEventListener("change", renderComplaints);

    
    async function viewComplaint(id) {
        const item = complaints.find(complaint => complaint.id === id);
        if (!item) return;

        const panel = $("complaintDetailsPanel");
        const content = $("complaintDetailsContent");

        if (!panel || !content) return;

        content.innerHTML = `
            <div class="admin-complaint-details">

                <div class="complaint-details-header">
                    <div>
                        <span class="complaint-details-eyebrow">
                            COMPLAINT INFORMATION
                        </span>
                        <h2>Complaint Details</h2>
                        <p>Review and manage this resident complaint.</p>
                    </div>
                </div>

                <div class="complaint-tracking-card">
                    <div>
                        <span>COMPLAINT TRACKING ID</span>
                        <strong>${escapeHTML(item.tracking_id || "N/A")}</strong>
                    </div>
                    <span class="complaint-tracking-icon">#</span>
                </div>

                <div class="complaint-details-grid">

                    <div class="complaint-info-card">
                        <span>Subject</span>
                        <strong>${escapeHTML(item.subject || "N/A")}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Resident</span>
                        <strong>${escapeHTML(getResidentName(item.user_id))}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Date Submitted</span>
                        <strong>${formatDate(item.created_at)}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Current Status</span>
                        <strong>${statusBadge(item.status)}</strong>
                    </div>

                </div>

                <div class="complaint-description-card">
                    <h3>Complaint Description</h3>
                    <p>${escapeHTML(item.description || "No description provided.")}</p>
                </div>

                <div class="complaint-update-card">
                    <h3>Update Complaint Status</h3>
                    <p>Choose the latest status for this complaint.</p>

                    <label for="complaintNewStatus">New Status</label>

                    <select id="complaintNewStatus">
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>

                    <label for="complaintAdminReply">Reply to Resident</label>

                    <textarea
                        id="complaintAdminReply"
                        rows="5"
                        placeholder="Write an update or response for the resident..."
                    ></textarea>

                    <button class="btn-primary" id="updateComplaintStatus">
                        Update Complaint
                    </button>
                </div>

            </div>
        `;

        $("complaintNewStatus").value = item.status || "open";
        $("complaintAdminReply").value = item.admin_reply || "";
        panel.hidden = false;

        $("updateComplaintStatus").addEventListener("click", async () => {
            const newStatus = $("complaintNewStatus").value;
            const adminReply = $("complaintAdminReply").value.trim();

            if (!confirm(`Change complaint status to ${newStatus}?`)) return;

            try {
                const { error } = await supabase
                    .from("complaints")
                    .update({
                        status: newStatus,
                        admin_reply: adminReply || item.admin_reply || null
                    })
                    .eq("id", id);

                if (error) throw error;

                // Send complaint update email to the resident
                const { data: emailData, error: emailError } =
                    await supabase.functions.invoke("send-complaint-update", {
                        body: {
                            complaint_id: id
                        }
                    });

                console.log("Complaint ID sent for email:", id);
                console.log("Complaint record:", item);

               if (emailError) {
                    console.error("Complaint email error:", emailError);

                    try {
                        const errorDetails = await emailError.context.json();
                        console.error("EDGE FUNCTION RESPONSE:", errorDetails);
                    } catch (e) {
                        console.error("Could not read Edge Function response:", e);
                    }

                    alert("Complaint updated, but email notification could not be sent.");
                } else if (emailData?.error) {
                    console.error("Complaint email error:", emailData.error);
                    alert("Complaint updated, but email notification failed.");
                }

                alert("Complaint status updated.");
                await loadComplaints();

                panel.hidden = true;

            } catch (error) {
                logError("Complaint update", error);
                alert("Unable to update complaint. Check admin database permissions.");
            }
        });

        panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }


    // =========================================
    // GOVERNMENT SCHEMES
    // =========================================

    async function loadSchemes() {
        const { data, error } = await supabase
            .from("government_schemes")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        schemes = data || [];
        renderSchemes();
    }

    function renderSchemes() {
        const container = $("adminSchemesList");
        if (!container) return;

        if (!schemes.length) {
            container.textContent = "No schemes found.";
            return;
        }

        container.innerHTML = schemes.map(item => `
            <div class="admin-list-item">
                <div>
                    <h3>${escapeHTML(item.title)}</h3>
                    <p>${escapeHTML(item.category || "General")}</p>
                    ${statusBadge(item.published ? "published" : "unpublished")}
                </div>

                <div class="admin-item-actions">
                    <button class="btn-secondary admin-action"
                        data-action="edit-scheme"
                        data-id="${escapeHTML(item.id)}">Edit</button>

                    <button class="btn-secondary admin-action"
                        data-action="delete-scheme"
                        data-id="${escapeHTML(item.id)}">Delete</button>
                </div>
            </div>
        `).join("");
    }

    function resetSchemeForm() {
        $("schemeForm")?.reset();
        $("schemeId").value = "";
        $("saveSchemeButton").textContent = "Save Scheme";
        $("cancelSchemeEdit").hidden = true;
    }

    $("schemeForm")?.addEventListener("submit", async event => {
        event.preventDefault();

        const id = $("schemeId").value;

        const payload = {
            title: $("schemeTitle").value.trim(),
            category: $("schemeCategory").value.trim(),
            description: $("schemeDescription").value.trim(),
            eligibility: $("schemeEligibility").value.trim(),
            benefits: $("schemeBenefits").value.trim(),
            documents_required: $("schemeDocuments").value.trim(),
            application_link: $("schemeLink").value.trim() || null,
            published: $("schemePublished").checked
        };

        if (!payload.title || !payload.category || !payload.description) {
            showFormMessage("schemeMessage", "Please complete the required fields.", false);
            return;
        }

        const button = $("saveSchemeButton");
        setButtonLoading(button, true);

        try {
            let result;

            if (id) {
                result = await supabase
                    .from("government_schemes")
                    .update(payload)
                    .eq("id", id);
            } else {
                result = await supabase
                    .from("government_schemes")
                    .insert(payload);
            }

            if (result.error) throw result.error;

            showFormMessage("schemeMessage", "Scheme saved successfully.");
            resetSchemeForm();
            await loadSchemes();

        } catch (error) {
            logError("Save scheme", error);
            showFormMessage("schemeMessage", error.message || "Unable to save scheme.", false);
        } finally {
            setButtonLoading(button, false, "Save Scheme");
        }
    });

    $("cancelSchemeEdit")?.addEventListener("click", resetSchemeForm);

    function editScheme(id) {
        const item = schemes.find(scheme => scheme.id === id);
        if (!item) return;

        $("schemeId").value = item.id;
        $("schemeTitle").value = item.title || "";
        $("schemeCategory").value = item.category || "";
        $("schemeDescription").value = item.description || "";
        $("schemeEligibility").value = item.eligibility || "";
        $("schemeBenefits").value = item.benefits || "";
        $("schemeDocuments").value = item.documents_required || "";
        $("schemeLink").value = item.application_link || "";
        $("schemePublished").checked = Boolean(item.published);

        $("saveSchemeButton").textContent = "Update Scheme";
        $("cancelSchemeEdit").hidden = false;

        $("schemeForm").scrollIntoView({ behavior: "smooth" });
    }

    async function deleteScheme(id) {
        if (!confirm("Are you sure you want to delete this scheme?")) return;

        const { error } = await supabase
            .from("government_schemes")
            .delete()
            .eq("id", id);

        if (error) throw error;

        await loadSchemes();
    }

    // =========================================
    // NOTICE MANAGEMENT
    // =========================================

    async function loadNotices() {
        const { data, error } = await supabase
            .from("notices")
            .select("id, title, description, published, created_at")
            .order("created_at", { ascending: false });

        if (error) throw error;

        notices = data || [];
        renderNotices();
    }

    function renderNotices() {
        const container = $("adminNoticesList");
        if (!container) return;

        if (!notices.length) {
            container.textContent = "No notices found.";
            return;
        }

        container.innerHTML = notices.map(item => `
            <div class="admin-list-item">
                <div>
                    <h3>${escapeHTML(item.title)}</h3>
                    <p>${escapeHTML(item.description)}</p>
                    <small>${formatDate(item.created_at)}</small>
                    <div>${statusBadge(item.published ? "published" : "unpublished")}</div>
                </div>

                <div class="admin-item-actions">
                    <button class="btn-secondary admin-action"
                        data-action="edit-notice"
                        data-id="${escapeHTML(item.id)}">Edit</button>

                    <button class="btn-secondary admin-action"
                        data-action="delete-notice"
                        data-id="${escapeHTML(item.id)}">Delete</button>
                </div>
            </div>
        `).join("");
    }

    function resetNoticeForm() {
        $("noticeForm")?.reset();
        $("noticeId").value = "";
        $("saveNoticeButton").textContent = "Publish Notice";
        $("cancelNoticeEdit").hidden = true;
    }

    $("noticeForm")?.addEventListener("submit", async event => {
        event.preventDefault();

        const id = $("noticeId").value;

        const payload = {
            title: $("noticeTitle").value.trim(),
            description: $("noticeDescription").value.trim(),
            published: $("noticePublished").checked
        };

        if (!payload.title || !payload.description) {
            showFormMessage("noticeMessage", "Please complete all fields.", false);
            return;
        }

        const button = $("saveNoticeButton");
        setButtonLoading(button, true);

        try {
            let result;

            if (id) {
                result = await supabase
                    .from("notices")
                    .update(payload)
                    .eq("id", id);
            } else {
                result = await supabase
                    .from("notices")
                    .insert(payload);
            }

            if (result.error) throw result.error;

            showFormMessage("noticeMessage", "Notice saved successfully.");
            resetNoticeForm();
            await loadNotices();

        } catch (error) {
            logError("Save notice", error);
            showFormMessage("noticeMessage", error.message || "Unable to save notice.", false);
        } finally {
            setButtonLoading(button, false, "Publish Notice");
        }
    });

    $("cancelNoticeEdit")?.addEventListener("click", resetNoticeForm);

    function editNotice(id) {
        const item = notices.find(notice => notice.id === id);
        if (!item) return;

        $("noticeId").value = item.id;
        $("noticeTitle").value = item.title || "";
        $("noticeDescription").value = item.description || "";
        $("noticePublished").checked = Boolean(item.published);

        $("saveNoticeButton").textContent = "Update Notice";
        $("cancelNoticeEdit").hidden = false;

        $("noticeForm").scrollIntoView({ behavior: "smooth" });
    }

    async function deleteNotice(id) {
        if (!confirm("Are you sure you want to delete this notice?")) return;

        const { error } = await supabase
            .from("notices")
            .delete()
            .eq("id", id);

        if (error) throw error;

        await loadNotices();
    }

    // =========================================
    // SEND NOTIFICATIONS
    // =========================================

    function populateNotificationAudience(residentAccounts) {
        const select = $("notificationAudience");
        if (!select) return;

        const currentValue = select.value;

        select.innerHTML = `<option value="all">All Residents</option>`;

        residentAccounts.forEach(person => {
            const option = document.createElement("option");
            option.value = person.id;
            option.textContent = person.full_name || person.email || person.id;
            select.appendChild(option);
        });

        if ([...select.options].some(option => option.value === currentValue)) {
            select.value = currentValue;
        }
    }

    $("adminNotificationForm")?.addEventListener("submit", async event => {
        event.preventDefault();

        const title = $("notificationTitle").value.trim();
        const message = $("notificationMessage").value.trim();
        const audience = $("notificationAudience").value;

        if (!title || !message) {
            showFormMessage("adminNotificationMessage", "Enter a title and message.", false);
            return;
        }

        const recipients = audience === "all"
            ? residents.filter(person => person.role === "resident").map(person => person.id)
            : [audience];

        if (!recipients.length) {
            showFormMessage("adminNotificationMessage", "No resident accounts found.", false);
            return;
        }

        const button = $("sendNotificationButton");
        setButtonLoading(button, true);

        try {
            const rows = recipients.map(userId => ({
                user_id: userId,
                title,
                message,
                is_read: false
            }));

            const { error } = await supabase
                .from("notifications")
                .insert(rows);

            if (error) throw error;

            $("adminNotificationForm").reset();

            showFormMessage(
                "adminNotificationMessage",
                `Notification sent to ${recipients.length} resident account(s).`
            );

        } catch (error) {
            logError("Send notification", error);
            showFormMessage(
                "adminNotificationMessage",
                error.message || "Unable to send notification.",
                false
            );
        } finally {
            setButtonLoading(button, false, "Send Notification");
        }
    });

    // =========================================
    // ADMIN ACTIONS
    // =========================================

    document.addEventListener("click", async event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        try {
            if (action === "view-application") {
                viewApplication(id);
            }

            if (action === "view-complaint") {
                viewComplaint(id);
            }

            if (action === "edit-scheme") {
                editScheme(id);
            }

            if (action === "delete-scheme") {
                await deleteScheme(id);
            }

            if (action === "edit-notice") {
                editNotice(id);
            }

            if (action === "delete-notice") {
                await deleteNotice(id);
            }

        } catch (error) {
            logError("Admin action", error);
            alert(error.message || "This action could not be completed.");
        }
    });

    // =========================================
    // PAGE NAVIGATION
    // =========================================

    function initializeNavigation() {
        const pageViews = document.querySelectorAll(".page-view");
        const navLinks = document.querySelectorAll(".nav-link[data-page]");

        function showPage(pageId) {
            const selected = $(pageId);

            if (!selected || !selected.classList.contains("page-view")) return;

            pageViews.forEach(page => {
                page.classList.toggle("active", page.id === pageId);
            });

            navLinks.forEach(link => {
                const active = link.dataset.page === pageId;

                link.classList.toggle("active", active);

                if (active) {
                    link.setAttribute("aria-current", "page");
                } else {
                    link.removeAttribute("aria-current");
                }
            });

            if ($("currentPageTitle")) {
                $("currentPageTitle").textContent =
                    selected.dataset.title || "Dashboard";
            }

            document.querySelector(".main-content")?.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }

        document.addEventListener("click", event => {
            const link = event.target.closest('a[href^="#"]');
            if (!link) return;

            const pageId = link.getAttribute("href").substring(1);
            const target = $(pageId);

            if (!target?.classList.contains("page-view")) return;

            event.preventDefault();

            if (window.location.hash === `#${pageId}`) {
                showPage(pageId);
            } else {
                window.location.hash = pageId;
            }
        });

        window.addEventListener("hashchange", () => {
            showPage(window.location.hash.substring(1) || "dashboard");
        });

        let initialPage = window.location.hash.substring(1);

        if (!initialPage || !$(initialPage)?.classList.contains("page-view")) {
            initialPage = "dashboard";
            history.replaceState(null, "", "#dashboard");
        }

        showPage(initialPage);
    }

    // =========================================
    // LOGOUT
    // =========================================

    $("logoutButton")?.addEventListener("click", async event => {
        event.preventDefault();

        if (redirecting) return;

        const button = $("logoutButton");
        button.style.pointerEvents = "none";

        try {
            const { error } = await supabase.auth.signOut();

            if (error) throw error;

            redirectToLogin();

        } catch (error) {
            logError("Logout", error);
            button.style.pointerEvents = "auto";
            alert("Unable to log out. Please try again.");
        }
    });

    // =========================================
    // INITIALIZE DASHBOARD
    // =========================================

    async function initializeDashboard() {
        try {
            showDashboardMessage("Verifying administrator account...");

            const authorized = await verifyAdmin();

            if (!authorized) return;

            $("locationRequestStatusFilter")?.addEventListener(
                "change",
                loadLocationRequests
            );

            
            document.addEventListener("click", event => {

                const reviewButton = event.target.closest("[data-location-request-id]");

                if (reviewButton) {
                    reviewLocationRequest(reviewButton.dataset.locationRequestId);
                    return;
                }

                const approveButton = event.target.closest("[data-approve-location-request]");

                if (approveButton) {
                    approveLocationRequest(
                        approveButton.dataset.approveLocationRequest
                    );
                    return;
                }

                const rejectButton = event.target.closest("[data-reject-location-request]");

                if (rejectButton) {
                    rejectLocationRequest(
                        rejectButton.dataset.rejectLocationRequest
                    );
                }

            });


            showDashboardMessage("Loading administrative data...");

            const tasks = [
                ["Residents", loadResidents()],
                ["Location Change Requests", loadLocationRequests()],
                ["Applications", loadApplications()],
                ["Complaints", loadComplaints()],
                ["Government Schemes", loadSchemes()],
                ["Notices", loadNotices()],
                ["West Bengal Locations", loadWestBengalLocations()],
                ["Officers", loadOfficers()]
            ];

            const results = await Promise.allSettled(
                tasks.map(([, promise]) => promise)
            );

            const failed = [];

            results.forEach((result, index) => {
                if (result.status === "rejected") {
                    logError(tasks[index][0], result.reason);
                    failed.push(tasks[index][0]);
                }
            });

            if (failed.length) {
                showDashboardMessage(
                    `Some sections could not load: ${failed.join(", ")}. Check Supabase permissions.`,
                    true
                );
            } else {
                hideDashboardMessage();
                console.log("Gram Saathi Admin Dashboard loaded.");
            }

        } catch (error) {
            logError("Admin dashboard initialization", error);

            showDashboardMessage(
                error.message || "Unable to initialize the admin dashboard.",
                true
            );
        }
    }

    initializeNavigation();
    initializeDashboard();

    window.addEventListener("pagehide", () => {
        authListener.subscription.unsubscribe();
    });

});
