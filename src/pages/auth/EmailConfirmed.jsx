
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabase";

// Prevent duplicate verification requests during React re-renders.
const verificationTasks = new Map();

async function verifyEmailFromUrl() {
    const url = new URL(window.location.href);

    const code = url.searchParams.get("code");
    const tokenHash = url.searchParams.get("token_hash");
    const tokenType = url.searchParams.get("type");

    // Mobile signup: verify using the Supabase token hash.
    if (tokenHash && tokenType) {
        const { data, error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: tokenType,
        });

        if (error) throw error;

        if (!data.user) {
            throw new Error("Unable to verify your email address.");
        }
    }

    // Website signup: support PKCE verification.
    else if (code) {
        // Supabase may already have exchanged the code automatically.
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
            const { error } =
                await supabase.auth.exchangeCodeForSession(code);

            if (error) throw error;
        }
    }

    // Check the verified user.
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    if (!data.user?.email_confirmed_at) {
        throw new Error(
            "Your email address has not been confirmed."
        );
    }

    // Remove the temporary browser session.
    const { error: signOutError } =
        await supabase.auth.signOut({ scope: "local" });

    if (signOutError) {
        console.warn("Temporary session cleanup:", signOutError.message);
    }
}

export default function EmailConfirmed() {
    const location = useLocation();
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        let active = true;

        const requestKey = window.location.href;

        let verificationTask = verificationTasks.get(requestKey);

        if (!verificationTask) {
            verificationTask = verifyEmailFromUrl();

            verificationTasks.set(requestKey, verificationTask);
        }

        verificationTask
            .then(() => {
                if (active) setStatus("success");
            })
            .catch((error) => {
                console.error("Email confirmation error:", error);

                if (active) setStatus("error");
            });

        return () => {
            active = false;
        };
    }, [location.search]);

    return (
        <>
            <style>
                {`
                    @keyframes gramSaathiSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}
            </style>

            <main style={styles.page}>
                <div style={styles.card}>
                    <div style={styles.logo}>GS</div>

                    {status === "checking" && (
                        <>
                            <div style={styles.spinner} />

                            <h1 style={styles.heading}>
                                Confirming your email...
                            </h1>

                            <p style={styles.description}>
                                Please wait a moment while we verify your
                                email address.
                            </p>
                        </>
                    )}

                    {status === "success" && (
                        <>
                            <div style={styles.successIcon}>✓</div>

                            <h1 style={styles.heading}>
                                Email Confirmed Successfully!
                            </h1>

                            <p style={styles.description}>
                                Your email address has been verified.
                                You are now ready to use Gram Saathi with
                                your registered email address and password.
                            </p>

                            <div style={styles.option}>
                                <h2 style={styles.optionTitle}>
                                    For Website Users
                                </h2>

                                <p style={styles.optionText}>
                                    Visit the Gram Saathi website and sign
                                    in to your account.
                                </p>

                                <Link to="/login" style={styles.button}>
                                    Login to Website →
                                </Link>
                            </div>

                            <div style={styles.option}>
                                <h2 style={styles.optionTitle}>
                                    For Mobile App Users
                                </h2>

                                <p style={styles.optionText}>
                                    Open the Gram Saathi mobile app and
                                    sign in using your registered email
                                    address and password.
                                </p>
                            </div>
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <div style={styles.errorIcon}>!</div>

                            <h1 style={styles.heading}>
                                Email Verification Unsuccessful
                            </h1>

                            <p style={styles.description}>
                                We could not confirm your email address.
                                Your verification link may have expired,
                                already been used, or could not be processed.
                            </p>

                            <Link to="/login" style={styles.button}>
                                Go to Login
                            </Link>
                        </>
                    )}

                    <p style={styles.footer}>
                        © 2026 Gram Saathi. A citizen-focused community initiative.
                    </p>
                </div>
            </main>
        </>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#F0F5F0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "24px",
        boxSizing: "border-box",
        fontFamily: "Inter, Arial, sans-serif",
    },

    card: {
        width: "100%",
        maxWidth: "480px",
        background: "#FFFFFF",
        borderRadius: "22px",
        padding: "38px 28px",
        textAlign: "center",
        boxShadow: "0 12px 40px rgba(23, 77, 53, 0.09)",
        boxSizing: "border-box",
    },

    logo: {
        width: "58px",
        height: "58px",
        borderRadius: "18px",
        background: "#176B43",
        color: "#FFFFFF",
        fontSize: "22px",
        fontWeight: "800",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: "0 auto 25px",
    },

    successIcon: {
        width: "68px",
        height: "68px",
        borderRadius: "50%",
        background: "#E5F5EA",
        color: "#16834A",
        fontSize: "38px",
        fontWeight: "800",
        lineHeight: "68px",
        margin: "0 auto 22px",
    },

    errorIcon: {
        width: "68px",
        height: "68px",
        borderRadius: "50%",
        background: "#FFF0E8",
        color: "#C45B32",
        fontSize: "36px",
        fontWeight: "800",
        lineHeight: "68px",
        margin: "0 auto 22px",
    },

    spinner: {
        width: "30px",
        height: "30px",
        border: "4px solid #E1E9E2",
        borderTop: "4px solid #176B43",
        borderRadius: "50%",
        margin: "10px auto 25px",
        animation: "gramSaathiSpin 1s linear infinite",
    },

    heading: {
        color: "#174D35",
        fontSize: "24px",
        fontWeight: "800",
        margin: "0 0 14px",
    },

    description: {
        color: "#718078",
        fontSize: "14px",
        lineHeight: "1.7",
        margin: "0 0 22px",
    },

    option: {
        background: "#F3F8F3",
        border: "1px solid #E5EEE6",
        borderRadius: "14px",
        padding: "18px",
        marginTop: "14px",
        textAlign: "left",
    },

    optionTitle: {
        color: "#174D35",
        fontSize: "15px",
        fontWeight: "800",
        margin: "0 0 8px",
    },

    optionText: {
        color: "#718078",
        fontSize: "13px",
        lineHeight: "1.6",
        margin: "0",
    },

    button: {
        display: "block",
        background: "#176B43",
        color: "#FFFFFF",
        textDecoration: "none",
        padding: "13px",
        borderRadius: "10px",
        fontWeight: "700",
        fontSize: "13px",
        marginTop: "14px",
        textAlign: "center",
    },

    footer: {
        color: "#9AA79F",
        fontSize: "11px",
        marginTop: "30px",
        lineHeight: "1.6",
    },
};
