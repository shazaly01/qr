import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/integrations/api";

export interface Employee {
  id: string;
  name: string;
  employeeNumber?: string | null;
  cardNumber?: string | null;
  passportNumber?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  nationality?: string | null;
  photoUrl?: string | null;
  expiryDate?: string | null;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export type EmployeeInsert = Omit<Employee, "id" | "createdAt" | "updatedAt">;
export type EmployeeUpdate = Partial<EmployeeInsert>;

export function useEmployees(search?: string, department?: string) {
  return useQuery({
    queryKey: ["employees", search, department],
    queryFn: async () => {
      const { data } = await api.get("/employees");
      let results: Employee[] = data.data.map((emp: any) => ({
        ...emp,
        employee_number: emp.employeeNumber,
        passport_number: emp.passportNumber,
        card_number: emp.cardNumber,
        job_title: emp.jobTitle,
        photo_url: emp.photoUrl
      }));

      // Local filtering since we don't have complex query building on backend right now
      // A more robust app would pass `?search=` to `/employees` but this works for local MVP
      if (search) {
        const lowerSearch = search.toLowerCase();
        results = results.filter(
          (emp) =>
            emp.name.toLowerCase().includes(lowerSearch) ||
            (emp.employeeNumber && emp.employeeNumber.toLowerCase().includes(lowerSearch))
        );
      }

      if (department) {
        results = results.filter((emp) => emp.department === department);
      }

      // Sort descending by creation date (if we added it to model, else it defaults to order of insertion)
      results.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      return results;
    },
  });
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ["employee", id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get('/employees'); // Can optimize by adding GET /employees/:id
      const emp = data.data.find((e: any) => e.id === id);
      if (!emp) throw new Error("Employee not found");
      return {
        ...emp,
        employee_number: emp.employeeNumber,
        passport_number: emp.passportNumber,
        card_number: emp.cardNumber,
        job_title: emp.jobTitle,
        photo_url: emp.photoUrl
      } as Employee;
    },
    enabled: !!id,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (employee: EmployeeInsert) => {
      const { data } = await api.post("/employees", employee);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: EmployeeUpdate & { id: string }) => {
      const { data } = await api.put(`/employees/${id}`, updates);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/employees/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const { data } = await api.get("/departments");
      return data.data.map((d: any) => d.name) as string[];
    },
  });
}