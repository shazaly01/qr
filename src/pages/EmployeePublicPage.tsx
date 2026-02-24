import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/api";
import { Badge } from "@/components/ui/badge";
import { Shield, User, Briefcase, Hash } from "lucide-react";

function usePublicEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ["public-employee", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        const { data } = await api.get(`/public-employee/${id}`);
        const emp = data.data?.[0];
        if (!emp) return null;
        return {
          id: emp.id,
          name: emp.name,
          employee_number: emp.employeeNumber,
          department: emp.department,
          job_title: emp.jobTitle,
          photo_url: emp.photoUrl,
          status: emp.status
        };
      } catch (error) {
        throw error;
      }
    },
    enabled: !!id,
  });
}

export default function EmployeePublicPage() {
  const { id } = useParams<{ id: string }>();
  const { data: employee, isLoading, error } = usePublicEmployee(id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">جارٍ التحميل...</div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold text-foreground mb-2">الموظف غير موجود</h1>
          <p className="text-sm text-muted-foreground">لم يتم العثور على بيانات لهذا الموظف</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="bg-card rounded-2xl shadow-elevated border border-border overflow-hidden">
          {/* Header */}
          <div className="gradient-primary p-6 text-center">
            <div className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-primary-foreground/20 overflow-hidden bg-primary-foreground/10 flex items-center justify-center">
              {employee.photo_url ? (
                <img
                  src={employee.photo_url}
                  alt={employee.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-primary-foreground/60" />
              )}
            </div>
            <h1 className="text-xl font-bold text-primary-foreground">{employee.name}</h1>
            {employee.job_title && (
              <p className="text-sm text-primary-foreground/70 mt-1">{employee.job_title}</p>
            )}
          </div>

          {/* Info */}
          <div className="p-6 space-y-4">
            {employee.employee_number && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Hash className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الرقم الوظيفي</p>
                  <p className="text-sm font-semibold text-foreground" dir="ltr">{employee.employee_number}</p>
                </div>
              </div>
            )}

            {employee.department && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الإدارة</p>
                  <p className="text-sm font-semibold text-foreground">{employee.department}</p>
                </div>
              </div>
            )}

            {/* Status */}
            <div className="pt-4 border-t border-border text-center">
              <p className="text-xs text-muted-foreground mb-2">الحالة</p>
              <Badge
                className={`text-base px-6 py-2 ${employee.status === "active" ? "status-active" : "status-suspended"
                  }`}
              >
                {employee.status === "active" ? "✅ مستمر في العمل" : "🚫 موقوف"}
              </Badge>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 pb-4 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <Shield className="w-3 h-3" />
              <span>منظومة بطاقات الموظفين</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
