import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/integrations/api";

type OptionType = { id: string; name: string };

export function useDepartments() {
  return useQuery({
    queryKey: ["settings-departments"],
    queryFn: async () => {
      const { data } = await api.get("/departments");
      return data.data as OptionType[];
    },
  });
}

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/departments", { name });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-departments"] }),
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/departments/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-departments"] }),
  });
}

export function useJobTitles() {
  return useQuery({
    queryKey: ["settings-job-titles"],
    queryFn: async () => {
      const { data } = await api.get("/job-titles");
      return data.data as OptionType[];
    },
  });
}

export function useCreateJobTitle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/job-titles", { name });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-job-titles"] }),
  });
}

export function useDeleteJobTitle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/job-titles/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-job-titles"] }),
  });
}

export function useNationalities() {
  return useQuery({
    queryKey: ["settings-nationalities"],
    queryFn: async () => {
      const { data } = await api.get("/nationalities");
      return data.data as OptionType[];
    },
  });
}

export function useCreateNationality() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/nationalities", { name });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-nationalities"] }),
  });
}

export function useDeleteNationality() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/nationalities/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings-nationalities"] }),
  });
}
