import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [properties, setProperties] = useState([]);
    const [pendingOwners, setPendingOwners] = useState([]);
    const [pendingProperties, setPendingProperties] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // ==========================================
    // FETCH ADMIN DATA
    // ==========================================

    const fetchAdminData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                usersResponse,
                propertiesResponse,
                ownersResponse,
                pendingPropertiesResponse
            ] = await Promise.all([
                api.get("/admin/users"),
                api.get("/admin/properties"),
                api.get("/admin/pending-owners"),
                api.get("/admin/pending-properties")
            ]);

            setUsers(usersResponse.data.data || []);
            setProperties(propertiesResponse.data.data || []);
            setPendingOwners(ownersResponse.data.data || []);
            setPendingProperties(
                pendingPropertiesResponse.data.data || []
            );

        } catch (error) {
            console.error("Admin Dashboard Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to load admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    // ==========================================
    // LOGOUT
    // ==========================================

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // ==========================================
    // VERIFY OWNER
    // ==========================================

    const handleVerifyOwner = async (userId) => {
        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/verify-owner/${userId}`
            );

            setMessage(
                response.data.message ||
                "Owner verified successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Verify Owner Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to verify owner."
            );
        }
    };

    // ==========================================
    // REJECT OWNER
    // ==========================================

    const handleRejectOwner = async (userId) => {
        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/reject-owner/${userId}`
            );

            setMessage(
                response.data.message ||
                "Owner rejected successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Reject Owner Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to reject owner."
            );
        }
    };

    // ==========================================
    // APPROVE PROPERTY
    // ==========================================

    const handleApproveProperty = async (propertyId) => {
        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/approve-property/${propertyId}`
            );

            setMessage(
                response.data.message ||
                "Property approved successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Approve Property Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to approve property."
            );
        }
    };

    // ==========================================
    // REJECT PROPERTY
    // ==========================================

    const handleRejectProperty = async (propertyId) => {
        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/reject-property/${propertyId}`
            );

            setMessage(
                response.data.message ||
                "Property rejected successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Reject Property Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to reject property."
            );
        }
    };

    // ==========================================
    // ACTIVATE / DEACTIVATE USER
    // ==========================================

    const handleUserStatus = async (userId, isActive) => {
        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/users/${userId}/status`,
                {
                    isActive
                }
            );

            setMessage(
                response.data.message ||
                "User status updated successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("User Status Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to update user status."
            );
        }
    };

    // ==========================================
    // DELETE USER
    // ==========================================

    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user? This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        try {
            setMessage("");
            setError("");

            const response = await api.delete(
                `/admin/users/${userId}`
            );

            setMessage(
                response.data.message ||
                "User deleted successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Delete User Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to delete user."
            );
        }
    };

    // ==========================================
    // DELETE PROPERTY
    // ==========================================

    const handleDeleteProperty = async (propertyId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this property?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setMessage("");
            setError("");

            const response = await api.delete(
                `/admin/properties/${propertyId}`
            );

            setMessage(
                response.data.message ||
                "Property deleted successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Delete Property Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to delete property."
            );
        }
    };

    // ==========================================
    // UPDATE SAFETY SCORE
    // ==========================================

    const handleSafetyScore = async (
        propertyId,
        currentScore
    ) => {
        const input = window.prompt(
            "Enter safety score (0 - 10):",
            currentScore ?? ""
        );

        if (input === null) {
            return;
        }

        if (input.trim() === "") {
            setError("Please enter a safety score.");
            return;
        }

        const safetyScore = Number(input);

        if (
            Number.isNaN(safetyScore) ||
            safetyScore < 0 ||
            safetyScore > 10
        ) {
            setError(
                "Safety score must be between 0 and 10."
            );
            return;
        }

        try {
            setMessage("");
            setError("");

            const response = await api.patch(
                `/admin/properties/${propertyId}/safety-score`,
                {
                    safetyScore
                }
            );

            setMessage(
                response.data.message ||
                "Safety score updated successfully."
            );

            await fetchAdminData();

        } catch (error) {
            console.error("Safety Score Error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to update safety score."
            );
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div className="dashboard">
                <div className="dashboard-content">
                    <div className="welcome-section">
                        <p className="dashboard-label">
                            ADMIN PANEL
                        </p>

                        <h1>
                            Loading Admin Dashboard...
                        </h1>

                        <p className="welcome-text">
                            Please wait while we load your
                            admin data.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // DASHBOARD
    // ==========================================

    return (
        <div className="dashboard">

            {/* =====================================
                NAVBAR
            ===================================== */}

            <nav className="navbar">

                <div className="navbar-logo">
                    RentMate
                </div>

                <div className="navbar-links">

                    <a href="#dashboard">
                        Dashboard
                    </a>

                    <a href="#users">
                        Users
                    </a>

                    <a href="#owners">
                        Owners
                    </a>

                    <a href="#properties">
                        Properties
                    </a>

                </div>

                <div className="navbar-user">

                    <span>
                        {user?.fullName || "Admin"}
                    </span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>

            </nav>


            {/* =====================================
                MAIN CONTENT
            ===================================== */}

            <main
                className="dashboard-content"
                id="dashboard"
            >

                {/* =================================
                    WELCOME
                ================================= */}

                <section className="welcome-section">

                    <p className="dashboard-label">
                        ADMIN PANEL
                    </p>

                    <h1>
                        Welcome back,{" "}
                        {user?.fullName?.split(" ")[0] ||
                            "Admin"} 👋
                    </h1>

                    <p className="welcome-text">
                        Manage users, owners and rental
                        properties from one place.
                    </p>

                </section>


                {/* =================================
                    MESSAGES
                ================================= */}

                {message && (
                    <div className="success-message">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}


                {/* =================================
                    STATISTICS
                ================================= */}

                <section className="stats-grid">

                    {/* USERS */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            👥
                        </span>

                        <div>
                            <p>
                                Total Users
                            </p>

                            <h3>
                                {users.length}
                            </h3>
                        </div>

                    </div>


                    {/* PROPERTIES */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            🏠
                        </span>

                        <div>
                            <p>
                                Total Properties
                            </p>

                            <h3>
                                {properties.length}
                            </h3>
                        </div>

                    </div>


                    {/* PENDING PROPERTIES */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            ⏳
                        </span>

                        <div>
                            <p>
                                Pending Properties
                            </p>

                            <h3>
                                {pendingProperties.length}
                            </h3>
                        </div>

                    </div>


                    {/* PENDING OWNERS */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            🔐
                        </span>

                        <div>
                            <p>
                                Pending Owners
                            </p>

                            <h3>
                                {pendingOwners.length}
                            </h3>
                        </div>

                    </div>

                </section>


                {/* =================================
                    OWNER VERIFICATION
                ================================= */}

                <section
                    className="dashboard-section"
                    id="owners"
                >

                    <div className="section-header">

                        <div>
                            <h2>
                                Owner Verification
                            </h2>

                            <p>
                                Review owners waiting for
                                verification.
                            </p>
                        </div>

                    </div>


                    {pendingOwners.length === 0 ? (

                        <div className="applications-card">

                            <div className="empty-state">
                                <span>
                                    ✓
                                </span>

                                <p>
                                    No pending owner
                                    verifications.
                                </p>
                            </div>

                        </div>

                    ) : (

                        <div className="applications-card">

                            {pendingOwners.map((owner) => (

                                <div
                                    className="application-row"
                                    key={owner._id}
                                >

                                    <div className="application-property">

                                        <div className="mini-property-image">
                                            👤
                                        </div>

                                        <div>

                                            <h3>
                                                {owner.fullName}
                                            </h3>

                                            <p>
                                                {owner.email}
                                            </p>

                                            <p>
                                                Role:{" "}
                                                {owner.role}
                                            </p>

                                        </div>

                                    </div>


                                    <div className="admin-actions">

                                        <button
                                            className="admin-approve"
                                            onClick={() =>
                                                handleVerifyOwner(
                                                    owner._id
                                                )
                                            }
                                        >
                                            Verify
                                        </button>

                                        <button
                                            className="admin-reject"
                                            onClick={() =>
                                                handleRejectOwner(
                                                    owner._id
                                                )
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>


                {/* =================================
                    PENDING PROPERTIES
                ================================= */}

                <section
                    className="dashboard-section"
                    id="properties"
                >

                    <div className="section-header">

                        <div>
                            <h2>
                                Pending Properties
                            </h2>

                            <p>
                                Review properties submitted
                                by owners.
                            </p>
                        </div>

                    </div>


                    {pendingProperties.length === 0 ? (

                        <div className="applications-card">

                            <div className="empty-state">
                                <span>
                                    ✓
                                </span>

                                <p>
                                    No pending properties.
                                </p>
                            </div>

                        </div>

                    ) : (

                        <div className="admin-property-grid">

                            {pendingProperties.map(
                                (property) => (

                                    <div
                                        className="property-card"
                                        key={property._id}
                                    >

                                        {/* IMAGE */}

                                        <div className="property-image">

                                            {property.images?.length >
                                            0 ? (

                                                <img
                                                    src={
                                                        property.images[0]
                                                    }
                                                    alt={
                                                        property.title
                                                    }
                                                />

                                            ) : (
                                                "🏠"
                                            )}

                                        </div>


                                        {/* INFORMATION */}

                                        <div className="property-info">

                                            <span className="property-type">
                                                {property.furnished ||
                                                    "Property"}
                                            </span>

                                            <h3>
                                                {property.title}
                                            </h3>

                                            <p className="property-location">
                                                📍{" "}
                                                {property.location}
                                            </p>

                                            <p>
                                                <strong>
                                                    Owner:
                                                </strong>{" "}
                                                {property.owner
                                                    ?.fullName ||
                                                    "Unknown"}
                                            </p>

                                            <p>
                                                <strong>
                                                    Rent:
                                                </strong>{" "}
                                                ₹
                                                {Number(
                                                    property.rent || 0
                                                ).toLocaleString(
                                                    "en-IN"
                                                )}
                                                /month
                                            </p>

                                            <p>
                                                <strong>
                                                    Status:
                                                </strong>{" "}
                                                <span className="property-status">
                                                    {
                                                        property.approvalStatus
                                                    }
                                                </span>
                                            </p>


                                            {/* ACTIONS */}

                                            <div className="admin-actions">

                                                <button
                                                    className="admin-approve"
                                                    onClick={() =>
                                                        handleApproveProperty(
                                                            property._id
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    className="admin-reject"
                                                    onClick={() =>
                                                        handleRejectProperty(
                                                            property._id
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>

                                                <button
                                                    className="admin-safety"
                                                    onClick={() =>
                                                        handleSafetyScore(
                                                            property._id,
                                                            property.safetyScore
                                                        )
                                                    }
                                                >
                                                    Safety Score
                                                </button>

                                                <button
                                                    className="admin-delete"
                                                    onClick={() =>
                                                        handleDeleteProperty(
                                                            property._id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </section>


                {/* =================================
                    USER MANAGEMENT
                ================================= */}

                <section
                    className="dashboard-section"
                    id="users"
                >

                    <div className="section-header">

                        <div>
                            <h2>
                                User Management
                            </h2>

                            <p>
                                Manage all RentMate users.
                            </p>
                        </div>

                    </div>


                    <div className="applications-card">

                        {users.length === 0 ? (

                            <div className="empty-state">
                                <span>
                                    👥
                                </span>

                                <p>
                                    No users found.
                                </p>
                            </div>

                        ) : (

                            users.map((account) => (

                                <div
                                    className="application-row"
                                    key={account._id}
                                >

                                    <div className="application-property">

                                        <div className="mini-property-image">
                                            👤
                                        </div>

                                        <div>

                                            <h3>
                                                {account.fullName}
                                            </h3>

                                            <p>
                                                {account.email}
                                            </p>

                                            <p>
                                                Role:{" "}
                                                {account.role}
                                            </p>

                                            <p>
                                                Status:{" "}
                                                <span
                                                    className={
                                                        account.isActive
                                                            ? "user-active"
                                                            : "user-inactive"
                                                    }
                                                >
                                                    {account.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </p>

                                        </div>

                                    </div>


                                    <div className="admin-actions">

                                        {account.isActive ? (

                                            <button
                                                className="admin-warning"
                                                onClick={() =>
                                                    handleUserStatus(
                                                        account._id,
                                                        false
                                                    )
                                                }
                                            >
                                                Deactivate
                                            </button>

                                        ) : (

                                            <button
                                                className="admin-approve"
                                                onClick={() =>
                                                    handleUserStatus(
                                                        account._id,
                                                        true
                                                    )
                                                }
                                            >
                                                Activate
                                            </button>

                                        )}


                                        <button
                                            className="admin-delete"
                                            onClick={() =>
                                                handleDeleteUser(
                                                    account._id
                                                )
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                </section>


                {/* =================================
                    ALL PROPERTIES
                ================================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>
                            <h2>
                                All Properties
                            </h2>

                            <p>
                                Complete property overview.
                            </p>
                        </div>

                    </div>


                    {properties.length === 0 ? (

                        <div className="applications-card">

                            <div className="empty-state">
                                <span>
                                    🏠
                                </span>

                                <p>
                                    No properties found.
                                </p>
                            </div>

                        </div>

                    ) : (

                        <div className="admin-property-grid">

                            {properties.map((property) => (

                                <div
                                    className="property-card"
                                    key={property._id}
                                >

                                    {/* IMAGE */}

                                    <div className="property-image">

                                        {property.images?.length >
                                        0 ? (

                                            <img
                                                src={property.images[0]}
                                                alt={property.title}
                                            />

                                        ) : (
                                            "🏠"
                                        )}

                                    </div>


                                    {/* PROPERTY INFO */}

                                    <div className="property-info">

                                        <span className="property-type">
                                            {property.approvalStatus ||
                                                "Unknown"}
                                        </span>

                                        <h3>
                                            {property.title}
                                        </h3>

                                        <p className="property-location">
                                            📍{" "}
                                            {property.location}
                                        </p>

                                        <p>
                                            <strong>
                                                Owner:
                                            </strong>{" "}
                                            {property.owner
                                                ?.fullName ||
                                                "Unknown"}
                                        </p>

                                        <p>
                                            <strong>
                                                Rent:
                                            </strong>{" "}
                                            ₹
                                            {Number(
                                                property.rent || 0
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                            /month
                                        </p>

                                        <p>
                                            <strong>
                                                Safety Score:
                                            </strong>{" "}
                                            {property.safetyScore ??
                                                "Not assigned"}
                                        </p>


                                        {/* ACTIONS */}

                                        <div className="admin-actions">

                                            <button
                                                className="admin-safety"
                                                onClick={() =>
                                                    handleSafetyScore(
                                                        property._id,
                                                        property.safetyScore
                                                    )
                                                }
                                            >
                                                Safety Score
                                            </button>

                                            <button
                                                className="admin-delete"
                                                onClick={() =>
                                                    handleDeleteProperty(
                                                        property._id
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;