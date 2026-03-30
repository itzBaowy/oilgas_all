import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getWarehousesService,
  getWarehouseDetailService,
  createWarehouseService,
  updateWarehouseService,
  deleteWarehouseService,
} from "../../services/Admin/WarehouseService";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";

export const WAREHOUSE_KEYS = {
  all: ["warehouses"],
  lists: () => [...WAREHOUSE_KEYS.all, "list"],
  list: (filters) => [...WAREHOUSE_KEYS.lists(), filters],
  details: () => [...WAREHOUSE_KEYS.all, "detail"],
  detail: (id) => [...WAREHOUSE_KEYS.details(), id],
};

export const useGetWarehouses = (params) => {
  return useQuery({
    queryKey: WAREHOUSE_KEYS.list(params),
    queryFn: async () => {
      const response = await getWarehousesService(params);
      return response.data;
    },
  });
};

export const useGetWarehouseDetail = (id) => {
  const { showError } = useNotification();

  return useQuery({
    queryKey: WAREHOUSE_KEYS.detail(id),
    queryFn: async () => {
      const response = await getWarehouseDetailService(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 3 * 60 * 1000, // 3 minutes
    retry: 1,
    onError: (error) => {
      showError(
        WAREHOUSE_MESSAGES.DETAILS.LOAD_ERROR.title,
        error?.response?.data?.message || WAREHOUSE_MESSAGES.DETAILS.LOAD_ERROR.message
      );
    },
  });
};

export const useCreateWarehouse = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await createWarehouseService(payload);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate all warehouse lists
      queryClient.invalidateQueries({ queryKey: WAREHOUSE_KEYS.lists() });
      
      showSuccess(
        WAREHOUSE_MESSAGES.CREATE.SUCCESS.title,
        WAREHOUSE_MESSAGES.CREATE.SUCCESS.message
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || WAREHOUSE_MESSAGES.CREATE.ERROR.message;
      showError(WAREHOUSE_MESSAGES.CREATE.ERROR.title, errorMessage);
    },
  });
};

export const useUpdateWarehouse = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await updateWarehouseService(id, payload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate all warehouse lists
      queryClient.invalidateQueries({ queryKey: WAREHOUSE_KEYS.lists() });
      // Invalidate specific warehouse detail
      queryClient.invalidateQueries({ queryKey: WAREHOUSE_KEYS.detail(variables.id) });
      
      showSuccess(
        WAREHOUSE_MESSAGES.UPDATE.SUCCESS.title,
        WAREHOUSE_MESSAGES.UPDATE.SUCCESS.message
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || WAREHOUSE_MESSAGES.UPDATE.ERROR.message;
      showError(WAREHOUSE_MESSAGES.UPDATE.ERROR.title, errorMessage);
    },
  });
};

export const useDeleteWarehouse = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (id) => {
      const response = await deleteWarehouseService(id);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate all warehouse lists to refresh data
      queryClient.invalidateQueries({ queryKey: WAREHOUSE_KEYS.lists() });
      
      showSuccess(
        WAREHOUSE_MESSAGES.DELETE.SUCCESS.title,
        WAREHOUSE_MESSAGES.DELETE.SUCCESS.message
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || WAREHOUSE_MESSAGES.DELETE.ERROR.message;
      showError(WAREHOUSE_MESSAGES.DELETE.ERROR.title, errorMessage);
    },
  });
};

export const useGetWarehouseStatuses = () => {
  return useQuery({
    queryKey: ["warehouse-statuses"],
    queryFn: async () => {
      return {
        data: [
          { value: "ACTIVE", label: "Active" },
          { value: "MAINTENANCE", label: "Maintenance" },
        ],
      };
    },
  });
};
