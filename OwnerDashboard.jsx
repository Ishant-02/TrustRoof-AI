import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function OwnerDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ==============================
    // FETCH PROPERTIES
    // ==============================

    const fetchProperties = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/properties");

            console.log(
                "Owner Properties Response:",
                response.data
            );

            setProperties(response.data?.data || []);

        } catch (error) {
            console.error(
                "Fetch Owner Properties Error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load properties."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

    // ==============================
    // LOGOUT
    // ==============================

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // ==============================
    // VIEW PROPERTY DETAILS
    // ==============================

    const handleViewDetails = (propertyId) => {
        navigate(
            `/properties/${propertyId}`,
            {
                state: {
                    from: "owner-dashboard"
                }
            }
        );
    };

    return (
        <div className="dashboard">

            {/* ================= NAVBAR ================= */}

            <nav className="navbar">

                <div
                    className="navbar-logo"
                    onClick={() => navigate("/owner")}
                    style={{ cursor: "pointer" }}
                >
                    RentMate
                </div>

                <div className="navbar-links">

                    <a
                        href="/owner"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/owner");
                        }}
                    >
                        Dashboard
                    </a>

                    <a
                        href="/owner/properties"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/owner/properties");
                        }}
                    >
                        My Properties
                    </a>

                    <a
                        href="/owner/applications"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/owner/applications");
                        }}
                    >
                        Applications
                    </a>

                </div>

                <div className="navbar-user">

                    <span>
                        {user?.fullName || "Owner"}
                    </span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>

            </nav>


            {/* ================= MAIN CONTENT ================= */}

            <main className="dashboard-content">

                {/* ================= WELCOME ================= */}

                <section className="welcome-section">

                    <div>

                        <p className="dashboard-label">
                            OWNER DASHBOARD
                        </p>

                        <h1>
                            Welcome back,{" "}
                            {user?.fullName?.split(" ")[0] ||
                                "Owner"} 👋
                        </h1>

                        <p className="welcome-text">
                            Manage your rental properties and
                            applications from one place.
                        </p>

                    </div>

                </section>


                {/* ================= OWNER INFORMATION ================= */}

                <section className="search-section">

                    <div className="search-header">

                        <h2>
                            Owner Information
                        </h2>

                        <p>
                            Your RentMate account details
                        </p>

                    </div>

                    <div className="property-search">

                        <div>

                            <strong>
                                Name
                            </strong>

                            <p>
                                {user?.fullName ||
                                    "Not available"}
                            </p>

                        </div>


                        <div>

                            <strong>
                                Email
                            </strong>

                            <p>
                                {user?.email ||
                                    "Not available"}
                            </p>

                        </div>


                        <div>

                            <strong>
                                Role
                            </strong>

                            <p>
                                {user?.role ||
                                    "owner"}
                            </p>

                        </div>

                    </div>

                </section>


                {/* ================= STATS ================= */}

                <section className="stats-grid">

                    {/* Total Properties */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            🏠
                        </span>

                        <div>

                            <p>
                                My Properties
                            </p>

                            <h3>
                                {properties.length}
                            </h3>

                        </div>

                    </div>


                    {/* Approved */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            ✅
                        </span>

                        <div>

                            <p>
                                Approved
                            </p>

                            <h3>
                                {
                                    properties.filter(
                                        (property) =>
                                            property.approvalStatus ===
                                            "Approved"
                                    ).length
                                }
                            </h3>

                        </div>

                    </div>


                    {/* Pending */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            ⏳
                        </span>

                        <div>

                            <p>
                                Pending
                            </p>

                            <h3>
                                {
                                    properties.filter(
                                        (property) =>
                                            property.approvalStatus ===
                                            "Pending"
                                    ).length
                                }
                            </h3>

                        </div>

                    </div>


                    {/* Available */}

                    <div className="stat-card">

                        <span className="stat-icon">
                            🔑
                        </span>

                        <div>

                            <p>
                                Available
                            </p>

                            <h3>
                                {
                                    properties.filter(
                                        (property) =>
                                            property.available === true
                                    ).length
                                }
                            </h3>

                        </div>

                    </div>

                </section>


                {/* ================= MY PROPERTIES ================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                My Properties
                            </h2>

                            <p>
                                Manage the properties you have
                                listed
                            </p>

                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    "/owner/properties/add"
                                )
                            }
                        >
                            + Add Property
                        </button>

                    </div>


                    {/* LOADING */}

                    {loading && (

                        <p>
                            Loading properties...
                        </p>

                    )}


                    {/* ERROR */}

                    {!loading && error && (

                        <p>
                            {error}
                        </p>

                    )}


                    {/* NO PROPERTIES */}

                    {!loading &&
                        !error &&
                        properties.length === 0 && (

                            <div className="applications-card">

                                <div className="application-row">

                                    <div className="application-property">

                                        <div className="mini-property-image">
                                            🏠
                                        </div>

                                        <div>

                                            <h3>
                                                No properties yet
                                            </h3>

                                            <p>
                                                Add your first property
                                                to start receiving
                                                applications.
                                            </p>

                                        </div>

                                    </div>

                                    <button
                                        onClick={() =>
                                            navigate(
                                                "/owner/properties/add"
                                            )
                                        }
                                    >
                                        Add Property
                                    </button>

                                </div>

                            </div>

                        )
                    }


                    {/* ================= PROPERTY CARDS ================= */}

                    {!loading &&
                        !error &&
                        properties.length > 0 && (

                            <div className="property-grid">

                                {properties.map(
                                    (property) => (

                                        <div
                                            className="property-card"
                                            key={property._id}
                                        >

                                            {/* IMAGE */}

                                            <div className="property-image">

                                                {property.images &&
                                                Array.isArray(
                                                    property.images
                                                ) &&
                                                property.images.length >
                                                    0 ? (

                                                    <img
                                                        src={
                                                            property
                                                                .images[0]
                                                        }
                                                        alt={
                                                            property.title
                                                        }
                                                    />

                                                ) : (

                                                    <span>
                                                        🏠
                                                    </span>

                                                )}

                                            </div>


                                            {/* PROPERTY INFO */}

                                            <div className="property-info">

                                                <div className="property-top">

                                                    <span className="property-type">

                                                        {property.propertyType ||
                                                            property.type ||
                                                            "Property"}

                                                    </span>


                                                    <span
                                                        className={
                                                            property.approvalStatus ===
                                                            "Approved"
                                                                ? "status approved"
                                                                : property.approvalStatus ===
                                                                  "Rejected"
                                                                ? "status rejected"
                                                                : "status pending"
                                                        }
                                                    >

                                                        {property.approvalStatus ||
                                                            "Pending"}

                                                    </span>

                                                </div>


                                                <h3>
                                                    {property.title}
                                                </h3>


                                                <p className="property-location">
                                                    📍{" "}
                                                    {property.location}
                                                </p>


                                                <div className="property-details">

                                                    <span>
                                                        🛏{" "}
                                                        {property.bedrooms}{" "}
                                                        Beds
                                                    </span>

                                                    <span>
                                                        🚿{" "}
                                                        {property.bathrooms}{" "}
                                                        Baths
                                                    </span>

                                                </div>


                                                <div className="property-bottom">

                                                    <strong>

                                                        ₹
                                                        {Number(
                                                            property.rent ||
                                                                0
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )}

                                                        <small>
                                                            /month
                                                        </small>

                                                    </strong>


                                                    {/* IMPORTANT */}

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleViewDetails(
                                                                property._id
                                                            )
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                </div>

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                        )}

                </section>


                {/* ================= QUICK ACTIONS ================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                Quick Actions
                            </h2>

                            <p>
                                Manage your RentMate activities
                            </p>

                        </div>

                    </div>


                    <div className="stats-grid">

                        {/* Add Property */}

                        <div
                            className="stat-card"
                            onClick={() =>
                                navigate(
                                    "/owner/properties/add"
                                )
                            }
                            style={{
                                cursor: "pointer"
                            }}
                        >

                            <span className="stat-icon">
                                ➕
                            </span>

                            <div>

                                <p>
                                    Add Property
                                </p>

                                <h3>
                                    →
                                </h3>

                            </div>

                        </div>


                        {/* Manage Properties */}

                        <div
                            className="stat-card"
                            onClick={() =>
                                navigate(
                                    "/owner/properties"
                                )
                            }
                            style={{
                                cursor: "pointer"
                            }}
                        >

                            <span className="stat-icon">
                                🏠
                            </span>

                            <div>

                                <p>
                                    Manage Properties
                                </p>

                                <h3>
                                    →
                                </h3>

                            </div>

                        </div>


                        {/* Applications */}

                        <div
                            className="stat-card"
                            onClick={() =>
                                navigate(
                                    "/owner/applications"
                                )
                            }
                            style={{
                                cursor: "pointer"
                            }}
                        >

                            <span className="stat-icon">
                                📄
                            </span>

                            <div>

                                <p>
                                    Applications
                                </p>

                                <h3>
                                    →
                                </h3>

                            </div>

                        </div>


                        {/* Profile */}

                        <div
                            className="stat-card"
                            onClick={() =>
                                navigate(
                                    "/owner/profile"
                                )
                            }
                            style={{
                                cursor: "pointer"
                            }}
                        >

                            <span className="stat-icon">
                                👤
                            </span>

                            <div>

                                <p>
                                    My Profile
                                </p>

                                <h3>
                                    →
                                </h3>

                            </div>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default OwnerDashboard;