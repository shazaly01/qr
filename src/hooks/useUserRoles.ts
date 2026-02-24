import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/integrations/api";

export interface UserWithRole {
  id: string;
  email: string;
  created_at: string;
  role: "admin" | "data_entry" | "viewer" | null;
  role_id: string | null;
}

export function useUsersWithRoles() {
  return useQuery({
    queryKey: ["users-with-roles"],
    queryFn: async () => {
      const { data } = await api.get("/users");
      return data.data as UserWithRole[];
    },
  });
}

export function useAssignRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ user_id, role }: { user_id: string; role: "admin" | "data_entry" | "viewer" }) => {
      const { data } = await api.post(`/users/${user_id}/role`, { role });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-with-roles"] });
    },
  });
}

export function useRemoveRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (user_id: string) => {
      // In our setup, removing a role defaults them back to 'viewer'
      const { data } = await api.post(`/users/${user_id}/role`, { role: 'viewer' });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-with-roles"] });
    },
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, password, role }: { email: string; password: string; role?: string }) => {
      const { data } = await api.post("/users", { email, password, role });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-with-roles"] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (user_id: string) => {
      await api.delete(`/users/${user_id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-with-roles"] });
    },
  });
}
