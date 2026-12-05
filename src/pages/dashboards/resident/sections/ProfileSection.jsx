
function ProfileSection({
    profile,
    isEditing,
    formData,
    message,
    saving,
    onEdit,
    onCancel,
    onChange,
    onSave
}) {
    const fields = [
        { key: "full_name", label: "Full Name", type: "text" },
        { key: "email", label: "Email Address", type: "email" },
        { key: "phone", label: "Phone Number", type: "tel" },
        { key: "state", label: "State", type: "text" },
        { key: "district", label: "District", type: "text" },
        { key: "block", label: "Block", type: "text" },
        { key: "gram_panchayat", label: "Gram Panchayat", type: "text" },
        { key: "village", label: "Village", type: "text" }
    ];

    const getInitials = (name) => {
        return (name || "Resident")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0].toUpperCase())
            .join("");
    };

    return (
        <section className="page-view profile-section active" id="profile">
            <div className="section-header">
                <div>
                    <h2>My Profile</h2>
                    <p>View and manage your personal information and address.</p>
                </div>

                {!isEditing && (
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={onEdit}
                    >
                        <i className="fa-solid fa-pen"></i> Edit Profile
                    </button>
                )}
            </div>

            {message && (
                <div className="profile-message">
                    {message}
                </div>
            )}

            <div className="profile-card">
                <div className="profile-avatar">
                    <span className="resident-initials">
                        {getInitials(profile?.full_name)}
                    </span>
                </div>

                <div className="profile-details">
                    {fields.map(field => (
                        <div className="profile-field" key={field.key}>
                            <label>{field.label}</label>

                            {isEditing ? (
                                <input
                                    type={field.type}
                                    value={formData?.[field.key] || ""}
                                    onChange={(event) =>
                                        onChange(field.key, event.target.value)
                                    }
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                />
                            ) : (
                                <p>
                                    {profile?.[field.key] || "Not provided"}
                                </p>
                            )}
                        </div>
                    ))}
                </div>

                {isEditing && (
                    <div className="profile-actions">
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={onSave}
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}

export default ProfileSection;
