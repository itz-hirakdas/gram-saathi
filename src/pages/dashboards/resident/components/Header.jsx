
function Header({
    activePage,
    residentName = "Resident",
    unreadCount = 0,
    onNavigate,
}) {
    const pageTitles = {
        dashboard: "Dashboard",
        profile: "My Profile",
        schemes: "Government Schemes",
        services: "Apply for Services",
        applications: "My Applications",
        complaints: "Complaints",
        notifications: "Notifications",
        help: "Help & Support",
        contact: "Contact Us",
    };

    const currentDate = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    return (
        <header className="top-header">
            <div className="header-left">
                <div className="breadcrumb">
                    <span>Resident Portal</span>
                    <i className="fa-solid fa-chevron-right"></i>
                    <strong>{pageTitles[activePage] || "Dashboard"}</strong>
                </div>
            </div>

            <div className="header-right">
                <div className="header-date">
                    <i className="fa-regular fa-calendar"></i>
                    <span>{currentDate}</span>
                </div>

                <button
                    type="button"
                    className="header-notification"
                    aria-label={`Notifications, ${unreadCount} unread`}
                    onClick={() => onNavigate("notifications")}
                >
                    <i className="fa-regular fa-bell"></i>

                    {unreadCount > 0 && (
                        <span className="notification-dot"></span>
                    )}
                </button>

                <button
                    type="button"
                    className="header-profile"
                    onClick={() => onNavigate("profile")}
                >
                    <div className="user-avatar">
                        {residentName
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((word) => word[0]?.toUpperCase())
                            .join("") || "R"}
                    </div>

                    <div className="header-user-info">
                        <strong>{residentName}</strong>
                        <span>Resident Account</span>
                    </div>

                    <i className="fa-solid fa-chevron-down"></i>
                </button>
            </div>
        </header>
    );
}

export default Header;
