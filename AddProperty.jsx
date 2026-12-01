import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function AddProperty() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        rent: "",
        location: "",
        bedrooms: "",
        bathrooms: "",
        furnished: "Unfurnished",
        amenities: ""
    });

    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Handle text/select inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle images
    const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const totalImages = images.length + selectedFiles.length;

    if (totalImages > 5) {
        setError("You can select a maximum of 5 images.");
        return;
    }

    setError("");

    setImages((previousImages) => [
        ...previousImages,
        ...selectedFiles
    ]);

    // Allow selecting the same file again if needed
    e.target.value = "";
};

    // Submit property
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");
            setError("");

            // Convert amenities string into array
            const amenitiesArray = formData.amenities
                .split(",")
                .map((item) => item.trim())
                .filter((item) => item !== "");

            // Property data
            const propertyData = {
                title: formData.title,
                description: formData.description,
                rent: Number(formData.rent),
                location: formData.location,
                bedrooms: Number(formData.bedrooms),
                bathrooms: Number(formData.bathrooms),
                furnished: formData.furnished,
                amenities: amenitiesArray
            };

            console.log("Property Data:", propertyData);

            // 1. Create property
            const propertyResponse = await api.post(
                "/properties/add",
                propertyData
            );

            console.log(
                "Property Created:",
                propertyResponse.data
            );

            const property = propertyResponse.data.data;

            // 2. Upload images if selected
            if (images.length > 0) {
                const imageFormData = new FormData();

                images.forEach((image) => {
                    imageFormData.append("images", image);
                });

                const imageResponse = await api.post(
                    `/properties/${property._id}/images`,
                    imageFormData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data"
                        }
                    }
                );

                console.log(
                    "Images Uploaded:",
                    imageResponse.data
                );
            }

            setMessage(
                "Property added successfully! Waiting for admin approval."
            );

            // Reset form
            setFormData({
                title: "",
                description: "",
                rent: "",
                location: "",
                bedrooms: "",
                bathrooms: "",
                furnished: "Unfurnished",
                amenities: ""
            });

            setImages([]);

        } catch (error) {
            console.error(
                "Add Property Error:",
                error
            );

            setError(
                error.response?.data?.message ||
                error.message ||
                "Failed to add property."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard">

            {/* Navbar */}
            <nav className="navbar">

                <div className="navbar-logo">
                    RentMate
                </div>

                <div className="navbar-links">

                    <a href="/owner">
                        Dashboard
                    </a>

                    <a href="/owner/properties">
                        My Properties
                    </a>

                    <a href="/owner/applications">
                        Applications
                    </a>

                </div>

                <div className="navbar-user">

                    <span>
                        {user?.fullName || "Owner"}
                    </span>

                    <button
                        onClick={() => navigate("/owner")}
                    >
                        Back
                    </button>

                </div>

            </nav>


            {/* Main */}
            <main className="dashboard-content">

                <section className="dashboard-section">

                    <div className="section-header">

                        <div>

                            <p className="dashboard-label">
                                OWNER
                            </p>

                            <h2>
                                Add New Property
                            </h2>

                            <p>
                                List your rental property on RentMate.
                            </p>

                        </div>

                    </div>


                    {/* Success */}
                    {message && (
                        <div className="success-message">
                            {message}
                        </div>
                    )}


                    {/* Error */}
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}


                    <form
                        onSubmit={handleSubmit}
                        className="property-form"
                    >

                        {/* Title */}
                        <div className="form-group">

                            <label>
                                Property Title
                            </label>

                            <input
                                type="text"
                                name="title"
                                placeholder="e.g. Modern 2BHK Apartment"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        {/* Description */}
                        <div className="form-group">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                placeholder="Describe your property..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="5"
                                required
                            />

                        </div>


                        {/* Rent + Location */}
                        <div className="form-row">

                            <div className="form-group">

                                <label>
                                    Monthly Rent
                                </label>

                                <input
                                    type="number"
                                    name="rent"
                                    placeholder="15000"
                                    min="0"
                                    value={formData.rent}
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Location
                                </label>

                                <input
                                    type="text"
                                    name="location"
                                    placeholder="Vijay Nagar, Indore"
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>


                        {/* Bedrooms + Bathrooms */}
                        <div className="form-row">

                            <div className="form-group">

                                <label>
                                    Bedrooms
                                </label>

                                <input
                                    type="number"
                                    name="bedrooms"
                                    min="1"
                                    placeholder="2"
                                    value={formData.bedrooms}
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Bathrooms
                                </label>

                                <input
                                    type="number"
                                    name="bathrooms"
                                    min="1"
                                    placeholder="2"
                                    value={formData.bathrooms}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>


                        {/* Furnished */}
                        <div className="form-group">

                            <label>
                                Furnished Status
                            </label>

                            <select
                                name="furnished"
                                value={formData.furnished}
                                onChange={handleChange}
                            >

                                <option value="Furnished">
                                    Furnished
                                </option>

                                <option value="Semi-Furnished">
                                    Semi-Furnished
                                </option>

                                <option value="Unfurnished">
                                    Unfurnished
                                </option>

                            </select>

                        </div>


                        {/* Amenities */}
                        <div className="form-group">

                            <label>
                                Amenities
                            </label>

                            <input
                                type="text"
                                name="amenities"
                                placeholder="WiFi, Parking, AC, Balcony"
                                value={formData.amenities}
                                onChange={handleChange}
                            />

                            <small>
                                Separate amenities with commas.
                            </small>

                        </div>


                        {/* Images */}
                        <div className="form-group">

                            <label>
                                Property Images
                            </label>

                            <div className="image-upload-box">

    <label
        htmlFor="property-images"
        className="image-upload-label"
    >
        📷 Choose Property Images
    </label>

    <input
        id="property-images"
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageChange}
        className="image-upload-input"
    />

    <p className="image-upload-text">
        {images.length > 0
            ? `${images.length} image${images.length > 1 ? "s" : ""} selected`
            : "You can select up to 5 images"}
    </p>

</div>

                            <small>
                                Select up to 5 images.
                            </small>

                        </div>


                        {/* Selected Images */}
                        {images.length > 0 && (

                            <div className="selected-images">

                                <h3>
                                    Selected Images
                                </h3>

                                <div className="image-preview-grid">

                                    {images.map(
                                        (image, index) => (

                                            <div
                                                className="image-preview"
                                                key={index}
                                            >

                                                <img
                                                    src={URL.createObjectURL(
                                                        image
                                                    )}
                                                    alt={`Property ${index + 1}`}
                                                />

                                            </div>

                                        )
                                    )}

                                </div>

                            </div>

                        )}


                        {/* Buttons */}
                        <div className="form-actions">

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/owner")
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Adding Property..."
                                    : "Add Property"}
                            </button>

                        </div>

                    </form>

                </section>

            </main>

        </div>
    );
}

export default AddProperty;