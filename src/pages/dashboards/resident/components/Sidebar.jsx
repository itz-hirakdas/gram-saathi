
import { useState } from "react";

const mainLinks = [
    { id: "dashboard", label: "Dashboard", icon: "fa-table-columns" },
    { id: "profile", label: "My Profile", icon: "fa-user" },
    { id: "schemes", label: "Government Schemes", icon: "fa-landmark" },
    { id: "notices", label: "Government Notices", icon: "fa-bullhorn" },

    { id: "services", label: "Apply for Services", icon: "fa-file-circle-plus" },
    { id: "applications", label: "My Applications", icon: "fa-folder-open" },
    { id: "raise-complaint", label: "Raise a Complaint", icon: "fa-file-circle-plus" },
    { id: "my-complaints", label: "My Complaints", icon: "fa-clipboard-list" },
    { id: "notifications", label: "Notifications", icon: "fa-bell" },
];

const supportLinks = [
    { id: "help", label: "Help & Support", icon: "fa-circle-question" },
    { id: "contact", label: "Contact Us", icon: "fa-headset" },
];

const mobileLinks = [
    { id: "dashboard", label: "Home", icon: "fa-house" },
    { id: "services", label: "Services", icon: "fa-file-circle-plus" },
    { id: "applications", label: "Applications", icon: "fa-folder-open" },
    { id: "raise-complaint", label: "Raise", icon: "fa-file-circle-plus" },
];

const moreLinks = [
    { id: "my-complaints", label: "My Complaints", icon: "fa-clipboard-list" },
    { id: "profile", label: "My Profile", icon: "fa-user" },
    { id: "schemes", label: "Government Schemes", icon: "fa-landmark" },
    { id: "notices", label: "Government Notices", icon: "fa-bullhorn" },
    { id: "notifications", label: "Notifications", icon: "fa-bell" },
    { id: "help", label: "Help & Support", icon: "fa-circle-question" },
    { id: "contact", label: "Contact Us", icon: "fa-headset" },
];

function Sidebar({
    activePage,
    onNavigate,
    residentName = "Resident",
    onLogout,
}) {
    const [moreOpen, setMoreOpen] = useState(false);

    function handleNavigate(page) {
        onNavigate(page);
        setMoreOpen(false);
    }

    function renderLink(link) {
        return (
            <button
                key={link.id}
                type="button"
                className={`nav-link ${activePage === link.id ? "active" : ""}`}
                onClick={() => handleNavigate(link.id)}
            >
                <i className={`fa-solid ${link.icon}`} aria-hidden="true"></i>
                <span>{link.label}</span>
            </button>
        );
    }

    const moreIsActive = moreLinks.some(
        (link) => link.id === activePage
    );

    return (
        <>
            <aside className="sidebar" id="residentSidebar">
                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <i className="fa-solid fa-house-chimney-window"></i>
                    </div>

                    <div className="brand-text">
                        <h2>Gram Saathi</h2>
                        <span>RESIDENT PORTAL</span>
                    </div>
                </div>

                <div className="sidebar-divider"></div>
                <div className="sidebar-section-title">MAIN MENU</div>

                <nav className="sidebar-nav" aria-label="Main navigation">
                    {mainLinks.map(renderLink)}
                </nav>

                <div className="sidebar-divider"></div>
                <div className="sidebar-section-title">SUPPORT</div>

                <nav className="sidebar-nav" aria-label="Support navigation">
                    {supportLinks.map(renderLink)}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {residentName
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((word) => word[0]?.toUpperCase())
                                .join("") || "R"}
                        </div>

                        <div className="sidebar-user-info">
                            <strong>{residentName}</strong>
                            <span>Village Resident</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="logout-link"
                        onClick={onLogout}
                    >
                        <i className="fa-solid fa-right-from-bracket"></i>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
                {mobileLinks.map((link) => (
                    <button
                        key={link.id}
                        type="button"
                        className={`mobile-nav-item ${
                            activePage === link.id ? "active" : ""
                        }`}
                        onClick={() => handleNavigate(link.id)}
                    >
                        <i className={`fa-solid ${link.icon}`}></i>
                        <span>{link.label}</span>
                    </button>
                ))}

                <button
                    type="button"
                    className={`mobile-nav-item ${
                        moreOpen || moreIsActive ? "active" : ""
                    }`}
                    onClick={() => setMoreOpen((open) => !open)}
                    aria-expanded={moreOpen}
                >
                    <i className="fa-solid fa-ellipsis"></i>
                    <span>More</span>
                </button>
            </nav>

            {moreOpen && (
                <>
                    <button
                        type="button"
                        className="mobile-more-backdrop"
                        aria-label="Close more menu"
                        onClick={() => setMoreOpen(false)}
                    />

                    <div className="mobile-more-menu">
                        <div className="mobile-more-heading">More options</div>

                        {moreLinks.map((link) => (
                            <button
                                key={link.id}
                                type="button"
                                className={`mobile-more-item ${
                                    activePage === link.id ? "active" : ""
                                }`}
                                onClick={() => handleNavigate(link.id)}
                            >
                                <i className={`fa-solid ${link.icon}`}></i>
                                <span>{link.label}</span>
                            </button>
                        ))}

                        <button
                            type="button"
                            className="mobile-more-item mobile-more-logout"
                            onClick={() => {
                                setMoreOpen(false);
                                onLogout();
                            }}
                        >
                            <i className="fa-solid fa-right-from-bracket"></i>
                            <span>Logout</span>
                        </button>
                    </div>
                </>
            )}
        </>
    );
}

export default Sidebar;
