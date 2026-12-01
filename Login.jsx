import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await api.post(
                "/auth/login",
                formData
            );

            console.log("Login Response:", response.data);

            // Backend response
            const token = response.data.token;
            const userData = response.data.user;

            // Check token and user
            if (!token || !userData) {
                throw new Error("Invalid login response from server.");
            }

            // Save login information
            login(userData, token);

            setMessage(response.data.message);

            console.log("Logged in user:", userData);
            console.log("User role:", userData.role);

            // Redirect according to role
            if (userData.role === "tenant") {
                navigate("/tenant");
            } 
            else if (userData.role === "owner") {
                navigate("/owner");
            } 
            else if (userData.role === "roommate") {
                navigate("/roommate");
            } 
            else if (userData.role === "admin") {
                navigate("/admin");
            } 
            else {
                navigate("/");
            }

        } catch (error) {
            console.error("Login Error:", error);

            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Login failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>Welcome Back</h1>

                <p>
                    Login to your RentMate account
                </p>

                {message && (
                    <p className="auth-message">
                        {message}
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p>
                    Don't have an account?{" "}
                    <a href="/register">
                        Register
                    </a>
                </p>

            </div>
        </div>
    );
}

export default Login;