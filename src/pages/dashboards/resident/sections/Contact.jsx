
function Contact() {
    const supportEmail = "support@gram-saathi.wb.online";

    return (
        <section className="dashboard-section">
            <div className="section-heading">
                <div>
                    <h2>Contact Us</h2>
                    <p>We're here to help you.</p>
                </div>
            </div>

            <div className="help-banner">
                <div className="help-banner-content">
                    <span className="help-label">GRAM SAATHI SUPPORT</span>
                    <h2>Let's get in touch!</h2>
                    <p>
                        Have a question? Our support team is ready to help.
                    </p>
                </div>

                <div className="help-banner-icon">✉</div>
            </div>

            <div className="help-grid">
                <div className="content-panel help-card">
                    <div className="help-card-icon">🏛️</div>
                    <h3>Gram Saathi</h3>
                    <p>Resident Support Portal</p>

                    <div className="contact-info">
                        <strong>Email Support</strong>
                        <p>{supportEmail}</p>
                    </div>

                    <a
                        href={`mailto:${supportEmail}`}
                        className="btn-primary"
                    >
                        Email Us Now
                    </a>
                </div>

                <div className="content-panel help-card">
                    <div className="help-card-icon">💬</div>
                    <h3>We're Happy to Help!</h3>
                    <p>
                        Send your questions, feedback or support requests
                        directly to our team.
                    </p>

                    <div className="contact-info">
                        <strong>Our Support Email</strong>
                        <p>{supportEmail}</p>
                    </div>

                    <a
                        href={`mailto:${supportEmail}`}
                        className="btn-primary"
                    >
                        Compose Email
                    </a>
                </div>
            </div>
        </section>
    );
}

export default Contact;
