import { useState } from "react";
import { ResetPasswordService } from "../../services/Auth/AuthService";

export const useResetPassword = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const resetPassword = async (email, otp, newPassword) => {
        try {
            setLoading(true);
            const response = await ResetPasswordService({ email, otp, newPassword });
            return response.data;
        }
        catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to reset password";
            setError(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    }
    return { resetPassword, loading, error };
}