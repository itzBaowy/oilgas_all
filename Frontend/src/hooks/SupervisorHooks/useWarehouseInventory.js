import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getInventoryService,
  getInventoryServiceById,
  dispatchInventoryService,
  receiveInventoryService,
  getInventoryLedgerService,
} from "../../services/Supervisor/WarehouseService";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";

// Định nghĩa query keys cho quản lý cache
export const INVENTORY_KEYS = {
  all: ["inventory"],
  lists: () => [...INVENTORY_KEYS.all, "list"],
  list: (filters) => [...INVENTORY_KEYS.lists(), filters],
  details: () => [...INVENTORY_KEYS.all, "detail"],
  detail: (id) => [...INVENTORY_KEYS.details(), id],
  ledger: (filters) => [...INVENTORY_KEYS.all, "ledger", filters],
};

// Đọc danh sách inventory với phân trang và filter
export const useGetInventory = (params = {}, options = {}) => {
  return useQuery({
    queryKey: INVENTORY_KEYS.list(params),
    queryFn: async () => {
      const response = await getInventoryService(params);
      return response.data;
    },
    ...options,
  });
};

// Đọc chi tiết inventory theo ID
export const useGetInventoryById = (inventoryId) => {
  return useQuery({
    queryKey: INVENTORY_KEYS.detail(inventoryId),
    queryFn: async () => {
      const response = await getInventoryServiceById(inventoryId);
      return response.data;
    },
    enabled: !!inventoryId,
  });
};

// Lấy lịch sử inventory ledger
export const useGetInventoryLedger = (params = {}) => {
  return useQuery({
    queryKey: INVENTORY_KEYS.ledger(params),
    queryFn: async () => {
      const response = await getInventoryLedgerService(params);
      return response.data;
    },
    staleTime: 30000,
  });
};

// Hook dispatch inventory (xuất kho)
export const useDispatchInventory = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  
  return useMutation({
    mutationFn: dispatchInventoryService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });
      
      showSuccess(
        WAREHOUSE_MESSAGES.DISPATCH.SUCCESS.title,
        WAREHOUSE_MESSAGES.DISPATCH.SUCCESS.message
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || WAREHOUSE_MESSAGES.DISPATCH.ERROR.message;
      showError(WAREHOUSE_MESSAGES.DISPATCH.ERROR.title, errorMessage);
    },
  });
};

// Hook receive inventory (nhập kho)
export const useReceiveInventory = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  
  return useMutation({
    mutationFn: async (payload) => {
      // Dữ liệu đầu vào để phù hợp với API
      const apiPayload = {
        warehouse_id: payload.warehouseId,
        equipment_id: payload.equipmentId,
        quantity: payload.quantity,
        supplier_name: payload.supplierName,
        date_received: payload.dateReceived,
        notes: payload.notes || "",
      };
      
      const response = await receiveInventoryService(apiPayload);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate inventory queries
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      
      // Invalidate warehouse queries để cập nhật totalQuantity và usagePercentage
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });
      
      showSuccess(
        WAREHOUSE_MESSAGES.RECEIVE.SUCCESS.title,
        `${WAREHOUSE_MESSAGES.RECEIVE.SUCCESS.message}`
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || WAREHOUSE_MESSAGES.RECEIVE.ERROR.message;
      showError(WAREHOUSE_MESSAGES.RECEIVE.ERROR.title, errorMessage);
    },
  });
};