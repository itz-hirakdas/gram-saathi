
import { supabase } from "./supabase.js";

const signupForm = document.getElementById("signupForm");
const signupButton = document.getElementById("signupButton");
const signupMessage = document.getElementById("signupMessage");

function showMessage(message, type = "error") {
    signupMessage.textContent = message;
    signupMessage.style.color =
        type === "success" ? "green" : "red";
}

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirm-password").value;

    // Validate name
    if (!fullName) {
        showMessage("Please enter your full name.");
        return;
    }

    // Validate mobile number
    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Please enter a valid 10-digit mobile number.");
        return;
    }

    // Validate password
    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Your passwords do not match.");
        return;
    }

    // Validate terms
    if (!document.getElementById("terms").checked) {
        showMessage("Please accept the Terms and Conditions.");
        return;
    }

    signupButton.disabled = true;
    signupButton.textContent = "Creating account...";
    showMessage("");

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

        if (error) {
            throw error;
        }

        if (data.session) {
            showMessage(
                "Account created successfully! Redirecting...",
                "success"
            );

            window.location.replace(
                "../dashboard/resident-dashboard/user.html"
            );

            return;
        }

        showMessage(
            "Registration successful! Please check your email and verify your account before signing in.",
            "success"
        );

        signupForm.reset();

    } catch (error) {
        console.error("Signup error:", error);

        if (
            error.message?.toLowerCase().includes("already registered")
        ) {
            showMessage(
                "This email is already registered. Please sign in."
            );
        } else {
            showMessage(
                error.message || "Unable to create your account. Please try again."
            );
        }

    } finally {
        signupButton.disabled = false;
        signupButton.textContent = "Create Account";
    }
});

