import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useEmployees } from "@/hooks/useEmployees";
import { useDepartments } from "@/hooks/useSettings";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QrCode, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmployeeListPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [expiryFilter, setExpiryFilter] = useState("all");
  const { data: departments = [] } = useDepartments();
  const activeDept = department === "all" ? undefined : department;
  const { data: allEmployees = [], isLoading } = useEmployees(search, activeDept);

  const employees = allEmployees.filter((emp) => {
    if (expiryFilter === "all") return true;
    if (!emp.expiry_date) return expiryFilter === "none";
    const expiry = new Date(emp.expiry_date);
    const now = new Date();
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    if (expiryFilter === "expired") return expiry < now;
    if (expiryFilter === "soon") return expiry >= now && expiry <= in30;
    if (expiryFilter === "valid") return expiry > in30;
    return true;
  });

  const hasFilters = search || department !== "all" || expiryFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setDepartment("all");
    setExpiryFilter("all");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">قائمة الموظفين</h1>
            <p className="text-sm text-muted-foreground mt-1">{employees.length} موظف</p>
          </div>
          <Link
            to="/dashboard/employees/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            إضافة موظف
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="بحث بالاسم أو الرقم الوظيفي..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9"
              />
            </div>
          </div>
          <div className="min-w-[160px]">
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger>
                <SelectValue placeholder="كل الإدارات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الإدارات</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-[160px]">
            <Select value={expiryFilter} onValueChange={setExpiryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="تاريخ الصلاحية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="expired">منتهية</SelectItem>
                <SelectItem value="soon">تنتهي خلال 30 يوم</SelectItem>
                <SelectItem value="valid">سارية</SelectItem>
                <SelectItem value="none">بدون تاريخ</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
              <X className="w-4 h-4 ml-1" />
              مسح الفلاتر
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center p-8 text-muted-foreground">جارٍ التحميل...</div>
        ) : employees.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-xl border border-border">
            <QrCode className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{hasFilters ? "لا توجد نتائج مطابقة" : "لا يوجد موظفون بعد"}</p>
            {!hasFilters && (
              <Link to="/dashboard/employees/new" className="text-sm text-accent hover:underline mt-2 inline-block">
                أضف أول موظف
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((emp) => (
              <Link
                key={emp.id}
                to={`/dashboard/employees/${emp.id}`}
                className="bg-card rounded-xl shadow-card border border-border p-5 hover:shadow-elevated transition-shadow group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-lg font-bold text-primary-foreground shrink-0">
                    {emp.photo_url ? (
                      <img src={emp.photo_url} alt={emp.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      emp.name.charAt(0)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors truncate">
                      {emp.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{emp.job_title || emp.department || "—"}</p>
                    <div className="flex items-center justify-between mt-3">
                      <Badge className={emp.status === "active" ? "status-active text-xs" : "status-suspended text-xs"}>
                        {emp.status === "active" ? "مستمر" : "موقوف"}
                      </Badge>
                      <span className="text-xs text-muted-foreground" dir="ltr">{emp.employee_number || ""}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
