import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useEmployees, useDepartments } from "@/hooks/useEmployees";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Users, UserCheck, UserX, CreditCard, Eye } from "lucide-react";

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>("");
  const { data: employees = [], isLoading } = useEmployees(search, department === "all" ? "" : department);
  const { data: departments = [] } = useDepartments();

  const activeCount = employees.filter((e) => e.status === "active").length;
  const suspendedCount = employees.filter((e) => e.status === "suspended").length;
  const expiredCount = employees.filter(
    (e) => e.expiry_date && new Date(e.expiry_date) < new Date()
  ).length;

  const stats = [
    { label: "إجمالي الموظفين", value: employees.length, icon: Users, color: "bg-primary/10 text-primary" },
    { label: "مستمرون", value: activeCount, icon: UserCheck, color: "bg-success/10 text-success" },
    { label: "موقوفون", value: suspendedCount, icon: UserX, color: "bg-destructive/10 text-destructive" },
    { label: "بطاقات منتهية", value: expiredCount, icon: CreditCard, color: "bg-warning/10 text-warning" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
          <p className="text-sm text-muted-foreground mt-1">نظرة عامة على بيانات الموظفين</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card rounded-xl p-4 shadow-card border border-border">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="بحث بالاسم أو الرقم الوظيفي..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="جميع الإدارات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الإدارات</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Employee List */}
        <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-right text-xs font-semibold text-muted-foreground p-4">الموظف</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground p-4 hidden sm:table-cell">الرقم الوظيفي</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground p-4 hidden md:table-cell">الإدارة</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground p-4">الحالة</th>
                  <th className="text-right text-xs font-semibold text-muted-foreground p-4 hidden lg:table-cell">الصلاحية</th>
                  <th className="text-center text-xs font-semibold text-muted-foreground p-4">عرض</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-muted-foreground">
                      جارٍ التحميل...
                    </td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-muted-foreground">
                      لا يوجد موظفون
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => {
                    const expired = emp.expiry_date && new Date(emp.expiry_date) < new Date();
                    return (
                      <tr key={emp.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                              {emp.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{emp.name}</p>
                              <p className="text-xs text-muted-foreground sm:hidden">{emp.employee_number || "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-foreground hidden sm:table-cell" dir="ltr">
                          {emp.employee_number || "—"}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground hidden md:table-cell">
                          {emp.department || "—"}
                        </td>
                        <td className="p-4">
                          <Badge
                            variant={emp.status === "active" ? "default" : "destructive"}
                            className={emp.status === "active" ? "status-active" : "status-suspended"}
                          >
                            {emp.status === "active" ? "مستمر" : "موقوف"}
                          </Badge>
                        </td>
                        <td className="p-4 text-sm hidden lg:table-cell">
                          {emp.expiry_date ? (
                            <span className={expired ? "text-destructive font-medium" : "text-muted-foreground"}>
                              {new Date(emp.expiry_date).toLocaleDateString("ar-SA")}
                              {expired && " (منتهية)"}
                            </span>
                          ) : "—"}
                        </td>
                        <td className="p-4 text-center">
                          <Link
                            to={`/dashboard/employees/${emp.id}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}