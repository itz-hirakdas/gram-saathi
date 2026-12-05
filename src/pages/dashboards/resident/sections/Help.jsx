
import { useMemo, useState } from "react";

function Help({ onNavigate }) {
    const [search, setSearch] = useState("");

    const goTo = (page) => {
        if (onNavigate) onNavigate(page);
    };

    const helpItems = [
        {
            icon: "📄",
            title: "Apply for Government Services",
            description:
                "Learn how to submit certificate and welfare service applications through Gram Saathi WB.",
            link: "Apply for Services",
            page: "services",
        },
        {
            icon: "📁",
            title: "Track Your Applications",
            description:
                "View submitted applications and check their latest recorded status.",
            link: "My Applications",
            page: "applications",
        },
        {
            icon: "🏛️",
            title: "Government Schemes",
            description:
                "Explore published government scheme information and eligibility details.",
            link: "Explore Schemes",
            page: "schemes",
        },
        {
            icon: "📝",
            title: "Register a Complaint",
            description:
                "Report a local issue and receive a complaint tracking reference.",
            link: "Raise a Complaint",
            page: "raise-complaint",
        },
        {
            icon: "🔎",
            title: "Track Your Complaints",
            description:
                "Review your complaint history, current status and available replies.",
            link: "My Complaints",
            page: "my-complaints",
        },
        {
            icon: "📢",
            title: "Government Notices",
            description:
                "Read public announcements and notices published on Gram Saathi WB.",
            link: "View Notices",
            page: "notices",
        },
    ];

    const faqs = [
        {
            category: "Getting Started",
            question: "What is Gram Saathi WB?",
            answer:
                "Gram Saathi WB is a digital citizen-service platform designed to help residents access information about services, government schemes, public announcements and complaint-related facilities. Residents can use the portal to manage their applications and stay informed.",
        },
        {
            category: "Getting Started",
            question: "How can I use Gram Saathi WB in West Bengal?",
            answer:
                "Visit the Gram Saathi WB website, create an account or sign in, and open your Resident Dashboard. From there, you can explore available services, published schemes, government notices, applications and complaint facilities.",
        },
        {
            category: "Getting Started",
            question: "How do I create an account on Gram Saathi WB?",
            answer:
                "Open the website and select Sign Up. Enter the information requested in the registration form and complete the account registration process. If email confirmation is requested, follow the instructions sent to your registered email address.",
        },
        {
            category: "Government Services",
            question: "How can I apply for government services online in West Bengal?",
            answer:
                "Sign in to Gram Saathi WB, open Apply for Services, choose an available service, complete the application form and submit it. Only services currently listed in the portal can be applied for through this facility.",
        },
        {
            category: "Government Services",
            question: "Which certificate and welfare services are available on Gram Saathi WB?",
            answer:
                "Available services are displayed in the Apply for Services section of the resident dashboard. The services listed there may change as administrators update the portal. Check the relevant service details before submitting an application.",
        },
        {
            category: "Government Schemes",
            question: "Where can I find West Bengal government schemes and benefits?",
            answer:
                "Open the Government Schemes section in your Resident Dashboard to explore schemes published on Gram Saathi WB. Review the available descriptions and eligibility information. For final eligibility, application rules and official benefits, verify details with the relevant government department.",
        },
        {
            category: "Applications",
            question: "How can I check my application status online?",
            answer:
                "Sign in to your account and open My Applications. You can review your submitted applications and their latest recorded status, including pending, under review, approved or rejected where applicable.",
        },
        {
            category: "Applications",
            question: "What should I do if my application is rejected?",
            answer:
                "Open My Applications and review the application details and any administrator message. If clarification or additional information is needed, follow the instructions provided or contact support through the Contact Us section.",
        },
        {
            category: "Complaints",
            question: "How can I register a village or local area complaint online?",
            answer:
                "Sign in to Gram Saathi WB and open Raise a Complaint. Enter a clear complaint subject and description, then submit the form. Keep the tracking reference displayed after successful submission.",
        },
        {
            category: "Complaints",
            question: "How can I track a complaint submitted through Gram Saathi WB?",
            answer:
                "Open My Complaints in your Resident Dashboard. Your complaint list displays its tracking reference, subject, submission date and latest recorded status. Open a complaint to review its details and any available administrator reply.",
        },
        {
            category: "Complaints",
            question: "Can I check replies to my submitted complaints?",
            answer:
                "Yes. Open My Complaints and select the complaint you want to review. If an administrator has added a reply, it will appear in the complaint details.",
        },
        {
            category: "Notices and Notifications",
            question: "Where can I read government notices and public announcements?",
            answer:
                "Open Government Notices in your Resident Dashboard to read public announcements published on Gram Saathi WB. Personal account notifications are available separately in the Notifications section.",
        },
        {
            category: "Account and Support",
            question: "How can I update my personal information on Gram Saathi WB?",
            answer:
                "Open My Profile in your Resident Dashboard. Select the profile editing option, update the available information and save your changes. Some profile or location changes may require additional review.",
        },
        {
            category: "Account and Support",
            question: "What should I do if I cannot log in to my account?",
            answer:
                "Check that you are using the correct registered email address and password. If you use Google sign-in, try the same sign-in method again. You can also use the available password recovery option or contact support if the problem continues.",
        },
        {
            category: "Account and Support",
            question: "How can I contact Gram Saathi WB support?",
            answer:
                "Open Contact Us from your Resident Dashboard and submit your message with the relevant details. Avoid including passwords, login codes or other confidential information in support messages.",
        },
        {
            category: "Account and Support",
            question: "Is Gram Saathi WB an official West Bengal Government website?",
            answer:
                "Do not assume government affiliation or official status unless it is explicitly established and verifiable. For legally authoritative information, official applications, deadlines and government decisions, always check the relevant West Bengal Government department or its official website.",
        },
    ];

    const filteredFaqs = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return faqs;

        return faqs.filter((faq) =>
            `${faq.question} ${faq.answer} ${faq.category}`
                .toLowerCase()
                .includes(query)
        );
    }, [search]);

    const categories = [...new Set(faqs.map((faq) => faq.category))];

    return (
        <section className="dashboard-section help-page">
            <div className="section-heading">
                <div>
                    <h2>Help & Support Centre</h2>
                    <p>
                        Find guidance, explore frequently asked questions
                        and get help using Gram Saathi WB.
                    </p>
                </div>
            </div>

            <div className="help-banner">
                <div className="help-banner-content">
                    <span className="help-label">GRAM SAATHI WB HELP CENTRE</span>

                    <h2>How can we help you today?</h2>

                    <p>
                        Get guidance on citizen services, government schemes,
                        application tracking, complaints and your account.
                    </p>

                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => goTo("contact")}
                    >
                        Contact Support →
                    </button>
                </div>

                <div className="help-banner-icon">🎧</div>
            </div>

            <div className="section-heading help-subheading">
                <div>
                    <h3>Quick Help</h3>
                    <p>Go directly to the service you need.</p>
                </div>
            </div>

            <div className="help-grid">
                {helpItems.map((item) => (
                    <button
                        type="button"
                        className="help-card"
                        key={item.page}
                        onClick={() => goTo(item.page)}
                    >
                        <div className="help-card-icon">{item.icon}</div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <span>{item.link} →</span>
                    </button>
                ))}
            </div>

            <div className="content-panel faq-panel">
                <div className="section-heading">
                    <div>
                        <h3>Frequently Asked Questions</h3>
                        <p>
                            Find answers about Gram Saathi WB and online
                            citizen services in West Bengal.
                        </p>
                    </div>
                </div>

                <div className="faq-search">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search questions, services or topics..."
                        aria-label="Search frequently asked questions"
                    />
                </div>

                <div className="faq-results-info">
                    {search.trim()
                        ? `${filteredFaqs.length} matching questions`
                        : `${faqs.length} frequently asked questions`}
                </div>

                {categories.map((category) => {
                    const categoryFaqs = filteredFaqs.filter(
                        (faq) => faq.category === category
                    );

                    if (categoryFaqs.length === 0) return null;

                    return (
                        <div className="faq-category" key={category}>
                            <h4>{category}</h4>

                            {categoryFaqs.map((faq) => (
                                <details
                                    className="faq-item"
                                    key={faq.question}
                                >
                                    <summary>
                                        <span>{faq.question}</span>
                                        <i className="fa-solid fa-chevron-down"></i>
                                    </summary>

                                    <p>{faq.answer}</p>
                                </details>
                            ))}
                        </div>
                    );
                })}

                {filteredFaqs.length === 0 && (
                    <div className="faq-no-results">
                        <i className="fa-regular fa-circle-question"></i>
                        <h3>No matching questions found</h3>
                        <p>
                            Try another search term or contact our support team
                            for assistance.
                        </p>
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => setSearch("")}
                        >
                            Clear Search
                        </button>
                    </div>
                )}
            </div>

            <div className="help-contact-strip">
                <div>
                    <h3>Still need assistance?</h3>
                    <p>
                        Contact the Gram Saathi WB support team if you
                        cannot find the answer you need.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => goTo("contact")}
                >
                    Get Support →
                </button>
            </div>
        </section>
    );
}

export default Help;
