import { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useEmployees } from "@/hooks/useEmployees";
import { useDepartments, useJobTitles, useNationalities } from "@/hooks/useSettings";
import { Badge } from "@/components/ui/badge";
import {
  UserX, CreditCard, FileDown, AlertTriangle, XCircle,
  BarChart3, CheckCircle, CalendarIcon, Filter, FileText, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/api";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

function useAllCards() {
  return useQuery({
    queryKey: ["all-employee-cards"],
    queryFn: async () => {
      const { data } = await api.get("/employee-cards");
      return data.data.map((c: any) => ({
        ...c,
        card_types: { name: c.cardType?.name },
        destruction_reasons: { name: c.destructionReason?.name },
        employees: {
          name: c.employee?.name,
          employee_number: c.employee?.employeeNumber,
          department: c.employee?.department,
          job_title: c.employee?.jobTitle,
          nationality: c.employee?.nationality
        },
        issue_date: c.issueDate,
        expiry_date: c.expiryDate,
        is_destroyed: c.isDestroyed,
        destruction_date: c.destructionDate,
        issue_type: c.issueType,
      })).sort((a: any, b: any) => new Date(b.issue_date || 0).getTime() - new Date(a.issue_date || 0).getTime());
    },
  });
}

interface DateRange { from: Date | undefined; to: Date | undefined; }

const fmtDate = (d: string | Date | undefined | null) => {
  if (!d) return "—";
  try { return format(new Date(d), "dd/MM/yyyy"); } catch { return "—"; }
};

function printHTML(html: string) {
  const win = window.open("", "_blank");
  if (!win) { alert("الرجاء السماح بالنوافذ المنبثقة لتصدير PDF"); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 600);
}

const printStyles = `
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Cairo',sans-serif;direction:rtl;padding:24px;color:#1a2a3a;font-size:12px}
    .page-header{background:#1c375a;color:#fff;padding:16px 20px;border-radius:8px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center}
    .page-header h1{font-size:17px;font-weight:700}
    .page-header p{font-size:10px;opacity:.8;margin-top:3px}
    .page-header .stamp{font-size:10px;opacity:.7;white-space:nowrap}
    .filters-bar{background:#f0f5fc;border-radius:6px;padding:8px 12px;margin-bottom:14px;font-size:10px;color:#1c375a}
    .stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
    .stat-box{background:#f0f5fc;border-radius:6px;padding:10px;text-align:center}
    .stat-box .num{font-size:22px;font-weight:700;color:#1c375a}
    .stat-box .lbl{font-size:9px;color:#64748b;margin-top:2px}
    .section{margin-bottom:22px}
    .section-title{font-size:13px;font-weight:700;color:#1c375a;margin-bottom:8px;padding-bottom:4px;border-bottom:2px solid #1c375a}
    table{width:100%;border-collapse:collapse}
    th{background:#1c375a;color:#fff;padding:9px 10px;text-align:center;font-size:11px;font-weight:600}
    td{padding:7px 10px;text-align:center;border-bottom:1px solid #e2e8f0;font-size:11px}
    tr:nth-child(even) td{background:#f5f8fc}
    .badge-red{background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:20px;font-size:10px}
    .badge-green{background:#dcfce7;color:#166534;padding:2px 8px;border-radius:20px;font-size:10px}
    .badge-yellow{background:#fef9c3;color:#854d0e;padding:2px 8px;border-radius:20px;font-size:10px}
    .badge-gray{background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:20px;font-size:10px}
    .footer{margin-top:24px;text-align:center;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:10px}
    @media print{body{padding:10px}@page{margin:15mm}}
  </style>
`;

function buildCardRows(data: any[], now: Date) {
  return data.map((c: any) => {
    const isDestroyed = c.is_destroyed;
    const isExpired = c.expiry_date && new Date(c.expiry_date) < now;
    const statusBadge = isDestroyed
      ? `<span class="badge-gray">متلفة</span>`
      : isExpired
        ? `<span class="badge-red">منتهية</span>`
        : `<span class="badge-green">سارية</span>`;
    const issueLabel = c.issue_type === "new" ? "جديد" : c.issue_type === "renewal" ? "تجديد" : "بدل فاقد";
    return `<tr>
      <td>${c.employees?.name || "—"}</td>
      <td>${c.employees?.employee_number || "—"}</td>
      <td>${c.employees?.department || "—"}</td>
      <td>${c.card_types?.name || "—"}</td>
      <td>${issueLabel}</td>
      <td>${fmtDate(c.issue_date)}</td>
      <td>${fmtDate(c.expiry_date)}</td>
      <td>${statusBadge}</td>
    </tr>`;
  }).join("");
}

const cardTableHeaders = `<tr>
  <th>اسم الموظف</th><th>الرقم الوظيفي</th><th>الإدارة</th>
  <th>نوع البطاقة</th><th>نوع الإصدار</th>
  <th>تاريخ الإصدار</th><th>تاريخ الانتهاء</th><th>الحالة</th>
</tr>`;

// ─── Date Range Picker (no restrictions on date selection) ──────────────────
function DateRangePicker({
  value, onChange, label: labelProp
}: {
  value: DateRange;
  onChange: (r: DateRange) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const label = value.from && value.to
    ? `${fmtDate(value.from)} — ${fmtDate(value.to)}`
    : value.from ? `من ${fmtDate(value.from)}` : (labelProp || "تحديد نطاق تاريخ");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={cn("gap-2 text-sm h-9", (!value.from && !value.to) && "text-muted-foreground")}>
          <CalendarIcon className="w-4 h-4" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar
          mode="range"
          selected={{ from: value.from, to: value.to }}
          onSelect={(r) => onChange({ from: r?.from, to: r?.to })}
          numberOfMonths={2}
          className="p-3 pointer-events-auto"
        // No disabled prop — all dates are selectable freely
        />
        <div className="flex justify-end gap-2 p-3 border-t border-border">
          <Button size="sm" variant="ghost" onClick={() => { onChange({ from: undefined, to: undefined }); setOpen(false); }}>
            مسح
          </Button>
          <Button size="sm" onClick={() => setOpen(false)}>تطبيق</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── Filter Select ─────────────────────────────────────────────────────────
function FilterSelect({
  value, onChange, options, placeholder
}: {
  value: string; onChange: (v: string) => void;
  options: string[]; placeholder: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 text-sm min-w-[140px]">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">الكل</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ─── Filters Panel Component ───────────────────────────────────────────────
function FiltersPanel({
  title,
  children,
  activeCount,
  onClear,
  onPrint,
  printLabel,
}: {
  title: string;
  children: React.ReactNode;
  activeCount: number;
  onClear: () => void;
  onPrint?: () => void;
  printLabel?: string;
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
        <Filter className="w-4 h-4 text-accent" />
        <span>{title}</span>
        {activeCount > 0 && (
          <Badge variant="secondary" className="text-xs">{activeCount}</Badge>
        )}
        {activeCount > 0 && (
          <button onClick={onClear} className="mr-auto text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
            <X className="w-3 h-3" /> مسح الفلاتر
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {children}
      </div>
      {onPrint && (
        <div className="mt-3 pt-3 border-t border-border flex justify-end">
          <Button size="sm" onClick={onPrint} className="gap-2">
            <FileDown className="w-4 h-4" />
            {printLabel || "طباعة التقرير"}
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const { data: employees = [] } = useEmployees();
  const { data: cards = [] } = useAllCards();
  const { data: deptList = [] } = useDepartments();
  const { data: jobList = [] } = useJobTitles();
  const { data: natList = [] } = useNationalities();

  // ── Employee-only filters (independent) ──
  const [empDateRange, setEmpDateRange] = useState<DateRange>({ from: undefined, to: undefined });
  const [empFilterDept, setEmpFilterDept] = useState("all");
  const [empFilterJob, setEmpFilterJob] = useState("all");
  const [empFilterNat, setEmpFilterNat] = useState("all");

  // ── Employee Status Report filters (separate) ──
  const [statusReportDept, setStatusReportDept] = useState("all");
  const [statusReportJob, setStatusReportJob] = useState("all");
  const [statusReportNat, setStatusReportNat] = useState("all");
  const [statusReportStatus, setStatusReportStatus] = useState("all");

  // ── Card-only filters (independent) ──
  const [cardIssueDateRange, setCardIssueDateRange] = useState<DateRange>({ from: undefined, to: undefined });
  const [cardExpiryDateRange, setCardExpiryDateRange] = useState<DateRange>({ from: undefined, to: undefined });
  const [cardFilterDept, setCardFilterDept] = useState("all");
  const [cardFilterJob, setCardFilterJob] = useState("all");
  const [cardFilterNat, setCardFilterNat] = useState("all");
  const [cardFilterIssueType, setCardFilterIssueType] = useState("all");
  const [cardFilterStatus, setCardFilterStatus] = useState("all");

  const now = new Date();
  const in30 = new Date(); in30.setDate(in30.getDate() + 30);

  // ── Filtered employees ──
  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (empDateRange.from || empDateRange.to) {
        const d = new Date(e.created_at);
        if (empDateRange.from && d < empDateRange.from) return false;
        if (empDateRange.to) {
          const toEnd = new Date(empDateRange.to);
          toEnd.setHours(23, 59, 59, 999);
          if (d > toEnd) return false;
        }
      }
      if (empFilterDept !== "all" && e.department !== empFilterDept) return false;
      if (empFilterJob !== "all" && e.job_title !== empFilterJob) return false;
      if (empFilterNat !== "all" && e.nationality !== empFilterNat) return false;
      return true;
    });
  }, [employees, empDateRange, empFilterDept, empFilterJob, empFilterNat]);

  // ── Filtered employees for status report (separate) ──
  const filteredStatusEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (statusReportDept !== "all" && e.department !== statusReportDept) return false;
      if (statusReportJob !== "all" && e.job_title !== statusReportJob) return false;
      if (statusReportNat !== "all" && e.nationality !== statusReportNat) return false;
      if (statusReportStatus !== "all" && e.status !== statusReportStatus) return false;
      return true;
    });
  }, [employees, statusReportDept, statusReportJob, statusReportNat, statusReportStatus]);

  // ── Filtered cards (fully independent from employee filters) ──
  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      // Issue date filter — no restrictions, any past or future date
      if (cardIssueDateRange.from || cardIssueDateRange.to) {
        if (!c.issue_date) return false;
        const d = new Date(c.issue_date);
        if (cardIssueDateRange.from && d < cardIssueDateRange.from) return false;
        if (cardIssueDateRange.to) {
          const toEnd = new Date(cardIssueDateRange.to);
          toEnd.setHours(23, 59, 59, 999);
          if (d > toEnd) return false;
        }
      }
      // Expiry date filter — no restrictions
      if (cardExpiryDateRange.from || cardExpiryDateRange.to) {
        if (!c.expiry_date) return false;
        const d = new Date(c.expiry_date);
        if (cardExpiryDateRange.from && d < cardExpiryDateRange.from) return false;
        if (cardExpiryDateRange.to) {
          const toEnd = new Date(cardExpiryDateRange.to);
          toEnd.setHours(23, 59, 59, 999);
          if (d > toEnd) return false;
        }
      }
      if (cardFilterDept !== "all" && c.employees?.department !== cardFilterDept) return false;
      if (cardFilterJob !== "all" && c.employees?.job_title !== cardFilterJob) return false;
      if (cardFilterNat !== "all" && c.employees?.nationality !== cardFilterNat) return false;
      if (cardFilterIssueType !== "all" && c.issue_type !== cardFilterIssueType) return false;
      // Card status filter
      if (cardFilterStatus === "active") {
        if (c.is_destroyed || (c.expiry_date && new Date(c.expiry_date) < now)) return false;
      } else if (cardFilterStatus === "expired") {
        if (!c.expiry_date || new Date(c.expiry_date) >= now || c.is_destroyed) return false;
      } else if (cardFilterStatus === "destroyed") {
        if (!c.is_destroyed) return false;
      }
      return true;
    });
  }, [cards, cardIssueDateRange, cardExpiryDateRange, cardFilterDept, cardFilterJob, cardFilterNat, cardFilterIssueType, cardFilterStatus]);

  const cardStats = useMemo(() => {
    const expiredCards = filteredCards.filter(c => c.expiry_date && new Date(c.expiry_date) < now && !c.is_destroyed);
    const soonCards = filteredCards.filter(c => c.expiry_date && new Date(c.expiry_date) >= now && new Date(c.expiry_date) <= in30 && !c.is_destroyed);
    const destroyedCards = filteredCards.filter(c => c.is_destroyed);
    const activeCards = filteredCards.filter(c => !c.is_destroyed && (!c.expiry_date || new Date(c.expiry_date) >= now));
    return {
      expiredCards, soonCards, destroyedCards, activeCards,
      newCount: filteredCards.filter(c => c.issue_type === "new").length,
      renewalCount: filteredCards.filter(c => c.issue_type === "renewal").length,
      replacementCount: filteredCards.filter(c => c.issue_type === "replacement").length,
    };
  }, [filteredCards]);



  // ── Active filter counts ──
  const empActiveCount = [
    empDateRange.from || empDateRange.to,
    empFilterDept !== "all",
    empFilterJob !== "all",
    empFilterNat !== "all",
  ].filter(Boolean).length;

  const statusActiveCount = [
    statusReportDept !== "all",
    statusReportJob !== "all",
    statusReportNat !== "all",
    statusReportStatus !== "all",
  ].filter(Boolean).length;

  const cardActiveCount = [
    cardIssueDateRange.from || cardIssueDateRange.to,
    cardExpiryDateRange.from || cardExpiryDateRange.to,
    cardFilterDept !== "all",
    cardFilterJob !== "all",
    cardFilterNat !== "all",
    cardFilterIssueType !== "all",
    cardFilterStatus !== "all",
  ].filter(Boolean).length;

  const clearEmpFilters = () => {
    setEmpDateRange({ from: undefined, to: undefined });
    setEmpFilterDept("all"); setEmpFilterJob("all"); setEmpFilterNat("all");
  };

  const clearStatusFilters = () => {
    setStatusReportDept("all"); setStatusReportJob("all");
    setStatusReportNat("all"); setStatusReportStatus("all");
  };

  const clearCardFilters = () => {
    setCardIssueDateRange({ from: undefined, to: undefined });
    setCardExpiryDateRange({ from: undefined, to: undefined });
    setCardFilterDept("all"); setCardFilterJob("all"); setCardFilterNat("all");
    setCardFilterIssueType("all"); setCardFilterStatus("all");
  };

  // ── Lists ──
  const depts = deptList.map(d => d.name);
  const jobs = jobList.map(j => j.name);
  const nats = natList.map(n => n.name);

  const printDate = fmtDate(new Date());

  // ── Build filter summary text for PDF ──
  const buildCardFiltersText = () => {
    const parts: string[] = [];
    if (cardIssueDateRange.from || cardIssueDateRange.to)
      parts.push(`تاريخ الإصدار: ${cardIssueDateRange.from ? fmtDate(cardIssueDateRange.from) : "—"} — ${cardIssueDateRange.to ? fmtDate(cardIssueDateRange.to) : "—"}`);
    if (cardExpiryDateRange.from || cardExpiryDateRange.to)
      parts.push(`تاريخ الانتهاء: ${cardExpiryDateRange.from ? fmtDate(cardExpiryDateRange.from) : "—"} — ${cardExpiryDateRange.to ? fmtDate(cardExpiryDateRange.to) : "—"}`);
    if (cardFilterDept !== "all") parts.push(`الإدارة: ${cardFilterDept}`);
    if (cardFilterJob !== "all") parts.push(`الوظيفة: ${cardFilterJob}`);
    if (cardFilterNat !== "all") parts.push(`الجنسية: ${cardFilterNat}`);
    if (cardFilterIssueType !== "all") parts.push(`نوع الإصدار: ${cardFilterIssueType === "new" ? "جديد" : cardFilterIssueType === "renewal" ? "تجديد" : "بدل فاقد"}`);
    return parts.length > 0 ? parts.join(" | ") : "جميع البيانات";
  };

  const buildEmpFiltersText = () => {
    const parts: string[] = [];
    if (empDateRange.from || empDateRange.to)
      parts.push(`تاريخ التسجيل: ${empDateRange.from ? fmtDate(empDateRange.from) : "—"} — ${empDateRange.to ? fmtDate(empDateRange.to) : "—"}`);
    if (empFilterDept !== "all") parts.push(`الإدارة: ${empFilterDept}`);
    if (empFilterJob !== "all") parts.push(`الوظيفة: ${empFilterJob}`);
    if (empFilterNat !== "all") parts.push(`الجنسية: ${empFilterNat}`);
    return parts.length > 0 ? parts.join(" | ") : "جميع البيانات";
  };

  const buildStatusFiltersText = () => {
    const parts: string[] = [];
    if (statusReportDept !== "all") parts.push(`الإدارة: ${statusReportDept}`);
    if (statusReportJob !== "all") parts.push(`الوظيفة: ${statusReportJob}`);
    if (statusReportNat !== "all") parts.push(`الجنسية: ${statusReportNat}`);
    if (statusReportStatus !== "all") parts.push(`الحالة: ${statusReportStatus === "active" ? "نشط" : "موقوف"}`);
    return parts.length > 0 ? parts.join(" | ") : "جميع البيانات";
  };

  // ── Exports ──
  const exportCardsPDF = (data: any[], title: string) => {
    const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${title}</title>${printStyles}</head><body>
      <div class="page-header">
        <div><h1>${title}</h1><p>الإجمالي: ${data.length} سجل</p></div>
        <div class="stamp">تاريخ الطباعة: ${printDate}</div>
      </div>
      <div class="filters-bar">${buildCardFiltersText()}</div>
      <table><thead>${cardTableHeaders}</thead><tbody>${buildCardRows(data, now)}</tbody></table>
      <div class="footer">نظام إدارة بطاقات الموظفين</div>
    </body></html>`;
    printHTML(html);
  };

  const exportSuspendedPDF = () => {
    const rows = filteredEmployees.map((e: any) => `<tr>
      <td>${e.name}</td><td>${e.employee_number || "—"}</td>
      <td>${e.department || "—"}</td><td>${e.job_title || "—"}</td>
      <td>${e.nationality || "—"}</td><td><span class="${e.status === "suspended" ? "badge-red" : "badge-green"}">${e.status === "suspended" ? "موقوف" : "نشط"}</span></td>
    </tr>`).join("");
    const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>تقرير الموظفين</title>${printStyles}</head><body>
      <div class="page-header">
        <div><h1>تقرير الموظفين</h1><p>الإجمالي: ${filteredEmployees.length} موظف</p></div>
        <div class="stamp">تاريخ الطباعة: ${printDate}</div>
      </div>
      <div class="filters-bar">${buildEmpFiltersText()}</div>
      <table><thead><tr><th>اسم الموظف</th><th>الرقم الوظيفي</th><th>الإدارة</th><th>المسمى الوظيفي</th><th>الجنسية</th><th>الحالة</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="footer">نظام إدارة بطاقات الموظفين</div>
    </body></html>`;
    printHTML(html);
  };

  const exportStatusReportPDF = () => {
    const activeEmps = filteredStatusEmployees.filter(e => e.status === "active");
    const suspendedEmps = filteredStatusEmployees.filter(e => e.status === "suspended");
    const buildRows = (list: any[], badgeClass: string, label: string) =>
      list.map((e: any) => `<tr>
        <td>${e.name}</td><td>${e.employee_number || "—"}</td>
        <td>${e.department || "—"}</td><td>${e.job_title || "—"}</td>
        <td>${e.nationality || "—"}</td><td><span class="${badgeClass}">${label}</span></td>
      </tr>`).join("");
    const statBoxes = [
      { num: filteredStatusEmployees.length, lbl: "إجمالي الموظفين" },
      { num: activeEmps.length, lbl: "موظفون نشطون" },
      { num: suspendedEmps.length, lbl: "موظفون موقوفون" },
    ].map(s => `<div class="stat-box"><div class="num">${s.num}</div><div class="lbl">${s.lbl}</div></div>`).join("");
    const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>تقرير حالة الموظفين</title>${printStyles}</head><body>
      <div class="page-header">
        <div><h1>تقرير حالة الموظفين</h1></div>
        <div class="stamp">تاريخ الطباعة: ${printDate}</div>
      </div>
      <div class="filters-bar">${buildStatusFiltersText()}</div>
      <div class="stats-row">${statBoxes}</div>
      <table><thead><tr><th>اسم الموظف</th><th>الرقم الوظيفي</th><th>الإدارة</th><th>المسمى الوظيفي</th><th>الجنسية</th><th>الحالة</th></tr></thead>
      <tbody>${buildRows(activeEmps, "badge-green", "نشط")}${buildRows(suspendedEmps, "badge-red", "موقوف")}</tbody></table>
      <div class="footer">نظام إدارة بطاقات الموظفين</div>
    </body></html>`;
    printHTML(html);
  };

  const exportFullPDF = () => {
    const statBoxes = [
      { num: filteredCards.length, lbl: "إجمالي البطاقات" },
      { num: cardStats.activeCards.length, lbl: "بطاقات سارية" },
      { num: cardStats.expiredCards.length, lbl: "بطاقات منتهية" },
      { num: cardStats.destroyedCards.length, lbl: "بطاقات متلفة" },
    ].map(s => `<div class="stat-box"><div class="num">${s.num}</div><div class="lbl">${s.lbl}</div></div>`).join("");

    const issuedSection = filteredCards.length > 0 ? `
      <div class="section">
        <div class="section-title">البطاقات المُصدَرة (${filteredCards.length})</div>
        <table><thead>${cardTableHeaders}</thead><tbody>${buildCardRows(filteredCards, now)}</tbody></table>
      </div>` : "";

    const destroyedSection = cardStats.destroyedCards.length > 0 ? `
      <div class="section">
        <div class="section-title">البطاقات المتلفة (${cardStats.destroyedCards.length})</div>
        <table><thead><tr><th>اسم الموظف</th><th>الرقم الوظيفي</th><th>الإدارة</th><th>نوع البطاقة</th><th>سبب التلف</th><th>تاريخ التلف</th></tr></thead>
        <tbody>${cardStats.destroyedCards.map((c: any) => `<tr>
          <td>${c.employees?.name || "—"}</td><td>${c.employees?.employee_number || "—"}</td>
          <td>${c.employees?.department || "—"}</td><td>${c.card_types?.name || "—"}</td>
          <td>${c.destruction_reasons?.name || "—"}</td><td>${fmtDate(c.destruction_date)}</td>
        </tr>`).join("")}</tbody></table>
      </div>` : "";


    const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>التقرير الشامل</title>${printStyles}</head><body>
      <div class="page-header">
        <div><h1>التقرير الشامل — نظام إدارة بطاقات الموظفين</h1></div>
        <div class="stamp">تاريخ الطباعة: ${printDate}</div>
      </div>
      <div class="filters-bar">فلاتر البطاقات: ${buildCardFiltersText()}</div>
      <div class="stats-row">${statBoxes}</div>
      ${issuedSection}${destroyedSection}
      <div class="footer">نظام إدارة بطاقات الموظفين — تقرير آلي</div>
    </body></html>`;
    printHTML(html);
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">التقارير</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {(empActiveCount + cardActiveCount) > 0
                ? `${empActiveCount + cardActiveCount} فلتر نشط`
                : "عرض جميع البيانات"}
            </p>
          </div>
          <Button onClick={exportFullPDF} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 self-start sm:self-auto">
            <FileText className="w-4 h-4" />
            تقرير شامل PDF
          </Button>
        </div>

        {/* ─── Card Filters Panel ─────────────────────────────────────── */}
        <FiltersPanel
          title="فلاتر البطاقات"
          activeCount={cardActiveCount}
          onClear={clearCardFilters}
          onPrint={exportFullPDF}
          printLabel="طباعة تقرير البطاقات"
        >
          <DateRangePicker
            value={cardIssueDateRange}
            onChange={setCardIssueDateRange}
            label="تاريخ الإصدار"
          />
          <DateRangePicker
            value={cardExpiryDateRange}
            onChange={setCardExpiryDateRange}
            label="تاريخ الانتهاء"
          />
          <FilterSelect value={cardFilterDept} onChange={setCardFilterDept} options={depts} placeholder="الإدارة" />
          <FilterSelect value={cardFilterJob} onChange={setCardFilterJob} options={jobs} placeholder="الوظيفة" />
          <FilterSelect value={cardFilterNat} onChange={setCardFilterNat} options={nats} placeholder="الجنسية" />
          <Select value={cardFilterIssueType} onValueChange={setCardFilterIssueType}>
            <SelectTrigger className="h-9 text-sm min-w-[130px]">
              <SelectValue placeholder="نوع الإصدار" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأنواع</SelectItem>
              <SelectItem value="new">جديد</SelectItem>
              <SelectItem value="renewal">تجديد</SelectItem>
              <SelectItem value="replacement">بدل فاقد</SelectItem>
            </SelectContent>
          </Select>
          <Select value={cardFilterStatus} onValueChange={setCardFilterStatus}>
            <SelectTrigger className="h-9 text-sm min-w-[130px]">
              <SelectValue placeholder="حالة البطاقة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الحالات</SelectItem>
              <SelectItem value="active">سارية</SelectItem>
              <SelectItem value="expired">منتهية</SelectItem>
              <SelectItem value="destroyed">متلفة</SelectItem>
            </SelectContent>
          </Select>
        </FiltersPanel>

        {/* ─── Employee Filters Panel ─────────────────────────────────── */}
        <FiltersPanel
          title="فلاتر الموظفين"
          activeCount={empActiveCount}
          onClear={clearEmpFilters}
          onPrint={exportSuspendedPDF}
          printLabel="طباعة تقرير الموظفين"
        >
          <DateRangePicker value={empDateRange} onChange={setEmpDateRange} label="تاريخ التسجيل" />
          <FilterSelect value={empFilterDept} onChange={setEmpFilterDept} options={depts} placeholder="الإدارة" />
          <FilterSelect value={empFilterJob} onChange={setEmpFilterJob} options={jobs} placeholder="الوظيفة" />
          <FilterSelect value={empFilterNat} onChange={setEmpFilterNat} options={nats} placeholder="الجنسية" />
        </FiltersPanel>

        {/* ─── Card Stats ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: <BarChart3 className="w-5 h-5" />, value: filteredCards.length, label: "إجمالي البطاقات", cls: "text-accent" },
            { icon: <CheckCircle className="w-5 h-5" />, value: cardStats.activeCards.length, label: "سارية", cls: "text-success" },
            { icon: <AlertTriangle className="w-5 h-5" />, value: cardStats.expiredCards.length, label: "منتهية", cls: "text-destructive" },
            { icon: <XCircle className="w-5 h-5" />, value: cardStats.destroyedCards.length, label: "متلفة", cls: "text-muted-foreground" },
          ].map((s, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-4 text-center shadow-sm">
              <div className={cn("flex justify-center mb-1", s.cls)}>{s.icon}</div>
              <p className={cn("text-2xl font-bold", s.cls)}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Issue type breakdown */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-foreground">إحصائيات الإصدار</h2>
            <span className="text-xs text-muted-foreground mr-auto">
              {cardIssueDateRange.from || cardIssueDateRange.to
                ? `${cardIssueDateRange.from ? fmtDate(cardIssueDateRange.from) : "—"} — ${cardIssueDateRange.to ? fmtDate(cardIssueDateRange.to) : "—"}`
                : "جميع الفترات"}
              {cardFilterDept !== "all" ? ` | ${cardFilterDept}` : ""}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: "إصدار جديد", value: cardStats.newCount, cls: "bg-accent/10 text-accent" },
              { label: "تجديد", value: cardStats.renewalCount, cls: "bg-primary/10 text-primary" },
              { label: "بدل فاقد", value: cardStats.replacementCount, cls: "bg-warning/10 text-warning" },
            ].map((s, i) => (
              <div key={i} className={cn("p-4 rounded-xl", s.cls)}>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs mt-1 opacity-80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Expired Cards */}
        <ReportSection
          icon={<AlertTriangle className="w-5 h-5 text-destructive" />}
          title="البطاقات المنتهية"
          count={cardStats.expiredCards.length}
          emptyMsg="لا توجد بطاقات منتهية في النطاق المحدد"
        >
          {cardStats.expiredCards.map((c: any) => <CardRow key={c.id} card={c} now={now} />)}
        </ReportSection>

        {/* Soon to Expire */}
        {cardStats.soonCards.length > 0 && (
          <ReportSection
            icon={<CreditCard className="w-5 h-5 text-warning" />}
            title="بطاقات تنتهي خلال 30 يوم"
            count={cardStats.soonCards.length}
          >
            {cardStats.soonCards.map((c: any) => <CardRow key={c.id} card={c} now={now} />)}
          </ReportSection>
        )}

        {/* Destroyed Cards */}
        <ReportSection
          icon={<XCircle className="w-5 h-5 text-muted-foreground" />}
          title="البطاقات المتلفة"
          count={cardStats.destroyedCards.length}
          emptyMsg="لا توجد بطاقات متلفة في النطاق المحدد"
        >
          {cardStats.destroyedCards.map((c: any) => (
            <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
              <div>
                <p className="text-sm font-medium text-foreground">{c.employees?.name}</p>
                <p className="text-xs text-muted-foreground">{c.employees?.department || "—"} — {c.card_types?.name} — سبب التلف: {c.destruction_reasons?.name || "—"}</p>
              </div>
              <span className="text-xs text-muted-foreground">{fmtDate(c.destruction_date)}</span>
            </div>
          ))}
        </ReportSection>

        {/* ─── Employee Status Report (separate panel) ──────────────── */}
        <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <UserX className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold text-foreground">تقرير حالة الموظفين</span>
            {statusActiveCount > 0 && (
              <Badge variant="secondary" className="text-xs">{statusActiveCount}</Badge>
            )}
            {statusActiveCount > 0 && (
              <button onClick={clearStatusFilters} className="mr-auto text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
                <X className="w-3 h-3" /> مسح الفلاتر
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <FilterSelect value={statusReportDept} onChange={setStatusReportDept} options={depts} placeholder="الإدارة" />
            <FilterSelect value={statusReportJob} onChange={setStatusReportJob} options={jobs} placeholder="الوظيفة" />
            <FilterSelect value={statusReportNat} onChange={setStatusReportNat} options={nats} placeholder="الجنسية" />
            <Select value={statusReportStatus} onValueChange={setStatusReportStatus}>
              <SelectTrigger className="h-9 text-sm min-w-[120px]">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="suspended">موقوف</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: "إجمالي الموظفين", value: filteredStatusEmployees.length, cls: "text-foreground" },
              { label: "نشطون", value: filteredStatusEmployees.filter(e => e.status === "active").length, cls: "text-success" },
              { label: "موقوفون", value: filteredStatusEmployees.filter(e => e.status === "suspended").length, cls: "text-destructive" },
            ].map((s, i) => (
              <div key={i} className="bg-muted/40 rounded-lg p-3 text-center">
                <p className={cn("text-xl font-bold", s.cls)}>{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 mt-4 max-h-64 overflow-y-auto">
            {filteredStatusEmployees.length === 0
              ? <p className="text-sm text-muted-foreground text-center py-4">لا توجد بيانات</p>
              : filteredStatusEmployees.map((emp) => (
                <div key={emp.id} className={cn("flex items-center justify-between p-3 rounded-lg", emp.status === "suspended" ? "bg-destructive/5" : "bg-success/5")}>
                  <div>
                    <p className="text-sm font-medium text-foreground">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.job_title || "—"} | {emp.department || "—"} | {emp.nationality || "—"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-muted-foreground font-mono" dir="ltr">{emp.employee_number || "—"}</span>
                    <Badge className={emp.status === "suspended" ? "bg-destructive/10 text-destructive text-[10px]" : "bg-success/10 text-success text-[10px]"}>
                      {emp.status === "suspended" ? "موقوف" : "نشط"}
                    </Badge>
                  </div>
                </div>
              ))
            }
          </div>
          <div className="mt-3 pt-3 border-t border-border flex justify-end">
            <Button size="sm" onClick={exportStatusReportPDF} className="gap-2">
              <FileDown className="w-4 h-4" />
              طباعة تقرير الحالة
            </Button>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

function ReportSection({
  icon, title, count, children, emptyMsg,
}: {
  icon: React.ReactNode; title: string; count: number;
  children?: React.ReactNode; emptyMsg?: string;
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <Badge variant="secondary">{count}</Badge>
      </div>
      {count === 0
        ? <p className="text-sm text-muted-foreground text-center py-6">{emptyMsg || "لا توجد بيانات"}</p>
        : <div className="space-y-2">{children}</div>
      }
    </div>
  );
}

function CardRow({ card: c, now }: { card: any; now: Date }) {
  const isExpired = c.expiry_date && new Date(c.expiry_date) < now;
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
      <div>
        <p className="text-sm font-medium text-foreground">{c.employees?.name}</p>
        <p className="text-xs text-muted-foreground">
          {c.card_types?.name} — {c.employees?.department || "—"} |{" "}
          {c.issue_type === "new" ? "جديد" : c.issue_type === "renewal" ? "تجديد" : "بدل فاقد"}
        </p>
      </div>
      <div className="text-left">
        <span className={cn("text-xs font-medium block", isExpired ? "text-destructive" : "text-warning")}>
          {fmtDate(c.expiry_date)}
        </span>
        <span className="text-xs text-muted-foreground">إصدار: {fmtDate(c.issue_date)}</span>
      </div>
    </div>
  );
}
