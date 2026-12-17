
function Services() {
    return (
        <section className="services-page">
            <style>{`
                .service-coming-soon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 9px 18px;
                    margin-top: 12px;
                    border-radius: 8px;
                    background: #fff4d6;
                    color: #946200;
                    font-size: 13px;
                    font-weight: 700;
                    border: 1px solid #f1d58a;
                    cursor: not-allowed;
                }

                .service-card {
                    position: relative;
                }
            `}</style>

            <div className="section-heading">
                <div>
                    <h2>Apply for Services</h2>
                    <p>
                        Explore the services offered through Gram Saathi.
                        More services will be available soon.
                    </p>
                </div>
            </div>

            <div className="services-grid">

                {/* Certificate Services */}
                <div className="service-card">
                    <div className="service-icon service-blue">
                        <span>📄</span>
                    </div>

                    <h3>Certificate Services</h3>

                    <p>
                        Apply for certificates such as Income,
                        Residential, Birth and other important
                        certificates through Gram Saathi.
                    </p>

                    <span
                        className="service-coming-soon"
                        aria-label="Certificate Services coming soon"
                    >
                        Coming Soon
                    </span>
                </div>

                {/* Welfare Services */}
                <div className="service-card">
                    <div className="service-icon service-green">
                        <span>🤝</span>
                    </div>

                    <h3>Welfare Services</h3>

                    <p>
                        Access welfare schemes, assistance
                        programmes and other resident support
                        services through Gram Saathi.
                    </p>

                    <span
                        className="service-coming-soon"
                        aria-label="Welfare Services coming soon"
                    >
                        Coming Soon
                    </span>
                </div>

            </div>
        </section>
    );
}

export default Services;
