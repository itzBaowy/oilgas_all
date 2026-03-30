import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRolesService,
  getRoleByIdService,
  createRoleService,
  updateRoleService,
  deleteRoleService,
  addPermissionsToRoleService,
  removePermissionsFromRoleService,
  updateRolePermissionsService,
} from "@/services/Admin/RoleService";

// Query Keys
export const roleKeys = {
  all: ["roles"],
  lists: () => [...roleKeys.all, "list"],
  list: (params) => [...roleKeys.lists(), params],
  details: () => [...roleKeys.all, "detail"],
  detail: (id) => [...roleKeys.details(), id],
};

/**
 * useGetRoles - Fetch roles with pagination and filters
 * @param {Object} params - Query parameters (page, limit, search, etc.)
 */
export const useGetRoles = (params = {}) => {
  return useQuery({
    queryKey: roleKeys.list(params),
    queryFn: () => getRolesService(params),
    select: (response) => response.data, // Fixed: response.data.data instead of response.data
    keepPreviousData: true,
    staleTime: 0, 
  });
};

/**
 * useGetRoleById - Fetch single role by ID
 * @param {String} roleId - Role ID
 * @param {Object} options - Query options
 */
export const useGetRoleById = (roleId, options = {}) => {
  return useQuery({
    queryKey: roleKeys.detail(roleId),
    queryFn: () => getRoleByIdService(roleId),
    enabled: !!roleId,
    staleTime: 1000 * 60 * 5,
    ...options,
  });
};

export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoleService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRoleService,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(variables.roleId) });
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoleService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};

export const useAddPermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addPermissionsToRoleService,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(variables.roleId) });
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};

export const useRemovePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removePermissionsFromRoleService,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(variables.roleId) });
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};

export const useUpdateRolePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRolePermissionsService,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(variables.roleId) });
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
};
