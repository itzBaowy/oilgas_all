import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  GetUsersService, 
  CreateUsersService, 
  UpdateUsersService, 
  DeleteUsersService 
} from "@/services/Admin/UserService"; 
import { useNotification } from "@/components/common/NotificationStack";
import { USER_MESSAGES } from "@/messages/toastConstants";

/**
 * Hook to fetch users with pagination and filters
 */
export const useGetUsers = (params) => {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => GetUsersService(params),
    select: (response) => response.data,
    staleTime: 30000, // 30 seconds
    retry: 1,
  });
};

/**
 * Hook to create a new user
 */
export const useCreateUser = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (userData) => CreateUsersService(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccess(USER_MESSAGES.CREATE.SUCCESS.title, USER_MESSAGES.CREATE.SUCCESS.message);
    },
    onError: (error) => {
      const message = error?.response?.data?.message || USER_MESSAGES.CREATE.ERROR.message;
      showError(USER_MESSAGES.CREATE.ERROR.title, message);
    },
  });
};

/**
 * Hook to update a user
 */
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    // React Query mutationFn chỉ nhận 1 object duy nhất nếu có nhiều tham số
    mutationFn: ({ id, userData }) => UpdateUsersService(id, userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccess(USER_MESSAGES.UPDATE.SUCCESS.title, USER_MESSAGES.UPDATE.SUCCESS.message);
    },
    onError: (error) => {
      const message = error?.response?.data?.message || USER_MESSAGES.UPDATE.ERROR.message;
      showError(USER_MESSAGES.UPDATE.ERROR.title, message);
    },
  });
};

/**
 * Hook to delete a user
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (userId) => DeleteUsersService(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccess(USER_MESSAGES.DELETE.SUCCESS.title, USER_MESSAGES.DELETE.SUCCESS.message);
    },
    onError: (error) => {
      const message = error?.response?.data?.message || USER_MESSAGES.DELETE.ERROR.message;
      showError(USER_MESSAGES.DELETE.ERROR.title, message);
    },
  });
};