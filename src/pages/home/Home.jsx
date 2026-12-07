
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SEO from "../../SEO.jsx";
import "./Home.css";
import "./FAQ.css";

const faqs = [
    {
        category: "About Gram Saathi",
        question: "What is Gram Saathi WB?",
        answer: "Gram Saathi WB is a digital citizen-service portal designed to help residents access information about available services, government schemes, public announcements and complaint facilities. Residents can also manage their submitted applications through their accounts.",
    },
    {
        category: "About Gram Saathi",
        question: "Who can use Gram Saathi WB?",
        answer: "Residents interested in exploring the services and information available through Gram Saathi WB can visit the public website. Account registration is required to access resident dashboard facilities.",
    },
    {
        category: "About Gram Saathi",
        question: "Is Gram Saathi WB an official West Bengal Government website?",
        answer: "Gram Saathi WB is a citizen-service portal. It is not an official government website. For authoritative government information, verify details through the relevant official West Bengal Government department.",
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

function Home() {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const header = document.getElementById("siteHeader");
        const sections = document.querySelectorAll("main section[id]");
        const navLinks = document.querySelectorAll(".nav-links a[href^='#']");

        const revealElements = document.querySelectorAll(
            "[data-reveal], [data-faq-reveal]"
        );

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const closeMenu = () => setMenuOpen(false);

        const updateScroll = () => {
            header?.classList.toggle("scrolled", window.scrollY > 15);

            let current = "home";
            const position = window.scrollY + 150;

            sections.forEach(section => {
                if (position >= section.offsetTop) {
                    current = section.id;
                }
            });

            navLinks.forEach(link => {
                const active =
                    link.getAttribute("href") === `#${current}`;

                link.classList.toggle("active", active);

                if (active) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        };

        const handleAnchorClick = event => {
            const link = event.target.closest("a[href^='#']");

            if (!link) return;

            const id = link.getAttribute("href");

            if (!id || id === "#") return;

            const target = document.getElementById(id.substring(1));

            if (!target) return;

            event.preventDefault();

            const offset = header ? header.offsetHeight : 0;

            const position =
                target.getBoundingClientRect().top +
                window.scrollY -
                offset -
                10;

            window.scrollTo({
                top: Math.max(0, position),
                behavior: reducedMotion ? "auto" : "smooth"
            });

            history.replaceState(null, "", id);
            closeMenu();
        };

        const handleKeyDown = event => {
            if (event.key === "Escape") {
                closeMenu();
            }
        };

        const handleResize = () => {
            if (window.innerWidth > 760) {
                closeMenu();
            }
        };

        let scrollPending = false;

        const handleScroll = () => {
            if (scrollPending) return;

            scrollPending = true;

            window.requestAnimationFrame(() => {
                updateScroll();
                scrollPending = false;
            });
        };

        document.addEventListener("click", handleAnchorClick);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("resize", handleResize);
        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        updateScroll();

        let observer;

        if (
            reducedMotion ||
            !("IntersectionObserver" in window)
        ) {
            revealElements.forEach(element => {
                element.classList.add("is-visible", "faq-visible");
            });
        } else {
            observer = new IntersectionObserver(
                (entries, currentObserver) => {
                    entries.forEach(entry => {
                        if (!entry.isIntersecting) return;

                        entry.target.classList.add(
                            "is-visible",
                            "faq-visible"
                        );

                        currentObserver.unobserve(entry.target);
                    });
                },
                {
                    threshold: 0.13,
                    rootMargin: "0px 0px -35px 0px"
                }
            );

            revealElements.forEach(element => {
                observer.observe(element);
            });
        }

        document.documentElement.classList.add("js-ready");

        return () => {
            document.removeEventListener("click", handleAnchorClick);
            document.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("scroll", handleScroll);

            observer?.disconnect();

            document.documentElement.classList.remove("js-ready");
        };
    }, []);

    const services = [
        { icon: "▤", color: "gold", title: "Birth Certificate" },
        { icon: "▤", color: "mint", title: "Death Certificate" },
        { icon: "♙", color: "gold", title: "Caste Certificate" },
        { icon: "₹", color: "mint", title: "Income Certificate" },
        { icon: "⌂", color: "gold", title: "Residential Certificate" },
        { icon: "♧", color: "mint", title: "Old Age Pension" },
        { icon: "♡", color: "gold", title: "Widow Pension" },
        { icon: "▣", color: "mint", title: "Ration Card Services" },
        { icon: "♢", color: "gold", title: "Government Schemes" },
        { icon: "⌕", color: "mint", title: "Public Complaints" },
        { icon: "◷", color: "gold", title: "Application Tracking" },
        { icon: "▤", color: "mint", title: "Public Notices" }
    ];

    const steps = [
        {
            number: "01",
            icon: "♙",
            title: "Create Your Account",
            description:
                "Register on Gram Saathi using your basic details and create your personal resident account to access the portal."
        },
        {
            number: "02",
            icon: "▤",
            title: "Apply for Services",
            description:
                "Explore available government services, submit applications and raise complaints directly through your resident dashboard."
        },
        {
            number: "03",
            icon: "✓",
            title: "Track Your Progress",
            description:
                "Follow your application status, receive important updates and check responses from the administration through your account."
        }
    ];

    const faqCategories = [
        ...new Set(faqs.map(faq => faq.category))
    ];

    return (
        <>
            <SEO
                title="Gram Saathi West Bengal | Gram Saathi WB"
                description="Explore Gram Saathi West Bengal (Gram Saathi WB), a student-developed platform for citizen-service information, schemes, public notices, applications and complaint assistance."
                robots="index, follow"
                canonical="https://www.gram-saathi-wb.online/"
                image="https://www.gram-saathi-wb.online/og-image.png"
            />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@graph": [
                            {
                                "@type": "WebSite",
                                "@id": "https://www.gram-saathi-wb.online/#website",
                                "name": "Gram Saathi",
                                "url": "https://www.gram-saathi-wb.online/",
                                "description": "Gram Saathi West Bengal, also known as Gram Saathi WB, is a student-developed digital platform for exploring citizen services, government scheme information, public notices and complaint assistance in West Bengal.",
                                "inLanguage": "en-IN",
                                "publisher": {
                                    "@id": "https://www.gram-saathi-wb.online/#organization"
                                }
                            },
                            {
                                "@type": "Organization",
                                "@id": "https://www.gram-saathi-wb.online/#organization",
                                "name": "Gram Saathi",
                                "url": "https://www.gram-saathi-wb.online/",
                                "description": "Gram Saathi WB, also known as Gram Saathi West Bengal, is a student project developed for the Seva First Innovation Challenge 2026 by two student developers. It is not an official government organization.",
                            }
                        ]
                    })
                }}
            />

            <a className="skip-link" href="#main">
                Skip to content
            </a>

            {/* Navigation */}
            <header className="site-header" id="siteHeader">
                <div className="container nav-bar">
                    <a
                        href="#home"
                        className="brand"
                        aria-label="Gram Saathi home"
                    >
                        <img
                            src="/gram-saathi-logo.png"
                            alt="Gram Saathi"
                            className="brand__logo"
                        />
                    </a>

                    <button
                        className={`nav-toggle ${menuOpen ? "active" : ""}`}
                        id="navToggle"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="navMenu"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                    <nav
                        className={`nav-menu ${menuOpen ? "active" : ""}`}
                        id="navMenu"
                        hidden={!menuOpen && window.innerWidth <= 760}
                    >
                        <div className="nav-links">
                            <a href="#home">Home</a>
                            <a href="#services">Services</a>
                            <a href="#how-it-works">How It Works</a>
                            <a href="#faq">FAQs</a>
                            <a href="#our-team">Our Team</a>
                            <a href="#contact">Contact</a>
                        </div>

                        <div className="nav-cta">
                            <Link className="link-quiet" to="/login">
                                Log In
                            </Link>

                            <Link className="btn btn-gold" to="/signup">
                                Register
                            </Link>
                        </div>
                    </nav>
                </div>
            </header>

            {/* Important Notice — directly below navigation */}
            <div className="hero-notice" role="note">
                <div className="hero-notice__track">
                    <span className="hero-notice__label">
                        IMPORTANT NOTICE
                    </span>

                    <span className="hero-notice__message">
                        Gram  Saathi  is  a  student  project  developed  for  the  Seva First Innovation Challenge 2026 by Hirakjyoti Das, a Diploma student in Computer Science & Technology at Alipurduar Damanpur Government Polytechnic. This project is created for educational and innovation purposes and is not an official website of the Government of West Bengal or the Government of India.
                    </span>

                    <span className="hero-notice__separator">✦</span>
                </div>
            </div>

            <main id="main">
                {/* Hero */}
                <section className="hero" id="home">
                    <div className="hero__grid-bg"></div>

                    <div className="container hero__inner">
                        <div className="hero__copy">
                            <span className="eyebrow eyebrow--light">
                                Your Digital Gateway to Public Services
                            </span>

                            <h1>
                                Gram Saathi{" "}
                                <span className="hero__highlight">
                                    West Bengal.
                                </span>
                            </h1>

                            <p className="hero__lead">
                                Gram Saathi WB is a student-developed digital platform
                                for West Bengal, bringing information about citizen
                                services, government schemes, public notices,
                                applications and complaint assistance together in
                                one place.
                            </p>

                            <div className="hero__actions">
                                <Link to="/signup" className="btn btn-gold">
                                    Get Started <span>→</span>
                                </Link>

                                <Link to="/login" className="btn btn-hero-outline">
                                    Resident Login
                                </Link>
                            </div>

                            <ul className="hero__ticks">
                                <li><span>✓</span> Easy online access</li>
                                <li><span>✓</span> Track applications</li>
                                <li><span>✓</span> Stay informed</li>
                            </ul>
                        </div>

                        <div className="hero__stage">
                            <div className="phone">
                                <div className="phone__frame">
                                    <div className="phone__notch"></div>

                                    <div className="phone__screen">
                                        <div className="resident-ui">
                                            <div className="resident-ui__top">
                                                <div className="resident-ui__brand">
                                                    <span>✦</span> Gram Saathi
                                                </div>
                                                <div className="resident-ui__avatar">R</div>
                                            </div>

                                            <div className="resident-ui__welcome">
                                                <small>WELCOME BACK</small>
                                                <h3>Hello, Resident!</h3>
                                                <p>West Bengal, India</p>
                                            </div>

                                            <div className="resident-ui__profile">
                                                <div className="resident-ui__profile-icon">R</div>
                                                <div>
                                                    <strong>Resident Profile</strong>
                                                    <small>Manage your information</small>
                                                </div>
                                                <span>›</span>
                                            </div>

                                            <div className="resident-ui__section-head">
                                                <strong>Application Overview</strong>
                                                <small>View all</small>
                                            </div>

                                            <div className="resident-ui__stats">
                                                <div><strong>02</strong><small>Total</small></div>
                                                <div><strong>01</strong><small>Pending</small></div>
                                                <div><strong>01</strong><small>Approved</small></div>
                                            </div>

                                            <div className="resident-ui__section-head">
                                                <strong>Recent Application</strong>
                                                <small>Details</small>
                                            </div>

                                            <div className="resident-ui__application">
                                                <div className="resident-ui__app-icon">▤</div>
                                                <div className="resident-ui__app-info">
                                                    <strong>Income Certificate</strong>
                                                    <small>Application #GS-2026-001</small>
                                                </div>
                                                <span className="resident-ui__status">Pending</span>
                                            </div>

                                            <div className="resident-ui__section-head">
                                                <strong>Quick Services</strong>
                                            </div>

                                            <div className="resident-ui__services">
                                                <div><span>▣</span><small>Certificates</small></div>
                                                <div><span>♧</span><small>Welfare</small></div>
                                                <div><span>⌕</span><small>Complaints</small></div>
                                                <div><span>◷</span><small>Track Status</small></div>
                                            </div>

                                            <div className="resident-ui__bottom">
                                                <div><span>⌂</span><small>Home</small></div>
                                                <div><span>▤</span><small>Services</small></div>
                                                <div><span>♧</span><small>Profile</small></div>
                                                <div><span>☰</span><small>More</small></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="floaty floaty--card">
                                <div className="floaty__row">
                                    <strong>Application Update</strong>
                                    <span>✓</span>
                                </div>
                                <p>Your application status is updated.</p>
                                <small>Stay informed with Gram Saathi</small>
                            </div>

                            <div className="floaty floaty--pill">
                                <span className="floaty__dot"></span>
                                One portal. Many services.
                            </div>
                        </div>
                    </div>
                </section>

                {/* Highlights */}
                <section className="highlights">
                    <div className="container highlights__grid">
                        <div>
                            <span>01</span>
                            <strong>Citizen Services</strong>
                            <small>Access services in one place</small>
                        </div>
                        <div>
                            <span>02</span>
                            <strong>Application Tracking</strong>
                            <small>Follow your application status</small>
                        </div>
                        <div>
                            <span>03</span>
                            <strong>Public Information</strong>
                            <small>Stay updated with notices</small>
                        </div>
                        <div>
                            <span>04</span>
                            <strong>Citizen Support</strong>
                            <small>Submit and track complaints</small>
                        </div>
                    </div>
                </section>

                {/* Services */}
                <section className="section features" id="services">
                    <div className="container">
                        <div className="section-head">
                            <span className="eyebrow">Our Services</span>
                            <h2>Explore Citizen Services in West Bengal</h2>
                            <p className="section-lead">
                                Explore citizen service information and useful digital features,
                                including government scheme details, applications and complaint assistance
                                through the Gram Saathi platform.
                            </p>
                        </div>

                        <div className="feature-grid">
                            {services.map(service => (
                                <article
                                    className="fcard"
                                    data-reveal
                                    key={service.title}
                                >
                                    <div className={`fcard__ic fcard__ic--${service.color}`}>
                                        {service.icon}
                                    </div>
                                    <h3>{service.title}</h3>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* How It Works */}
                <section className="section how" id="how-it-works">
                    <div className="container">
                        <div className="section-head">
                            <span className="eyebrow">HOW IT WORKS</span>
                            <h2>Public Services, Made Simple.</h2>
                            <p className="section-lead">
                                Access available citizen services and stay connected
                                with your local administration through three simple steps.
                            </p>
                        </div>

                        <div className="steps">
                            {steps.map(step => (
                                <article
                                    className="step"
                                    data-reveal
                                    key={step.number}
                                >
                                    <span className="step__no">{step.number}</span>
                                    <div className="step__ic">{step.icon}</div>
                                    <h3>{step.title}</h3>
                                    <p>{step.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Frequently Asked Questions */}
                <section className="public-faq-page" id="faq">
                    <div className="public-faq-content">
                        <div
                            className="public-faq-intro"
                            data-faq-reveal
                        >
                            <span className="eyebrow">
                                GRAM SAATHI WB HELP CENTRE
                            </span>

                            <h2>Frequently Asked Questions</h2>

                            <p>
                                Find helpful answers about Gram Saathi WB,
                                online citizen services, government schemes,
                                applications and complaint tracking in West Bengal.
                            </p>
                        </div>

                        {faqCategories.map(category => (
                            <section
                                className="public-faq-category"
                                data-faq-reveal
                                key={category}
                            >
                                <h2>{category}</h2>

                                {faqs
                                    .filter(faq => faq.category === category)
                                    .map(faq => (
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

                        <div
                            className="public-faq-contact"
                            data-faq-reveal
                        >
                            <h2>Still have questions?</h2>
                            <p>
                                Sign in to your account to contact the
                                Gram Saathi WB support team.
                            </p>

                            <Link to="/login">
                                Log In for Support →
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Our Team */}
                <section className="section team-section" id="our-team">
                    <div className="container">
                        <div className="section-head">
                            <span className="eyebrow">OUR TEAM</span>
                            <h2>The People Behind Gram Saathi.</h2>
                            <p className="section-lead">
                                Meet the people working to make citizen services
                                more accessible through Gram Saathi.
                            </p>
                        </div>

                        <div className="team-grid">
                            <article className="team-card" data-reveal>
                                <div className="team-card__avatar">
                                    <span>01</span>
                                </div>
                                <div className="team-card__content">
                                    <span className="team-card__role">
                                        Designation
                                    </span>
                                    <h3>Team Member 1</h3>
                                    <p>Introduction coming soon.</p>
                                </div>
                            </article>

                            <article className="team-card" data-reveal>
                                <div className="team-card__avatar">
                                    <span>02</span>
                                </div>
                                <div className="team-card__content">
                                    <span className="team-card__role">
                                        Designation
                                    </span>
                                    <h3>Team Member 2</h3>
                                    <p>Introduction coming soon.</p>
                                </div>
                            </article>
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section className="section contact-section" id="contact">
                    <div className="container">
                        <div className="contact-panel">
                            <div className="contact-panel__content">
                                <span className="eyebrow">GET IN TOUCH</span>

                                <h2>
                                    We're here to
                                    <span> help you.</span>
                                </h2>

                                <p>
                                    Have questions about Gram Saathi or need assistance
                                    using the portal? Our support team is here to help
                                    you with your queries.
                                </p>

                                <Link to="/login" className="contact-panel__button">
                                    Contact Through Your Account <span>→</span>
                                </Link>
                            </div>

                            <div className="contact-panel__card">
                                <div className="contact-panel__icon">✉</div>

                                <span className="contact-panel__label">
                                    EMAIL SUPPORT
                                </span>

                                <h3>Let's talk.</h3>

                                <p>
                                    Send us an email for portal-related assistance.
                                </p>

                                <a
                                    href="mailto:support@gram-saathi-wb.online"
                                    className="contact-panel__email"
                                >
                                    support@gram-saathi-wb.online
                                    <span>↗</span>
                                </a>

                                <div className="contact-panel__note">
                                    <span>✓</span>
                                    We're happy to hear from you.
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="site-footer">
                <div className="footer__decoration" aria-hidden="true"></div>

                <div className="container footer__top">
                    <div className="footer__brand">
                        <a
                            href="#home"
                            className="footer__logo-link"
                            aria-label="Gram Saathi home"
                        >
                            <img
                                src="/gram-saathi-logo.png"
                                alt="Gram Saathi"
                                className="footer__logo"
                            />
                        </a>

                        <p className="footer__tagline">
                            Together for a Better West Bengal.
                        </p>

                        <p className="footer__blurb">
                            A digital gateway designed to make citizen services
                            more accessible for residents of West Bengal.
                        </p>
                    </div>

                    <div className="footer__cols">
                        <div className="footer__col">
                            <h4>Explore</h4>
                            <ul>
                                <li><a href="#services">Citizen Services</a></li>
                                <li><a href="#how-it-works">How It Works</a></li>
                                <li><a href="#faq">Frequently Asked Questions</a></li>
                                <li><a href="#our-team">Our Team</a></li>
                            </ul>
                        </div>

                        <div className="footer__col">
                            <h4>Account</h4>
                            <ul>
                                <li><Link to="/login">Log In</Link></li>
                                <li><Link to="/signup">Register</Link></li>
                            </ul>
                        </div>

                        <div className="footer__col">
                            <h4>Support</h4>
                            <ul>
                                <li><a href="#contact">Contact</a></li>
                                <li>
                                    <a href="mailto:support@gram-saathi-wb.online">
                                        Email Support
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="footer__bottom">
                    <div className="container footer__bottom-inner">
                        <p>
                            © {new Date().getFullYear()} Gram Saathi. All rights reserved.
                        </p>

                        <p className="footer__bottom-message">
                            <span></span>
                            Designed for the citizens of West Bengal.
                            <span></span>
                        </p>
                    </div>
                </div>
            </footer>
        </>
    );
}

export default Home;
