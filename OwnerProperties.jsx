import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function OwnerProperties() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // ==============================
    // FETCH OWNER PROPERTIES
    // ==============================

    const fetchProperties = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/properties");

            console.log(
                "Owner Manage Properties:",
                response.data
            );

            setProperties(
                response.data?.data || []
            );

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
    // DELETE PROPERTY
    // ==============================

    const handleDelete = async (propertyId) => {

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
                `/properties/${propertyId}`
            );

            setMessage(
                response.data?.message ||
                "Property deleted successfully."
            );

            fetchProperties();

        } catch (error) {
            console.error(
                "Delete Property Error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to delete property."
            );
        }
    };

    // ==============================
    // LOGOUT
    // ==============================

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // ==============================
    // STATUS CLASS
    // ==============================

    const getStatusClass = (status) => {

        if (status === "Approved") {
            return "status approved";
        }

        if (status === "Rejected") {
            return "status rejected";
        }

        return "status pending";
    };

    // ==============================
    // RENDER
    // ==============================

    return (
        <div className="dashboard">

            {/* ================= NAVBAR ================= */}

            <nav className="navbar">

                <div
                    className="navbar-logo"
                    onClick={() =>
                        navigate("/owner")
                    }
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

                    <button
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </nav>


            {/* ================= MAIN ================= */}

            <main className="dashboard-content">

                {/* ================= HEADER ================= */}

                <section className="welcome-section">

                    <div>

                        <p className="dashboard-label">
                            PROPERTY MANAGEMENT
                        </p>

                        <h1>
                            My Properties 🏠
                        </h1>

                        <p className="welcome-text">
                            Manage all the rental properties
                            you have listed on RentMate.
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

                </section>


                {/* ================= MESSAGES ================= */}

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


                {/* ================= STATS ================= */}

                <section className="stats-grid">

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
                                            property.available ===
                                            true
                                    ).length
                                }
                            </h3>

                        </div>

                    </div>

                </section>


                {/* ================= PROPERTY LIST ================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                Your Listings
                            </h2>

                            <p>
                                View and manage your rental
                                properties.
                            </p>

                        </div>

                    </div>


                    {/* LOADING */}

                    {loading && (
                        <div className="applications-card">
                            <p>
                                Loading properties...
                            </p>
                        </div>
                    )}


                    {/* ERROR */}

                    {!loading && error && (
                        <div className="applications-card">
                            <p>
                                Unable to load properties.
                            </p>
                        </div>
                    )}


                    {/* EMPTY */}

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
                                                Add your first rental
                                                property to get started.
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
                                        + Add Property
                                    </button>

                                </div>

                            </div>
                        )
                    }


                    {/* ================= PROPERTY GRID ================= */}

                    {!loading &&
                        !error &&
                        properties.length > 0 && (

                            <div className="property-grid">

                                {properties.map(
                                    (property) => {

                                        const imageUrl =
                                            Array.isArray(
                                                property.images
                                            ) &&
                                            property.images.length > 0
                                                ? property.images[0]
                                                : null;

                                        return (

                                            <div
                                                className="property-card"
                                                key={property._id}
                                            >

                                                {/* IMAGE */}

                                                <div className="property-image">

                                                    {imageUrl ? (

                                                        <img
                                                            src={imageUrl}
                                                            alt={
                                                                property.title
                                                            }
                                                            onError={(
                                                                e
                                                            ) => {
                                                                e.currentTarget.style.display =
                                                                    "none";
                                                            }}
                                                        />

                                                    ) : (

                                                        <div
                                                            style={{
                                                                width: "100%",
                                                                height: "100%",
                                                                display: "flex",
                                                                alignItems:
                                                                    "center",
                                                                justifyContent:
                                                                    "center",
                                                                fontSize:
                                                                    "50px"
                                                            }}
                                                        >
                                                            🏠
                                                        </div>

                                                    )}

                                                </div>


                                                {/* INFO */}

                                                <div className="property-info">

                                                    <div className="property-top">

                                                        <span className="property-type">
                                                            {property.propertyType ||
                                                                property.type ||
                                                                "Rental Property"}
                                                        </span>

                                                        <span
                                                            className={getStatusClass(
                                                                property.approvalStatus
                                                            )}
                                                        >
                                                            {property.approvalStatus ||
                                                                "Pending"}
                                                        </span>

                                                    </div>


                                                    <h3>
                                                        {
                                                            property.title
                                                        }
                                                    </h3>


                                                    <p className="property-location">
                                                        📍{" "}
                                                        {
                                                            property.location
                                                        }
                                                    </p>


                                                    <div className="property-details">

                                                        <span>
                                                            🛏{" "}
                                                            {
                                                                property.bedrooms
                                                            }{" "}
                                                            Beds
                                                        </span>

                                                        <span>
                                                            🚿{" "}
                                                            {
                                                                property.bathrooms
                                                            }{" "}
                                                            Baths
                                                        </span>

                                                    </div>


                                                    <div className="property-details">

                                                        <span>
                                                            🔑{" "}
                                                            {
                                                                property.available
                                                                    ? "Available"
                                                                    : "Not Available"
                                                            }
                                                        </span>

                                                        <span>
                                                            🛡️{" "}
                                                            {
                                                                property.safetyScore ??
                                                                "N/A"
                                                            }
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

                                                    </div>


                                                    {/* ACTIONS */}

                                                    <div className="admin-actions">

                                                        <button
                                                            onClick={() =>
                                                                navigate(
                                                                    `/properties/${property._id}`
                                                                )
                                                            }
                                                        >
                                                            View
                                                        </button>


                                                        <button
                                                            onClick={() =>
                                                                navigate(
                                                                    `/owner/properties/edit/${property._id}`
                                                                )
                                                            }
                                                        >
                                                            Edit
                                                        </button>


                                                        <button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    property._id
                                                                )
                                                            }
                                                        >
                                                            Delete
                                                        </button>

                                                    </div>

                                                </div>

                                            </div>

                                        );
                                    }
                                )}

                            </div>

                        )}

                </section>

            </main>

        </div>
    );
}

export default OwnerProperties;