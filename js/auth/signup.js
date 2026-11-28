
import { supabase } from "./supabase.js";

const signupForm = document.getElementById("signupForm");
const signupButton = document.getElementById("signupButton");
const googleSignupButton = document.getElementById("googleSignupButton");
const signupMessage = document.getElementById("signupMessage");

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const togglePassword = document.getElementById("togglePassword");

let signupInProgress = false;

const dashboardRoutes = {
    resident: "../dashboard/resident-dashboard/user.html",
    admin: "../dashboard/admin-dashboard/admin.html",
    gp_officer: "../dashboard/officer-dashboard/officer.html",
    block_officer: "../dashboard/officer-dashboard/officer.html",
    district_officer: "../dashboard/officer-dashboard/officer.html",
    state_officer: "../dashboard/officer-dashboard/officer.html"
};

function showMessage(message, type = "error") {
    signupMessage.hidden = false;
    signupMessage.textContent = message;
    signupMessage.className = `auth-message ${type}`;
}

function setLoading(loading) {
    signupButton.disabled = loading;
    googleSignupButton.disabled = loading;

    signupButton.innerHTML = loading
        ? "<span>Creating account...</span>"
        : '<span>Create Account</span><i class="fa-solid fa-arrow-right"></i>';
}

async function redirectByRole(user) {
    const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (error || !profile) {
        console.error("Profile error:", error);
        throw new Error("Your account was created, but your profile could not be loaded. Please contact support.");
    }

    const destination = dashboardRoutes[profile.role];

    if (!destination) {
        throw new Error("Your account does not have an authorized dashboard.");
    }

    window.location.replace(destination);
}

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (signupInProgress) return;

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const termsAccepted = document.getElementById("terms").checked;

    signupMessage.hidden = true;

    if (fullName.length < 2) {
        showMessage("Please enter your full name.");
        return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
        showMessage("Please enter a valid 10-digit Indian mobile number.");
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.");
        return;
    }

    if (!termsAccepted) {
        showMessage("Please accept the Terms and Conditions.");
        return;
    }

    signupInProgress = true;
    setLoading(true);

    try {
        const emailRedirectTo = new URL(
            "./login.html",
            window.location.href
        ).href;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo,
                data: {
                    full_name: fullName,
                    phone: phone
                }
            }
        });

        if (error) throw error;

        if (data.session && data.user) {
            showMessage("Account created successfully. Redirecting...", "success");
            await redirectByRole(data.user);
        } else {
            showMessage(
                "Account created! Please check your email and click the verification link before signing in.",
                "success"
            );

            signupForm.reset();
            signupInProgress = false;
            setLoading(false);
        }

    } catch (error) {
        console.error("Signup error:", error);

        showMessage(error.message || "Unable to create your account. Please try again.");

        signupInProgress = false;
        setLoading(false);
    }
});

googleSignupButton.addEventListener("click", async () => {
    if (signupInProgress) return;

    signupInProgress = true;
    setLoading(true);
    showMessage("Connecting to Google...", "success");

    try {
        const redirectTo = new URL(
            "./login.html",
            window.location.href
        ).href;

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo
            }
        });

        if (error) throw error;

    } catch (error) {
        console.error("Google signup error:", error);

        showMessage(error.message || "Google signup could not be started.");

        signupInProgress = false;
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
