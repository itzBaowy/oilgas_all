import { useState } from "react";
import { ForgotPasswordService } from "../../services/Auth/AuthService";

export const useSendOtp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const sendOtp = async (email) => {
        try {
            setLoading(true);
            const response = await ForgotPasswordService({ email });
            return response.data;
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to send OTP";
            setError(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    }
    return { sendOtp, loading, error };
}