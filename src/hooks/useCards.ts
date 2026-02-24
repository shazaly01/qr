import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/integrations/api";

// Card Types
export function useCardTypes() {
  return useQuery({
    queryKey: ["card-types"],
    queryFn: async () => {
      const { data } = await api.get("/card-types");
      return data.data;
    },
  });
}

export function useCreateCardType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/card-types", { name: name.trim() });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["card-types"] }),
  });
}

export function useDeleteCardType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/card-types/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["card-types"] }),
  });
}

// Destruction Reasons
export function useDestructionReasons() {
  return useQuery({
    queryKey: ["destruction-reasons"],
    queryFn: async () => {
      const { data } = await api.get("/destruction-reasons");
      return data.data;
    },
  });
}

export function useCreateDestructionReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/destruction-reasons", { name: name.trim() });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["destruction-reasons"] }),
  });
}

export function useDeleteDestructionReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/destruction-reasons/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["destruction-reasons"] }),
  });
}

// Employee Cards
export function useEmployeeCards(employeeId: string | undefined) {
  return useQuery({
    queryKey: ["employee-cards", employeeId],
    queryFn: async () => {
      if (!employeeId) return [];
      // Pass employee id to filter backend? 
      // Our backend returns all currently, let's filter:
      const { data } = await api.get("/employee-cards");
      const filtered = data.data.filter((c: any) => c.employeeId === employeeId);

      // Remap the joined fields to match the previous supabase structure 
      // (card_types(name), destruction_reasons(name))
      return filtered.map((c: any) => ({
        ...c,
        employee_id: c.employeeId,
        card_type_id: c.cardTypeId,
        issue_type: c.issueType,
        issue_date: c.issueDate,
        expiry_date: c.expiryDate,
        old_card_returned: c.oldCardReturned,
        non_return_reason: c.nonReturnReason,
        is_destroyed: c.isDestroyed,
        destruction_date: c.destructionDate,
        destruction_reason_id: c.destructionReasonId,
        card_types: c.cardType ? { name: c.cardType.name } : null,
        destruction_reasons: c.destructionReason ? { name: c.destructionReason.name } : null,
      })).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    enabled: !!employeeId,
  });
}

export function useCreateEmployeeCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (card: {
      employee_id: string;
      card_type_id: string;
      issue_type: string;
      issue_date: string;
      expiry_date?: string | null;
      reason?: string | null;
      old_card_returned?: boolean;
      non_return_reason?: string | null;
      notes?: string | null;
    }) => {
      // Convert snake_case to camelCase
      const payload = {
        employeeId: card.employee_id,
        cardTypeId: card.card_type_id,
        issueType: card.issue_type,
        issueDate: card.issue_date ? new Date(card.issue_date).toISOString() : new Date().toISOString(),
        expiryDate: card.expiry_date ? new Date(card.expiry_date).toISOString() : null,
        reason: card.reason,
        oldCardReturned: card.old_card_returned,
        nonReturnReason: card.non_return_reason,
        notes: card.notes
      };

      const { data } = await api.post("/employee-cards", payload);
      return data.data;
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["employee-cards", variables.employee_id] });
    },
  });
}

export function useUpdateEmployeeCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, employee_id, ...updates }: {
      id: string;
      employee_id: string;
      is_destroyed?: boolean;
      destruction_reason_id?: string | null;
      destruction_date?: string | null;
      old_card_returned?: boolean;
      non_return_reason?: string | null;
    }) => {
      const payload: any = {};

      if (updates.is_destroyed !== undefined) payload.isDestroyed = updates.is_destroyed;
      if (updates.destruction_reason_id !== undefined) payload.destructionReasonId = updates.destruction_reason_id;
      if (updates.destruction_date !== undefined) payload.destructionDate = updates.destruction_date ? new Date(updates.destruction_date).toISOString() : null;
      if (updates.old_card_returned !== undefined) payload.oldCardReturned = updates.old_card_returned;
      if (updates.non_return_reason !== undefined) payload.nonReturnReason = updates.non_return_reason;

      const { data } = await api.put(`/employee-cards/${id}`, payload);
      return data.data;
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["employee-cards", variables.employee_id] });
    },
  });
}

export function useDeleteEmployeeCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: string; employee_id: string }) => {
      await api.delete(`/employee-cards/${id}`);
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["employee-cards", variables.employee_id] });
    },
  });
}
