
function DashboardHome({ residentName, stats, onNavigate }) {
    const statCards = [
        {
            label: "Total Applications",
            value: stats.totalApplications,
            description: "All submitted applications",
            icon: "fa-file-lines",
            color: "blue",
        },
        {
            label: "Pending Applications",
            value: stats.pendingApplications,
            description: "Awaiting review",
            icon: "fa-clock",
            color: "orange",
        },
        {
            label: "Approved Applications",
            value: stats.approvedApplications,
            description: "Successfully approved",
            icon: "fa-circle-check",
            color: "green",
        },
        {
            label: "Open Complaints",
            value: stats.openComplaints,
            description: "Under resolution",
            icon: "fa-comments",
            color: "red",
        },
    ];

    const quickServices = [
        {
            title: "Apply for Certificate",
            description: "Submit applications for official certificates.",
            action: "Apply now",
            icon: "fa-file-circle-plus",
            color: "service-blue",
            page: "services",
        },
        {
            title: "Government Schemes",
            description: "Explore available government welfare schemes.",
            action: "Explore schemes",
            icon: "fa-hand-holding-heart",
            color: "service-green",
            page: "schemes",
        },
        {
            title: "Submit Complaint",
            description: "Report local issues and submit grievances.",
            action: "Submit now",
            icon: "fa-message",
            color: "service-orange",
            page: "complaints",
        },
        {
            title: "Update Profile",
            description: "Review and update your personal information.",
            action: "View profile",
            icon: "fa-user-pen",
            color: "service-purple",
            page: "profile",
        },
    ];

    return (
        <section className="page-view active" id="dashboard">
            <section className="welcome-section">
                <div className="welcome-text">
                    <div className="welcome-label">
                        <i className="fa-solid fa-hand-sparkles"></i>
                        RESIDENT DASHBOARD
                    </div>

                    <h1>
                        Welcome back,{" "}
                        <span>{residentName || "Resident"}!</span>
                    </h1>

                    <p>
                        Access government services, track your applications
                        and stay updated with your Gram Panchayat.
                    </p>

                    <div className="welcome-location">
                        <i className="fa-solid fa-location-dot"></i>
                        <span>
                            Welcome to your Gram Saathi resident portal.
                        </span>
                    </div>
                </div>

                <div className="welcome-icon">
                    <i className="fa-solid fa-house-chimney-user"></i>
                </div>
            </section>

            <section className="stats-grid">
                {statCards.map((card) => (
                    <div className="stat-card" key={card.label}>
                        <div className={`stat-icon ${card.color}`}>
                            <i className={`fa-solid ${card.icon}`}></i>
                        </div>

                        <div className="stat-info">
                            <span>{card.label}</span>
                            <h2>{card.value ?? 0}</h2>
                            <small>{card.description}</small>
                        </div>
                    </div>
                ))}
            </section>

            <section className="content-section">
                <div className="section-heading">
                    <div>
                        <h2>Quick Services</h2>
                        <p>Access frequently used resident services.</p>
                    </div>

                    <button
                        type="button"
                        className="view-all"
                        onClick={() => onNavigate("services")}
                    >
                        View all services
                        <i className="fa-solid fa-arrow-right"></i>
                    </button>
                </div>

                <div className="services-grid">
                    {quickServices.map((service) => (
                        <button
                            type="button"
                            className="service-card"
                            key={service.title}
                            onClick={() => onNavigate(service.page)}
                        >
                            <div className={`service-icon ${service.color}`}>
                                <i className={`fa-solid ${service.icon}`}></i>
                            </div>

                            <h3>{service.title}</h3>
                            <p>{service.description}</p>

                            <span className="service-arrow">
                                {service.action}
                                <i className="fa-solid fa-arrow-right"></i>
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </section>
    );
}

export default DashboardHome;
