
import Signup from "./pages/auth/Signup.jsx";
import ResidentDashboard from "./pages/dashboards/resident/ResidentDashboard";
import AdminDashboard from "./pages/dashboards/admin/AdminDashboard.jsx";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/Home.jsx";
import Login from "./pages/auth/Login.jsx";
import SEO from "./SEO.jsx";
import FAQ from "./pages/home/FAQ.jsx";
import EmailConfirmed from "./pages/auth/EmailConfirmed.jsx";

function Dashboard({ title }) {
    return <h1>{title}</h1>;
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/faq" element={<FAQ />} />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route
                path="/email-confirmed"
                element={
                    <>
                        <SEO
                            title="Email Verified | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <EmailConfirmed />
                    </>
                }
            />

            <Route
                path="/resident"
                element={
                    <>
                        <SEO
                            title="Resident Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <ResidentDashboard />
                    </>
                }
            />

            <Route
                path="/admin"
                element={
                    <>
                        <SEO
                            title="Admin Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <AdminDashboard />
                    </>
                }
            />

            <Route
                path="/gp"
                element={
                    <>
                        <SEO
                            title="GP Officer Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <Dashboard title="GP Officer Dashboard" />
                    </>
                }
            />

            <Route
                path="/block"
                element={
                    <>
                        <SEO
                            title="Block Officer Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <Dashboard title="Block Officer Dashboard" />
                    </>
                }
            />

            <Route
                path="/district"
                element={
                    <>
                        <SEO
                            title="District Officer Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <Dashboard title="District Officer Dashboard" />
                    </>
                }
            />

            <Route
                path="/state"
                element={
                    <>
                        <SEO
                            title="State Officer Dashboard | Gram Saathi"
                            robots="noindex, nofollow"
                        />
                        <Dashboard title="State Officer Dashboard" />
                    </>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
