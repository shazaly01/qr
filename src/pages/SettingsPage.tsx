import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Plus, Trash2, Building2, Briefcase, CreditCard, AlertTriangle, Globe } from "lucide-react";
import {
  useDepartments,
  useCreateDepartment,
  useDeleteDepartment,
  useJobTitles,
  useCreateJobTitle,
  useDeleteJobTitle,
  useNationalities,
  useCreateNationality,
  useDeleteNationality,
} from "@/hooks/useSettings";
import {
  useCardTypes,
  useCreateCardType,
  useDeleteCardType,
  useDestructionReasons,
  useCreateDestructionReason,
  useDeleteDestructionReason,
} from "@/hooks/useCards";

function DepartmentsSection() {
  const [name, setName] = useState("");
  const { data: departments, isLoading } = useDepartments();
  const create = useCreateDepartment();
  const remove = useDeleteDepartment();

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync(name);
      setName("");
      toast.success("تمت إضافة الإدارة");
    } catch {
      toast.error("فشل إضافة الإدارة (قد تكون موجودة مسبقاً)");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("تم حذف الإدارة");
    } catch {
      toast.error("فشل حذف الإدارة");
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-foreground">الإدارات</h2>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="اسم الإدارة الجديدة"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={create.isPending || !name.trim()} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4" />
          إضافة
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">جارٍ التحميل...</p>
      ) : departments?.length === 0 ? (
        <p className="text-muted-foreground text-sm">لا توجد إدارات بعد</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم الإدارة</TableHead>
              <TableHead className="w-20">حذف</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments?.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function JobTitlesSection() {
  const [name, setName] = useState("");
  const { data: jobTitles, isLoading } = useJobTitles();
  const create = useCreateJobTitle();
  const remove = useDeleteJobTitle();

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync(name);
      setName("");
      toast.success("تمت إضافة الوظيفة");
    } catch {
      toast.error("فشل إضافة الوظيفة (قد تكون موجودة مسبقاً)");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("تم حذف الوظيفة");
    } catch {
      toast.error("فشل حذف الوظيفة");
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <Briefcase className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-foreground">الوظائف</h2>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="اسم الوظيفة الجديدة"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={create.isPending || !name.trim()} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4" />
          إضافة
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">جارٍ التحميل...</p>
      ) : jobTitles?.length === 0 ? (
        <p className="text-muted-foreground text-sm">لا توجد وظائف بعد</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم الوظيفة</TableHead>
              <TableHead className="w-20">حذف</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobTitles?.map((j) => (
              <TableRow key={j.id}>
                <TableCell className="font-medium">{j.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(j.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function CardTypesSection() {
  const [name, setName] = useState("");
  const { data: items, isLoading } = useCardTypes();
  const create = useCreateCardType();
  const remove = useDeleteCardType();

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync(name);
      setName("");
      toast.success("تمت إضافة نوع البطاقة");
    } catch {
      toast.error("فشل الإضافة");
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <CreditCard className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-foreground">أنواع البطاقات</h2>
      </div>
      <div className="flex gap-2 mb-4">
        <Input placeholder="اسم نوع البطاقة" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <Button onClick={handleAdd} disabled={create.isPending || !name.trim()} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4" /> إضافة
        </Button>
      </div>
      {isLoading ? <p className="text-muted-foreground text-sm">جارٍ التحميل...</p> : items?.length === 0 ? <p className="text-muted-foreground text-sm">لا توجد أنواع بعد</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>الاسم</TableHead><TableHead className="w-20">حذف</TableHead></TableRow></TableHeader>
          <TableBody>
            {items?.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-medium">{i.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => remove.mutateAsync(i.id).then(() => toast.success("تم الحذف")).catch(() => toast.error("فشل الحذف"))} className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function DestructionReasonsSection() {
  const [name, setName] = useState("");
  const { data: items, isLoading } = useDestructionReasons();
  const create = useCreateDestructionReason();
  const remove = useDeleteDestructionReason();

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync(name);
      setName("");
      toast.success("تمت إضافة سبب الإتلاف");
    } catch {
      toast.error("فشل الإضافة");
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-foreground">أسباب الإتلاف</h2>
      </div>
      <div className="flex gap-2 mb-4">
        <Input placeholder="سبب الإتلاف" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <Button onClick={handleAdd} disabled={create.isPending || !name.trim()} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4" /> إضافة
        </Button>
      </div>
      {isLoading ? <p className="text-muted-foreground text-sm">جارٍ التحميل...</p> : items?.length === 0 ? <p className="text-muted-foreground text-sm">لا توجد أسباب بعد</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>السبب</TableHead><TableHead className="w-20">حذف</TableHead></TableRow></TableHeader>
          <TableBody>
            {items?.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-medium">{i.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => remove.mutateAsync(i.id).then(() => toast.success("تم الحذف")).catch(() => toast.error("فشل الحذف"))} className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground mb-6">الإعدادات</h1>
        <div className="space-y-6">
          <DepartmentsSection />
          <JobTitlesSection />
          <NationalitiesSection />
          <CardTypesSection />
          <DestructionReasonsSection />
        </div>
      </div>
    </DashboardLayout>
  );
}

function NationalitiesSection() {
  const [name, setName] = useState("");
  const { data: items, isLoading } = useNationalities();
  const create = useCreateNationality();
  const remove = useDeleteNationality();

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await create.mutateAsync(name);
      setName("");
      toast.success("تمت إضافة الجنسية");
    } catch {
      toast.error("فشل الإضافة (قد تكون موجودة مسبقاً)");
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-foreground">الجنسيات</h2>
      </div>
      <div className="flex gap-2 mb-4">
        <Input placeholder="اسم الجنسية" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <Button onClick={handleAdd} disabled={create.isPending || !name.trim()} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4" /> إضافة
        </Button>
      </div>
      {isLoading ? <p className="text-muted-foreground text-sm">جارٍ التحميل...</p> : items?.length === 0 ? <p className="text-muted-foreground text-sm">لا توجد جنسيات بعد</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>الجنسية</TableHead><TableHead className="w-20">حذف</TableHead></TableRow></TableHeader>
          <TableBody>
            {items?.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-medium">{i.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => remove.mutateAsync(i.id).then(() => toast.success("تم الحذف")).catch(() => toast.error("فشل الحذف"))} className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
