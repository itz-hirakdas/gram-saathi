
import Signup from "./pages/auth/Signup.jsx";
import ResidentDashboard from "./pages/dashboards/resident/ResidentDashboard";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/Home.jsx";
import Login from "./pages/auth/Login.jsx";

function Dashboard({ title }) {
    return <h1>{title}</h1>;
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/resident" element={<ResidentDashboard />} />
            <Route
                path="/admin"
                element={<Dashboard title="Admin Dashboard" />}
            />
            <Route
                path="/gp"
                element={<Dashboard title="GP Officer Dashboard" />}
            />
            <Route
                path="/block"
                element={<Dashboard title="Block Officer Dashboard" />}
            />
            <Route
                path="/district"
                element={<Dashboard title="District Officer Dashboard" />}
            />
            <Route
                path="/state"
                element={<Dashboard title="State Officer Dashboard" />}
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
