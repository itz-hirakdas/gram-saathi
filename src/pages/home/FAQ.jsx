
import "./FAQ.css";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEO from "../../SEO.jsx";

const faqs = [
    {
        category: "About Gram Saathi",
        question: "What is Gram Saathi WB?",
        answer: "Gram Saathi WB is a student-developed digital platform created for the Seva First Innovation Challenge 2026. It brings together information about citizen services, government schemes, public notices, applications and complaint assistance in West Bengal. It is an educational project, not an official government website.",
    },
    {
        category: "About Gram Saathi",
        question: "Who can use Gram Saathi WB?",
        answer: "Residents interested in exploring the services and information available through Gram Saathi WB can visit the public website. Account registration is required to access resident dashboard facilities.",
    },
    {
        category: "About Gram Saathi",
        question: "Is Gram Saathi WB an official West Bengal Government website?",
        answer: "No. Gram Saathi WB is a student-developed educational project created for the Seva First Innovation Challenge 2026. It is not affiliated with or operated by the Government of West Bengal or the Government of India. For official information and services, visit the relevant government department's website.",
    },
    {
        category: "Online Citizen Services",
        question: "How can I apply for government services online in West Bengal?",
        answer: "You can explore the services currently listed on Gram Saathi WB. Create an account or sign in, open the resident dashboard and select Apply for Services. Choose an available service, complete the requested information and submit your application. Availability depends on the services published on the portal.",
    },
    {
        category: "Online Citizen Services",
        question: "Which certificate and welfare services are available on Gram Saathi WB?",
        answer: "Available certificate and welfare services are displayed in the resident dashboard. The list may change as portal administrators publish or update services. Check the service description before submitting an application.",
    },
    {
        category: "Government Schemes",
        question: "Where can I find West Bengal government schemes and benefits?",
        answer: "Visit the Government Schemes section of the Gram Saathi WB resident dashboard to explore schemes published on the portal. Check the scheme description and eligibility information, and verify official application requirements with the relevant government department.",
    },
    {
        category: "Applications",
        question: "How can I check my online application status?",
        answer: "Sign in to your Gram Saathi WB account and open My Applications. You can view your submitted applications and their latest recorded status.",
    },
    {
        category: "Applications",
        question: "What should I do if my application is rejected?",
        answer: "Open the relevant application in your resident dashboard and review any administrator message. Follow the instructions provided or contact support if you need clarification.",
    },
    {
        category: "Complaints",
        question: "How can I register a village or local area complaint online?",
        answer: "Sign in to your resident account and open Raise a Complaint. Enter a clear subject and description of the issue, then submit the form. Keep the tracking reference shown after successful submission.",
    },
    {
        category: "Complaints",
        question: "How can I track my complaint status?",
        answer: "Open My Complaints in your resident dashboard. You can review your complaint tracking reference, submission date, latest recorded status and any available administrator reply.",
    },
    {
        category: "Notices",
        question: "Where can I read public announcements and government notices?",
        answer: "Published public announcements are available in the Government Notices section of the resident dashboard. You must sign in to access this dashboard section.",
    },
    {
        category: "Account and Support",
        question: "How do I create a Gram Saathi WB account?",
        answer: "Visit the website and select Sign Up. Enter the information requested in the registration form and complete the registration process. If email confirmation is requested, follow the instructions sent to your registered email address.",
    },
    {
        category: "Account and Support",
        question: "How can I contact Gram Saathi WB support?",
        answer: "Create an account or sign in and open the Contact Us section of your resident dashboard to send a message to the support team. Never share your password or login verification codes in a support message.",
    },
];

function FAQ() {
    useEffect(() => {
        const elements = document.querySelectorAll("[data-faq-reveal]");

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion || !("IntersectionObserver" in window)) {
            elements.forEach((element) =>
                element.classList.add("faq-visible")
            );
        } else {
            const observer = new IntersectionObserver(
                (entries, currentObserver) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;

                        entry.target.classList.add("faq-visible");
                        currentObserver.unobserve(entry.target);
                    });
                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -35px 0px",
                }
            );

            elements.forEach((element) => observer.observe(element));

            return () => observer.disconnect();
        }
    }, []);

    const categories = [...new Set(faqs.map((faq) => faq.category))];

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer,
            },
        })),
    };

    return (
        <>
            <SEO
                title="Frequently Asked Questions | Gram Saathi WB"
                description="Get answers about Gram Saathi WB, a student-developed digital platform for West Bengal. Learn about citizen services, government schemes, online applications, complaint registration and tracking."
                robots="index, follow"
                canonical="https://www.gram-saathi-wb.online/faq"
                image="https://www.gram-saathi-wb.online/og-image.png"
            />

            {/* FAQ Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(faqSchema),
                }}
            />

            <main className="public-faq-page">
                <section className="public-faq-hero" data-faq-reveal>
                    <span className="public-faq-eyebrow">
                        GRAM SAATHI WB HELP CENTRE
                    </span>

                    <h1>Frequently Asked Questions</h1>

                    <p>
                        Find helpful answers about Gram Saathi WB, online
                        citizen services, government schemes, applications
                        and complaint tracking in West Bengal.
                    </p>

                    <div className="public-faq-hero-actions">
                        <Link to="/" className="public-faq-home-btn">
                            ← Back to Home
                        </Link>

                        <Link to="/login" className="public-faq-cta">
                            Log In →
                        </Link>
                    </div>
                </section>

                <section className="public-faq-content">
                    <div className="public-faq-intro" data-faq-reveal>
                        <h2>How can we help you?</h2>
                        <p>
                            Browse the questions below to learn how to use
                            the Gram Saathi WB citizen-service portal.
                        </p>
                    </div>

                    {categories.map((category) => (
                        <section
                            className="public-faq-category"
                            data-faq-reveal
                            key={category}
                        >
                            <h2>{category}</h2>

                            {faqs
                                .filter((faq) => faq.category === category)
                                .map((faq) => (
                                    <details
                                        className="public-faq-item"
                                        key={faq.question}
                                    >
                                        <summary>{faq.question}</summary>
                                        <p>{faq.answer}</p>
                                    </details>
                                ))}
                        </section>
                    ))}

                    <div className="public-faq-contact" data-faq-reveal>
                        <h2>Still have questions?</h2>
                        <p>
                            Sign in to your account to contact the
                            Gram Saathi WB support team.
                        </p>
                        <a href="/login">Sign In to Get Support →</a>
                    </div>
                </section>
            </main>
        </>
    );
}

export default FAQ;
