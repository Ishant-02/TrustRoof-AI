import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function TenantDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [location, setLocation] = useState("");
    const [propertyType, setPropertyType] = useState("");
    const [rentRange, setRentRange] = useState("");

    // ==============================
    // FETCH PROPERTIES
    // ==============================
    const fetchProperties = async (filters = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (filters.location) {
                params.location = filters.location;
            }

            if (filters.minRent !== undefined) {
                params.minRent = filters.minRent;
            }

            if (filters.maxRent !== undefined) {
                params.maxRent = filters.maxRent;
            }

            if (filters.propertyType) {
                params.propertyType = filters.propertyType;
            }

            const response = await api.get("/properties", {
                params
            });

            console.log("Properties Response:", response.data);

            const fetchedProperties = response.data?.data || [];

            console.log(
                "First Property:",
                fetchedProperties[0]
            );

            console.log(
                "First Property Images:",
                fetchedProperties[0]?.images
            );

            setProperties(fetchedProperties);

        } catch (error) {
            console.error(
                "Fetch Properties Error:",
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

    // ==============================
    // INITIAL FETCH
    // ==============================
    useEffect(() => {
        fetchProperties();
    }, []);

    // ==============================
    // SEARCH
    // ==============================
    const handleSearch = () => {
        let minRent;
        let maxRent;

        if (rentRange === "0-10000") {
            minRent = 0;
            maxRent = 10000;
        }

        if (rentRange === "10000-20000") {
            minRent = 10000;
            maxRent = 20000;
        }

        if (rentRange === "20000-30000") {
            minRent = 20000;
            maxRent = 30000;
        }

        fetchProperties({
            location,
            minRent,
            maxRent,
            propertyType
        });
    };

    // ==============================
    // LOGOUT
    // ==============================
    const handleLogout = () => {
        logout();
        navigate("/login");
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
                    onClick={() => navigate("/tenant")}
                    style={{ cursor: "pointer" }}
                >
                    RentMate
                </div>

                <div className="navbar-links">

                    <a
                        href="/tenant"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/tenant");
                        }}
                    >
                        Dashboard
                    </a>

                    <a
                        href="/properties"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/properties");
                        }}
                    >
                        Find Properties
                    </a>

                    <a
                        href="/favorites"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/favorites");
                        }}
                    >
                        Favorites
                    </a>

                    <a
                        href="/applications"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/applications");
                        }}
                    >
                        Applications
                    </a>

                </div>

                <div className="navbar-user">

                    <span>
                        {user?.fullName || "Tenant"}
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
                            TENANT DASHBOARD
                        </p>

                        <h1>
                            Welcome back,{" "}
                            {user?.fullName?.split(" ")[0] || "Tenant"} 👋
                        </h1>

                        <p className="welcome-text">
                            Find your perfect rental home without
                            dealing with brokers.
                        </p>

                    </div>

                </section>


                {/* ================= SEARCH ================= */}

                <section className="search-section">

                    <div className="search-header">

                        <h2>
                            Find your next home
                        </h2>

                        <p>
                            Search from verified rental properties
                        </p>

                    </div>


                    <div className="property-search">

                        <input
                            type="text"
                            placeholder="📍 Location"
                            value={location}
                            onChange={(e) =>
                                setLocation(e.target.value)
                            }
                        />


                        <select
                            value={propertyType}
                            onChange={(e) =>
                                setPropertyType(e.target.value)
                            }
                        >

                            <option value="">
                                Property Type
                            </option>

                            <option value="Apartment">
                                Apartment
                            </option>

                            <option value="House">
                                House
                            </option>

                            

                        </select>


                        <select
                            value={rentRange}
                            onChange={(e) =>
                                setRentRange(e.target.value)
                            }
                        >

                            <option value="">
                                Rent Range
                            </option>

                            <option value="0-10000">
                                ₹0 - ₹10,000
                            </option>

                            <option value="10000-20000">
                                ₹10,000 - ₹20,000
                            </option>

                            <option value="20000-30000">
                                ₹20,000 - ₹30,000
                            </option>

                        </select>


                        <button onClick={handleSearch}>
                            Search
                        </button>

                    </div>

                </section>


                {/* ================= STATS ================= */}

                <section className="stats-grid">

                    <div className="stat-card">

                        <span className="stat-icon">
                            🏠
                        </span>

                        <div>

                            <p>
                                Available Properties
                            </p>

                            <h3>
                                {properties.length}
                            </h3>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon">
                            ❤️
                        </span>

                        <div>

                            <p>
                                Saved Properties
                            </p>

                            <h3>
                                0
                            </h3>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon">
                            📄
                        </span>

                        <div>

                            <p>
                                Applications
                            </p>

                            <h3>
                                0
                            </h3>

                        </div>

                    </div>


                    <div className="stat-card">

                        <span className="stat-icon">
                            🔔
                        </span>

                        <div>

                            <p>
                                Notifications
                            </p>

                            <h3>
                                0
                            </h3>

                        </div>

                    </div>

                </section>


                {/* ================= FEATURED PROPERTIES ================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                Featured Properties
                            </h2>

                            <p>
                                Verified rental properties available now
                            </p>

                        </div>

                        <a
                            href="/properties"
                            onClick={(e) => {
                                e.preventDefault();
                                navigate("/properties");
                            }}
                        >
                            View All →
                        </a>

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
                            <p>
                                No approved properties available.
                            </p>
                        )
                    }


                    {/* ================= PROPERTY CARDS ================= */}

                    {!loading &&
                        !error &&
                        properties.length > 0 && (

                            <div className="property-grid">

                                {properties.map((property) => {

                                    const imageUrl =
                                        property.images &&
                                        Array.isArray(property.images) &&
                                        property.images.length > 0
                                            ? property.images[0]
                                            : null;

                                    return (

                                        <div
                                            className="property-card"
                                            key={property._id}
                                        >

                                            {/* ================= IMAGE ================= */}

                                            <div className="property-image">

                                                {imageUrl ? (

                                                    <img
                                                        src={imageUrl}
                                                        alt={property.title}
                                                        onLoad={() => {
                                                            console.log(
                                                                "Image loaded successfully:",
                                                                imageUrl
                                                            );
                                                        }}
                                                        onError={(e) => {
                                                            console.error(
                                                                "Image failed to load:",
                                                                imageUrl
                                                            );

                                                            e.currentTarget.style.display =
                                                                "none";

                                                            const fallback =
                                                                e.currentTarget
                                                                    .parentElement
                                                                    .querySelector(
                                                                        ".image-fallback"
                                                                    );

                                                            if (fallback) {
                                                                fallback.style.display =
                                                                    "flex";
                                                            }
                                                        }}
                                                    />

                                                ) : null}


                                                {/* FALLBACK */}

                                                <div
                                                    className="image-fallback"
                                                    style={{
                                                        display: imageUrl
                                                            ? "none"
                                                            : "flex",
                                                        width: "100%",
                                                        height: "100%",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        fontSize: "50px"
                                                    }}
                                                >
                                                    🏠
                                                </div>

                                            </div>


                                            {/* ================= PROPERTY INFO ================= */}

                                            <div className="property-info">

                                                <div className="property-top">

                                                    <span className="property-type">
                                                        {property.propertyType ||
                                                            property.type ||
                                                            "Property"}
                                                    </span>

                                                    <button
                                                        className="favorite-btn"
                                                        type="button"
                                                    >
                                                        ♡
                                                    </button>

                                                </div>


                                                <h3>
                                                    {property.title}
                                                </h3>


                                                <p className="property-location">
                                                    📍 {property.location}
                                                </p>


                                                <div className="property-details">

                                                    <span>
                                                        🛏 {property.bedrooms} Beds
                                                    </span>

                                                    <span>
                                                        🚿 {property.bathrooms} Baths
                                                    </span>

                                                </div>


                                                <div className="property-bottom">

                                                    <strong>

                                                        ₹
                                                        {Number(
                                                            property.rent || 0
                                                        ).toLocaleString("en-IN")}

                                                        <small>
                                                            /month
                                                        </small>

                                                    </strong>


                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/properties/${property._id}`
                                                            )
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                </div>

                                            </div>

                                        </div>

                                    );

                                })}

                            </div>

                        )}

                </section>


                {/* ================= RECENT APPLICATIONS ================= */}

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                Recent Applications
                            </h2>

                            <p>
                                Track your recent rental applications
                            </p>

                        </div>

                        <a
                            href="/applications"
                            onClick={(e) => {
                                e.preventDefault();
                                navigate("/applications");
                            }}
                        >
                            View All →
                        </a>

                    </div>


                    <div className="applications-card">

                        <div className="application-row">

                            <div className="application-property">

                                <div className="mini-property-image">
                                    📄
                                </div>

                                <div>

                                    <h3>
                                        No applications yet
                                    </h3>

                                    <p>
                                        Apply for a property to see it here.
                                    </p>

                                </div>

                            </div>

                            <span className="status pending">
                                None
                            </span>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default TenantDashboard;