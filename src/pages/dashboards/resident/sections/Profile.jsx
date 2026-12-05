
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

const RESIDENT_STATE = "West Bengal";

function Profile() {
    const [profile, setProfile] = useState(null);
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [locationStatus, setLocationStatus] = useState(null);

    const [districts, setDistricts] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [gramPanchayats, setGramPanchayats] = useState([]);

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        phone: "",
        state: RESIDENT_STATE,
        district: "",
        block: "",
        gram_panchayat: "",
        village: ""
    });

    useEffect(() => {
        loadProfile();
    }, []);

    
    async function loadProfile() {
        try {
            setLoading(true);

            const { data: { user }, error: authError } =
                await supabase.auth.getUser();

            if (authError || !user) {
                window.location.replace("/login");
                return;
            }

            const { data, error } = await supabase
                .from("profiles")
                .select(`
                    full_name, phone, email, role, state,
                    district, block, gram_panchayat, village
                `)
                .eq("id", user.id)
                .single();

            if (error) throw error;

            if (!data || data.role !== "resident") {
                throw new Error("Resident profile not found.");
            }

            setProfile({ ...data, id: user.id });

            setForm({
                full_name: data.full_name || "",
                email: data.email || "",
                phone: data.phone || "",
                state: data.state || RESIDENT_STATE,
                district: data.district || "",
                block: data.block || "",
                gram_panchayat: data.gram_panchayat || "",
                village: data.village || ""
            });

            // Load districts first
            const districtRows = await getLocationOptions("district");
            setDistricts(districtRows);

            // Find the saved district code directly from returned rows
            const selectedDistrict = districtRows.find(
                item => item.option_name === data.district
            );

            // Load blocks using the selected district code
            let blockRows = [];

            if (selectedDistrict) {
                blockRows = await getLocationOptions("block", {
                    districtCode: selectedDistrict.option_code
                });
            }

            setBlocks(blockRows);

            // Find the saved block code directly from returned rows
            const selectedBlock = blockRows.find(
                item => item.option_name === data.block
            );

            // Load Gram Panchayats using the selected block code
            let gpRows = [];

            if (selectedBlock) {
                gpRows = await getLocationOptions("gp", {
                    blockCode: selectedBlock.option_code
                });
            }

            setGramPanchayats(gpRows);

            await loadLocationStatus(user.id);

        } catch (error) {
            console.error("Profile loading error:", error);
            showMessage(error.message || "Unable to load profile.", "error");
        } finally {
            setLoading(false);
        }
    }


    async function getLocationOptions(level, args = {}) {
        const { data, error } = await supabase.rpc(
            "get_resident_location_options",
            {
                p_level: level,
                p_district_lgd_code: args.districtCode || null,
                p_block_lgd_code: args.blockCode || null,
                p_gp_lgd_code: args.gpCode || null
            }
        );

        if (error) throw error;
        return data || [];
    }

    async function loadDistricts(selected = "") {
        const rows = await getLocationOptions("district");
        setDistricts(rows);
        return rows;
    }

    async function loadBlocks(districtName, selected = "") {
        const district = districts.find(
            item => item.option_name === districtName
        );

        if (!districtName) {
            setBlocks([]);
            return;
        }

        const rows = await getLocationOptions("block", {
            districtCode: district?.option_code
        });

        setBlocks(rows);
        return rows;
    }

    async function loadGramPanchayats(blockName, selected = "") {
        const block = blocks.find(
            item => item.option_name === blockName
        );

        if (!blockName) {
            setGramPanchayats([]);
            return;
        }

        const rows = await getLocationOptions("gp", {
            blockCode: block?.option_code
        });

        setGramPanchayats(rows);
        return rows;
    }

    async function loadLocationStatus(userId) {
        const { data, error } = await supabase
            .from("resident_location_change_requests")
            .select("status, admin_message, created_at")
            .eq("resident_id", userId)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) {
            console.error("Location status error:", error);
            return;
        }

        setLocationStatus(data);
    }

    function showMessage(text, type = "success") {
        setMessage(text);
        setMessageType(type);
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm(previous => ({ ...previous, [name]: value }));
    }

    async function handleDistrictChange(event) {
        const district = event.target.value;

        setForm(previous => ({
            ...previous,
            district,
            block: "",
            gram_panchayat: ""
        }));

        setBlocks([]);
        setGramPanchayats([]);

        try {
            const rows = await getLocationOptions("block", {
                districtCode: districts.find(
                    item => item.option_name === district
                )?.option_code
            });
            setBlocks(rows);
        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    async function handleBlockChange(event) {
        const block = event.target.value;

        setForm(previous => ({
            ...previous,
            block,
            gram_panchayat: ""
        }));

        setGramPanchayats([]);

        try {
            const rows = await getLocationOptions("gp", {
                blockCode: blocks.find(
                    item => item.option_name === block
                )?.option_code
            });
            setGramPanchayats(rows);
        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    function startEditing() {
        setMessage("");
        setEditing(true);
    }

    function cancelEditing() {
        setForm({
            full_name: profile.full_name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            state: profile.state || RESIDENT_STATE,
            district: profile.district || "",
            block: profile.block || "",
            gram_panchayat: profile.gram_panchayat || "",
            village: profile.village || ""
        });
        setEditing(false);
        setMessage("");
    }

    async function saveProfile(event) {
        event.preventDefault();

        if (!profile) return;

        if (!form.full_name.trim()) {
            showMessage("Please enter your full name.", "error");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(form.phone)) {
            showMessage("Please enter a valid 10-digit phone number.", "error");
            return;
        }

        if (
            !form.district ||
            !form.block ||
            !form.gram_panchayat ||
            !form.village.trim()
        ) {
            showMessage("Please complete all location fields.", "error");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            const locationChanged =
                form.state !== (profile.state || "") ||
                form.district !== (profile.district || "") ||
                form.block !== (profile.block || "") ||
                form.gram_panchayat !== (profile.gram_panchayat || "") ||
                form.village.trim() !== (profile.village || "");

            const { data, error } = await supabase
                .from("profiles")
                .update({
                    full_name: form.full_name.trim(),
                    email: form.email.trim() || null,
                    phone: form.phone.trim() || null
                })
                .eq("id", profile.id || (await supabase.auth.getUser()).data.user.id)
                .select(`
                    full_name, phone, email, role, state,
                    district, block, gram_panchayat, village
                `)
                .single();

            if (error) throw error;

            if (locationChanged) {
                const { data: { user } } = await supabase.auth.getUser();

                const { error: requestError } = await supabase
                    .from("resident_location_change_requests")
                    .insert({
                        resident_id: user.id,
                        current_state: profile.state,
                        current_district: profile.district,
                        current_block: profile.block,
                        current_gram_panchayat: profile.gram_panchayat,
                        current_village: profile.village,
                        requested_state: form.state,
                        requested_district: form.district,
                        requested_block: form.block,
                        requested_gram_panchayat: form.gram_panchayat,
                        requested_village: form.village.trim(),
                        status: "pending"
                    });

                if (requestError) throw requestError;

                await loadLocationStatus(user.id);
            }

            setProfile({
                ...data,
                state: profile.state,
                district: profile.district,
                block: profile.block,
                gram_panchayat: profile.gram_panchayat,
                village: profile.village
            });

            setEditing(false);

            showMessage(
                locationChanged
                    ? "Personal details saved. Your location change request has been submitted for admin approval."
                    : "Your profile has been updated successfully."
            );

        } catch (error) {
            console.error("Profile update error:", error);
            showMessage(error.message || "Unable to update profile.", "error");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <div className="profile-loading">Loading your profile...</div>;
    }

    if (!profile) {
        return <div className="profile-loading">Unable to display your profile.</div>;
    }

    const fields = [
        ["Full Name", "full_name"],
        ["Email Address", "email"],
        ["Phone Number", "phone"],
        ["State", "state"],
        ["District", "district"],
        ["Block", "block"],
        ["Gram Panchayat", "gram_panchayat"],
        ["Village", "village"]
    ];

    return (
        <section className="page-view active profile-page">
            <div className="section-heading">
                <div>
                    <h2>My Profile</h2>
                    <p>View and manage your personal information.</p>
                </div>

                {!editing && (
                    <button type="button" onClick={startEditing}>
                        <i className="fa-solid fa-pen"></i> Edit Profile
                    </button>
                )}
            </div>

            {message && (
                <div className={`profile-message ${messageType}`}>
                    {message}
                </div>
            )}

            {locationStatus && (
                <div className="profile-message">
                    Latest location request: <strong>{locationStatus.status.toUpperCase()}</strong>
                    {locationStatus.admin_message && (
                        <p>Administrator message: {locationStatus.admin_message}</p>
                    )}
                </div>
            )}

            <div className="profile-card">
                <div className="profile-card-heading">
                    <i className="fa-solid fa-user-circle"></i>
                    <div>
                        <h3>Personal Information</h3>
                        <p>Your registered resident details</p>
                    </div>
                </div>

                {editing ? (
                    <form onSubmit={saveProfile}>
                        <div className="profile-grid">
                            <label>
                                Full Name
                                <input name="full_name" value={form.full_name} onChange={updateField} required />
                            </label>

                            <label>
                                Email Address
                                <input type="email" name="email" value={form.email} onChange={updateField} />
                            </label>

                            <label>
                                Phone Number
                                <input name="phone" value={form.phone} onChange={updateField} maxLength="10" required />
                            </label>

                            <label>
                                State
                                <input value={RESIDENT_STATE} disabled />
                            </label>

                            <label>
                                District
                                <select value={form.district} onChange={handleDistrictChange} required>
                                    <option value="">Select District</option>
                                    {districts.map(item => (
                                        <option key={item.option_code} value={item.option_name}>{item.option_name}</option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Block
                                <select name="block" value={form.block} onChange={handleBlockChange} required disabled={!blocks.length}>
                                    <option value="">Select Block</option>
                                    {blocks.map(item => (
                                        <option key={item.option_code} value={item.option_name}>{item.option_name}</option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Gram Panchayat
                                <select name="gram_panchayat" value={form.gram_panchayat} onChange={updateField} required disabled={!gramPanchayats.length}>
                                    <option value="">Select Gram Panchayat</option>
                                    {gramPanchayats.map(item => (
                                        <option key={item.option_code} value={item.option_name}>{item.option_name}</option>
                                    ))}
                                    <option value="Not Available">Not Available</option>
                                </select>
                            </label>

                            <label>
                                Village
                                <input
                                    type="text"
                                    name="village"
                                    value={form.village}
                                    onChange={updateField}
                                    placeholder="Enter your village name"
                                    required
                                />
                            </label>
                        </div>

                        <div className="profile-actions">
                            <button type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" onClick={cancelEditing} disabled={saving}>
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="profile-grid">
                        {fields.map(([label, key]) => (
                            <div className="profile-field" key={key}>
                                <span>{label}</span>
                                <strong>{profile[key] || "Not provided"}</strong>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default Profile;
