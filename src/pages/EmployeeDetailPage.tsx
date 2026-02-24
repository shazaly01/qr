import { useParams, useNavigate, Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useEmployee, useUpdateEmployee, useDeleteEmployee } from "@/hooks/useEmployees";
import { useNationalities, useDepartments as useSettingsDepartments, useJobTitles } from "@/hooks/useSettings";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  ArrowRight, Edit, Trash2, QrCode, Download, Save, X, Upload, FileText,
} from "lucide-react";
import EmployeeCardsSection from "@/components/employees/EmployeeCardsSection";
import { useState, useRef, useEffect } from "react";
import { api } from "@/integrations/api";

type Archive = {
  id: string;
  employee_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  uploaded_by: string | null;
  created_at: string;
};

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { data: employee, isLoading, refetch } = useEmployee(id);
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();
  const { data: nationalities = [] } = useNationalities();
  const { data: departments = [] } = useSettingsDepartments();
  const { data: jobTitles = [] } = useJobTitles();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [archives, setArchives] = useState<Archive[]>([]);
  const archiveRef = useRef<HTMLInputElement>(null);
  const [uploadingArchive, setUploadingArchive] = useState(false);

  useEffect(() => {
    if (employee) {
      setForm({
        name: employee.name || "",
        employee_number: employee.employee_number || "",
        department: employee.department || "",
        job_title: employee.job_title || "",
        nationality: (employee as any).nationality || "",
        passport_number: employee.passport_number || "",
        card_number: employee.card_number || "",
        status: employee.status || "active",
      });
    }
  }, [employee]);

  useEffect(() => {
    if (id) {
      api.get(`/employee-archives/${id}`).then(({ data }) => {
        if (data && data.data) {
          setArchives(data.data as Archive[]);
        }
      }).catch(err => {
        console.error("Failed to load archives", err);
      });
    }
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    try {
      await updateEmployee.mutateAsync({
        id,
        name: form.name,
        employeeNumber: form.employee_number || null,
        department: form.department || null,
        jobTitle: form.job_title || null,
        nationality: form.nationality || null,
        passportNumber: form.passport_number || null,
        cardNumber: form.card_number || null,
        status: form.status as "active" | "suspended",
      } as any);
      toast.success("تم تحديث البيانات");
      setEditing(false);
      refetch();
    } catch (err) {
      if (err instanceof Error && err.message?.includes("idx_employees_employee_number_unique")) {
        toast.error("الرقم الوظيفي مستخدم بالفعل لموظف آخر");
      } else {
        toast.error("حدث خطأ أثناء التحديث");
      }
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!confirm("هل أنت متأكد من حذف هذا الموظف؟")) return;
    try {
      await deleteEmployee.mutateAsync(id);
      toast.success("تم حذف الموظف");
      navigate("/dashboard/employees");
    } catch {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleArchiveUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    setUploadingArchive(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const { data: uploadRes } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const { data: { data: newArchive } } = await api.post("/employee-archives", {
        employee_id: id,
        file_name: file.name,
        file_url: uploadRes.fullPath,
        file_type: file.type,
        uploaded_by: null // handled by backend through token implicitly if needed
      });

      setArchives((prev) => [newArchive as Archive, ...prev]);
      toast.success("تم رفع الملف");
    } catch (err) {
      toast.error("فشل رفع الملف");
    } finally {
      setUploadingArchive(false);
    }
  };

  const handleDeleteArchive = async (archive: Archive) => {
    if (!confirm("هل تريد حذف هذا الملف؟")) return;
    try {
      await api.delete(`/employee-archives/${archive.id}`);
      setArchives((prev) => prev.filter((a) => a.id !== archive.id));
      toast.success("تم حذف الملف");
    } catch (err) {
      toast.error("فشل الحذف");
    }
  };

  const downloadQR = () => {
    const svg = document.getElementById("employee-qr");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      ctx?.drawImage(img, 0, 0, 400, 400);
      const a = document.createElement("a");
      a.download = `qr-${employee?.name || "employee"}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  // Always use the current domain dynamically so QR codes work when scanned from any device or environment.
  const publicUrl = `${window.location.origin}/employee/${id}`;

  const isLibyan = form.nationality === "ليبي";
  const cardNumberLabel = isLibyan ? "الرقم الوطني" : "رقم بطاقة الحصر";

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-muted-foreground">جارٍ التحميل...</div>
      </DashboardLayout>
    );
  }

  if (!employee) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-muted-foreground">الموظف غير موجود</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard/employees" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowRight className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-foreground">{employee.name}</h1>
            <Badge className={employee.status === "active" ? "status-active" : "status-suspended"}>
              {employee.status === "active" ? "مستمر" : "موقوف"}
            </Badge>
          </div>
          <div className="flex gap-2">
            {!editing ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <Edit className="w-4 h-4 ml-1" /> تعديل
                </Button>
                {role === "admin" && (
                  <Button variant="destructive" size="sm" onClick={handleDelete}>
                    <Trash2 className="w-4 h-4 ml-1" /> حذف
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button size="sm" className="gradient-primary text-primary-foreground" onClick={handleSave} disabled={updateEmployee.isPending}>
                  <Save className="w-4 h-4 ml-1" /> حفظ
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                  <X className="w-4 h-4 ml-1" /> إلغاء
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Employee Info */}
          <div className="lg:col-span-2 bg-card rounded-xl shadow-card border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">بيانات الموظف</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: "name", label: "الاسم" },
                { key: "employee_number", label: "الرقم الوظيفي", dir: "ltr" },
                { key: "department", label: "الإدارة" },
                { key: "job_title", label: "الوظيفة" },
                { key: "nationality", label: "الجنسية" },
                { key: "passport_number", label: "رقم الجواز", dir: "ltr" },
                { key: "card_number", label: cardNumberLabel, dir: "ltr" },
              ].map((field) => (
                <div key={field.key} className="space-y-1">
                  <Label className="text-xs text-muted-foreground">{field.label}</Label>
                  {editing ? (
                    field.key === "nationality" ? (
                      <Select value={form.nationality} onValueChange={(v) => setForm((prev) => ({ ...prev, nationality: v }))}>
                        <SelectTrigger><SelectValue placeholder="اختر الجنسية" /></SelectTrigger>
                        <SelectContent>
                          {nationalities.map((n) => (
                            <SelectItem key={n.id} value={n.name}>{n.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : field.key === "department" ? (
                      <Select value={form.department} onValueChange={(v) => setForm((prev) => ({ ...prev, department: v }))}>
                        <SelectTrigger><SelectValue placeholder="اختر الإدارة" /></SelectTrigger>
                        <SelectContent>
                          {departments.map((d) => (
                            <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : field.key === "job_title" ? (
                      <Select value={form.job_title} onValueChange={(v) => setForm((prev) => ({ ...prev, job_title: v }))}>
                        <SelectTrigger><SelectValue placeholder="اختر الوظيفة" /></SelectTrigger>
                        <SelectContent>
                          {jobTitles.map((j) => (
                            <SelectItem key={j.id} value={j.name}>{j.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={form[field.key] || ""}
                        onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        dir={field.dir}
                      />
                    )
                  ) : (
                    <p className="text-sm font-medium text-foreground" dir={field.dir}>
                      {(employee as Record<string, unknown>)[field.key] as string || "—"}
                    </p>
                  )}
                </div>
              ))}
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">الحالة</Label>
                {editing ? (
                  <Select value={form.status} onValueChange={(v) => setForm((prev) => ({ ...prev, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">مستمر</SelectItem>
                      <SelectItem value="suspended">موقوف</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={employee.status === "active" ? "status-active" : "status-suspended"}>
                    {employee.status === "active" ? "مستمر" : "موقوف"}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="bg-card rounded-xl shadow-card border border-border p-6 text-center">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center justify-center gap-2">
              <QrCode className="w-5 h-5" />
              رمز QR
            </h2>
            <div className="bg-background rounded-lg p-4 inline-block mb-4">
              <QRCodeSVG
                id="employee-qr"
                value={publicUrl}
                size={180}
                level="H"
                includeMargin
              />
            </div>
            <p className="text-xs text-muted-foreground mb-3 break-all" dir="ltr">{publicUrl}</p>
            <Button variant="outline" size="sm" onClick={downloadQR} className="w-full">
              <Download className="w-4 h-4 ml-2" />
              تحميل QR
            </Button>
          </div>
        </div>
        {/* Cards */}
        <EmployeeCardsSection employeeId={id!} />

        {/* Archives */}
        <div className="bg-card rounded-xl shadow-card border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">الأرشيف</h2>
            <Button variant="outline" size="sm" onClick={() => archiveRef.current?.click()} disabled={uploadingArchive}>
              <Upload className="w-4 h-4 ml-2" />
              {uploadingArchive ? "جارٍ الرفع..." : "رفع ملف"}
            </Button>
            <input
              ref={archiveRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={handleArchiveUpload}
            />
          </div>

          {archives.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">لا توجد ملفات في الأرشيف</p>
          ) : (
            <div className="space-y-2">
              {archives.map((archive) => (
                <div key={archive.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{archive.file_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(archive.created_at).toLocaleDateString("ar-SA")}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={archive.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-accent hover:underline"
                    >
                      عرض
                    </a>
                    {role === "admin" && (
                      <button
                        onClick={() => handleDeleteArchive(archive)}
                        className="text-xs text-destructive hover:underline"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
