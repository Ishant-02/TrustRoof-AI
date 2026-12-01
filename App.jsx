import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import TenantDashboard from "./pages/TenantDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import AddProperty from "./pages/AddProperty";
import AdminDashboard from "./pages/AdminDashboard";
import PropertyDetails from "./pages/PropertyDetails";
import OwnerProperties from "./pages/OwnerProperties";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Home */}
                <Route
                    path="/"
                    element={<h1>RentMate Home</h1>}
                />

                {/* Authentication */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Tenant */}
                <Route
                    path="/tenant"
                    element={<TenantDashboard />}
                />

                <Route
                     path="/properties/:propertyId"
                     element={<PropertyDetails />}
                />

                {/* Owner */}
                <Route
                    path="/owner"
                    element={<OwnerDashboard />}
                />

                <Route
                     path="/owner/properties"
                     element={<OwnerProperties />}
                />

                <Route
                    path="/owner/properties/add"
                    element={<AddProperty />}
                />

                {/* Admin */}
                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

                {/* Roommate */}
                <Route
                    path="/roommate"
                    element={<h1>Roommate Dashboard</h1>}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;