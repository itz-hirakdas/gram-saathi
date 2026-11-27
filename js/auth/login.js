
import { supabase } from "./supabase.js";

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

function showMessage(message, type = "error") {
    loginMessage.textContent = message;
    loginMessage.style.color =
        type === "success" ? "green" : "red";
}

const dashboardRoutes = {
    resident: "../dashboard/resident-dashboard/user.html",
    admin: "../dashboard/admin-dashboard/admin.html",
    gp_officer: "../dashboard/officer-dashboard/officer.html",
    block_officer: "../dashboard/officer-dashboard/officer.html",
    district_officer: "../dashboard/officer-dashboard/officer.html",
    state_officer: "../dashboard/officer-dashboard/officer.html"
};

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";
    showMessage("");

    try {
        // Step 1: Authenticate the user
        const { data: authData, error: authError } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (authError) {
            throw authError;
        }

        // Step 2: Get the user's role from their profile
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", authData.user.id)
            .single();

        if (profileError || !profile) {
            await supabase.auth.signOut();
            throw new Error(
                "Your profile could not be found. Please contact support."
            );
        }

        // Step 3: Find the dashboard for that role
        const dashboard = dashboardRoutes[profile.role];

        if (!dashboard) {
            await supabase.auth.signOut();
            throw new Error(
                "Your account does not have an authorized dashboard."
            );
        }

        // Step 4: Redirect
        showMessage("Login successful! Redirecting...", "success");

        window.location.replace(dashboard);

    } catch (error) {
        console.error("Login error:", error);

        showMessage(
            error.message || "Unable to sign in. Please try again."
        );

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
});

