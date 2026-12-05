
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

function Notifications({ resident }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    const loadNotifications = useCallback(async () => {
        if (!resident?.id) {
            setNotifications([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        const { data, error } = await supabase
            .from("notifications")
            .select("id, title, message, is_read, created_at")
            .eq("user_id", resident.id)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Notification loading error:", error);
            setError("Unable to load notifications. Please refresh and try again.");
        } else {
            setNotifications(data || []);
        }

        setLoading(false);
    }, [resident?.id]);

    useEffect(() => {
        loadNotifications();
    }, [loadNotifications]);

    const unreadCount = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    async function markAsRead(notificationId) {
        setUpdating(true);
        setError("");

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", notificationId)
            .eq("user_id", resident.id);

        if (error) {
            console.error("Mark as read error:", error);
            setError("Unable to update this notification.");
        } else {
            await loadNotifications();
        }

        setUpdating(false);
    }

    async function markAllAsRead() {
        if (unreadCount === 0) return;

        setUpdating(true);
        setError("");

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("user_id", resident.id)
            .eq("is_read", false);

        if (error) {
            console.error("Mark all as read error:", error);
            setError("Unable to update your notifications.");
        } else {
            await loadNotifications();
        }

        setUpdating(false);
    }

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    if (loading) {
        return (
            <section className="page-view active">
                <h1>Notifications</h1>
                <p>Loading notifications...</p>
            </section>
        );
    }

    return (
        <section className="page-view active resident-notifications-page">
            <div className="content-panel">
                <div className="notifications-heading">
                    <div>
                        <h1>Notifications</h1>
                        <p>Stay updated with your applications and account.</p>
                    </div>

                    <button
                        type="button"
                        className="notifications-mark-all"
                        onClick={markAllAsRead}
                        disabled={updating || unreadCount === 0}
                    >
                        {updating ? "Updating..." : "Mark All as Read"}
                    </button>
                </div>

                <div className="notifications-unread-count">
                    You have <strong>{unreadCount}</strong> unread notification(s).
                </div>

                {error && (
                    <p className="notifications-error" role="alert">
                        {error}
                    </p>
                )}

                <h2 className="notifications-section-title">
                    Personal Notifications
                </h2>

                {notifications.length === 0 ? (
                    <div className="notifications-empty">
                        <i className="fa-regular fa-bell"></i>
                        <p>You have no personal notifications yet.</p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {notifications.map((notification) => (
                            <article
                                key={notification.id}
                                className={`notification-item ${
                                    notification.is_read ? "read" : "unread"
                                }`}
                            >
                                <div className="notification-item-heading">
                                    <h3>{notification.title || "Notification"}</h3>

                                    <span className={`notification-read-status ${
                                        notification.is_read ? "read" : "unread"
                                    }`}>
                                        {notification.is_read ? "Read" : "Unread"}
                                    </span>
                                </div>

                                <p>{notification.message || "No message provided."}</p>

                                <small>{formatDate(notification.created_at)}</small>

                                {!notification.is_read && (
                                    <button
                                        type="button"
                                        className="notification-mark-read"
                                        disabled={updating}
                                        onClick={() => markAsRead(notification.id)}
                                    >
                                        Mark as Read
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default Notifications;
