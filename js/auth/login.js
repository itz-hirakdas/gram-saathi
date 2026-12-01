
import { supabase } from "./supabase.js";

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const googleLoginButton = document.getElementById("googleLoginButton");
const loginMessage = document.getElementById("loginMessage");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

let loginInProgress = false;

const dashboardRoutes = {
    resident: "../dashboard/resident-dashboard/user.html",
    admin: "../dashboard/admin-dashboard/admin.html",

    gp_officer: "../dashboard/gp-dashboard/gp.html",
    block_officer: "../dashboard/block-dashboard/block.html",
    district_officer: "../dashboard/district-dashboard/district.html",
    state_officer: "../dashboard/state-dashboard/state.html"
};

function showMessage(message, type = "error") {
    loginMessage.hidden = false;
    loginMessage.textContent = message;
    loginMessage.className = `auth-message ${type}`;
}

function setLoading(loading) {
    loginButton.disabled = loading;
    googleLoginButton.disabled = loading;

    loginButton.innerHTML = loading
        ? '<span>Signing in...</span>'
        : '<span>Sign In</span><i class="fa-solid fa-arrow-right"></i>';
}

async function redirectByRole(user) {
    if (!user) {
        throw new Error("Unable to identify your account.");
    }

    console.time("LOGIN: Profile role lookup");

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    console.timeEnd("LOGIN: Profile role lookup");

    if (error || !profile) {
        console.error("Profile error:", error);
        throw new Error("Your account profile could not be found. Please contact support.");
    }

    const destination = dashboardRoutes[profile.role];

    if (!destination) {
        throw new Error("Your account does not have an authorized dashboard.");
    }

    window.location.replace(destination);
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (loginInProgress) return;

    loginInProgress = true;
    setLoading(true);
    loginMessage.hidden = true;

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = passwordInput.value;

    try {
        console.time("LOGIN: Supabase authentication");

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        console.timeEnd("LOGIN: Supabase authentication");

        if (error) throw error;

        showMessage("Login successful. Redirecting...", "success");
        await redirectByRole(data.user);

    } catch (error) {
        console.error("Login error:", error);
        showMessage(error.message || "Unable to sign in. Please try again.");

        loginInProgress = false;
        setLoading(false);
    }
});

googleLoginButton.addEventListener("click", async () => {
    if (loginInProgress) return;

    loginInProgress = true;
    setLoading(true);
    showMessage("Connecting to Google...", "success");

    try {
        const redirectTo = new URL("./login.html", window.location.href).href;

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo }
        });

        if (error) throw error;

    } catch (error) {
        console.error("Google login error:", error);
        showMessage(error.message || "Google sign-in could not be started.");

        loginInProgress = false;
        setLoading(false);
    }
});

togglePassword.addEventListener("click", () => {
    const show = passwordInput.type === "password";

    passwordInput.type = show ? "text" : "password";
    togglePassword.innerHTML = show
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';

    togglePassword.setAttribute(
        "aria-label",
        show ? "Hide password" : "Show password"
    );
});

async function checkExistingSession() {
    try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) throw error;
        if (!session) return;

        loginInProgress = true;
        setLoading(true);
        showMessage("Existing session found. Redirecting...", "success");

        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            throw new Error("Unable to verify your session. Please sign in again.");
        }

        await redirectByRole(user);

    } catch (error) {
        console.error("Session check error:", error);
        showMessage(error.message || "Please sign in again.");

        loginInProgress = false;
        setLoading(false);
    }
}

checkExistingSession();
