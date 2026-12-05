
import { useState } from "react";
import { supabase } from "../../../../lib/supabase";

function RaiseComplaint({ resident, onNavigate }) {
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!resident?.id) {
            setError("Your account could not be identified. Please log in again.");
            return;
        }

        if (subject.trim().length < 3 || description.trim().length < 10) {
            setError(
                "Subject must contain at least 3 characters and description at least 10 characters."
            );
            return;
        }

        setSubmitting(true);

        try {
            const { data, error } = await supabase
                .from("complaints")
                .insert({
                    user_id: resident.id,
                    subject: subject.trim(),
                    description: description.trim(),
                    status: "open",
                })
                .select("tracking_id")
                .single();

            if (error) throw error;

            setSuccess(
                data?.tracking_id
                    ? `Your complaint has been submitted successfully. Tracking ID: ${data.tracking_id}`
                    : "Your complaint has been submitted successfully."
            );

            setSubject("");
            setDescription("");
        } catch (error) {
            console.error("Complaint submission error:", error);
            setError("Unable to submit your complaint. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="page-view active raise-complaint-page">
            <div className="section-heading">
                <div>
                    <h2>Raise a Complaint</h2>
                    <p>
                        Report a public service issue or grievance to the
                        Gram Saathi administration.
                    </p>
                </div>
            </div>

            <div className="complaint-form-card">
                <div className="complaint-form-heading">
                    <div className="complaint-form-icon">
                        <i className="fa-solid fa-file-circle-plus"></i>
                    </div>
                    <div>
                        <h3>Complaint Registration</h3>
                        <p>Provide accurate details about your issue.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="complaint-form">
                    <div className="complaint-form-field">
                        <label htmlFor="complaintSubject">
                            Complaint Subject
                        </label>
                        <input
                            id="complaintSubject"
                            type="text"
                            value={subject}
                            onChange={(event) => setSubject(event.target.value)}
                            placeholder="e.g. Street Light Not Working"
                            maxLength={150}
                            minLength={3}
                            required
                        />
                    </div>

                    <div className="complaint-form-field">
                        <label htmlFor="complaintDescription">
                            Complaint Description
                        </label>
                        <textarea
                            id="complaintDescription"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Describe the issue, its location, and how it affects you..."
                            rows={7}
                            maxLength={3000}
                            minLength={10}
                            required
                        />
                        <span className="complaint-character-count">
                            {description.length}/3000 characters
                        </span>
                    </div>

                    {error && (
                        <div className="complaint-message error" role="alert">
                            <i className="fa-solid fa-circle-exclamation"></i>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="complaint-message success" role="status">
                            <i className="fa-solid fa-circle-check"></i>
                            <span>{success}</span>
                        </div>
                    )}

                    <div className="complaint-form-actions">
                        <button
                            type="submit"
                            className="complaint-submit-button"
                            disabled={submitting}
                        >
                            {submitting ? (
                                "Submitting..."
                            ) : (
                                <>
                                    <i className="fa-solid fa-paper-plane"></i>
                                    Submit Complaint
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            className="complaint-history-button"
                            onClick={() => onNavigate("my-complaints")}
                        >
                            View My Complaints
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}

export default RaiseComplaint;
