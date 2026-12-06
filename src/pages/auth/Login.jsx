
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import SEO from "../../SEO.jsx";
import "../../../css/auth/login.css";

const dashboardRoutes = {
    resident: "/resident",
    admin: "/admin",
    gp_officer: "/gp",
    block_officer: "/block",
    district_officer: "/district",
    state_officer: "/state"
};

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");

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
            throw new Error(
                "Your account profile could not be found. Please contact support."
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

    useEffect(() => {
        let cancelled = false;

        async function checkExistingSession() {
            try {
                const {
                    data: { session },
                    error
                } = await supabase.auth.getSession();

                if (error) throw error;
                if (!session || cancelled) return;

                setLoading(true);
                showMessage(
                    "Existing session found. Redirecting...",
                    "success"
                );

                const {
                    data: { user },
                    error: userError
                } = await supabase.auth.getUser();

                if (userError || !user) {
                    throw new Error(
                        "Unable to verify your session. Please sign in again."
                    );
                }

                if (!cancelled) {
                    await redirectByRole(user);
                }

            } catch (error) {
                if (cancelled) return;

                console.error("Session check error:", error);
                showMessage(error.message || "Please sign in again.");
                setLoading(false);
            }
        }

        checkExistingSession();

        return () => {
            cancelled = true;
        };
    }, []);

    function showMessage(text, type = "error") {
        setMessage(text);
        setMessageType(type);
    }

    async function handleLogin(event) {
        event.preventDefault();

        if (loading) return;

        setLoading(true);
        setMessage("");

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password
            });

            if (error) throw error;

            showMessage("Login successful. Redirecting...", "success");
            await redirectByRole(data.user);

        } catch (error) {
            console.error("Login error:", error);
            showMessage(error.message || "Unable to sign in. Please try again.");
            setLoading(false);
        }
    }

    
    
    async function handleGoogleLogin() {
        if (loading) return;

        setLoading(true);
        showMessage("Connecting to Google...", "success");

        try {
            const redirectTo = `${window.location.origin}/login`;

            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo
                }
            });

            if (error) throw error;

        } catch (error) {
            console.error("Google login error:", error);
            showMessage(
                error.message || "Google sign-in could not be started."
            );
            setLoading(false);
        }
    }



    function handlePasswordToggle() {
        setShowPassword((previous) => !previous);
    }

    return (
        <div className="auth-page">
            <SEO
                title="Login | Gram Saathi"
                description="Sign in to your Gram Saathi account to access resident services."
                robots="noindex, nofollow"
                canonical="https://www.gram-saathi-wb.online/login"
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
                            <i className="fa-solid fa-user"></i>
                        </div>

                        <h1>Welcome Back</h1>
                        <p>
                            Sign in to continue to your Gram Saathi account.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="google-btn"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                    >
                        <img
                            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                            alt="Google"
                        />
                        <span>Continue with Google</span>
                    </button>

                    <div className="divider">
                        <span>OR CONTINUE WITH EMAIL</span>
                    </div>

                    <form onSubmit={handleLogin}>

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
                            <label htmlFor="password">Password</label>

                            <div className="input-wrapper">
                                <i className="fa-solid fa-lock"></i>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={handlePasswordToggle}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    <i
                                        className={`fa-regular ${
                                            showPassword ? "fa-eye-slash" : "fa-eye"
                                        }`}
                                    ></i>
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <span className="secure-note">
                                <i className="fa-solid fa-shield-halved"></i>
                                Secure sign in
                            </span>
                        </div>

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
                                {loading ? "Signing in..." : "Sign In"}
                            </span>
                            {!loading && (
                                <i className="fa-solid fa-arrow-right"></i>
                            )}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Don't have an account?{" "}
                        <Link to="/signup">Create Account</Link>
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
