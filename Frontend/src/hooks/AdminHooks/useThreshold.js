import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getThresholdService,
  updateThresholdService,
  resetThresholdService,
  scanViolationsService,
} from "@/services/Admin/ThresholdService";
import { useNotification } from "@/components/common/NotificationStack";
import { THRESHOLD_MESSAGES } from "@/messages/toastConstants";

export const thresholdKeys = {
  all: ["system-config"],
  detail: ["system-config", "detail"],
};

export const useGetThreshold = (options = {}) => {
  return useQuery({
    queryKey: thresholdKeys.detail,
    queryFn: () => getThresholdService(),
    select: (response) => response.data?.data,
    staleTime: 60000,
    retry: 1,
    ...options,
  });
};

export const useUpdateThreshold = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (config) => updateThresholdService(config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: thresholdKeys.all });
      showSuccess(
        THRESHOLD_MESSAGES.UPDATE.SUCCESS.title,
        THRESHOLD_MESSAGES.UPDATE.SUCCESS.message
      );
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || THRESHOLD_MESSAGES.UPDATE.ERROR.message;
      showError(THRESHOLD_MESSAGES.UPDATE.ERROR.title, message);
    },
  });
};

export const useResetThreshold = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: () => resetThresholdService(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: thresholdKeys.all });
      showSuccess(
        THRESHOLD_MESSAGES.RESET.SUCCESS.title,
        THRESHOLD_MESSAGES.RESET.SUCCESS.message
      );
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || THRESHOLD_MESSAGES.RESET.ERROR.message;
      showError(THRESHOLD_MESSAGES.RESET.ERROR.title, message);
    },
  });
};

export const useScanViolations = (options = {}) => {
  return useQuery({
    queryKey: [...thresholdKeys.all, "scan"],
    queryFn: async () => {
      const response = await scanViolationsService();
      return response.data?.data;
    },
    staleTime: 30000,
    ...options,
  });
};
