
import { useState } from "react";
import { supabase } from "../../../../lib/supabase";

function Services({ resident }) {
    const [selectedService, setSelectedService] = useState("");
    const [applicantName, setApplicantName] = useState("");
    const [applicantPhone, setApplicantPhone] = useState("");
    const [details, setDetails] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    function openApplication(service) {
        setSelectedService(service);
        setApplicantName(resident?.full_name || "");
        setApplicantPhone(resident?.phone || "");
        setDetails("");
        setMessage("");
        setMessageType("");
    }

    function generateApplicationNumber() {
        const date = new Date();

        const datePart = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("");

        const randomPart = crypto.randomUUID()
            .replace(/-/g, "")
            .substring(0, 8)
            .toUpperCase();

        return `GS-${datePart}-${randomPart}`;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!resident?.id) {
            setMessage("Your account is not loaded. Please refresh.");
            setMessageType("error");
            return;
        }

        if (!/^[0-9]{10}$/.test(applicantPhone.trim())) {
            setMessage("Please enter a valid 10-digit phone number.");
            setMessageType("error");
            return;
        }

        if (!applicantName.trim() || !details.trim()) {
            setMessage("Please complete all required fields.");
            setMessageType("error");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const applicationNumber = generateApplicationNumber();

            const { error } = await supabase
                .from("applications")
                .insert({
                    user_id: resident.id,
                    application_number: applicationNumber,
                    service_name: selectedService,
                    status: "pending",
                    applicant_name: applicantName.trim(),
                    applicant_phone: applicantPhone.trim(),
                    application_details: details.trim()
                });

            if (error) throw error;

            setMessage(
                `Application submitted successfully! Your application number is ${applicationNumber}. Please save this number.`
            );
            setMessageType("success");

            setApplicantName(resident?.full_name || "");
            setApplicantPhone(resident?.phone || "");
            setDetails("");

        } catch (error) {
            console.error("Application submission failed:", error);
            setMessage(
                error.message || "Unable to submit your application. Please try again."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="services-page">
            <div className="section-heading">
                <div>
                    <h2>Apply for Services</h2>
                    <p>
                        Choose a service and submit your application online.
                    </p>
                </div>
            </div>

            <div className="services-grid">
                <div className="service-card">
                    <div className="service-icon service-blue">
                        <span>📄</span>
                    </div>
                    <h3>Certificate Services</h3>
                    <p>
                        Request certificates and other official documents.
                    </p>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => openApplication("Certificate Services")}
                    >
                        Apply Now →
                    </button>
                </div>

                <div className="service-card">
                    <div className="service-icon service-green">
                        <span>🤝</span>
                    </div>
                    <h3>Welfare Services</h3>
                    <p>
                        Submit requests for resident welfare assistance.
                    </p>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => openApplication("Welfare Services")}
                    >
                        Apply Now →
                    </button>
                </div>
            </div>

            {selectedService && (
                <div className="profile-card service-application-card">
                    <div className="section-heading">
                        <div>
                            <h2>Service Application Form</h2>
                            <p>
                                Enter your details carefully before submitting.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="profile-field">
                            <label>Selected Service</label>
                            <input
                                type="text"
                                value={selectedService}
                                readOnly
                            />
                        </div>

                        <div className="profile-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                value={applicantName}
                                onChange={(e) => setApplicantName(e.target.value)}
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                value={applicantPhone}
                                onChange={(e) => setApplicantPhone(e.target.value)}
                                placeholder="Enter your 10-digit phone number"
                                maxLength={10}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Application Details</label>
                            <textarea
                                rows={5}
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                placeholder="Explain which certificate or welfare service you need..."
                                required
                            />
                        </div>

                        {message && (
                            <p className={`profile-message ${messageType}`}>
                                {message}
                            </p>
                        )}

                        <div className="profile-actions">
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={loading}
                            >
                                {loading ? "Submitting..." : "Submit Application"}
                            </button>

                            <button
                                type="button"
                                className="btn-secondary"
                                disabled={loading}
                                onClick={() => {
                                    setSelectedService("");
                                    setMessage("");
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </section>
    );
}

export default Services;
