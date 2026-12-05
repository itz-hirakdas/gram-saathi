
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function GovernmentNotices() {
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadNotices = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const { data, error } = await supabase
                .from("notices")
                .select("id, title, description, created_at")
                .eq("published", true)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setNotices(data || []);
        } catch (error) {
            console.error("Government notices loading error:", error);
            setError("Unable to load government notices. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadNotices();
    }, [loadNotices]);

    function formatDate(date) {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    return (
        <section className="page-view active government-notices-page">
            <div className="section-heading">
                <div>
                    <h2>Government Notices</h2>
                    <p>
                        Important public announcements published by
                        Gram Saathi administrators.
                    </p>
                </div>

                <button
                    type="button"
                    className="notices-refresh-button"
                    onClick={loadNotices}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate"></i>
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="notices-state">
                    <div className="loading-spinner"></div>
                    <p>Loading government notices...</p>
                </div>
            ) : error ? (
                <div className="notices-state notices-error" role="alert">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <p>{error}</p>
                    <button type="button" onClick={loadNotices}>
                        Try Again
                    </button>
                </div>
            ) : notices.length === 0 ? (
                <div className="notices-state notices-empty">
                    <div className="notices-empty-icon">
                        <i className="fa-regular fa-newspaper"></i>
                    </div>
                    <h3>No Public Notices Available</h3>
                    <p>
                        There are currently no published government
                        announcements. Please check again later.
                    </p>
                </div>
            ) : (
                <div className="government-notices-list">
                    {notices.map((notice) => (
                        <article className="government-notice-card" key={notice.id}>
                            <div className="government-notice-icon">
                                <i className="fa-solid fa-bullhorn"></i>
                            </div>

                            <div className="government-notice-content">
                                <div className="government-notice-meta">
                                    <span className="government-notice-label">
                                        Public Announcement
                                    </span>
                                    <span className="government-notice-date">
                                        <i className="fa-regular fa-clock"></i>
                                        {formatDate(notice.created_at)}
                                    </span>
                                </div>

                                <h3>{notice.title || "Government Announcement"}</h3>

                                <p>
                                    {notice.description ||
                                        "No description available."}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default GovernmentNotices;
