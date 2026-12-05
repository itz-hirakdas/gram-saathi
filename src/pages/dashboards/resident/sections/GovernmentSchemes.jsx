
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function GovernmentSchemes() {
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        loadSchemes();
    }, []);

    async function loadSchemes() {
        try {
            setLoading(true);
            setErrorMessage("");

            const { data, error } = await supabase
                .from("government_schemes")
                .select("*")
                .eq("published", true)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setSchemes(data || []);
        } catch (error) {
            console.error("Government schemes loading error:", error);
            setErrorMessage(
                "Unable to load government schemes. Please try again later."
            );
        } finally {
            setLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    function getSafeApplicationLink(link) {
        if (!link) return null;

        try {
            const url = new URL(link);

            if (url.protocol === "https:" || url.protocol === "http:") {
                return url.href;
            }
        } catch {
            console.warn("Invalid government scheme application link:", link);
        }

        return null;
    }

    return (
        <section className="page-view active schemes-page">
            <div className="section-heading schemes-heading">
                <div>
                    <h2>Government Schemes</h2>
                    <p>
                        Explore government welfare schemes and benefits
                        available to residents.
                    </p>
                </div>

                <button
                    type="button"
                    className="schemes-refresh-button"
                    onClick={loadSchemes}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate"></i>
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {loading && (
                <div className="schemes-loading" role="status">
                    <span className="schemes-spinner"></span>
                    <p>Loading government schemes...</p>
                </div>
            )}

            {errorMessage && (
                <div className="schemes-error" role="alert">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <p>{errorMessage}</p>
                    <button type="button" onClick={loadSchemes}>
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !errorMessage && schemes.length === 0 && (
                <div className="schemes-empty">
                    <div className="schemes-empty-icon">
                        <i className="fa-solid fa-landmark"></i>
                    </div>
                    <h3>No Schemes Available</h3>
                    <p>
                        Government schemes published by the administration
                        will appear here.
                    </p>
                </div>
            )}

            {!loading && !errorMessage && schemes.length > 0 && (
                <div className="schemes-grid">
                    {schemes.map((scheme) => {
                        const applicationLink = getSafeApplicationLink(
                            scheme.application_link
                        );

                        const hasBeenUpdated = Boolean(scheme.updated_at);
                        const displayDate =
                            scheme.updated_at || scheme.created_at;

                        return (
                            <article className="scheme-card" key={scheme.id}>
                                <div className="scheme-card-top">
                                    <span className="scheme-card-icon">
                                        <i className="fa-solid fa-hand-holding-heart"></i>
                                    </span>

                                    <span className="scheme-category">
                                        {scheme.category || "General"}
                                    </span>
                                </div>

                                <h3 className="scheme-title">
                                    {scheme.title}
                                </h3>

                                <p className="scheme-description">
                                    {scheme.description}
                                </p>

                                <div className="scheme-updated">
                                    <i className="fa-regular fa-clock"></i>
                                    <span>
                                        {hasBeenUpdated
                                            ? "Last updated:"
                                            : "Published:"}{" "}
                                        <strong>{formatDate(displayDate)}</strong>
                                    </span>
                                </div>

                                <div className="scheme-details">
                                    {scheme.eligibility && (
                                        <div className="scheme-detail-item">
                                            <h4>
                                                <i className="fa-solid fa-user-check"></i>
                                                Eligibility
                                            </h4>
                                            <p>{scheme.eligibility}</p>
                                        </div>
                                    )}

                                    {scheme.benefits && (
                                        <div className="scheme-detail-item">
                                            <h4>
                                                <i className="fa-solid fa-gift"></i>
                                                Benefits
                                            </h4>
                                            <p>{scheme.benefits}</p>
                                        </div>
                                    )}

                                    {scheme.documents_required && (
                                        <div className="scheme-detail-item">
                                            <h4>
                                                <i className="fa-solid fa-file-lines"></i>
                                                Documents Required
                                            </h4>
                                            <p>{scheme.documents_required}</p>
                                        </div>
                                    )}
                                </div>

                                {applicationLink && (
                                    <a
                                        href={applicationLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="scheme-apply-button"
                                    >
                                        Apply Now
                                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </a>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default GovernmentSchemes;
