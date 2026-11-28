
import { supabase } from "../../auth/supabase.js";

const logoutButton = document.getElementById("logoutButton");
const dashboardMessage = document.getElementById("dashboardMessage");

let redirecting = false;

function redirectToLogin() {
    if (redirecting) return;

    redirecting = true;
    window.location.replace("../../../pages/auth/login.html");
}

function showMessage(message) {
    if (dashboardMessage) {
        dashboardMessage.hidden = false;
        dashboardMessage.textContent = message;
    }
}

function getInitials(name) {
    const words = (name || "Resident").trim().split(/\s+/);

    return words
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}

// Monitor authentication changes
const {
    data: { subscription }
} = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
        redirectToLogin();
    }
});

async function loadResidentDashboard() {
    try {
        // Verify current user with Supabase
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError || !user) {
            redirectToLogin();
            return;
        }

        // Retrieve resident profile
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("full_name, phone, role")
            .eq("id", user.id)
            .single();

        if (profileError || !profile) {
            console.error("Profile error:", profileError);
            showMessage("Unable to load your profile. Please contact support.");
            return;
        }

        // Verify resident role
        if (profile.role !== "resident") {
            await supabase.auth.signOut();
            redirectToLogin();
            return;
        }

        // Display resident name
        const fullName = profile.full_name || "Resident";

        document.querySelectorAll("[data-resident-name]")
            .forEach(element => {
                element.textContent = fullName;
            });

        // Display welcome name
        const welcomeName = document.getElementById("welcomeResidentName");

        if (welcomeName) {
            welcomeName.textContent = fullName;
        }

        // Display avatar initials
        const initials = getInitials(fullName);

        document.querySelectorAll(".resident-initials")
            .forEach(element => {
                element.textContent = initials;
            });

        console.log("Resident dashboard loaded successfully.");

    } catch (error) {
        console.error("Dashboard error:", error);
        showMessage("Something went wrong while loading your dashboard.");
    }
}

// Logout functionality
logoutButton?.addEventListener("click", async (event) => {
    event.preventDefault();

    if (redirecting) return;

    logoutButton.style.pointerEvents = "none";
    logoutButton.style.opacity = "0.6";

    try {
        const { error } = await supabase.auth.signOut();

        if (error) throw error;

        redirectToLogin();

    } catch (error) {
        console.error("Logout error:", error);

        logoutButton.style.pointerEvents = "auto";
        logoutButton.style.opacity = "1";

        alert("Unable to logout. Please try again.");
    }
});

// Load resident dashboard
loadResidentDashboard();

// Clean up authentication listener when leaving the page
window.addEventListener("pagehide", () => {
    subscription.unsubscribe();
});

