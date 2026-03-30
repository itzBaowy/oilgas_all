import { useState, useCallback } from "react";
import { ChangePasswordService, RecentLoginActivityService } from "../../services/Auth/AuthService";
import { useSecurityStore } from "../../store/SecurityStore";
import { useUserStore } from "../../store/UserStore";

export const useChangePassword = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const updateSecurityPassword = useSecurityStore((state) => state.updateSecurityPassword);
    const updateUserPassword = useUserStore((state) => state.updateUserPassword);

    const changePassword = async (oldPassword, newPassword) => {
        try {
            setLoading(true);
            const response = await ChangePasswordService({
                oldPassword,
                newPassword
            });
            const lastPasswordChangeAt = response.data?.lastPasswordChangeAt || new Date().toISOString();
            updateSecurityPassword(lastPasswordChangeAt);
            updateUserPassword(lastPasswordChangeAt);
            
            return response.data;
        }
        catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to change password";
            setError(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    }
    return { changePassword, loading, error };
}

export const useRecentLoginActivity = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const updateRecentLoginActivity = useSecurityStore((state) => state.updateRecentLoginActivity);

    const getRecentLoginActivity = useCallback(async (payload) => {
        try {
            setLoading(true);
            setError(null);
            const response = await RecentLoginActivityService(payload);
            
            const loginHistory = response.data?.data;
            
            if (loginHistory && Array.isArray(loginHistory)) {
                updateRecentLoginActivity(loginHistory);
            }
            
            return response.data;
        }
        catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to fetch login activity";
            setError(errorMessage);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    return { getRecentLoginActivity, loading, error };
}
