import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";


function PropertyDetails() {
    const { propertyId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeImage, setActiveImage] = useState(0);

    // ==============================
    // DETERMINE BACK ROUTE
    // ==============================

    const isOwner =
        user?.role?.toLowerCase() === "owner" ||
        location.state?.from === "owner-dashboard";

    const backRoute = isOwner
        ? "/owner"
        : "/tenant";

    const backText = isOwner
        ? "← Back to Owner Dashboard"
        : "← Back to Properties";

    // ==============================
    // FETCH PROPERTY
    // ==============================

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/properties/${propertyId}`
                );

                console.log(
                    "Property Details:",
                    response.data
                );

                setProperty(
                    response.data?.data || null
                );

            } catch (error) {
                console.error(
                    "Fetch Property Details Error:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load property details."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProperty();

    }, [propertyId]);

    // ==============================
    // LOADING
    // ==============================

    if (loading) {
        return (
            <div className="dashboard">

                <div className="dashboard-content">

                    <p>
                        Loading property details...
                    </p>

                </div>

            </div>
        );
    }

    // ==============================
    // ERROR
    // ==============================

    if (error) {
        return (
            <div className="dashboard">

                <div className="dashboard-content">

                    <div className="error-message">
                        {error}
                    </div>

                    <button
                        className="back-button"
                        onClick={() =>
                            navigate(backRoute)
                        }
                    >
                        {backText}
                    </button>

                </div>

            </div>
        );
    }

    // ==============================
    // PROPERTY NOT FOUND
    // ==============================

    if (!property) {
        return (
            <div className="dashboard">

                <div className="dashboard-content">

                    <div className="error-message">
                        Property not found.
                    </div>

                    <button
                        className="back-button"
                        onClick={() =>
                            navigate(backRoute)
                        }
                    >
                        {backText}
                    </button>

                </div>

            </div>
        );
    }

    // ==============================
    // IMAGES
    // ==============================

    const images =
        Array.isArray(property.images) &&
        property.images.length > 0
            ? property.images
            : [];

    // ==============================
    // AMENITIES
    // ==============================

    const amenities =
        Array.isArray(property.amenities)
            ? property.amenities
            : property.amenities
                ? property.amenities
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
                : [];

    return (
        <div className="dashboard">

            {/* ================= NAVBAR ================= */}

            <nav className="navbar">

                <div
                    className="navbar-logo"
                    onClick={() =>
                        navigate(backRoute)
                    }
                    style={{
                        cursor: "pointer"
                    }}
                >
                    RentMate
                </div>


                <div className="navbar-links">

                    <a
                        href={
                            isOwner
                                ? "/owner"
                                : "/tenant"
                        }
                        onClick={(e) => {
                            e.preventDefault();

                            navigate(
                                isOwner
                                    ? "/owner"
                                    : "/tenant"
                            );
                        }}
                    >
                        Dashboard
                    </a>


                    {!isOwner && (
                        <>
                            <a
                                href="/properties"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(
                                        "/properties"
                                    );
                                }}
                            >
                                Find Properties
                            </a>

                            <a
                                href="/favorites"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(
                                        "/favorites"
                                    );
                                }}
                            >
                                Favorites
                            </a>

                            <a
                                href="/applications"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(
                                        "/applications"
                                    );
                                }}
                            >
                                Applications
                            </a>
                        </>
                    )}


                    {isOwner && (
                        <>
                            <a
                                href="/owner/properties"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(
                                        "/owner/properties"
                                    );
                                }}
                            >
                                My Properties
                            </a>

                            <a
                                href="/owner/applications"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(
                                        "/owner/applications"
                                    );
                                }}
                            >
                                Applications
                            </a>
                        </>
                    )}

                </div>


                <div className="navbar-user">

                    <button
                        onClick={() =>
                            navigate(backRoute)
                        }
                    >
                        ← Back
                    </button>

                </div>

            </nav>


            {/* ================= MAIN ================= */}

            <main className="dashboard-content">

                {/* ================= BACK BUTTON ================= */}

                <button
                    className="back-button"
                    onClick={() =>
                        navigate(backRoute)
                    }
                >
                    {backText}
                </button>


                {/* ================= PROPERTY HEADER ================= */}

                <section className="property-details-header">

                    <div>

                        <span className="property-type">

                            {property.propertyType ||
                                property.type ||
                                "Rental Property"}

                        </span>


                        <h1>
                            {property.title}
                        </h1>


                        <p className="property-location">
                            📍 {property.location}
                        </p>

                    </div>


                    <div className="property-details-rent">

                        <strong>

                            ₹
                            {Number(
                                property.rent || 0
                            ).toLocaleString(
                                "en-IN"
                            )}

                        </strong>

                        <span>
                            /month
                        </span>

                    </div>

                </section>


                {/* ================= IMAGES ================= */}

                <section className="property-details-images">

                    <div className="main-property-image">

                        {images.length > 0 ? (

                            <img
                                src={
                                    images[
                                        activeImage
                                    ]
                                }
                                alt={
                                    property.title
                                }
                            />

                        ) : (

                            <div className="property-image-placeholder">
                                🏠
                            </div>

                        )}

                    </div>


                    {images.length > 1 && (

                        <div className="property-thumbnail-grid">

                            {images.map(
                                (
                                    image,
                                    index
                                ) => (

                                    <button
                                        key={index}
                                        type="button"
                                        className={
                                            `property-thumbnail ${
                                                activeImage ===
                                                index
                                                    ? "active"
                                                    : ""
                                            }`
                                        }
                                        onClick={() =>
                                            setActiveImage(
                                                index
                                            )
                                        }
                                    >

                                        <img
                                            src={image}
                                            alt={
                                                `${property.title} ${
                                                    index + 1
                                                }`
                                            }
                                        />

                                    </button>

                                )
                            )}

                        </div>

                    )}

                </section>


                {/* ================= CONTENT GRID ================= */}

                <div className="property-details-grid">

                    {/* ================= LEFT ================= */}

                    <div>

                        {/* OVERVIEW */}

                        <section className="details-card">

                            <h2>
                                Property Overview
                            </h2>


                            <div className="overview-grid">

                                <div>

                                    <span>
                                        🛏
                                    </span>

                                    <div>

                                        <small>
                                            Bedrooms
                                        </small>

                                        <strong>
                                            {property.bedrooms}
                                        </strong>

                                    </div>

                                </div>


                                <div>

                                    <span>
                                        🚿
                                    </span>

                                    <div>

                                        <small>
                                            Bathrooms
                                        </small>

                                        <strong>
                                            {property.bathrooms}
                                        </strong>

                                    </div>

                                </div>


                                <div>

                                    <span>
                                        🛋
                                    </span>

                                    <div>

                                        <small>
                                            Furnished
                                        </small>

                                        <strong>
                                            {property.furnished ||
                                                "Not specified"}
                                        </strong>

                                    </div>

                                </div>


                                <div>

                                    <span>
                                        🛡️
                                    </span>

                                    <div>

                                        <small>
                                            Safety Score
                                        </small>

                                        <strong>
                                            {property.safetyScore ??
                                                "Not assigned"}
                                        </strong>

                                    </div>

                                </div>

                            </div>

                        </section>


                        {/* DESCRIPTION */}

                        <section className="details-card">

                            <h2>
                                About this property
                            </h2>

                            <p className="property-description">

                                {property.description ||
                                    "No description available."}

                            </p>

                        </section>


                        {/* AMENITIES */}

                        <section className="details-card">

                            <h2>
                                Amenities
                            </h2>


                            {amenities.length > 0 ? (

                                <div className="amenities-grid">

                                    {amenities.map(
                                        (
                                            amenity,
                                            index
                                        ) => (

                                            <div
                                                className="amenity-item"
                                                key={index}
                                            >
                                                ✓ {amenity}
                                            </div>

                                        )
                                    )}

                                </div>

                            ) : (

                                <p className="empty-details">
                                    No amenities specified.
                                </p>

                            )}

                        </section>

                    </div>


                    {/* ================= RIGHT ================= */}

                    <aside>

                        {/* OWNER */}

                        <section className="details-card owner-card">

                            <h2>
                                Property Owner
                            </h2>


                            <div className="owner-profile">

                                <div className="owner-avatar">
                                    👤
                                </div>


                                <div>

                                    <h3>
                                        {property.owner?.fullName ||
                                            "Property Owner"}
                                    </h3>

                                    <p>
                                        Verified RentMate Owner
                                    </p>

                                </div>

                            </div>


                            {property.owner?.email && (

                                <div className="owner-contact">
                                    📧{" "}
                                    {property.owner.email}
                                </div>

                            )}


                            {property.owner?.phone && (

                                <div className="owner-contact">
                                    📞{" "}
                                    {property.owner.phone}
                                </div>

                            )}

                        </section>


                        {/* ACTIONS */}

                        <section className="details-card">

                            <button
                                className="primary-details-button"
                                onClick={() => {

                                    alert(
                                        "Rental application feature will be connected here."
                                    );

                                }}
                            >
                                Apply for this Property
                            </button>


                            <button
                                className="secondary-details-button"
                                onClick={() => {

                                    alert(
                                        "Favorite feature will be connected here."
                                    );

                                }}
                            >
                                ♡ Add to Favorites
                            </button>

                        </section>

                    </aside>

                </div>

            </main>

        </div>
    );
}

export default PropertyDetails;