
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import DashboardHome from "./sections/DashboardHome";
import Profile from "./sections/Profile";
import GovernmentSchemes from "./sections/GovernmentSchemes";
import GovernmentNotices from "./sections/GovernmentNotices";
import Services from "./sections/Services";
import Applications from "./sections/Applications";
import RaiseComplaint from "./sections/RaiseComplaint";
import MyComplaints from "./sections/MyComplaints";
import Notifications from "./sections/Notifications";
import Help from "./sections/Help";
import Contact from "./sections/Contact";

import "./resident-dashboard.css";

function ResidentDashboard() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [resident, setResident] = useState(null);
    const [activePage, setActivePage] = useState("dashboard");
    const [unreadCount] = useState(0);

    const [stats, setStats] = useState({
        totalApplications: 0,
        pendingApplications: 0,
        approvedApplications: 0,
        openComplaints: 0,
    });

    useEffect(() => {
        let mounted = true;

        async function loadResident() {
            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session) {
                navigate("/login", { replace: true });
                return;
            }

            const {
                data: profile,
                error: profileError,
            } = await supabase
                .from("profiles")
                .select("id, full_name, email, phone, role")
                .eq("id", session.user.id)
                .single();

            if (profileError || !profile || profile.role !== "resident") {
                await supabase.auth.signOut();
                navigate("/login", { replace: true });
                return;
            }

            if (!mounted) return;

            setResident(profile);

            const [
                totalResult,
                pendingResult,
                approvedResult,
                openComplaintsResult,
                progressComplaintsResult,
            ] = await Promise.all([
                supabase
                    .from("applications")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", session.user.id),

                supabase
                    .from("applications")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", session.user.id)
                    .eq("status", "pending"),

                supabase
                    .from("applications")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", session.user.id)
                    .eq("status", "approved"),

                supabase
                    .from("complaints")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", session.user.id)
                    .eq("status", "open"),

                supabase
                    .from("complaints")
                    .select("id", { count: "exact", head: true })
                    .eq("user_id", session.user.id)
                    .eq("status", "in_progress"),
            ]);

            if (!mounted) return;

            const errors = [
                totalResult.error,
                pendingResult.error,
                approvedResult.error,
                openComplaintsResult.error,
                progressComplaintsResult.error,
            ].filter(Boolean);

            if (errors.length) {
                console.error("Dashboard statistics error:", errors);
            }

            setStats({
                totalApplications: totalResult.count ?? 0,
                pendingApplications: pendingResult.count ?? 0,
                approvedApplications: approvedResult.count ?? 0,
                openComplaints:
                    (openComplaintsResult.count ?? 0) +
                    (progressComplaintsResult.count ?? 0),
            });

            setLoading(false);
        }

        loadResident().catch((error) => {
            console.error("Unable to load resident dashboard:", error);

            if (mounted) {
                setLoading(false);
            }
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "SIGNED_OUT" || !session) {
                navigate("/login", { replace: true });
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [navigate]);

    async function handleLogout() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            alert("Unable to log out. Please try again.");
            return;
        }

        navigate("/login", { replace: true });
    }

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="resident-dashboard">
            <Sidebar
                activePage={activePage}
                onNavigate={setActivePage}
                residentName={resident?.full_name || "Resident"}
                onLogout={handleLogout}
            />

            <main className="main-content">
                <Header
                    activePage={activePage}
                    residentName={resident?.full_name || "Resident"}
                    unreadCount={unreadCount}
                    onNavigate={setActivePage}
                />

                <div className="dashboard-content">
                    {activePage === "dashboard" && (
                        <DashboardHome
                            residentName={resident?.full_name}
                            stats={stats}
                            onNavigate={setActivePage}
                        />
                    )}

                    {activePage === "profile" && <Profile />}

                    {activePage === "schemes" && <GovernmentSchemes />}

                    {activePage === "services" && (
                        <Services resident={resident} />
                    )}

                    {activePage === "applications" && (
                        <Applications resident={resident} />
                    )}

                    {activePage === "raise-complaint" && (
                        <RaiseComplaint
                            resident={resident}
                            onNavigate={setActivePage}
                        />
                    )}

                    {activePage === "my-complaints" && (
                        <MyComplaints resident={resident} />
                    )}

                    {activePage === "notifications" && (
                        <Notifications resident={resident} />
                    )}

                    {activePage === "notices" && <GovernmentNotices />}

                    {activePage === "help" && (
                        <Help onNavigate={setActivePage} />
                    )}

                    {activePage === "contact" && <Contact />}
                </div>
            </main>
        </div>
    );
}

export default ResidentDashboard;
