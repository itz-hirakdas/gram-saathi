
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import SEO from "../../SEO.jsx";
import "../../../css/auth/signup.css";

const dashboardRoutes = {
    resident: "/resident",
    admin: "/admin",
    gp_officer: "/gp",
    block_officer: "/block",
    district_officer: "/district",
    state_officer: "/state"
};

export default function Signup() {
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");

    function showMessage(text, type = "error") {
        setMessage(text);
        setMessageType(type);
    }

    async function redirectByRole(user) {
        if (!user) {
            throw new Error("Unable to identify your account.");
        }

        const { data: profile, error } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (error || !profile) {
            console.error("Profile error:", error);
            throw new Error(
                "Your account was created, but your profile could not be loaded. Please contact support."
            );
        }

        const destination = dashboardRoutes[profile.role];

        if (!destination) {
            throw new Error(
                "Your account does not have an authorized dashboard."
            );
        }

        navigate(destination, { replace: true });
    }

    async function handleSignup(event) {
        event.preventDefault();

        if (loading) return;

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        setMessage("");

        if (cleanName.length < 2) {
            showMessage("Please enter your full name.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
            showMessage(
                "Please enter a valid 10-digit Indian mobile number."
            );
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

        setLoading(true);

        try {
            const emailRedirectTo =
                `${window.location.origin}/login`;

            const { data, error } = await supabase.auth.signUp({
                email: cleanEmail,
                password,
                options: {
                    emailRedirectTo,
                    data: {
                        full_name: cleanName,
                        phone: cleanPhone
                    }
                }
            });

            if (error) throw error;

            if (data.session && data.user) {
                showMessage(
                    "Account created successfully. Redirecting...",
                    "success"
                );

                await redirectByRole(data.user);
            } else {
                showMessage(
                    "Account created! Please check your email and click the verification link before signing in.",
                    "success"
                );

                setFullName("");
                setEmail("");
                setPhone("");
                setPassword("");
                setConfirmPassword("");
                setTermsAccepted(false);
                setLoading(false);
            }

        } catch (error) {
            console.error("Signup error:", error);

            showMessage(
                error.message ||
                "Unable to create your account. Please try again."
            );

            setLoading(false);
        }
    }

    async function handleGoogleSignup() {
        if (loading) return;

        setLoading(true);
        showMessage("Connecting to Google...", "success");

        try {
            const redirectTo =
                `${window.location.origin}/login`;

            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo
                }
            });

            if (error) throw error;

        } catch (error) {
            console.error("Google signup error:", error);

            showMessage(
                error.message ||
                "Google signup could not be started."
            );

            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <SEO
                title="Create Account | Gram Saathi"
                description="Create a Gram Saathi account to access available resident services."
                robots="noindex, nofollow"
                canonical="https://www.gram-saathi-wb.online/signup"
            />

            <div className="background-effects" aria-hidden="true">
                <span className="glow glow-one"></span>
                <span className="glow glow-two"></span>
                <span className="glow glow-three"></span>
                <span className="background-grid"></span>
            </div>

            <main className="auth-container">

                <Link to="/" className="brand">
                    <span className="brand-icon">
                        <i className="fa-solid fa-leaf"></i>
                    </span>
                    <span>Gram <strong>Saathi</strong></span>
                </Link>

                <section className="auth-card">

                    <div className="card-heading">
                        <div className="heading-icon">
                            <i className="fa-solid fa-user-plus"></i>
                        </div>

                        <h1>Create Account</h1>
                        <p>
                            Join Gram Saathi and access your village services.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="google-btn"
                        onClick={handleGoogleSignup}
                        disabled={loading}
                    >
                        <img
                            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                            alt="Google"
                        />
                        <span>Continue with Google</span>
                    </button>

                    <div className="divider">
                        <span>OR SIGN UP WITH EMAIL</span>
                    </div>

                    <form onSubmit={handleSignup}>

                        <div className="form-group">
                            <label htmlFor="fullName">Full name</label>

                            <div className="input-wrapper">
                                <i className="fa-regular fa-user"></i>

                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                    maxLength={100}
                                    value={fullName}
                                    onChange={(event) =>
                                        setFullName(event.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email address</label>

                            <div className="input-wrapper">
                                <i className="fa-regular fa-envelope"></i>

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="Enter your email address"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="phone">Phone number</label>

                            <div className="input-wrapper">
                                <i className="fa-solid fa-phone"></i>

                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    placeholder="10-digit mobile number"
                                    autoComplete="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    value={phone}
                                    onChange={(event) =>
                                        setPhone(
                                            event.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>

                            <div className="input-wrapper">
                                <i className="fa-solid fa-lock"></i>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    <i
                                        className={`fa-regular ${
                                            showPassword
                                                ? "fa-eye-slash"
                                                : "fa-eye"
                                        }`}
                                    ></i>
                                </button>
                            </div>

                            <small className="field-hint">
                                Use at least 8 characters.
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">
                                Confirm password
                            </label>

                            <div className="input-wrapper">
                                <i className="fa-solid fa-lock"></i>

                                <input
                                    type="password"
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    placeholder="Enter your password again"
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(event) =>
                                        setConfirmPassword(event.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <label className="terms-label">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={termsAccepted}
                                onChange={(event) =>
                                    setTermsAccepted(event.target.checked)
                                }
                                required
                            />

                            <span>
                                I agree to the{" "}
                                <a href="#" target="_blank">
                                    Terms and Conditions
                                </a>{" "}
                                of Gram Saathi.
                            </span>
                        </label>

                        {message && (
                            <p
                                className={`auth-message ${messageType}`}
                                role="status"
                                aria-live="polite"
                            >
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="primary-btn"
                            disabled={loading}
                        >
                            <span>
                                {loading
                                    ? "Creating account..."
                                    : "Create Account"}
                            </span>

                            {!loading && (
                                <i className="fa-solid fa-arrow-right"></i>
                            )}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <Link to="/login">Sign In</Link>
                    </p>

                </section>

                <footer className="auth-footer">
                    <Link to="/">
                        <i className="fa-solid fa-arrow-left"></i>
                        Back to Home
                    </Link>

                    <p>© 2026 Gram Saathi. All rights reserved.</p>
                </footer>

            </main>
        </div>
    );
}
