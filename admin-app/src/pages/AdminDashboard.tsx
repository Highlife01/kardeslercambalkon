import React, { useState, useEffect, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  Search,
  Mail,
  Phone,
  MessageCircle,
  Trash2,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Inbox,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Save,
  PlusCircle,
  Calendar,
  Tag,
  LayoutDashboard,
  Kanban,
  Calculator,
  BookOpen,
  Settings,
  TrendingUp,
  MapPin,
  Wrench,
  Printer,
  Send,
  Ruler,
  Layers,
  CheckCheck,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Menu,
  X,
  Pencil,
  AlertTriangle,
  Download,
  RotateCcw,
  Building2,
  Award,
  DollarSign,
  Globe,
  Wallet,
  Receipt,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  MousePointerClick,
  Activity,
  Smartphone,
  Monitor,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/Logo";
import {
  IdealMessage,
  MessageStatus,
  MessagePriority,
  SystemPriceItem,
  SupplierTransaction,
  SupplierCategory,
  B2BPartner,
  B2BTier,
  CurrencyCode,
  CURRENCY_CONFIG,
  convertFromTRY,
  DEFAULT_SYSTEM_PRICES,
  getSystemPrices,
  fetchSystemPricesFromCloud,
  saveSystemPrices,
  getSupplierTransactions,
  fetchSupplierTransactionsFromCloud,
  saveSupplierTransactions,
  getB2BPartners,
  fetchB2BPartnersFromCloud,
  saveB2BPartners,
  fetchB2BApplicationsFromCloud,
  deleteB2BApplication,
  clearProtectedStoreMemory,
  type B2BApplicationRecord,
  fetchContactMessages,
  updateContactMessage,
  upsertContactMessage,
  deleteContactMessage,
  submitContactMessage,
  getCloudSyncStatus,
  testCloudConnection,
} from "@/lib/messagesStore";
import {
  getVisitorAnalytics,
  syncVisitorAnalyticsFromCloud,
  resetCloudAnalytics,
  clearAnalyticsMemory,
  EMPTY_ANALYTICS,
  type VisitorAnalyticsSummary,
  type TelemetryEventType,
} from "@/lib/analyticsStore";
import {
  KCB_ADMIN_EMAIL,
  restoreFirebaseSession,
  signInWithGoogleAdmin,
  signInWithFirebasePassword,
  sendFirebasePasswordReset,
  clearFirebaseSession,
} from "@/lib/firebaseAuth";

const SUPER_ADMIN_EMAIL = KCB_ADMIN_EMAIL;

type DashboardTab =
  | "overview"
  | "telemetry"
  | "inbox"
  | "accounting"
  | "kanban"
  | "calculator"
  | "calendar"
  | "catalog"
  | "b2b"
  | "settings";

const STATUS_LABELS: Record<
  MessageStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  new: {
    label: "Yeni Talep",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    dotClass: "bg-sky-400",
  },
  read: {
    label: "İnceleniyor",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  discovery: {
    label: "Keşif Planlandı",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    dotClass: "bg-purple-400",
  },
  quoted: {
    label: "Teklif Verildi",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-400",
  },
  production: {
    label: "Üretim / Montajda",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-400",
  },
  completed: {
    label: "Tamamlandı",
    badgeClass: "bg-teal-500/15 text-teal-300 border-teal-500/30",
    dotClass: "bg-teal-400",
  },
  archived: {
    label: "Arşiv / İptal",
    badgeClass: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    dotClass: "bg-slate-400",
  },
};

const PRIORITY_LABELS: Record<
  MessagePriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: "Düşük",
    badgeClass: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  },
  normal: {
    label: "Normal",
    badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  high: {
    label: "Yüksek",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  urgent: {
    label: "VIP / Acil",
    badgeClass: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  },
};

const FIELD_TEAMS = [
  "Atanmadı",
  "Ekip 1 - Çukurova & Kenan Evren Keşif",
  "Ekip 2 - Katlanır & Isıcamlı Cam Balkon",
  "Ekip 3 - Sürgülü & Giyotin Montaj",
  "Ekip 4 - Kış Bahçesi & Alüminyum Doğrama",
  "Merkez Atölye - Üretim & Hazırlık",
];

const ADANA_DISTRICTS = [
  "Çukurova",
  "Seyhan",
  "Yüreğir",
  "Sarıçam",
  "Ceyhan",
  "Kozan",
  "Karaisalı",
  "İmamoğlu",
  "Karataş",
  "Yumurtalık",
  "Pozantı",
  "Feke",
  "Saimbeyli",
  "Tufanbeyli",
  "Aladağ",
  "Diğer",
];

const SYSTEM_OPTIONS = [
  "Katlanır Cam Balkon Sistemleri",
  "Isı Camlı Cam Balkon",
  "Sürgülü Cam Balkon Sistemleri",
  "Yapıştırmalı Plise Perde",
  "Kış Bahçesi Sistemleri",
  "Giyotin Cam Balkon Sistemleri",
  "Alüminyum Doğrama Sistemleri",
  "Alüminyum Korkuluk Sistemleri",
];

const SUPPLIER_CATEGORIES: SupplierCategory[] = [
  "Alüminyum Profil",
  "Temperli & Isıcam",
  "Motor & LED Otomasyon",
  "Aksesuar & EPDM Fitil",
  "Boya & Eloksal",
  "İşçilik & Saha Gideri",
];

const CHART_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
];

function formatPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `9${digits}`;
  if (digits.length === 10 && digits.startsWith("5")) return `90${digits}`;
  return digits || "905063538243";
}

function formatCurrency(val: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(val || 0);
}

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function escapeHtmlText(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const sanitizeCell = (cell: string | number) =>
    typeof cell === "number"
      ? String(cell)
      : `"${String(cell ?? "").replace(/"/g, '""')}"`;
  const csvContent =
    "\uFEFF" +
    [
      headers.join(";"),
      ...rows.map((r) => r.map(sanitizeCell).join(";")),
    ].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function mapSystemNameToCatalogId(systemType: string): string {
  const sysLower = (systemType || "").toLowerCase();
  if (sysLower.includes("ısıcam") || sysLower.includes("isicam") || sysLower.includes("ısı cam")) return "isi-camli-cam-balkon";
  if (sysLower.includes("sürgülü") || sysLower.includes("surgulu") || sysLower.includes("sürme") || sysLower.includes("surme")) return "surgulu-cam-balkon";
  if (sysLower.includes("plise") || sysLower.includes("perde")) return "yapistirmali-plise-perde";
  if (sysLower.includes("kış bahçesi") || sysLower.includes("kis bahcesi") || sysLower.includes("cam tavan")) return "kis-bahcesi";
  if (sysLower.includes("giyotin")) return "giyotin-cam-balkon";
  if (sysLower.includes("doğrama") || sysLower.includes("dograma")) return "aluminyum-dograma";
  if (sysLower.includes("korkuluk") || sysLower.includes("küpeşte") || sysLower.includes("kupeste")) return "aluminyum-korkuluk";
  return "katlanir-cam-balkon";
}

const VALID_TABS: DashboardTab[] = [
  "overview",
  "telemetry",
  "inbox",
  "accounting",
  "kanban",
  "calculator",
  "calendar",
  "catalog",
  "b2b",
  "settings",
];

const AdminDashboard: React.FC = () => {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSendingReset, setIsSendingReset] = useState<boolean>(false);
  const [telemetryFilter, setTelemetryFilter] = useState<TelemetryEventType | "all">("all");

  // Login form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [resetFeedback, setResetFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Active Navigation Tab & Left Sidebar Shell State (cukurovabartu-style)
  const initialUrlTab = searchParams.get("tab") as DashboardTab | null;
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    initialUrlTab && VALID_TABS.includes(initialUrlTab)
      ? initialUrlTab
      : "overview"
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [cloudStatus, setCloudStatus] = useState(() => getCloudSyncStatus());

  // Messages & CRM State
  const [messages, setMessages] = useState<IdealMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<MessageStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<MessagePriority | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Selected Message Editable CRM Fields
  const [nameDraft, setNameDraft] = useState("");
  const [phoneDraft, setPhoneDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [messageDraft, setMessageDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [districtDraft, setDistrictDraft] = useState("");
  const [systemTypeDraft, setSystemTypeDraft] = useState("");
  const [areaDraft, setAreaDraft] = useState<string>("0");
  const [quoteDraft, setQuoteDraft] = useState<string>("0");
  const [paidDraft, setPaidDraft] = useState<string>("0");
  const [paymentMethodDraft, setPaymentMethodDraft] = useState<string>("Havale / EFT");
  const [appointmentDraft, setAppointmentDraft] = useState("");
  const [teamDraft, setTeamDraft] = useState("Atanmadı");
  const [priorityDraft, setPriorityDraft] = useState<MessagePriority>("normal");
  const [isSavingCrm, setIsSavingCrm] = useState(false);

  // Supplier & Accounting State
  const [supplierTxs, setSupplierTxs] = useState<SupplierTransaction[]>(() =>
    getSupplierTransactions()
  );
  const [showNewSupplierModal, setShowNewSupplierModal] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [accountingSearch, setAccountingSearch] = useState("");
  const [newSupplierTx, setNewSupplierTx] = useState({
    supplierName: "Cam Tedarikçisi",
    category: "Temperli & Isıcam" as SupplierCategory,
    invoiceNo: "",
    description: "",
    totalAmount: "",
    paidAmount: "",
    paymentMethod: "Havale / EFT",
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  });

  // Global B2B Partners & Multi-Currency State
  const [b2bPartners, setB2bPartners] = useState<B2BPartner[]>(() =>
    getB2BPartners()
  );
  const [b2bApplications, setB2bApplications] = useState<B2BApplicationRecord[]>(
    []
  );
  const [processingAppId, setProcessingAppId] = useState<string | null>(null);
  const [showNewB2BModal, setShowNewB2BModal] = useState(false);
  const [editingB2BId, setEditingB2BId] = useState<string | null>(null);
  const [newB2BPartner, setNewB2BPartner] = useState({
    companyName: "",
    country: "Almanya (Germany)",
    city: "",
    contactPerson: "",
    phone: "",
    email: "",
    vatNumber: "",
    tier: "gold" as B2BTier,
    annualTargetEUR: "200000",
    preferredSystems: "ID 3165 Bioklimatik, ID 2004 Cam Tavan",
    incoterm: "FOB Mersin" as "EXW Adana" | "FOB Mersin" | "CIF / DAP",
  });
  const [calcCurrency, setCalcCurrency] = useState<CurrencyCode>("TRY");

  // Kanban & Calendar Filters
  const [kanbanSearch, setKanbanSearch] = useState("");
  const [calendarTeamFilter, setCalendarTeamFilter] = useState<string>("all");
  const [newCatalogSystem, setNewCatalogSystem] = useState({
    code: "",
    name: "",
    category: "Kış Bahçesi & Pergola" as SystemPriceItem["category"],
    unitPriceM2: "6500",
    profileSpec: "",
    glassSpec: "",
    warranty: "10 Yıl Profil & Mekanizma Garantisi",
  });
  const [showNewCatalogForm, setShowNewCatalogForm] = useState(false);

  // New Customer Manual Modal State
  const [showNewLeadForm, setShowNewLeadForm] = useState(false);
  const [newLead, setNewLead] = useState({
    name: "",
    phone: "",
    email: "",
    district: "Çukurova",
    systemType: "Katlanır Cam Balkon Sistemleri",
    estimatedAreaM2: "24",
    quoteAmount: "0",
    paidAmount: "0",
    priority: "normal" as MessagePriority,
    appointmentDate: "",
    assignedTeam: "Ekip 1 - Çukurova & Güzelyalı Keşif",
    message: "",
  });

  // Smart Quote Calculator (CPQ) State
  const [systemPrices, setSystemPrices] = useState<SystemPriceItem[]>(() =>
    getSystemPrices()
  );
  const [isCatalogDirty, setIsCatalogDirty] = useState<boolean>(false);
  const [customSupplierPay, setCustomSupplierPay] = useState<Record<string, string>>({});
  const [customCustomerPay, setCustomCustomerPay] = useState<Record<string, string>>({});
  const [customCustomerQuote, setCustomCustomerQuote] = useState<Record<string, string>>({});
  const [calCustomerId, setCalCustomerId] = useState<string>("");
  const [calDate, setCalDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    tomorrow.setHours(14, 0, 0, 0);
    return formatLocalDateTimeInput(tomorrow);
  });
  const [calTeam, setCalTeam] = useState<string>(
    "Ekip 1 - Çukurova & Güzelyalı Keşif"
  );
  const [visitorAnalytics, setVisitorAnalytics] =
    useState<VisitorAnalyticsSummary>(() => getVisitorAnalytics());
  const [calcCustomerName, setCalcCustomerName] = useState("");
  const [calcCustomerPhone, setCalcCustomerPhone] = useState("");
  const [calcCustomerDistrict, setCalcCustomerDistrict] = useState("Çukurova");
  const [calcLinkedMsgId, setCalcLinkedMsgId] = useState<string>("");
  const [calcSystemId, setCalcSystemId] = useState<string>("katlanir-cam-balkon");
  const [calcWidthCm, setCalcWidthCm] = useState<number>(600);
  const [calcProjectionCm, setCalcProjectionCm] = useState<number>(400);
  const [calcQuantity, setCalcQuantity] = useState<number>(1);
  const [calcProfileColor, setCalcProfileColor] = useState<string>(
    "Antrasit Gri (RAL 7016)"
  );
  const [calcGlassColor, setCalcGlassColor] = useState<string>(
    "Füme Reflekte + Konfor Isıcam"
  );
  const [calcIncludeMotor, setCalcIncludeMotor] = useState<boolean>(true);
  const [calcIncludeLed, setCalcIncludeLed] = useState<boolean>(true);
  const [calcIncludeSensor, setCalcIncludeSensor] = useState<boolean>(false);
  const [calcIncludeDrainage, setCalcIncludeDrainage] = useState<boolean>(true);
  const [calcDiscountPct, setCalcDiscountPct] = useState<number>(5);
  const [calcIncludeVat, setCalcIncludeVat] = useState<boolean>(true);
  const [calcValidDays, setCalcValidDays] = useState<number>(10);

  const navigateTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setSearchParams({ tab }, { replace: true });
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab") as DashboardTab | null;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab((prev) => (prev === tabParam ? prev : tabParam));
    }
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setShowNewLeadForm(false);
        setShowNewSupplierModal(false);
        setShowNewB2BModal(false);
        setShowNewCatalogForm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    restoreFirebaseSession()
      .then((res) => {
        if (!active) return;
        if (res.session) {
          setIsAuthenticated(true);
          setEmailInput(res.session.email);
        } else if (res.error) {
          setLoginError(res.error);
        }
      })
      .finally(() => {
        if (active) setIsAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const [
        data,
        analyticsData,
        cloudSuppliers,
        cloudB2b,
        cloudPrices,
        cloudB2bApps,
      ] = await Promise.all([
        fetchContactMessages(),
        syncVisitorAnalyticsFromCloud(),
        fetchSupplierTransactionsFromCloud(),
        fetchB2BPartnersFromCloud(),
        fetchSystemPricesFromCloud(),
        fetchB2BApplicationsFromCloud(),
      ]);
      setMessages(data);
      setVisitorAnalytics(analyticsData);
      setSupplierTxs(cloudSuppliers);
      setB2bPartners(cloudB2b);
      setB2bApplications(cloudB2bApps);
      if (!isCatalogDirty && cloudPrices.length > 0) {
        setSystemPrices(cloudPrices);
      }
      if (data.length > 0 && !selectedId) {
        setSelectedId(data[0].id);
      }
      const nextCloudStatus = getCloudSyncStatus();
      setCloudStatus(nextCloudStatus);
      if (
        !nextCloudStatus.ok &&
        nextCloudStatus.error &&
        (nextCloudStatus.error.includes("Oturum") ||
          nextCloudStatus.error.includes("401"))
      ) {
        void clearFirebaseSession();
        clearProtectedStoreMemory();
        clearAnalyticsMemory();
        setIsAuthenticated(false);
        setLoginError(
          "Yönetici oturumunun süresi doldu veya geçersiz hale geldi. Lütfen tekrar giriş yapın."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadMessages();
      const interval = setInterval(loadMessages, 10000);
      const handleLiveAnalytics = () => {
        setVisitorAnalytics({ ...getVisitorAnalytics() });
      };
      window.addEventListener("kcb-analytics-updated", handleLiveAnalytics);
      return () => {
        clearInterval(interval);
        window.removeEventListener("kcb-analytics-updated", handleLiveAnalytics);
      };
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && (activeTab === "telemetry" || activeTab === "inbox")) {
      syncVisitorAnalyticsFromCloud().then((fresh) => {
        setVisitorAnalytics({ ...fresh });
      });
    }
  }, [activeTab, isAuthenticated]);

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) || null,
    [messages, selectedId]
  );

  useEffect(() => {
    if (selectedMessage) {
      setNameDraft(selectedMessage.name || "");
      setPhoneDraft(selectedMessage.phone || "");
      setEmailDraft(selectedMessage.email || "");
      setMessageDraft(selectedMessage.message || "");
      setNoteDraft(selectedMessage.notes || "");
      setDistrictDraft(selectedMessage.district || "Çukurova");
      setSystemTypeDraft(selectedMessage.systemType || "Katlanır Cam Balkon");
      setAreaDraft(String(selectedMessage.estimatedAreaM2 || 0));
      setQuoteDraft(String(selectedMessage.quoteAmount || 0));
      setPaidDraft(String(selectedMessage.paidAmount || 0));
      setPaymentMethodDraft(selectedMessage.paymentMethod || "Havale / EFT");
      setAppointmentDraft(
        selectedMessage.appointmentDate
          ? selectedMessage.appointmentDate.slice(0, 16)
          : ""
      );
      setTeamDraft(selectedMessage.assignedTeam || "Atanmadı");
      setPriorityDraft(selectedMessage.priority || "normal");
    }
  }, [
    selectedMessage?.id,
    selectedMessage?.quoteAmount,
    selectedMessage?.paidAmount,
    selectedMessage?.appointmentDate,
    selectedMessage?.assignedTeam,
    selectedMessage?.systemType,
    selectedMessage?.estimatedAreaM2,
  ]);

  // Quote Calculator Computed Breakdown
  const calcBreakdown = useMemo(() => {
    const selectedSys =
      systemPrices.find((s) => s.id === calcSystemId) ||
      systemPrices[0] ||
      DEFAULT_SYSTEM_PRICES[0];
    const areaM2 = Number(
      (
        ((calcWidthCm || 0) / 100) *
        ((calcProjectionCm || 0) / 100) *
        (calcQuantity || 1)
      ).toFixed(2)
    );
    const baseSystemCost = Math.round(
      areaM2 * (selectedSys?.unitPriceM2 || 6000)
    );
    const motorCost = calcIncludeMotor ? 14500 * calcQuantity : 0;
    const ledCost = calcIncludeLed ? Math.round(areaM2 * 450) : 0;
    const sensorCost = calcIncludeSensor ? 6800 : 0;
    const drainageCost = calcIncludeDrainage ? Math.round(areaM2 * 250) : 0;
    const colorFinishCost = calcProfileColor.includes("Ahşap")
      ? Math.round(baseSystemCost * 0.08)
      : 0;

    const subTotal =
      baseSystemCost +
      motorCost +
      ledCost +
      sensorCost +
      drainageCost +
      colorFinishCost;
    const discountAmount = Math.round((subTotal * (calcDiscountPct || 0)) / 100);
    const netTotal = Math.max(0, subTotal - discountAmount);
    const vatAmount = calcIncludeVat ? Math.round(netTotal * 0.2) : 0;
    const grandTotal = netTotal + vatAmount;

    return {
      selectedSys,
      areaM2,
      baseSystemCost,
      motorCost,
      ledCost,
      sensorCost,
      drainageCost,
      colorFinishCost,
      subTotal,
      discountAmount,
      netTotal,
      vatAmount,
      grandTotal,
    };
  }, [
    systemPrices,
    calcSystemId,
    calcWidthCm,
    calcProjectionCm,
    calcQuantity,
    calcProfileColor,
    calcIncludeMotor,
    calcIncludeLed,
    calcIncludeSensor,
    calcIncludeDrainage,
    calcDiscountPct,
    calcIncludeVat,
  ]);

  const handleGoogleLogin = async () => {
    setLoginError("");
    setResetFeedback(null);
    setIsLoggingIn(true);
    try {
      const result = await signInWithGoogleAdmin();
      if (result.redirecting) return;
      if (result.ok && result.session) {
        setEmailInput(result.session.email);
        setIsAuthenticated(true);
        toast({
          title: "Hoş Geldiniz, Süper Admin!",
          description: `Google hesabınız (${result.session.email}) doğrulandı. Kardeşler Cam Balkon paneli hazır.`,
        });
      } else if (result.error) {
        setLoginError(result.error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setResetFeedback(null);
    setIsLoggingIn(true);
    try {
      const result = await signInWithFirebasePassword(emailInput, passwordInput);
      if (result.ok && result.session) {
        setPasswordInput("");
        setIsAuthenticated(true);
        toast({
          title: "Hoş Geldiniz, Süper Admin!",
          description:
            "Firebase Auth JWT oturumu doğrulandı. Kardeşler Cam Balkon Bulut Paneline güvenli erişim sağlandı.",
        });
      } else {
        setLoginError(
          result.error || "E-posta veya şifre hatalı. Lütfen kontrol edin."
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleResetPassword = async () => {
    setLoginError("");
    setResetFeedback(null);
    const targetEmail = (emailInput || SUPER_ADMIN_EMAIL).trim();
    if (!emailInput.trim()) {
      setEmailInput(targetEmail);
    }
    setIsSendingReset(true);
    try {
      const res = await sendFirebasePasswordReset(targetEmail);
      setResetFeedback(res);
      toast({
        title: res.ok ? "Sıfırlama E-postası Gönderildi" : "İşlem Yapılamadı",
        description: res.message,
        variant: res.ok ? "default" : "destructive",
      });
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleLogout = () => {
    void clearFirebaseSession();
    clearProtectedStoreMemory();
    clearAnalyticsMemory();
    setIsAuthenticated(false);
    setMessages([]);
    setSelectedId(null);
    setSupplierTxs([]);
    setB2bPartners([]);
    setB2bApplications([]);
    setVisitorAnalytics(EMPTY_ANALYTICS);
    setEmailInput("");
    setPasswordInput("");
    setLoginError("");
    setResetFeedback(null);
  };

  const handleStatusChange = async (
    msg: IdealMessage,
    newStatus: MessageStatus
  ) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: newStatus } : m))
    );
    const ok = await updateContactMessage(msg.id, { status: newStatus });
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Durum Güncellendi" : "Bulut Eşitleme Uyarısı",
      description: ok
        ? `${msg.name} kaydı "${STATUS_LABELS[newStatus].label}" aşamasına taşındı.`
        : "Kayıt yerelde güncellendi ancak Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleSaveCrmDetails = async () => {
    if (!selectedMessage) return;
    if (!nameDraft.trim() || !phoneDraft.trim()) {
      toast({
        title: "Eksik Müşteri Bilgisi",
        description: "Müşteri adı ve telefon numarası boş bırakılamaz.",
        variant: "destructive",
      });
      return;
    }
    setIsSavingCrm(true);
    const updates = {
      name: nameDraft.trim(),
      phone: phoneDraft.trim(),
      email: emailDraft.trim(),
      message: messageDraft,
      notes: noteDraft,
      district: districtDraft,
      systemType: systemTypeDraft,
      estimatedAreaM2: parseFloat(areaDraft) || 0,
      quoteAmount: parseFloat(quoteDraft) || 0,
      paidAmount: parseFloat(paidDraft) || 0,
      paymentMethod: paymentMethodDraft,
      appointmentDate: appointmentDraft,
      assignedTeam: teamDraft,
      priority: priorityDraft,
    };
    try {
      setMessages((prev) =>
        prev.map((m) => (m.id === selectedMessage.id ? { ...m, ...updates } : m))
      );
      const ok = await updateContactMessage(selectedMessage.id, updates);
      setCloudStatus(getCloudSyncStatus());
      toast({
        title: ok
          ? "Müşteri & Cari Kartı Kaydedildi"
          : "Bulut Kayıt Hatası",
        description: ok
          ? "Müşteri iletişim, keşif, teklif tutarı, tahsilat ve yönetici notları buluta kaydedildi."
          : "Değişiklik Cloud Firestore'a yazılamadı. Bağlantı/izin durumunu kontrol edin.",
        variant: ok ? "default" : "destructive",
      });
    } finally {
      setIsSavingCrm(false);
    }
  };

  const handleQuickCustomerPayment = async (
    msg: IdealMessage,
    addedAmount: number
  ) => {
    if (!addedAmount || addedAmount <= 0) return;
    const nextPaid = (Number(msg.paidAmount) || 0) + addedAmount;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, paidAmount: nextPaid } : m))
    );
    if (selectedId === msg.id) {
      setPaidDraft(String(nextPaid));
    }
    const ok = await updateContactMessage(msg.id, { paidAmount: nextPaid });
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Tahsilat Kaydedildi" : "Bulut Yazma Hatası",
      description: ok
        ? `${msg.name} cari hesabına ${formatCurrency(addedAmount)} tahsilat işlendi.`
        : "Tahsilat Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleQuickCustomerQuote = async (
    msg: IdealMessage,
    newQuoteAmount: number
  ) => {
    if (!newQuoteAmount || newQuoteAmount <= 0) return;
    const nextStatus: MessageStatus =
      msg.status === "new" || msg.status === "read" || msg.status === "discovery"
        ? "quoted"
        : msg.status;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? { ...m, quoteAmount: newQuoteAmount, status: nextStatus }
          : m
      )
    );
    if (selectedId === msg.id) {
      setQuoteDraft(String(newQuoteAmount));
    }
    const ok = await updateContactMessage(msg.id, {
      quoteAmount: newQuoteAmount,
      status: nextStatus,
    });
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Sözleşme / Teklif Tutarı Güncellendi" : "Bulut Yazma Hatası",
      description: ok
        ? `${msg.name} için ${formatCurrency(newQuoteAmount)} sözleşme tutarı tanımlandı.`
        : "Teklif tutarı Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleQuickScheduleAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calCustomerId || !calDate) {
      toast({
        title: "Eksik Bilgi",
        description: "Lütfen listeden bir müşteri ve randevu tarihi seçin.",
        variant: "destructive",
      });
      return;
    }
    const targetMsg = messages.find((m) => m.id === calCustomerId);
    if (!targetMsg) return;
    const nextStatus: MessageStatus =
      targetMsg.status === "new" || targetMsg.status === "read"
        ? "discovery"
        : targetMsg.status;
    const updates = {
      appointmentDate: calDate,
      assignedTeam: calTeam,
      status: nextStatus,
    };
    setMessages((prev) =>
      prev.map((m) => (m.id === calCustomerId ? { ...m, ...updates } : m))
    );
    if (selectedId === calCustomerId) {
      setAppointmentDraft(calDate);
      setTeamDraft(calTeam);
    }
    const ok = await updateContactMessage(calCustomerId, updates);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Keşif / Montaj Randevusu Planlandı" : "Bulut Yazma Hatası",
      description: ok
        ? `${targetMsg.name} için ${new Date(calDate).toLocaleString(
            "tr-TR"
          )} tarihine saha ekibi atandı.`
        : "Randevu Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const resetB2BModalState = () => {
    setEditingB2BId(null);
    setNewB2BPartner({
      companyName: "",
      country: "Almanya (Germany)",
      city: "",
      contactPerson: "",
      phone: "",
      email: "",
      vatNumber: "",
      tier: "gold",
      annualTargetEUR: "200000",
      preferredSystems: "ID 3165 Bioklimatik, ID 2004 Cam Tavan",
      incoterm: "FOB Mersin",
    });
  };

  const openEditB2BModal = (partner: B2BPartner) => {
    setEditingB2BId(partner.id);
    setNewB2BPartner({
      companyName: partner.companyName,
      country: partner.country,
      city: partner.city,
      contactPerson: partner.contactPerson,
      phone: partner.phone,
      email: partner.email,
      vatNumber: partner.vatNumber || "",
      tier: partner.tier,
      annualTargetEUR: String(partner.annualTargetEUR || 0),
      preferredSystems: partner.preferredSystems,
      incoterm: partner.incoterm,
    });
    setShowNewB2BModal(true);
  };

  const handleSaveB2BPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newB2BPartner.companyName.trim()) return;
    const discountMap: Record<B2BTier, number> = {
      standard: 10,
      silver: 15,
      gold: 25,
      exclusive: 35,
    };

    let next: B2BPartner[];
    if (editingB2BId) {
      next = b2bPartners.map((p) =>
        p.id === editingB2BId
          ? {
              ...p,
              companyName: newB2BPartner.companyName.trim(),
              country: newB2BPartner.country.trim(),
              city: newB2BPartner.city.trim() || "Merkez",
              contactPerson:
                newB2BPartner.contactPerson.trim() || "İhracat Yetkilisi",
              phone: newB2BPartner.phone.trim(),
              email: newB2BPartner.email.trim(),
              vatNumber: newB2BPartner.vatNumber.trim(),
              tier: newB2BPartner.tier,
              discountPercent: discountMap[newB2BPartner.tier] || 20,
              annualTargetEUR:
                parseFloat(newB2BPartner.annualTargetEUR) || 100000,
              preferredSystems: newB2BPartner.preferredSystems,
              incoterm: newB2BPartner.incoterm,
            }
          : p
      );
    } else {
      const created: B2BPartner = {
        id: `b2b_${Date.now()}`,
        companyName: newB2BPartner.companyName.trim(),
        country: newB2BPartner.country.trim(),
        city: newB2BPartner.city.trim() || "Merkez",
        contactPerson:
          newB2BPartner.contactPerson.trim() || "İhracat Yetkilisi",
        phone: newB2BPartner.phone.trim(),
        email: newB2BPartner.email.trim(),
        vatNumber: newB2BPartner.vatNumber.trim(),
        tier: newB2BPartner.tier,
        discountPercent: discountMap[newB2BPartner.tier] || 20,
        annualTargetEUR: parseFloat(newB2BPartner.annualTargetEUR) || 100000,
        preferredSystems: newB2BPartner.preferredSystems,
        incoterm: newB2BPartner.incoterm,
        status: "active",
        createdAt: new Date().toISOString(),
      };
      next = [created, ...b2bPartners];
    }

    setB2bPartners(next);
    const ok = await saveB2BPartners(next);
    setCloudStatus(getCloudSyncStatus());
    setShowNewB2BModal(false);
    resetB2BModalState();
    toast({
      title: ok
        ? editingB2BId
          ? "B2B Bayi Güncellendi"
          : "B2B Bayi / Distribütör Kaydedildi"
        : "Bulut Yazma Hatası",
      description: ok
        ? `${newB2BPartner.companyName.trim()} kaydı bulut B2B veritabanında güncellendi.`
        : "B2B kaydı Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleDeleteB2BPartner = async (partnerId: string) => {
    const target = b2bPartners.find((p) => p.id === partnerId);
    if (
      !window.confirm(
        `"${target?.companyName || "Bu bayiyi"}" silmek istediğinize emin misiniz?`
      )
    ) {
      return;
    }
    const next = b2bPartners.filter((p) => p.id !== partnerId);
    setB2bPartners(next);
    const ok = await saveB2BPartners(next);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "B2B Bayi Silindi" : "Bulut Silme Hatası",
      description: ok
        ? "Bayi kaydı bulut veritabanından kaldırıldı."
        : "Silme işlemi Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleUpdateB2BTier = async (partnerId: string, newTier: B2BTier) => {
    const discountMap: Record<B2BTier, number> = {
      standard: 10,
      silver: 15,
      gold: 25,
      exclusive: 35,
    };
    const next = b2bPartners.map((p) =>
      p.id === partnerId
        ? { ...p, tier: newTier, discountPercent: discountMap[newTier] }
        : p
    );
    setB2bPartners(next);
    const ok = await saveB2BPartners(next);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Bayi Kademesi Güncellendi" : "Bulut Yazma Hatası",
      description: ok
        ? `İskonto oranı %${discountMap[newTier]} olarak güncellendi.`
        : "Kademe değişikliği Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleApproveB2BApplication = async (app: B2BApplicationRecord) => {
    setProcessingAppId(app.id);
    try {
      const approvedPartner: B2BPartner = {
        id: `b2b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        companyName: app.companyName,
        country: app.country,
        city: app.city,
        contactPerson: app.contactPerson,
        phone: app.phone,
        email: app.email,
        vatNumber: app.vatNumber || "İhracat / Kurumsal Başvuru",
        tier: app.tier || "silver",
        discountPercent: app.discountPercent || 15,
        annualTargetEUR: app.annualTargetEUR || 100000,
        preferredSystems:
          app.preferredSystems || "ID 3165 Bioklimatik, ID 2004 Cam Tavan",
        incoterm: app.incoterm || "FOB Mersin",
        status: "active",
        createdAt: new Date().toISOString(),
      };
      const nextPartners = [approvedPartner, ...b2bPartners];
      const saved = await saveB2BPartners(nextPartners);
      if (!saved) {
        setCloudStatus(getCloudSyncStatus());
        toast({
          title: "Onay Kaydedilemedi",
          description: "Bayi listesi Cloud Firestore'a yazılamadı.",
          variant: "destructive",
        });
        return;
      }
      setB2bPartners(nextPartners);
      await deleteB2BApplication(app.id);
      setB2bApplications((prev) => prev.filter((item) => item.id !== app.id));
      setCloudStatus(getCloudSyncStatus());
      toast({
        title: "B2B Bayi Başvurusu Onaylandı",
        description: `${app.companyName} (${app.country}) aktif B2B distribütör listesine eklendi.`,
      });
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleDeleteB2BApplication = async (app: B2BApplicationRecord) => {
    if (
      !window.confirm(
        `"${app.companyName}" bayilik başvurusunu reddetmek / silmek istediğinize emin misiniz?`
      )
    ) {
      return;
    }
    setProcessingAppId(app.id);
    try {
      const ok = await deleteB2BApplication(app.id);
      setCloudStatus(getCloudSyncStatus());
      if (ok) {
        setB2bApplications((prev) => prev.filter((item) => item.id !== app.id));
      }
      toast({
        title: ok ? "Bayi Başvurusu Kaldırıldı" : "Bulut Silme Hatası",
        description: ok
          ? `${app.companyName} başvurusu bekleyen kuyruktan silindi.`
          : "Başvuru Cloud Firestore'dan silinemedi.",
        variant: ok ? "default" : "destructive",
      });
    } finally {
      setProcessingAppId(null);
    }
  };

  const resetSupplierModalState = () => {
    setEditingSupplierId(null);
    setNewSupplierTx({
      supplierName: "Cam Tedarikçisi",
      category: "Temperli & Isıcam",
      invoiceNo: "",
      description: "",
      totalAmount: "",
      paidAmount: "",
      paymentMethod: "Havale / EFT",
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    });
  };

  const openEditSupplierModal = (tx: SupplierTransaction) => {
    setEditingSupplierId(tx.id);
    setNewSupplierTx({
      supplierName: tx.supplierName,
      category: tx.category,
      invoiceNo: tx.invoiceNo,
      description: tx.description,
      totalAmount: String(tx.totalAmount || 0),
      paidAmount: String(tx.paidAmount || 0),
      paymentMethod: tx.paymentMethod || "Havale / EFT",
      dueDate: tx.dueDate || new Date().toISOString().slice(0, 10),
    });
    setShowNewSupplierModal(true);
  };

  const handleSaveSupplierTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplierTx.supplierName.trim()) return;
    const totalAmt = parseFloat(newSupplierTx.totalAmount) || 0;
    const paidAmt = parseFloat(newSupplierTx.paidAmount) || 0;

    let next: SupplierTransaction[];
    if (editingSupplierId) {
      next = supplierTxs.map((tx) =>
        tx.id === editingSupplierId
          ? {
              ...tx,
              supplierName: newSupplierTx.supplierName.trim(),
              category: newSupplierTx.category,
              invoiceNo:
                newSupplierTx.invoiceNo.trim() ||
                tx.invoiceNo ||
                `FAT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
              description:
                newSupplierTx.description.trim() ||
                `${newSupplierTx.category} malzeme alımı`,
              totalAmount: totalAmt,
              paidAmount: Math.min(totalAmt > 0 ? totalAmt : paidAmt, paidAmt),
              paymentMethod: newSupplierTx.paymentMethod,
              dueDate: newSupplierTx.dueDate,
            }
          : tx
      );
    } else {
      const created: SupplierTransaction = {
        id: `sup_${Date.now()}`,
        supplierName: newSupplierTx.supplierName.trim(),
        category: newSupplierTx.category,
        invoiceNo:
          newSupplierTx.invoiceNo.trim() ||
          `FAT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
        description:
          newSupplierTx.description.trim() ||
          `${newSupplierTx.category} malzeme alımı`,
        totalAmount: totalAmt,
        paidAmount: paidAmt,
        paymentMethod: newSupplierTx.paymentMethod,
        dueDate: newSupplierTx.dueDate,
        createdAt: new Date().toISOString(),
      };
      next = [created, ...supplierTxs];
    }

    setSupplierTxs(next);
    const ok = await saveSupplierTransactions(next);
    setCloudStatus(getCloudSyncStatus());
    setShowNewSupplierModal(false);
    resetSupplierModalState();
    toast({
      title: ok
        ? editingSupplierId
          ? "Tedarikçi Faturası Güncellendi"
          : "Tedarikçi Alımı & Ödeme Kaydedildi"
        : "Bulut Yazma Hatası",
      description: ok
        ? `${newSupplierTx.supplierName.trim()} kaydı muhasebe tablosuna işlendi.`
        : "Tedarikçi kaydı Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handlePaySupplier = async (txId: string, amountToAdd: number) => {
    if (!amountToAdd || amountToAdd <= 0) return;
    const next = supplierTxs.map((tx) => {
      if (tx.id !== txId) return tx;
      const updatedPaid = Math.min(
        tx.totalAmount,
        (tx.paidAmount || 0) + amountToAdd
      );
      return { ...tx, paidAmount: updatedPaid };
    });
    setSupplierTxs(next);
    const ok = await saveSupplierTransactions(next);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Tedarikçi Ödemesi İşlendi" : "Bulut Yazma Hatası",
      description: ok
        ? `${formatCurrency(amountToAdd)} ödeme cari hesaptan düşüldü.`
        : "Ödeme Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleDeleteSupplierTx = async (txId: string) => {
    const target = supplierTxs.find((tx) => tx.id === txId);
    if (
      !window.confirm(
        `"${target?.supplierName || "Bu mal alım kaydını"}" silmek istediğinize emin misiniz?`
      )
    ) {
      return;
    }
    const next = supplierTxs.filter((tx) => tx.id !== txId);
    setSupplierTxs(next);
    const ok = await saveSupplierTransactions(next);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Tedarikçi Kaydı Silindi" : "Bulut Silme Hatası",
      description: ok
        ? "Mal alım kaydı muhasebe listesinden kaldırıldı."
        : "Silme işlemi Cloud Firestore'a yazılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleDelete = async (msg: IdealMessage) => {
    if (
      !window.confirm(
        `"${msg.name}" müşteri / talep kaydını kalıcı olarak silmek istediğinize emin misiniz?`
      )
    ) {
      return;
    }
    const remaining = messages.filter((m) => m.id !== msg.id);
    setMessages(remaining);
    if (selectedId === msg.id) {
      setSelectedId(remaining[0]?.id || null);
    }
    const ok = await deleteContactMessage(msg.id);
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: ok ? "Kayıt Silindi" : "Bulut Silme Hatası",
      description: ok
        ? `${msg.name} ait kayıt panelden kaldırıldı.`
        : "Silme işlemi Cloud Firestore'a yansıtılamadı.",
      variant: ok ? "default" : "destructive",
    });
  };

  const handleMarkAllRead = async () => {
    const unreadList = messages.filter((m) => m.status === "new");
    if (unreadList.length === 0) return;
    setMessages((prev) =>
      prev.map((m) => (m.status === "new" ? { ...m, status: "read" } : m))
    );
    await Promise.all(
      unreadList.map((m) => updateContactMessage(m.id, { status: "read" }))
    );
    setCloudStatus(getCloudSyncStatus());
    toast({
      title: "Tümü Okundu İşaretlendi",
      description: `${unreadList.length} yeni talep inceleniyor durumuna alındı.`,
    });
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name.trim() || !newLead.phone.trim()) return;
    const created = await submitContactMessage({
      name: newLead.name,
      phone: newLead.phone,
      email: newLead.email,
      subject: `${newLead.systemType} (${newLead.district})`,
      message:
        newLead.message ||
        `${newLead.district} bölgesinde yaklaşık ${newLead.estimatedAreaM2} m² ${newLead.systemType} talebi.`,
      source: "Yönetim Paneli (Telefon / Mağaza)",
      priority: newLead.priority,
      district: newLead.district,
      systemType: newLead.systemType,
      estimatedAreaM2: parseFloat(newLead.estimatedAreaM2) || 0,
      quoteAmount: parseFloat(newLead.quoteAmount) || 0,
      paidAmount: parseFloat(newLead.paidAmount) || 0,
      appointmentDate: newLead.appointmentDate,
      assignedTeam: newLead.assignedTeam,
      status: newLead.appointmentDate ? "discovery" : "new",
    });
    const st = getCloudSyncStatus();
    setCloudStatus(st);
    setMessages((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setShowNewLeadForm(false);
    setNewLead({
      name: "",
      phone: "",
      email: "",
      district: "Çukurova",
      systemType: "Katlanır Cam Balkon Sistemleri",
      estimatedAreaM2: "24",
      quoteAmount: "0",
      paidAmount: "0",
      priority: "normal",
      appointmentDate: "",
      assignedTeam: "Ekip 1 - Çukurova & Güzelyalı Keşif",
      message: "",
    });
    toast({
      title: st.ok ? "Yeni Müşteri Kaydı Eklendi" : "Bulut Kayıt Uyarısı",
      description: st.ok
        ? `${created.name} bulut veritabanına başarıyla kaydedildi.`
        : "Kayıt ekrana eklendi ancak Cloud Firestore'a yazılamadı.",
      variant: st.ok ? "default" : "destructive",
    });
  };

  const handleResetAnalytics = async () => {
    if (
      !window.confirm(
        "Tüm ziyaretçi ve buton tıklama istatistiklerini sıfırlamak istediğinize emin misiniz?"
      )
    ) {
      return;
    }
    const { summary, persisted } = await resetCloudAnalytics();
    setVisitorAnalytics(summary);
    toast({
      title: persisted
        ? "Tıklama & Ziyaretçi İstatistikleri Sıfırlandı"
        : "Bulut Sıfırlama Hatası",
      description: persisted
        ? "Bulut telemetri sayaçları temizlendi, yeni tıklamalar anlık kaydedilecektir."
        : "Sıfırlama Cloud Firestore'a kaydedilemedi.",
      variant: persisted ? "default" : "destructive",
    });
  };

  const applyMessageToCalculator = (msg: IdealMessage | null) => {
    if (!msg) {
      setCalcLinkedMsgId("");
      setCalcCustomerName("");
      setCalcCustomerPhone("");
      setCalcCustomerDistrict("Çukurova");
      return;
    }
    setCalcLinkedMsgId(msg.id);
    setCalcCustomerName(msg.name);
    setCalcCustomerPhone(msg.phone);
    setCalcCustomerDistrict(msg.district || "Çukurova");
    if (msg.estimatedAreaM2 && msg.estimatedAreaM2 > 0) {
      const proj = 400;
      const width = Math.max(200, Math.round((msg.estimatedAreaM2 / 4) * 100));
      setCalcProjectionCm(proj);
      setCalcWidthCm(width);
    }
    const matchedCatId = mapSystemNameToCatalogId(msg.systemType);
    if (systemPrices.some((s) => s.id === matchedCatId)) {
      setCalcSystemId(matchedCatId);
    }
  };

  const handleOpenInCalculator = (msg: IdealMessage) => {
    applyMessageToCalculator(msg);
    navigateTab("calculator");
    toast({
      title: "Müşteri Teklif Hesaplayıcıya Aktarıldı",
      description: `${msg.name} için m² ve sistem bilgileri otomatik dolduruldu.`,
    });
  };

  const handleSaveQuoteToCustomer = async () => {
    if (calcLinkedMsgId) {
      const updates = {
        quoteAmount: calcBreakdown.grandTotal,
        estimatedAreaM2: calcBreakdown.areaM2,
        systemType: calcBreakdown.selectedSys.name,
        status: "quoted" as MessageStatus,
      };
      setMessages((prev) =>
        prev.map((m) => (m.id === calcLinkedMsgId ? { ...m, ...updates } : m))
      );
      if (selectedId === calcLinkedMsgId) {
        setQuoteDraft(String(calcBreakdown.grandTotal));
        setAreaDraft(String(calcBreakdown.areaM2));
        setSystemTypeDraft(calcBreakdown.selectedSys.name);
      }
      const ok = await updateContactMessage(calcLinkedMsgId, updates);
      setCloudStatus(getCloudSyncStatus());
      toast({
        title: ok ? "Teklif Müşteri Kartına Kaydedildi" : "Bulut Yazma Hatası",
        description: ok
          ? `${formatCurrency(
              calcBreakdown.grandTotal
            )} tutarındaki teklif müşteri kaydına işlendi.`
          : "Teklif Cloud Firestore'a yazılamadı.",
        variant: ok ? "default" : "destructive",
      });
    } else if (calcCustomerName.trim() && calcCustomerPhone.trim()) {
      const created = await submitContactMessage({
        name: calcCustomerName,
        phone: calcCustomerPhone,
        district: calcCustomerDistrict,
        subject: `${calcBreakdown.selectedSys.name} Teklifi`,
        message: `Teklif Hesaplayıcı üzerinden oluşturuldu: ${calcBreakdown.areaM2} m² ${calcBreakdown.selectedSys.name}, Profil: ${calcProfileColor}, Cam: ${calcGlassColor}. Toplam Teklif: ${formatCurrency(
          calcBreakdown.grandTotal
        )}`,
        source: "Teklif Hesaplayıcı",
        systemType: calcBreakdown.selectedSys.name,
        estimatedAreaM2: calcBreakdown.areaM2,
        quoteAmount: calcBreakdown.grandTotal,
        status: "quoted",
      });
      const st = getCloudSyncStatus();
      setCloudStatus(st);
      setMessages((prev) => [created, ...prev]);
      setCalcLinkedMsgId(created.id);
      toast({
        title: st.ok
          ? "Yeni Müşteri & Teklif Kaydedildi"
          : "Bulut Kayıt Uyarısı",
        description: st.ok
          ? `${created.name} için ${formatCurrency(
              calcBreakdown.grandTotal
            )} teklif kaydı oluşturuldu.`
          : "Teklif kaydı Cloud Firestore'a yazılamadı.",
        variant: st.ok ? "default" : "destructive",
      });
    } else {
      toast({
        title: "Müşteri Bilgisi Eksik",
        description: "Lütfen müşteri adı ve telefon numarasını girin.",
        variant: "destructive",
      });
    }
  };

  const handlePrintQuotePdf = () => {
    const dateStr = new Date().toLocaleDateString("tr-TR");
    const quoteNo = `ICB-${new Date().getFullYear()}-${String(Date.now()).slice(
      -4
    )}`;

    const printableHtml = `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8" />
        <title>Fiyat Teklifi - ${escapeHtmlText(
          calcCustomerName || "Sayın Müşterimiz"
        )} (${quoteNo})</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 36px; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0284c7; padding-bottom: 20px; margin-bottom: 24px; }
          .brand h1 { margin: 0; font-size: 24px; color: #0f172a; letter-spacing: -0.5px; }
          .brand p { margin: 4px 0 0; font-size: 12px; color: #475569; }
          .meta { text-align: right; font-size: 13px; }
          .meta strong { color: #0284c7; font-size: 15px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
          .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; font-size: 13px; }
          .box h3 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; color: #0284c7; letter-spacing: 0.5px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
          th { background: #0f172a; color: #fff; text-align: left; padding: 11px 14px; font-size: 12px; text-transform: uppercase; }
          td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; }
          .right { text-align: right; }
          .totals { width: 340px; margin-left: auto; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; font-size: 13px; }
          .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
          .totals-row.grand { border-top: 2px solid #0f172a; margin-top: 8px; padding-top: 10px; font-size: 17px; font-weight: bold; color: #0284c7; }
          .notes { margin-top: 28px; font-size: 12px; color: #475569; line-height: 1.6; border-top: 1px solid #e2e8f0; padding-top: 16px; }
          .signatures { display: flex; justify-content: space-between; margin-top: 48px; font-size: 13px; }
          .sig-box { width: 240px; text-align: center; border-top: 1px solid #94a3b8; padding-top: 8px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="brand">
            <h1>KARDEŞLER CAM BALKON &amp; KIŞ BAHÇESİ SİSTEMLERİ</h1>
            <p>Kardeşler Cam Balkon Teknolojileri &amp; Tiara Isıcamlı Sistemler Üretim ve Uygulama Merkezi</p>
            <p>Adana (Çukurova / Seyhan) | Tel &amp; WhatsApp: 0506 353 82 43 | info@kardeslercambalkon.com.tr</p>
          </div>
          <div class="meta">
            <div><strong>TEKLİF NO: ${quoteNo}</strong></div>
            <div>Tarih: ${dateStr}</div>
            <div>Geçerlilik: ${calcValidDays} Gün</div>
          </div>
        </div>

        <div class="grid">
          <div class="box">
            <h3>Müşteri &amp; Proje Bilgileri</h3>
            <div><strong>Sayın:</strong> ${escapeHtmlText(
              calcCustomerName || "Değerli Müşterimiz"
            )}</div>
            <div><strong>Telefon:</strong> ${escapeHtmlText(
              calcCustomerPhone || "-"
            )}</div>
            <div><strong>Bölge / İlçe:</strong> ${escapeHtmlText(
              calcCustomerDistrict || "Adana"
            )}</div>
          </div>
          <div class="box">
            <h3>Teknik Sistem Özeti</h3>
            <div><strong>Sistem Kodu:</strong> ${escapeHtmlText(
              calcBreakdown.selectedSys.code
            )}</div>
            <div><strong>Profil Rengi:</strong> ${escapeHtmlText(
              calcProfileColor
            )}</div>
            <div><strong>Cam / Membran:</strong> ${escapeHtmlText(
              calcGlassColor
            )}</div>
            <div><strong>Garanti:</strong> ${escapeHtmlText(
              calcBreakdown.selectedSys.warranty
            )}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Kalem / Açıklama</th>
              <th>Ölçü / Detay</th>
              <th class="right">Miktar</th>
              <th class="right">Tutar</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${escapeHtmlText(
                  calcBreakdown.selectedSys.name
                )}</strong><br/>
                <span style="color:#64748b;font-size:11px;">${escapeHtmlText(
                  calcBreakdown.selectedSys.profileSpec
                )}</span>
              </td>
              <td>${calcWidthCm} cm × ${calcProjectionCm} cm (${
      calcBreakdown.areaM2
    } m²)</td>
              <td class="right">${calcQuantity} Adet</td>
              <td class="right">${formatCurrency(
                calcBreakdown.baseSystemCost
              )}</td>
            </tr>
            ${
              calcBreakdown.motorCost > 0
                ? `<tr>
                    <td>Somfy / Becker Uzaktan Kumandalı Tüp Motor &amp; Otomasyon</td>
                    <td>RTS Kumanda + Alıcı Ünite</td>
                    <td class="right">${calcQuantity} Set</td>
                    <td class="right">${formatCurrency(
                      calcBreakdown.motorCost
                    )}</td>
                  </tr>`
                : ""
            }
            ${
              calcBreakdown.ledCost > 0
                ? `<tr>
                    <td>Entegre Samsung Dimmerli LED Aydınlatma Paketi</td>
                    <td>Günışığı / Beyaz Kumandalı</td>
                    <td class="right">${calcBreakdown.areaM2} m²</td>
                    <td class="right">${formatCurrency(
                      calcBreakdown.ledCost
                    )}</td>
                  </tr>`
                : ""
            }
            ${
              calcBreakdown.sensorCost > 0
                ? `<tr>
                    <td>Otomatik Rüzgar &amp; Yağmur Sensörü Güvenlik Paketi</td>
                    <td>Akıllı Hava İstasyonu</td>
                    <td class="right">1 Set</td>
                    <td class="right">${formatCurrency(
                      calcBreakdown.sensorCost
                    )}</td>
                  </tr>`
                : ""
            }
            ${
              calcBreakdown.drainageCost > 0
                ? `<tr>
                    <td>Gizli Çelik Taşıyıcı &amp; EPDM Su Tahliye Oluk Sistemi</td>
                    <td>Sızdırmazlık &amp; Tahliye</td>
                    <td class="right">Dahil</td>
                    <td class="right">${formatCurrency(
                      calcBreakdown.drainageCost
                    )}</td>
                  </tr>`
                : ""
            }
            ${
              calcBreakdown.colorFinishCost > 0
                ? `<tr>
                    <td>Özel Mimari Renk / Ahşap Transfer Elektrostatik Boya Farkı</td>
                    <td>${escapeHtmlText(calcProfileColor)}</td>
                    <td class="right">1 Lot</td>
                    <td class="right">${formatCurrency(
                      calcBreakdown.colorFinishCost
                    )}</td>
                  </tr>`
                : ""
            }
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-row">
            <span>Ara Toplam:</span>
            <span>${formatCurrency(calcBreakdown.subTotal)}</span>
          </div>
          ${
            calcBreakdown.discountAmount > 0
              ? `<div class="totals-row" style="color:#16a34a;">
                  <span>Özel Proje İskontosu (%${calcDiscountPct}):</span>
                  <span>-${formatCurrency(calcBreakdown.discountAmount)}</span>
                </div>`
              : ""
          }
          <div class="totals-row">
            <span>Net Tutar:</span>
            <span>${formatCurrency(calcBreakdown.netTotal)}</span>
          </div>
          <div class="totals-row">
            <span>KDV (%20):</span>
            <span>${
              calcIncludeVat ? formatCurrency(calcBreakdown.vatAmount) : "Hariç"
            }</span>
          </div>
          <div class="totals-row grand">
            <span>GENEL TOPLAM:</span>
            <span>${formatCurrency(calcBreakdown.grandTotal)}</span>
          </div>
        </div>

        <div class="notes">
          <strong>Teklif &amp; Uygulama Şartları:</strong><br/>
          1. Fiyatlarımıza Adana içi nakliye, profesyonel montaj ve sızdırmazlık izolasyon uygulamaları dahildir.<br/>
          2. Kullanılan tüm camlar Şişecam patentli temperli/lamine güvenlik camı olup, alüminyum profiller birincil (6063 T6) ekstrüzyon ürünüdür.<br/>
          3. Sipariş onayı ile birlikte %50 iş avansı alınır, kalan bakiye montaj tesliminde tahsil edilir. Ortalama üretim/teslim süresi 10-15 iş günüdür.
        </div>

        <div class="signatures">
          <div class="sig-box">
            <strong>KARDEŞLER CAM BALKON &amp; ALÜMİNYUM</strong><br/>
            Yetkili İmza / Kaşe
          </div>
          <div class="sig-box">
            <strong>MÜŞTERİ ONAYI</strong><br/>
            ${escapeHtmlText(calcCustomerName || "Ad Soyad / İmza")}
          </div>
        </div>
        <script>
          window.onload = () => { window.print(); };
        </script>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=800");
    if (!printWindow) {
      const blob = new Blob([printableHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `teklif-${quoteNo}.html`;
      a.click();
      URL.revokeObjectURL(url);
      toast({
        title: "Açılır Pencere Engellendi — Teklif Dosyası İndirildi",
        description:
          "Tarayıcınız yazdırma penceresini engellediği için teklif formunuz HTML olarak indirildi; açıp Ctrl+P ile PDF kaydedebilirsiniz.",
        variant: "destructive",
      });
      return;
    }

    printWindow.document.write(printableHtml);
    printWindow.document.close();
  };

  const handleExportCsv = () => {
    downloadCsvFile(
      `ideal-crm-muhasebe-rapor-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Tarih",
        "Ad Soyad",
        "Telefon",
        "E-posta",
        "İlçe",
        "Sistem Tipi",
        "Tahmini m2",
        "Teklif Tutarı (TL)",
        "Alınan Tahsilat (TL)",
        "Kalan Alacak (TL)",
        "Durum",
        "Öncelik",
        "Keşif Randevusu",
        "Atanan Ekip",
        "Kaynak",
        "Mesaj",
        "Notlar",
      ],
      filteredMessages.map((m) => [
        new Date(m.createdAt).toLocaleString("tr-TR"),
        m.name || "",
        m.phone || "",
        m.email || "",
        m.district || "",
        m.systemType || "",
        m.estimatedAreaM2 || 0,
        m.quoteAmount || 0,
        m.paidAmount || 0,
        Math.max(0, (m.quoteAmount || 0) - (m.paidAmount || 0)),
        STATUS_LABELS[m.status]?.label || m.status,
        PRIORITY_LABELS[m.priority]?.label || m.priority,
        m.appointmentDate || "",
        m.assignedTeam || "",
        m.source || "",
        m.message || "",
        m.notes || "",
      ])
    );
  };

  const handleExportAccountingCsv = () => {
    downloadCsvFile(
      `ideal-tedarikci-odemeler-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Tedarikçi / Firma",
        "Kategori",
        "Fatura No",
        "Açıklama",
        "Toplam Fatura (TL)",
        "Ödenen (TL)",
        "Kalan Borç (TL)",
        "Ödeme Yöntemi",
        "Vade Tarihi",
      ],
      supplierTxs.map((tx) => [
        tx.supplierName,
        tx.category,
        tx.invoiceNo,
        tx.description,
        tx.totalAmount,
        tx.paidAmount,
        Math.max(0, tx.totalAmount - tx.paidAmount),
        tx.paymentMethod,
        tx.dueDate,
      ])
    );
  };

  const handleExportB2BCsv = () => {
    downloadCsvFile(
      `ideal-b2b-partnerler-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Firma",
        "Ülke",
        "Şehir",
        "Yetkili",
        "Telefon",
        "E-posta",
        "VAT / Vergi No",
        "Kademe",
        "İskonto %",
        "Incoterm",
        "Yıllık Hedef (€)",
        "Odak Sistemler",
      ],
      b2bPartners.map((p) => [
        p.companyName,
        p.country,
        p.city,
        p.contactPerson,
        p.phone,
        p.email,
        p.vatNumber || "",
        p.tier,
        p.discountPercent,
        p.incoterm,
        p.annualTargetEUR || 0,
        p.preferredSystems,
      ])
    );
  };

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      messages,
      systemPrices,
      supplierTxs,
      b2bPartners,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ideal-cambalkon-yedek-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreJsonBackup = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      let restoredMsgs = 0;

      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        const mergedMap = new Map<string, IdealMessage>();
        messages.forEach((m) => mergedMap.set(m.id, m));
        for (const item of parsed.messages) {
          if (item && item.id && item.name) {
            mergedMap.set(item.id, item as IdealMessage);
            await upsertContactMessage(item as IdealMessage);
            restoredMsgs += 1;
          }
        }
        setMessages(
          Array.from(mergedMap.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
      }

      if (Array.isArray(parsed.systemPrices) && parsed.systemPrices.length > 0) {
        setSystemPrices(parsed.systemPrices);
        await saveSystemPrices(parsed.systemPrices);
      }
      if (Array.isArray(parsed.supplierTxs)) {
        setSupplierTxs(parsed.supplierTxs);
        await saveSupplierTransactions(parsed.supplierTxs);
      }
      if (Array.isArray(parsed.b2bPartners)) {
        setB2bPartners(parsed.b2bPartners);
        await saveB2BPartners(parsed.b2bPartners);
      }
      const st = getCloudSyncStatus();
      setCloudStatus(st);
      toast({
        title: st.ok ? "Sistem Yedeği Geri Yüklendi" : "Kısmi Yedek Hatası",
        description: `${restoredMsgs} müşteri kaydı, katalog fiyatları, tedarikçi cari ve B2B bayileri buluta aktarıldı.`,
        variant: st.ok ? "default" : "destructive",
      });
    } catch {
      toast({
        title: "Geçersiz Yedek Dosyası",
        description: "Lütfen geçerli bir .JSON yedek dosyası seçin.",
        variant: "destructive",
      });
    } finally {
      e.target.value = "";
    }
  };

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (priorityFilter !== "all" && m.priority !== priorityFilter)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          m.name.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          (m.district || "").toLowerCase().includes(q) ||
          (m.systemType || "").toLowerCase().includes(q) ||
          m.source.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [messages, statusFilter, priorityFilter, searchQuery]);

  // Comprehensive BI, KPI & Accounting Metrics
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const total = messages.length;
    const unread = messages.filter((m) => m.status === "new").length;
    const discovery = messages.filter((m) => m.status === "discovery").length;
    const quoted = messages.filter((m) => m.status === "quoted").length;
    const inProduction = messages.filter(
      (m) => m.status === "production" || m.status === "completed"
    ).length;
    const today = messages.filter(
      (m) => m.createdAt.slice(0, 10) === todayStr
    ).length;

    const totalQuoteVolume = messages.reduce(
      (acc, m) => acc + (Number(m.quoteAmount) || 0),
      0
    );
    const totalCustomerPaid = messages.reduce(
      (acc, m) => acc + (Number(m.paidAmount) || 0),
      0
    );
    const totalCustomerReceivable = messages.reduce(
      (acc, m) =>
        acc + Math.max(0, (Number(m.quoteAmount) || 0) - (Number(m.paidAmount) || 0)),
      0
    );

    const totalSupplierPurchases = supplierTxs.reduce(
      (acc, tx) => acc + (Number(tx.totalAmount) || 0),
      0
    );
    const totalSupplierPaid = supplierTxs.reduce(
      (acc, tx) => acc + (Number(tx.paidAmount) || 0),
      0
    );
    const totalSupplierDebt = supplierTxs.reduce(
      (acc, tx) =>
        acc + Math.max(0, (Number(tx.totalAmount) || 0) - (Number(tx.paidAmount) || 0)),
      0
    );

    const netCashBalance = totalCustomerPaid - totalSupplierPaid;

    const confirmedRevenue = messages
      .filter((m) => m.status === "production" || m.status === "completed")
      .reduce((acc, m) => acc + (Number(m.quoteAmount) || 0), 0);

    const totalAreaM2 = messages.reduce(
      (acc, m) => acc + (Number(m.estimatedAreaM2) || 0),
      0
    );
    const conversionRate =
      total > 0 ? Math.round(((quoted + inProduction) / total) * 100) : 0;

    return {
      total,
      unread,
      discovery,
      quoted,
      inProduction,
      today,
      totalQuoteVolume,
      totalCustomerPaid,
      totalCustomerReceivable,
      totalSupplierPurchases,
      totalSupplierPaid,
      totalSupplierDebt,
      netCashBalance,
      confirmedRevenue,
      totalAreaM2,
      conversionRate,
    };
  }, [messages, supplierTxs]);

  // Analytics Chart Data (100% Real Data — No Mock Fallbacks)
  const systemDistributionData = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of messages) {
      const sys = m.systemType || "Katlanır Cam Balkon";
      map.set(sys, (map.get(sys) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [messages]);

  const districtChartData = useMemo(() => {
    const map = new Map<
      string,
      { district: string; talepler: number; tutar: number }
    >();
    for (const m of messages) {
      const d = m.district || "Çukurova";
      const cur = map.get(d) || { district: d, talepler: 0, tutar: 0 };
      cur.talepler += 1;
      cur.tutar += Math.round((m.quoteAmount || 0) / 1000);
      map.set(d, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.talepler - a.talepler);
  }, [messages]);

  const appointmentsList = useMemo(() => {
    return messages
      .filter((m) => Boolean(m.appointmentDate))
      .sort(
        (a, b) =>
          new Date(a.appointmentDate).getTime() -
          new Date(b.appointmentDate).getTime()
      );
  }, [messages]);

  const globalSearchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return [
      ...messages
        .filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.phone.toLowerCase().includes(q) ||
            (m.district || "").toLowerCase().includes(q) ||
            (m.systemType || "").toLowerCase().includes(q)
        )
        .slice(0, 6)
        .map((m) => ({
          id: m.id,
          label: `Müşteri: ${m.name} (${m.phone}) — ${m.district}`,
          tab: "inbox" as DashboardTab,
          msgId: m.id,
        })),
      ...supplierTxs
        .filter(
          (s) =>
            s.supplierName.toLowerCase().includes(q) ||
            s.invoiceNo.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .map((s) => ({
          id: s.id,
          label: `Tedarikçi: ${s.supplierName} (${s.invoiceNo}) — ${formatCurrency(s.totalAmount)}`,
          tab: "accounting" as DashboardTab,
          msgId: undefined,
        })),
      ...systemPrices
        .filter(
          (sp) =>
            sp.name.toLowerCase().includes(q) ||
            sp.code.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .map((sp) => ({
          id: sp.id,
          label: `Katalog: [${sp.code}] ${sp.name} — ${formatCurrency(sp.unitPriceM2)}/m²`,
          tab: "catalog" as DashboardTab,
          msgId: undefined,
        })),
      ...b2bPartners
        .filter(
          (p) =>
            p.companyName.toLowerCase().includes(q) ||
            p.country.toLowerCase().includes(q) ||
            p.contactPerson.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .map((p) => ({
          id: p.id,
          label: `B2B Bayi: ${p.companyName} (${p.country})`,
          tab: "b2b" as DashboardTab,
          msgId: undefined,
        })),
    ];
  }, [globalQuery, messages, supplierTxs, systemPrices, b2bPartners]);

  if (!isAuthenticated) {
    return (
      <>
        <Helmet>
          <title>Süper Admin Girişi | Kardeşler Cam Balkon Yönetim Paneli</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/20 blur-[140px] rounded-full pointer-events-none" />

          <div className="w-full max-w-md relative z-10">
            <div className="mb-8 text-center flex flex-col items-center">
              <Logo
                variant="onDark"
                showTagline
                className="items-center"
              />
              <Badge
                variant="outline"
                className="mt-4 border-primary/40 bg-primary/10 text-primary px-3 py-1"
              >
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                Enterprise CRM, Muhasebe &amp; Teklif Yönetim Paneli
              </Badge>
            </div>

            <Card className="bg-slate-900/90 border-white/15 text-white backdrop-blur-xl rounded-3xl shadow-2xl">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" />
                  Süper Admin Girişi
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Müşteri cari hesaplarını, tedarikçi mal alım ödemelerini, kış bahçesi keşif randevularını ve teklifleri yönetmek için giriş yapın.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-5">
                  <Button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isLoggingIn || isAuthChecking}
                    className="w-full h-12 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm rounded-xl shadow-md flex items-center justify-center gap-3 border border-slate-200"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.24 24 12 24z"/>
                      <path fill="#FBBC05" d="M5.02 14.03A7.2 7.2 0 0 1 4.64 12c0-.7.13-1.39.38-2.03V6.83H1.01A12 12 0 0 0 0 12c0 1.94.46 3.77 1.01 5.17l4.01-3.14z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.24 0 3.05 2.8 1.01 6.83l4.01 3.14C6 6.94 8.76 4.75 12 4.75z"/>
                    </svg>
                    {isLoggingIn ? "Google ile Doğrulanıyor..." : "Google ile Giriş Yap (Süper Admin)"}
                  </Button>
                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-white/10" />
                    <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400">veya e-posta / şifre</span>
                    <div className="flex-grow border-t border-white/10" />
                  </div>
                </div>
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Süper Admin E-posta
                    </label>
                    <Input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="cebrailkara@gmail.com"
                      required
                      className="bg-slate-950/80 border-white/15 text-white placeholder:text-slate-500 h-11"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Şifre
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="bg-slate-950/80 border-white/15 text-white placeholder:text-slate-500 h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isAuthChecking && (
                    <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-200 text-xs font-medium flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                      Mevcut Firebase Auth oturumu doğrulanıyor...
                    </div>
                  )}

                  {loginError && (
                    <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-medium">
                      {loginError}
                    </div>
                  )}

                  {resetFeedback && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-medium ${
                        resetFeedback.ok
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                          : "bg-red-500/15 border-red-500/30 text-red-300"
                      }`}
                    >
                      {resetFeedback.message}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoggingIn || isAuthChecking}
                    className="btn-hero w-full h-11 text-base"
                  >
                    {isLoggingIn ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Firebase Auth Doğrulanıyor...
                      </>
                    ) : (
                      "Panele Giriş Yap"
                    )}
                  </Button>

                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      disabled={isSendingReset || isAuthChecking}
                      className="text-sky-400 hover:text-sky-300 font-semibold transition-colors disabled:opacity-50"
                    >
                      {isSendingReset
                        ? "Sıfırlama E-postası Gönderiliyor..."
                        : "Firebase Şifremi Sıfırla"}
                    </button>
                    <span className="text-slate-400 inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      JWT Token Korumalı
                    </span>
                  </div>
                </form>

                <div className="mt-6 pt-4 border-t border-white/10 text-center">
                  <a href="/"
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-primary transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Web Sitesine Dön
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    shortLabel: string;
    group: string;
    icon: React.FC<{ className?: string }>;
    badge?: number | string;
  }> = [
    {
      id: "overview",
      label: "Genel Dashboard",
      shortLabel: "Özet",
      group: "Yönetim & Analiz",
      icon: LayoutDashboard,
    },
    {
      id: "telemetry",
      label: "Tıklama & Ziyaretçi İstatistikleri",
      shortLabel: "İstatistik",
      group: "Yönetim & Analiz",
      icon: MousePointerClick,
      badge:
        visitorAnalytics.totalClicks > 0
          ? visitorAnalytics.totalClicks
          : undefined,
    },
    {
      id: "inbox",
      label: "İletişim & Talepler (CRM)",
      shortLabel: "Talepler",
      group: "Müşteri & Satış (CRM)",
      icon: Inbox,
      badge: stats.unread > 0 ? stats.unread : undefined,
    },
    {
      id: "kanban",
      label: "Proje İş Akışı (Kanban)",
      shortLabel: "Kanban",
      group: "Müşteri & Satış (CRM)",
      icon: Kanban,
      badge: messages.length > 0 ? messages.length : undefined,
    },
    {
      id: "calendar",
      label: "Keşif & Montaj Takvimi",
      shortLabel: "Takvim",
      group: "Müşteri & Satış (CRM)",
      icon: Calendar,
      badge: appointmentsList.length > 0 ? appointmentsList.length : undefined,
    },
    {
      id: "calculator",
      label: "Teklif & PDF Oluşturucu",
      shortLabel: "Teklif",
      group: "Müşteri & Satış (CRM)",
      icon: Calculator,
    },
    {
      id: "accounting",
      label: "Müşteri Cari & Tedarikçi",
      shortLabel: "Muhasebe",
      group: "Finans, Katalog & B2B",
      icon: Wallet,
    },
    {
      id: "catalog",
      label: "Sistem Kataloğu & Fiyatlar",
      shortLabel: "Katalog",
      group: "Finans, Katalog & B2B",
      icon: BookOpen,
      badge: isCatalogDirty ? "!" : undefined,
    },
    {
      id: "b2b",
      label: "Global B2B & İhracat Planı",
      shortLabel: "B2B",
      group: "Finans, Katalog & B2B",
      icon: Globe,
      badge:
        b2bApplications.length > 0
          ? `${b2bApplications.length} Yeni`
          : b2bPartners.length > 0
            ? b2bPartners.length
            : undefined,
    },
    {
      id: "settings",
      label: "Sistem Ayarları & Yedek",
      shortLabel: "Ayarlar",
      group: "Sistem",
      icon: Settings,
    },
  ];

  const activeNavMeta =
    navItems.find((item) => item.id === activeTab) || navItems[0];

  const navGroups = Array.from(new Set(navItems.map((n) => n.group)));

  return (
    <>
      <Helmet>
        <title>Enterprise Yönetim Paneli | Kardeşler Cam Balkon Adana & Kış Bahçesi</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-[#030712] text-slate-100 flex">
        {/* Mobile Drawer Backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Collapsible Left Sidebar (cukurovabartu ERP style) */}
        <aside
          className={`${
            mobileMenuOpen ? "fixed inset-y-0 left-0 z-50 flex" : "hidden lg:flex"
          } ${
            sidebarCollapsed ? "w-20" : "w-72"
          } bg-[#02050e] text-white border-r-2 border-slate-800 flex-col justify-between p-3.5 shrink-0 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen`}
        >
          <div className="space-y-4 overflow-y-auto pr-1 flex-1">
            {/* Sidebar Brand & Collapse Toggle */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/90">
              {!sidebarCollapsed && (
                <a href="/" className="min-w-0">
                  <Logo
                    variant="onDark"
                    size="sm"
                  />
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-400 mt-1 pl-0.5">
                    Kardeşler Cam Balkon ERP
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={() =>
                  mobileMenuOpen
                    ? setMobileMenuOpen(false)
                    : setSidebarCollapsed((c) => !c)
                }
                title={sidebarCollapsed ? "Menüyü Genişlet" : "Menüyü Daralt"}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 shrink-0 mx-auto lg:mx-0"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4" />
                ) : sidebarCollapsed ? (
                  <ChevronsRight className="w-4 h-4" />
                ) : (
                  <ChevronsLeft className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Grouped Vertical Navigation */}
            <nav className="space-y-4">
              {navGroups.map((group) => {
                const groupItems = navItems.filter((item) => item.group === group);
                return (
                  <div key={group} className="space-y-1">
                    {!sidebarCollapsed && (
                      <div className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        {group}
                      </div>
                    )}
                    {groupItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateTab(item.id)}
                          title={item.label}
                          className={`w-full flex items-center ${
                            sidebarCollapsed ? "justify-center" : "justify-between"
                          } px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                            isActive
                              ? "bg-primary text-white shadow-lg shadow-primary/25"
                              : "text-slate-300 hover:bg-[#0b1329] hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            {!sidebarCollapsed && (
                              <span className="truncate">{item.label}</span>
                            )}
                          </span>
                          {!sidebarCollapsed && item.badge !== undefined && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] rounded-full font-extrabold shrink-0 ${
                                isActive
                                  ? "bg-white text-slate-950"
                                  : item.id === "inbox"
                                  ? "bg-rose-600 text-white"
                                  : item.id === "catalog" && isCatalogDirty
                                  ? "bg-amber-500 text-slate-950"
                                  : "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Pinned Sidebar Footer Actions */}
          <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
            {!sidebarCollapsed ? (
              <>
                <a href="/"
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#0b1329] hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Web Sitesine Dön
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-1.5 text-slate-400 hover:text-red-400 font-bold transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Çıkış Yap
                </button>
              </>
            ) : (
              <>
                <a href="/"
                  title="Web Sitesine Dön"
                  className="flex items-center justify-center p-2.5 rounded-xl bg-[#0b1329] hover:bg-slate-800 border border-slate-700 text-slate-200"
                >
                  <ArrowLeft className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Çıkış Yap"
                  className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-red-400"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </aside>

        {/* Right ERP Workspace */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
          {/* Compact Top Command Bar */}
          <header className="h-16 bg-[#070d1e]/95 backdrop-blur-xl text-white border-b-2 border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Menüyü Aç"
                className="lg:hidden p-2 rounded-xl bg-[#0b1329] border border-slate-700 text-white"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-extrabold text-white truncate">
                    {activeNavMeta.label}
                  </h1>
                  <Badge className="hidden sm:inline-flex bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                    Süper Admin
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="hidden md:inline truncate">
                    {SUPER_ADMIN_EMAIL}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await testCloudConnection();
                      setCloudStatus(getCloudSyncStatus());
                      toast({
                        title: res.ok
                          ? "Firestore Bağlantısı Başarılı"
                          : "Firestore Bağlantı Hatası",
                        description: res.message,
                        variant: res.ok ? "default" : "destructive",
                      });
                    }}
                    className={`inline-flex items-center gap-1.5 font-bold ${
                      cloudStatus.ok ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        cloudStatus.ok
                          ? "bg-emerald-400 animate-pulse"
                          : "bg-rose-400"
                      }`}
                    />
                    {cloudStatus.ok
                      ? "Firestore Canlı"
                      : `Firestore Hatası (${cloudStatus.error || "İzin"})`}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#0b1329] hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 hidden md:flex items-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Ara (Ctrl+K)</span>
              </button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowNewLeadForm(true)}
                className="bg-primary/20 border-primary/40 text-primary hover:bg-primary/30 text-xs h-8 px-2.5 sm:px-3"
              >
                <PlusCircle className="w-3.5 h-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Yeni Müşteri</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetSupplierModalState();
                  navigateTab("accounting");
                  setShowNewSupplierModal(true);
                }}
                className="bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25 text-xs h-8 hidden sm:inline-flex"
              >
                <Truck className="w-3.5 h-3.5 mr-1.5" />
                Mal Alımı
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateTab("calculator")}
                className="bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 text-xs h-8 hidden xl:inline-flex"
              >
                <Calculator className="w-3.5 h-3.5 mr-1.5" />
                Teklif
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={loadMessages}
                disabled={isLoading}
                className="bg-slate-800/80 border-white/15 text-slate-200 hover:bg-slate-800 text-xs h-8 px-2.5"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 sm:mr-1.5 ${
                    isLoading ? "animate-spin" : ""
                  }`}
                />
                <span className="hidden sm:inline">Yenile</span>
              </Button>
            </div>
          </header>

          {/* Cloud Error Alert Banner if Firestore Permission/Network fails */}
          {!cloudStatus.ok && (
            <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  <strong>Bulut Veritabanı Uyarısı:</strong>{" "}
                  {cloudStatus.error || "Cloud Firestore bağlantısında hata oluştu."}
                  {cloudStatus.error?.includes("403") && (
                    <span className="ml-1.5 text-rose-300/90">
                      (Paylaşılan <code className="bg-black/30 px-1 rounded">osgb-c8120</code> projesindeki kurallar başka bir site dağıtımında ezilmiş olabilir; Ideal klasöründen <code className="bg-black/30 px-1 rounded">npx firebase deploy --only firestore:rules</code> çalıştırılmalıdır.)
                    </span>
                  )}
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={loadMessages}
                className="h-7 bg-rose-500/20 border-rose-500/40 text-rose-100 text-[11px]"
              >
                Yeniden Dene
              </Button>
            </div>
          )}

          {/* Global Ctrl+K Search Modal */}
          {searchOpen && (
            <div
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0b1329] border-2 border-slate-600 rounded-2xl max-w-lg w-full p-4 space-y-3 text-xs text-white shadow-2xl"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    autoFocus
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    placeholder="Müşteri, telefon, tedarikçi, B2B bayi veya sistem ara..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-sm text-white outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="p-2 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {globalSearchResults.map((res) => (
                    <button
                      key={`${res.tab}-${res.id}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setGlobalQuery("");
                        if (res.msgId) setSelectedId(res.msgId);
                        navigateTab(res.tab);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 font-semibold text-slate-200 hover:text-white flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{res.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </button>
                  ))}
                  {globalQuery.trim() && globalSearchResults.length === 0 && (
                    <div className="text-slate-400 p-4 text-center">
                      Sonuç bulunamadı.
                    </div>
                  )}
                  {!globalQuery.trim() && (
                    <div className="text-slate-400 p-3 text-center">
                      Aramak istediğiniz müşteri, fatura veya ürün adını yazın.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Manual New Lead Modal */}
          {showNewLeadForm && (
            <div
              onClick={() => setShowNewLeadForm(false)}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <Card
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20 text-white rounded-3xl shadow-2xl"
              >
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-primary" />
                      Yeni Müşteri, Cari &amp; Keşif Kaydı Oluştur
                    </CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowNewLeadForm(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      Kapat
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleCreateManualLead} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Müşteri Adı Soyadı *
                        </label>
                        <Input
                          required
                          value={newLead.name}
                          onChange={(e) =>
                            setNewLead({ ...newLead, name: e.target.value })
                          }
                          placeholder="Örn: Hakan Çelik"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Telefon Numarası *
                        </label>
                        <Input
                          required
                          value={newLead.phone}
                          onChange={(e) =>
                            setNewLead({ ...newLead, phone: e.target.value })
                          }
                          placeholder="0532 000 00 00"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          E-posta (Opsiyonel)
                        </label>
                        <Input
                          type="email"
                          value={newLead.email}
                          onChange={(e) =>
                            setNewLead({ ...newLead, email: e.target.value })
                          }
                          placeholder="musteri@ornek.com"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          İlçe / Bölge
                        </label>
                        <select
                          value={newLead.district}
                          onChange={(e) =>
                            setNewLead({ ...newLead, district: e.target.value })
                          }
                          className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                        >
                          {ADANA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          İlgilenilen Sistem
                        </label>
                        <select
                          value={newLead.systemType}
                          onChange={(e) =>
                            setNewLead({ ...newLead, systemType: e.target.value })
                          }
                          className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                        >
                          {SYSTEM_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Anlaşılan / Teklif Tutarı (₺)
                        </label>
                        <Input
                          type="number"
                          value={newLead.quoteAmount}
                          onChange={(e) =>
                            setNewLead({
                              ...newLead,
                              quoteAmount: e.target.value,
                            })
                          }
                          className="bg-slate-950 border-white/15 text-emerald-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Alınan Kapora / Tahsilat (₺)
                        </label>
                        <Input
                          type="number"
                          value={newLead.paidAmount}
                          onChange={(e) =>
                            setNewLead({
                              ...newLead,
                              paidAmount: e.target.value,
                            })
                          }
                          className="bg-slate-950 border-white/15 text-sky-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Tahmini Alan (m²)
                        </label>
                        <Input
                          type="number"
                          value={newLead.estimatedAreaM2}
                          onChange={(e) =>
                            setNewLead({
                              ...newLead,
                              estimatedAreaM2: e.target.value,
                            })
                          }
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Keşif Randevu Tarihi &amp; Ekip
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input
                            type="datetime-local"
                            value={newLead.appointmentDate}
                            onChange={(e) =>
                              setNewLead({
                                ...newLead,
                                appointmentDate: e.target.value,
                              })
                            }
                            className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                          />
                          <select
                            value={newLead.assignedTeam}
                            onChange={(e) =>
                              setNewLead({
                                ...newLead,
                                assignedTeam: e.target.value,
                              })
                            }
                            className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                          >
                            {FIELD_TEAMS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Proje &amp; Adres Detayı
                      </label>
                      <Textarea
                        rows={2}
                        value={newLead.message}
                        onChange={(e) =>
                          setNewLead({ ...newLead, message: e.target.value })
                        }
                        placeholder="Adres tarifi, istenen profil/cam rengi veya ödeme notu..."
                        className="bg-slate-950 border-white/15 text-white text-xs"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowNewLeadForm(false)}
                        className="bg-slate-800 border-white/15 text-slate-300 text-xs"
                      >
                        İptal
                      </Button>
                      <Button type="submit" className="bg-primary text-white text-xs">
                        Kaydı Oluştur
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Create / Edit Supplier Purchase Modal */}
          {showNewSupplierModal && (
            <div
              onClick={() => {
                setShowNewSupplierModal(false);
                resetSupplierModalState();
              }}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <Card
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20 text-white rounded-3xl shadow-2xl"
              >
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Truck className="w-5 h-5 text-amber-400" />
                      {editingSupplierId
                        ? "Mal Alımı & Tedarikçi Faturasını Düzenle"
                        : "Yeni Mal Alımı & Tedarikçi Ödeme Kaydı"}
                    </CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNewSupplierModal(false);
                        resetSupplierModalState();
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      Kapat
                    </Button>
                  </div>
                  <CardDescription className="text-xs text-slate-400">
                    Cam, alüminyum profil, motor, fitil veya aksesuar alınan yerlere yapılan ödemeleri ve kalan borçları kaydedin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSaveSupplierTx} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Mal Alınan Firma / Tedarikçi *
                        </label>
                        <Input
                          required
                          value={newSupplierTx.supplierName}
                          onChange={(e) =>
                            setNewSupplierTx({
                              ...newSupplierTx,
                              supplierName: e.target.value,
                            })
                          }
                          placeholder="Örn: Aslanlar Cam / Özkol Alüminyum"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Malzeme / Gider Kategorisi
                        </label>
                        <select
                          value={newSupplierTx.category}
                          onChange={(e) =>
                            setNewSupplierTx({
                              ...newSupplierTx,
                              category: e.target.value as SupplierCategory,
                            })
                          }
                          className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                        >
                          {SUPPLIER_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Toplam Fatura / Mal Alım Tutarı (₺) *
                        </label>
                        <Input
                          type="number"
                          required
                          value={newSupplierTx.totalAmount}
                          onChange={(e) =>
                            setNewSupplierTx({
                              ...newSupplierTx,
                              totalAmount: e.target.value,
                            })
                          }
                          placeholder="Örn: 85000"
                          className="bg-slate-950 border-white/15 text-amber-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Şu Ana Kadar Ödenen Tutar (₺)
                        </label>
                        <Input
                          type="number"
                          value={newSupplierTx.paidAmount}
                          onChange={(e) =>
                            setNewSupplierTx({
                              ...newSupplierTx,
                              paidAmount: e.target.value,
                            })
                          }
                          placeholder="Örn: 40000"
                          className="bg-slate-950 border-white/15 text-emerald-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Fatura / İrsaliye No
                        </label>
                        <Input
                          value={newSupplierTx.invoiceNo}
                          onChange={(e) =>
                            setNewSupplierTx({
                              ...newSupplierTx,
                              invoiceNo: e.target.value,
                            })
                          }
                          placeholder="Örn: ASL-2026-0912"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Ödeme Yöntemi &amp; Vade Tarihi
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={newSupplierTx.paymentMethod}
                            onChange={(e) =>
                              setNewSupplierTx({
                                ...newSupplierTx,
                                paymentMethod: e.target.value,
                              })
                            }
                            className="h-9 rounded-md bg-slate-950 border border-white/15 text-white px-2 text-xs"
                          >
                            <option value="Havale / EFT">Havale / EFT</option>
                            <option value="Nakit">Nakit</option>
                            <option value="Çek / Vadeli">Çek / Vadeli</option>
                            <option value="Kredi Kartı">Kredi Kartı</option>
                          </select>
                          <Input
                            type="date"
                            value={newSupplierTx.dueDate}
                            onChange={(e) =>
                              setNewSupplierTx({
                                ...newSupplierTx,
                                dueDate: e.target.value,
                              })
                            }
                            className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-300 font-semibold block mb-1">
                        Alınan Malzeme / İş Açıklaması
                      </label>
                      <Textarea
                        rows={2}
                        value={newSupplierTx.description}
                        onChange={(e) =>
                          setNewSupplierTx({
                            ...newSupplierTx,
                            description: e.target.value,
                          })
                        }
                        placeholder="Örn: 32 m² Bioklimatik Pergola 6063-T6 Antrasit profil ve Somfy motor alımı..."
                        className="bg-slate-950 border-white/15 text-white text-xs"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowNewSupplierModal(false);
                          resetSupplierModalState();
                        }}
                        className="bg-slate-800 border-white/15 text-slate-300 text-xs"
                      >
                        İptal
                      </Button>
                      <Button
                        type="submit"
                        className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                      >
                        {editingSupplierId
                          ? "Fatura Değişikliklerini Kaydet"
                          : "Mal Alımını Kaydet"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Create / Edit B2B Partner Modal */}
          {showNewB2BModal && (
            <div
              onClick={() => {
                setShowNewB2BModal(false);
                resetB2BModalState();
              }}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <Card
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20 text-white rounded-3xl shadow-2xl"
              >
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Globe className="w-5 h-5 text-sky-400" />
                      {editingB2BId
                        ? "B2B Bayi & Distribütör Kaydını Düzenle"
                        : "Yeni B2B Bayi & İhracat Distribütörü Ekle"}
                    </CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNewB2BModal(false);
                        resetB2BModalState();
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      Kapat
                    </Button>
                  </div>
                  <CardDescription className="text-xs text-slate-400">
                    Yurt dışı veya yurt içi kurumsal bayilerinizi iskonto kademesi ve teslimat (EXW Adana / FOB Mersin) şartlarıyla buluta kaydedin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSaveB2BPartner} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Firma / Bayi Ünvanı *
                        </label>
                        <Input
                          required
                          value={newB2BPartner.companyName}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              companyName: e.target.value,
                            })
                          }
                          placeholder="Örn: EuroGlass GmbH"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Ülke *
                        </label>
                        <Input
                          required
                          value={newB2BPartner.country}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              country: e.target.value,
                            })
                          }
                          placeholder="Örn: Almanya / Hollanda / BAE"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Şehir / Liman
                        </label>
                        <Input
                          value={newB2BPartner.city}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              city: e.target.value,
                            })
                          }
                          placeholder="Örn: Frankfurt / Rotterdam / Bakü"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Yetkili Kişi Adı
                        </label>
                        <Input
                          value={newB2BPartner.contactPerson}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              contactPerson: e.target.value,
                            })
                          }
                          placeholder="Örn: Murat Kaya"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          WhatsApp / Telefon *
                        </label>
                        <Input
                          required
                          value={newB2BPartner.phone}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              phone: e.target.value,
                            })
                          }
                          placeholder="+49 170 0000000"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Kurumsal E-posta
                        </label>
                        <Input
                          type="email"
                          value={newB2BPartner.email}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              email: e.target.value,
                            })
                          }
                          placeholder="info@firma.de"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          VAT / Vergi Numarası
                        </label>
                        <Input
                          value={newB2BPartner.vatNumber}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              vatNumber: e.target.value,
                            })
                          }
                          placeholder="DE123456789 / TR-Vergi No"
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Bayilik Kademesi &amp; İskonto
                        </label>
                        <select
                          value={newB2BPartner.tier}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              tier: e.target.value as B2BTier,
                            })
                          }
                          className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                        >
                          <option value="silver">Silver Partner (%15 İskonto)</option>
                          <option value="gold">Gold Partner (%25 İskonto)</option>
                          <option value="exclusive">Exclusive Distribütör (%35 İskonto)</option>
                          <option value="standard">Standart Bayi (%10 İskonto)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Teslim Şekli (Incoterm)
                        </label>
                        <select
                          value={newB2BPartner.incoterm}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              incoterm: e.target.value as
                                | "EXW Adana"
                                | "FOB Mersin"
                                | "CIF / DAP",
                            })
                          }
                          className="w-full h-9 rounded-md bg-slate-950 border border-white/15 text-white px-3 text-xs"
                        >
                          <option value="FOB Mersin">FOB Mersin Limanı</option>
                          <option value="EXW Adana">EXW Adana Fabrika</option>
                          <option value="CIF / DAP">CIF / DAP Adrese Teslim</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Yıllık Hedef Ciro (€ EUR)
                        </label>
                        <Input
                          type="number"
                          value={newB2BPartner.annualTargetEUR}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              annualTargetEUR: e.target.value,
                            })
                          }
                          className="bg-slate-950 border-white/15 text-emerald-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs text-slate-300 font-semibold block mb-1">
                          Odak Sistem Grupları
                        </label>
                        <Input
                          value={newB2BPartner.preferredSystems}
                          onChange={(e) =>
                            setNewB2BPartner({
                              ...newB2BPartner,
                              preferredSystems: e.target.value,
                            })
                          }
                          className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowNewB2BModal(false);
                          resetB2BModalState();
                        }}
                        className="bg-slate-800 border-white/15 text-slate-300 text-xs"
                      >
                        İptal
                      </Button>
                      <Button
                        type="submit"
                        className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                      >
                        {editingB2BId ? "Bayi Bilgilerini Güncelle" : "B2B Bayiyi Kaydet"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Content Workspace */}
          <main className="max-w-[1600px] w-full mx-auto px-4 lg:px-8 py-6 flex-1 space-y-6">
          {/* ==========================================
              TAB 1: OVERVIEW & ANALYTICS (100% REAL CLOUD DATA)
             ========================================== */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Modern Command Banner */}
              <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950/50 to-slate-900 border border-sky-500/25 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-extrabold text-white">
                        Gerçek Zamanlı Bulut Yönetim &amp; Telemetri Merkezi
                      </h2>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Cloud Firestore Canlı
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Mock veri ve localStorage tamamen kaldırılmıştır. İletişim formu mesajları, cari hesaplar ve sitedeki tüm buton/WhatsApp/telefon tıklamaları anlık olarak buluttan okunur.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigateTab("telemetry")}
                    className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-lg shadow-sky-500/25"
                  >
                    <MousePointerClick className="w-4 h-4 mr-1.5" />
                    Nereden Ne Tıklama Aldık? ({visitorAnalytics.totalClicks})
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigateTab("inbox")}
                    className="bg-slate-900 border-white/15 text-white hover:bg-slate-800 text-xs font-semibold"
                  >
                    <Inbox className="w-4 h-4 mr-1.5 text-primary" />
                    Gelen Mesajlar ({stats.total})
                  </Button>
                </div>
              </div>

              {/* 6 Modern Real-Time KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <Card
                  onClick={() => navigateTab("inbox")}
                  className="bg-slate-900/90 border-white/10 hover:border-primary/40 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-semibold uppercase">
                        İletişim &amp; Talepler
                      </span>
                      <Inbox className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-2xl font-extrabold text-white">
                      {stats.total}
                    </div>
                    <div className="text-[11px] text-sky-400">
                      {stats.unread} yeni mesaj • {stats.discovery} keşif
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => navigateTab("telemetry")}
                  className="bg-slate-900/90 border-emerald-500/25 hover:border-emerald-500/50 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-emerald-300 font-semibold uppercase">
                        WhatsApp Tıklaması
                      </span>
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-emerald-400">
                      {visitorAnalytics.whatsappClicks}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Siteden doğrudan WhatsApp&apos;a geçiş
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => navigateTab("telemetry")}
                  className="bg-slate-900/90 border-sky-500/25 hover:border-sky-500/50 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-sky-300 font-semibold uppercase">
                        Telefon Araması
                      </span>
                      <Phone className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-sky-400">
                      {visitorAnalytics.phoneClicks}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      0506 353 82 43 tıkla-ara sayısı
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => navigateTab("telemetry")}
                  className="bg-slate-900/90 border-purple-500/25 hover:border-purple-500/50 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-purple-300 font-semibold uppercase">
                        Ziyaretçi &amp; Gösterim
                      </span>
                      <Globe className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-white">
                      {visitorAnalytics.totalVisitors}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        / {visitorAnalytics.totalPageViews} sayfa
                      </span>
                    </div>
                    <div className="text-[11px] text-purple-300">
                      Toplam {visitorAnalytics.totalClicks} buton tıklaması
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => navigateTab("accounting")}
                  className="bg-slate-900/90 border-emerald-500/25 hover:border-emerald-500/50 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-emerald-300 font-semibold uppercase">
                        Müşteri Tahsilatı
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-xl font-extrabold text-emerald-400 truncate">
                      {formatCurrency(stats.totalCustomerPaid)}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      Alacak: {formatCurrency(stats.totalCustomerReceivable)}
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => navigateTab("accounting")}
                  className="bg-slate-900/90 border-amber-500/25 hover:border-amber-500/50 cursor-pointer transition-all text-white rounded-2xl"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-amber-300 font-semibold uppercase">
                        Tedarikçi Ödemesi
                      </span>
                      <ArrowDownRight className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="text-xl font-extrabold text-amber-400 truncate">
                      {formatCurrency(stats.totalSupplierPaid)}
                    </div>
                    <div className="text-[11px] text-rose-400 truncate">
                      Kalan Borç: {formatCurrency(stats.totalSupplierDebt)}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Live Click Sources & Top Clicked Buttons Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-6 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <MousePointerClick className="w-4 h-4 text-emerald-400" />
                        En Çok Tıklanan Butonlar &amp; Sayfalar
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-400">
                        Ziyaretçilerin hangi sayfada hangi butona tıkladığının canlı dökümü
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigateTab("telemetry")}
                      className="text-xs text-sky-400 hover:text-sky-300"
                    >
                      Tümünü Gör →
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {Object.keys(visitorAnalytics.byClickTarget).length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-2xl">
                        Henüz buton tıklaması kaydedilmedi. Sitede herhangi bir WhatsApp, telefon veya teklif butonuna tıklandığında burada anında listelenir.
                      </div>
                    ) : (
                      Object.entries(visitorAnalytics.byClickTarget)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 6)
                        .map(([targetLabel, count]) => (
                          <div
                            key={targetLabel}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-white/10 text-xs"
                          >
                            <span className="font-medium text-slate-200 truncate pr-3">
                              {targetLabel}
                            </span>
                            <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/30 shrink-0">
                              {count} Tıklama
                            </Badge>
                          </div>
                        ))
                    )}
                  </CardContent>
                </Card>

                <Card className="lg:col-span-6 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-sky-400" />
                        Ziyaretçiler Nereden Geliyor? (Trafik Kaynakları)
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-400">
                        Google Arama, Instagram, Doğrudan Giriş ve Referans dağılımı
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {Object.keys(visitorAnalytics.bySource).length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-2xl">
                        Henüz ziyaretçi kaynağı kaydedilmedi. Ziyaretçiler siteye girdiğinde Google, Instagram veya Doğrudan giriş bilgileri otomatik işlenir.
                      </div>
                    ) : (
                      Object.entries(visitorAnalytics.bySource)
                        .sort((a, b) => b[1] - a[1])
                        .map(([srcName, count]) => {
                          const totalSrc = Math.max(
                            1,
                            Object.values(visitorAnalytics.bySource).reduce(
                              (a, b) => a + b,
                              0
                            )
                          );
                          const pct = Math.round((count / totalSrc) * 100);
                          return (
                            <div
                              key={srcName}
                              className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-white">
                                  {srcName}
                                </span>
                                <span className="text-emerald-400 font-bold">
                                  {count} ziyaretçi (%{pct})
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      İlçelere Göre Gerçek Talep &amp; Teklif Hacmi (Bin ₺)
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      İletişim formu ve hesaplayıcıdan gelen gerçek müşteri taleplerinin ilçelere dağılımı
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-72 pt-2">
                    {districtChartData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-white/10 rounded-2xl">
                        Henüz müşteri talebi bulunmuyor. İletişim formundan mesaj geldiğinde ilçe grafiği otomatik oluşur.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={districtChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis
                            dataKey="district"
                            stroke="#94a3b8"
                            fontSize={11}
                          />
                          <YAxis stroke="#94a3b8" fontSize={11} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0f172a",
                              borderColor: "#334155",
                              borderRadius: "12px",
                              fontSize: "12px",
                            }}
                          />
                          <Bar
                            dataKey="talepler"
                            name="Talep Sayısı"
                            fill="#0ea5e9"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            dataKey="tutar"
                            name="Teklif (Bin ₺)"
                            fill="#10b981"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                <Card className="lg:col-span-5 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      Talep Edilen Sistem Dağılımı
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Gelen gerçek müşteri mesajlarındaki ürün grubu oranları
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-72 flex flex-col justify-between">
                    {systemDistributionData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-white/10 rounded-2xl">
                        Henüz sistem talebi bulunmuyor.
                      </div>
                    ) : (
                      <>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={systemDistributionData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={75}
                                paddingAngle={4}
                              >
                                {systemDistributionData.map((_, idx) => (
                                  <Cell
                                    key={idx}
                                    fill={CHART_COLORS[idx % CHART_COLORS.length]}
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#0f172a",
                                  borderColor: "#334155",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                          {systemDistributionData.slice(0, 4).map((item, idx) => (
                            <div
                              key={item.name}
                              className="flex items-center justify-between text-xs bg-slate-950/60 px-2.5 py-1.5 rounded-lg"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor:
                                      CHART_COLORS[idx % CHART_COLORS.length],
                                  }}
                                />
                                <span className="truncate text-slate-300">
                                  {item.name}
                                </span>
                              </div>
                              <span className="font-bold text-white ml-2">
                                {item.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 1.5: REAL-TIME CLICK & VISITOR TELEMETRY
             ========================================== */}
          {activeTab === "telemetry" && (
            <div className="space-y-6">
              {/* Header Bar */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900/95 via-slate-900/90 to-sky-950/40 p-5 rounded-3xl border border-sky-500/25 shadow-xl">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                      <Activity className="w-3.5 h-3.5 animate-pulse" />
                      CANLI BULUT TELEMETRİ • SIFIR MOCK VERİ • SIFIR LOCALSTORAGE
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[11px] font-bold">
                      <Globe className="w-3.5 h-3.5" />
                      GA4 Aktif: G-DTPYTPQ61L
                    </span>
                  </div>
                  <h2 className="text-lg md:text-xl font-extrabold text-white">
                    Gerçek Zamanlı Ziyaretçi &amp; Tıklama İstatistikleri
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Sitenize hangi kaynaktan (Google, Instagram, Doğrudan, Yapay Zeka) gelindiğini, hangi sayfada hangi butona (WhatsApp, Telefon, Teklif, Menü) tıklandığını anlık olarak takip edin.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={loadMessages}
                    className="bg-slate-950/90 border-white/15 text-sky-300 hover:bg-slate-800 text-xs h-9 rounded-xl"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} />
                    Verileri Şimdi Yenile
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleResetAnalytics}
                    className="bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20 text-xs h-9 rounded-xl"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    İstatistikleri Sıfırla
                  </Button>
                </div>
              </div>

              {/* 6 Telemetry KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <Card className="bg-slate-900/90 border-white/10 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-slate-400 font-semibold">Tekil Ziyaretçi</span>
                      <Globe className="w-4 h-4 text-sky-400" />
                    </div>
                    <p className="text-2xl font-black text-white">{visitorAnalytics.totalVisitors || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {visitorAnalytics.totalPageViews || 0} toplam sayfa görüntüleme
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-white/10 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-slate-400 font-semibold">Toplam Tıklama</span>
                      <MousePointerClick className="w-4 h-4 text-amber-400" />
                    </div>
                    <p className="text-2xl font-black text-amber-300">{visitorAnalytics.totalClicks || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Tüm buton ve bağlantı etkileşimleri
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-emerald-500/25 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-emerald-300 font-semibold">WhatsApp Tıklama</span>
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <p className="text-2xl font-black text-emerald-400">{visitorAnalytics.whatsappClicks || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Doğrudan WhatsApp hattına geçiş
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-sky-500/25 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-sky-300 font-semibold">Telefon Arama</span>
                      <Phone className="w-4 h-4 text-sky-400" />
                    </div>
                    <p className="text-2xl font-black text-sky-400">{visitorAnalytics.phoneClicks || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      0506 353 82 43 tıkla-ara
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-violet-500/25 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-violet-300 font-semibold">M² &amp; Teklif Butonu</span>
                      <Calculator className="w-4 h-4 text-violet-400" />
                    </div>
                    <p className="text-2xl font-black text-violet-300">{visitorAnalytics.quoteClicks || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Hesaplayıcı &amp; keşif talebi tıklaması
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-amber-500/25 text-white rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] text-amber-300 font-semibold">Form Gönderimi</span>
                      <Inbox className="w-4 h-4 text-amber-400" />
                    </div>
                    <p className="text-2xl font-black text-amber-300">{visitorAnalytics.formSubmits || 0}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      İletişim &amp; hesaplayıcı form kaydı
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Traffic Sources & Top Clicked Targets */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Traffic Sources (Nereden Geliyorlar?) */}
                <Card className="lg:col-span-5 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <Globe className="w-4 h-4 text-sky-400" />
                      Ziyaretçi &amp; Tıklama Kaynakları (Nereden Geliyorlar?)
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Referrer, UTM parametresi ve arama motoru kaynak analizi
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-2">
                    {Object.entries(visitorAnalytics.bySource || {}).length === 0 ? (
                      <div className="p-8 rounded-2xl bg-slate-950/60 border border-white/5 text-center">
                        <Globe className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 font-medium">
                          Henüz trafik kaynağı verisi oluşmadı. Ziyaretçiler siteye girdiğinde kaynaklar burada listelenir.
                        </p>
                      </div>
                    ) : (
                      Object.entries(visitorAnalytics.bySource || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([srcName, count]) => {
                          const totalSrc = Math.max(
                            1,
                            Object.values(visitorAnalytics.bySource || {}).reduce((s, v) => s + v, 0)
                          );
                          const pct = Math.round((count / totalSrc) * 100);
                          return (
                            <div
                              key={srcName}
                              className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-white">{srcName}</span>
                                <span className="text-sky-400 font-bold">
                                  {count} oturum ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full"
                                  style={{ width: `${Math.max(4, pct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}

                    {/* Cihaz & Dil Özeti */}
                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-center">
                        <Smartphone className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-400">Mobil Cihaz</p>
                        <p className="text-sm font-black text-white">
                          {visitorAnalytics.byDevice?.Mobil || 0}
                        </p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-center">
                        <Monitor className="w-4 h-4 text-sky-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-400">Masaüstü</p>
                        <p className="text-sm font-black text-white">
                          {visitorAnalytics.byDevice?.["Masaüstü"] || 0}
                        </p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-center">
                        <Layers className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-400">Tablet</p>
                        <p className="text-sm font-black text-white">
                          {visitorAnalytics.byDevice?.Tablet || 0}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Top Clicked Buttons (En Çok Tıklanan Butonlar & Hedefler) */}
                <Card className="lg:col-span-7 bg-slate-900/90 border-white/10 text-white rounded-3xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <MousePointerClick className="w-4 h-4 text-amber-400" />
                      En Çok Tıklanan Butonlar &amp; Etkileşim Noktaları
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Hangi sayfada hangi butona kaç kez tıklandığının tam dökümü
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    {Object.entries(visitorAnalytics.byClickTarget || {}).length === 0 ? (
                      <div className="p-8 rounded-2xl bg-slate-950/60 border border-white/5 text-center">
                        <MousePointerClick className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 font-medium">
                          Henüz buton tıklaması kaydedilmedi. Sitedeki WhatsApp, Telefon, Hesaplayıcı veya Menü butonlarına tıklandığında burada sıralanır.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                        {Object.entries(visitorAnalytics.byClickTarget || {})
                          .sort((a, b) => b[1] - a[1])
                          .map(([targetKey, count], idx) => {
                            const [pagePart, labelPart] = targetKey.includes(" → ")
                              ? targetKey.split(" → ")
                              : ["/", targetKey];
                            return (
                              <div
                                key={targetKey}
                                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-amber-500/30 transition-all"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold flex items-center justify-center shrink-0">
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-white truncate">
                                      {labelPart}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      Sayfa: <span className="text-sky-300 font-mono">{pagePart}</span>
                                    </p>
                                  </div>
                                </div>
                                <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 font-extrabold text-xs shrink-0">
                                  {count} tıklama
                                </Badge>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Page Performance Table (Sayfa Bazlı Görüntüleme vs Tıklama) */}
              <Card className="bg-slate-900/90 border-white/10 text-white rounded-3xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    Sayfa Bazlı Görüntüleme &amp; Tıklama Dönüşüm Tablosu
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    Hangi sayfanın ne kadar ziyaret edildiği ve o sayfadan kaç tıklama / aksiyon alındığı
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="py-2.5 px-3">Sayfa Yolu</th>
                          <th className="py-2.5 px-3">Görüntüleme</th>
                          <th className="py-2.5 px-3">Sayfadaki Tıklama</th>
                          <th className="py-2.5 px-3">Etkileşim Oranı</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {Object.entries(visitorAnalytics.byPage || {}).length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-400">
                              Henüz sayfa görüntüleme verisi yok.
                            </td>
                          </tr>
                        ) : (
                          Object.entries(visitorAnalytics.byPage || {})
                            .sort((a, b) => b[1] - a[1])
                            .map(([path, views]) => {
                              const clicksOnPage = (visitorAnalytics.byPageClicks || {})[path] || 0;
                              const ctr = views > 0 ? Math.min(100, Math.round((clicksOnPage / views) * 100)) : 0;
                              return (
                                <tr key={path} className="hover:bg-white/5">
                                  <td className="py-2.5 px-3 font-mono font-semibold text-sky-300">
                                    {path}
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-white">
                                    {views} görüntüleme
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-amber-300">
                                    {clicksOnPage} tıklama
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                      %{ctr} etkileşim
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Live Click Event Stream */}
              <Card className="bg-slate-900/90 border-white/10 text-white rounded-3xl">
                <CardHeader className="pb-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-400" />
                        Canlı Tıklama &amp; Ziyaretçi Hareket Akışı (Son Kayıtlar)
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-400">
                        Ziyaretçilerin hangi kaynaktan gelip hangi butona tıkladığının saniye saniye kaydı
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "all", label: "Tüm Hareketler" },
                          { id: "whatsapp_click", label: "WhatsApp" },
                          { id: "phone_click", label: "Telefon" },
                          { id: "quote_click", label: "Teklif / M²" },
                          { id: "form_submit", label: "Form Gönderimi" },
                          { id: "cta_click", label: "Buton / Menü" },
                          { id: "page_view", label: "Sayfa Ziyareti" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setTelemetryFilter(f.id)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                            telemetryFilter === f.id
                              ? "bg-primary text-white shadow"
                              : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-white/10"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="sticky top-0 bg-slate-950 z-10">
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="py-2.5 px-3">Tarih / Saat</th>
                          <th className="py-2.5 px-3">İşlem Türü</th>
                          <th className="py-2.5 px-3">Tıklanan Buton / Detay</th>
                          <th className="py-2.5 px-3">Sayfa</th>
                          <th className="py-2.5 px-3">Geldiği Kaynak</th>
                          <th className="py-2.5 px-3">Cihaz &amp; Dil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(visitorAnalytics.recentEvents || []).filter((ev) =>
                          telemetryFilter === "all" ? true : ev.type === telemetryFilter
                        ).length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              Bu filtrede henüz kayıtlı hareket bulunmuyor.
                            </td>
                          </tr>
                        ) : (
                          (visitorAnalytics.recentEvents || [])
                            .filter((ev) =>
                              telemetryFilter === "all" ? true : ev.type === telemetryFilter
                            )
                            .map((ev) => {
                              const badgeMap: Record<string, { label: string; cls: string }> = {
                                whatsapp_click: {
                                  label: "WhatsApp Tıklaması",
                                  cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
                                },
                                phone_click: {
                                  label: "Telefon Araması",
                                  cls: "bg-sky-500/20 text-sky-300 border-sky-500/30",
                                },
                                quote_click: {
                                  label: "Teklif / Hesaplama",
                                  cls: "bg-violet-500/20 text-violet-300 border-violet-500/30",
                                },
                                form_submit: {
                                  label: "İletişim Formu",
                                  cls: "bg-amber-500/20 text-amber-300 border-amber-500/30",
                                },
                                cta_click: {
                                  label: "Buton / Link Tıklaması",
                                  cls: "bg-rose-500/20 text-rose-300 border-rose-500/30",
                                },
                                page_view: {
                                  label: "Sayfa Görüntüleme",
                                  cls: "bg-slate-800 text-slate-300 border-white/10",
                                },
                              };
                              const b = badgeMap[ev.type] || badgeMap.page_view;
                              return (
                                <tr key={ev.id} className="hover:bg-white/5">
                                  <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                                    {new Date(ev.timestamp).toLocaleString("tr-TR", {
                                      day: "2-digit",
                                      month: "2-digit",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      second: "2-digit",
                                    })}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${b.cls}`}
                                    >
                                      {b.label}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 font-semibold text-white">
                                    {ev.label}
                                    {ev.targetUrl ? (
                                      <span className="block text-[10px] text-slate-400 font-mono truncate max-w-xs">
                                        {ev.targetUrl}
                                      </span>
                                    ) : null}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono text-sky-300">
                                    {ev.path}
                                  </td>
                                  <td className="py-2.5 px-3 text-amber-300 font-semibold">
                                    {ev.source}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-300">
                                    {ev.device} • {(ev.lang || "tr").toUpperCase()}
                                  </td>
                                </tr>
                              );
                            })
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ==========================================
              TAB 2: CRM INBOX & CUSTOMER MANAGEMENT
             ========================================== */}
          {activeTab === "inbox" && (
            <div className="space-y-5">
              {/* Filter & Search Bar */}
              <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-2xl border border-white/10">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: `Tümü (${messages.length})` },
                      { id: "new", label: `Yeni (${stats.unread})` },
                      { id: "read", label: "İnceleniyor" },
                      { id: "discovery", label: "Keşif Planlandı" },
                      { id: "quoted", label: "Teklif Verildi" },
                      { id: "production", label: "Üretim / Montaj" },
                      { id: "completed", label: "Tamamlandı" },
                      { id: "archived", label: "Arşiv" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        statusFilter === tab.id
                          ? "bg-primary text-white shadow-lg"
                          : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(
                        e.target.value as MessagePriority | "all"
                      )
                    }
                    className="h-9 rounded-xl bg-slate-950 border border-white/15 text-xs text-slate-200 px-3"
                  >
                    <option value="all">Tüm Öncelikler</option>
                    <option value="urgent">VIP / Acil</option>
                    <option value="high">Yüksek Öncelik</option>
                    <option value="normal">Normal</option>
                    <option value="low">Düşük</option>
                  </select>

                  {stats.unread > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleMarkAllRead}
                      className="bg-slate-800 border-white/15 text-xs text-sky-300 h-9"
                    >
                      <CheckCheck className="w-3.5 h-3.5 mr-1.5" />
                      Tümünü Okundu Yap
                    </Button>
                  )}

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="İsim, tel, ilçe, sistem ara..."
                      className="bg-slate-950/90 border-white/15 text-white pl-9 h-9 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Master-Detail CRM Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left List */}
                <div className="lg:col-span-5 space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
                  {filteredMessages.length === 0 ? (
                    <Card className="bg-slate-900/60 border-white/10 text-center py-14 rounded-2xl">
                      <CardContent className="space-y-3">
                        <Inbox className="w-10 h-10 text-slate-500 mx-auto" />
                        <p className="text-slate-300 font-semibold">
                          Bu filtrede müşteri kaydı bulunamadı
                        </p>
                        <Button
                          size="sm"
                          onClick={() => setShowNewLeadForm(true)}
                          className="bg-primary/20 text-primary border border-primary/30"
                        >
                          <PlusCircle className="w-4 h-4 mr-1.5" />
                          Yeni Müşteri &amp; Teklif Kaydı Ekle
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    filteredMessages.map((msg) => {
                      const isSelected = msg.id === selectedId;
                      const statusMeta =
                        STATUS_LABELS[msg.status] || STATUS_LABELS.new;
                      const prioMeta =
                        PRIORITY_LABELS[msg.priority] || PRIORITY_LABELS.normal;
                      const remaining = Math.max(
                        0,
                        (msg.quoteAmount || 0) - (msg.paidAmount || 0)
                      );
                      return (
                        <div
                          key={msg.id}
                          onClick={() => {
                            setSelectedId(msg.id);
                            if (msg.status === "new") {
                              handleStatusChange(msg, "read");
                            }
                          }}
                          className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                            isSelected
                              ? "bg-slate-800/95 border-primary shadow-lg"
                              : "bg-slate-900/80 border-white/10 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              {msg.status === "new" && (
                                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse shrink-0" />
                              )}
                              <h3 className="font-bold text-sm text-white truncate">
                                {msg.name || "İsimsiz Ziyaretçi"}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {msg.priority === "urgent" && (
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] ${prioMeta.badgeClass}`}
                                >
                                  VIP
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${statusMeta.badgeClass}`}
                              >
                                {statusMeta.label}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
                            <span className="font-semibold text-sky-300">
                              {msg.phone}
                            </span>
                            <span>•</span>
                            <span className="text-amber-300 font-medium">
                              {msg.district || "Adana"}
                            </span>
                            <span>•</span>
                            <span className="text-slate-300">
                              {msg.systemType}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-2.5">
                            {msg.message}
                          </p>

                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {msg.estimatedAreaM2 > 0 && (
                                <span className="px-2 py-0.5 rounded bg-slate-950 text-slate-200 font-semibold">
                                  {msg.estimatedAreaM2} m²
                                </span>
                              )}
                              {msg.quoteAmount > 0 && (
                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                                  Teklif: {formatCurrency(msg.quoteAmount)}
                                </span>
                              )}
                              {remaining > 0 && (
                                <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 font-semibold">
                                  Kalan: {formatCurrency(remaining)}
                                </span>
                              )}
                            </div>
                            <span>
                              {new Date(msg.createdAt).toLocaleDateString(
                                "tr-TR"
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right Detail CRM Panel */}
                <div className="lg:col-span-7">
                  {selectedMessage ? (
                    <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl shadow-xl">
                      <CardHeader className="border-b border-white/10 pb-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Badge
                                variant="outline"
                                className={
                                  STATUS_LABELS[selectedMessage.status]
                                    ?.badgeClass
                                }
                              >
                                {STATUS_LABELS[selectedMessage.status]?.label}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={
                                  PRIORITY_LABELS[
                                    selectedMessage.priority || "normal"
                                  ]?.badgeClass
                                }
                              >
                                {
                                  PRIORITY_LABELS[
                                    selectedMessage.priority || "normal"
                                  ]?.label
                                }{" "}
                                Öncelik
                              </Badge>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5 text-primary" />
                                {selectedMessage.source}
                              </span>
                            </div>
                            <CardTitle className="text-2xl font-extrabold text-white">
                              {selectedMessage.name}
                            </CardTitle>
                            <CardDescription className="text-slate-300 mt-1">
                              {selectedMessage.subject}
                            </CardDescription>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleOpenInCalculator(selectedMessage)
                              }
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              <Calculator className="w-3.5 h-3.5 mr-1.5" />
                              Teklif Hazırla / PDF
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(selectedMessage)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Primary Contact Actions */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4">
                          <a
                            href={`https://wa.me/${formatPhoneForWhatsApp(
                              selectedMessage.phone
                            )}?text=${encodeURIComponent(
                              `Merhaba ${selectedMessage.name}, Kardeşler Cam Balkon & Kış Bahçesi Sistemleri'nden ulaşıyoruz. ${selectedMessage.systemType} talebinizle ilgili ücretsiz keşif ve fiyatlandırma için nasıl yardımcı olabiliriz?`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all"
                          >
                            <MessageCircle className="w-4 h-4" />
                            WhatsApp ile Yanıtla
                          </a>

                          <a
                            href={`tel:${selectedMessage.phone}`}
                            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all"
                          >
                            <Phone className="w-4 h-4" />
                            Hemen Ara ({selectedMessage.phone})
                          </a>

                          {selectedMessage.email ? (
                            <a
                              href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                                "Kardeşler Cam Balkon & Kış Bahçesi Fiyat Teklifi"
                              )}`}
                              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition-all truncate"
                            >
                              <Mail className="w-4 h-4 shrink-0" />
                              <span className="truncate">
                                {selectedMessage.email}
                              </span>
                            </a>
                          ) : (
                            <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800/40 text-slate-500 text-xs border border-white/5">
                              <Mail className="w-4 h-4" />
                              E-posta Yok
                            </div>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="p-6 space-y-6">
                        {/* Customer Message */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                            Müşteri Mesajı &amp; Talep İçeriği
                          </h4>
                          <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
                            {selectedMessage.message}
                          </div>
                        </div>

                        {/* Pipeline Status Switcher */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                            İş Akışı &amp; Aşama Durumu
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                "new",
                                "read",
                                "discovery",
                                "quoted",
                                "production",
                                "completed",
                                "archived",
                              ] as MessageStatus[]
                            ).map((st) => (
                              <button
                                key={st}
                                onClick={() =>
                                  handleStatusChange(selectedMessage, st)
                                }
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                  selectedMessage.status === st
                                    ? STATUS_LABELS[st].badgeClass
                                    : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-white"
                                }`}
                              >
                                {STATUS_LABELS[st].label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Editable Project, CRM & Financial Metadata */}
                        <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                              <Wrench className="w-3.5 h-3.5" />
                              Proje, Keşif &amp; Müşteri Cari Hesap Yönetimi
                            </h4>
                            {Number(quoteDraft) > 0 && (
                              <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/40 text-xs">
                                Kalan Müşteri Bakiyesi:{" "}
                                {formatCurrency(
                                  Math.max(
                                    0,
                                    (parseFloat(quoteDraft) || 0) -
                                      (parseFloat(paidDraft) || 0)
                                  )
                                )}
                              </Badge>
                            )}
                          </div>

                          {/* Editable Customer Contact Identity */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-white/10">
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Müşteri Adı / Ünvan
                              </label>
                              <Input
                                value={nameDraft}
                                onChange={(e) => setNameDraft(e.target.value)}
                                placeholder="Ad Soyad"
                                className="bg-slate-900 border-white/15 text-white h-9 text-xs font-semibold"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Telefon Numarası
                              </label>
                              <Input
                                value={phoneDraft}
                                onChange={(e) => setPhoneDraft(e.target.value)}
                                placeholder="05xx xxx xx xx"
                                className="bg-slate-900 border-white/15 text-sky-300 h-9 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                E-posta Adresi
                              </label>
                              <Input
                                type="email"
                                value={emailDraft}
                                onChange={(e) => setEmailDraft(e.target.value)}
                                placeholder="ornek@mail.com"
                                className="bg-slate-900 border-white/15 text-slate-200 h-9 text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                İlçe / Bölge
                              </label>
                              <select
                                value={districtDraft}
                                onChange={(e) =>
                                  setDistrictDraft(e.target.value)
                                }
                                className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                              >
                                {ADANA_DISTRICTS.map((d) => (
                                  <option key={d} value={d}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Sistem Grubu
                              </label>
                              <select
                                value={systemTypeDraft}
                                onChange={(e) =>
                                  setSystemTypeDraft(e.target.value)
                                }
                                className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                              >
                                {SYSTEM_OPTIONS.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Tahmini Alan (m²)
                              </label>
                              <Input
                                type="number"
                                value={areaDraft}
                                onChange={(e) => setAreaDraft(e.target.value)}
                                className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Toplam Teklif / Sözleşme (₺)
                              </label>
                              <Input
                                type="number"
                                value={quoteDraft}
                                onChange={(e) => setQuoteDraft(e.target.value)}
                                className="bg-slate-900 border-white/15 text-emerald-400 font-bold h-9 text-xs"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Alınan Kapora / Tahsilat (₺)
                              </label>
                              <Input
                                type="number"
                                value={paidDraft}
                                onChange={(e) => setPaidDraft(e.target.value)}
                                className="bg-slate-900 border-white/15 text-sky-400 font-bold h-9 text-xs"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Ödeme Yöntemi
                              </label>
                              <select
                                value={paymentMethodDraft}
                                onChange={(e) =>
                                  setPaymentMethodDraft(e.target.value)
                                }
                                className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                              >
                                <option value="Havale / EFT">
                                  Havale / EFT
                                </option>
                                <option value="Nakit">Nakit</option>
                                <option value="Kredi Kartı">Kredi Kartı</option>
                                <option value="Çek / Vadeli">
                                  Çek / Vadeli
                                </option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Keşif / Montaj Tarihi
                              </label>
                              <Input
                                type="datetime-local"
                                value={appointmentDraft}
                                onChange={(e) =>
                                  setAppointmentDraft(e.target.value)
                                }
                                className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Atanan Saha / Montaj Ekibi
                              </label>
                              <select
                                value={teamDraft}
                                onChange={(e) => setTeamDraft(e.target.value)}
                                className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                              >
                                {FIELD_TEAMS.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-400 block mb-1">
                                Öncelik Seviyesi
                              </label>
                              <select
                                value={priorityDraft}
                                onChange={(e) =>
                                  setPriorityDraft(
                                    e.target.value as MessagePriority
                                  )
                                }
                                className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                              >
                                <option value="normal">Normal Öncelik</option>
                                <option value="high">Yüksek Öncelik</option>
                                <option value="urgent">VIP / Acil</option>
                                <option value="low">Düşük Öncelik</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">
                              Müşteri Talep İçeriği / Mesaj Detayı (Düzenlenebilir)
                            </label>
                            <Textarea
                              rows={2}
                              value={messageDraft}
                              onChange={(e) => setMessageDraft(e.target.value)}
                              placeholder="Müşterinin talep ve ölçü açıklaması..."
                              className="bg-slate-900 border-white/15 text-slate-200 text-xs resize-none mb-3"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">
                              Yönetici, Keşif &amp; Muhasebe Notları
                            </label>
                            <Textarea
                              rows={3}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Örn: Çukurova Güzelyalı 600x400cm Bioklimatik + 3 cephe giyotin cam. Yarısı peşin alındı..."
                              className="bg-slate-900 border-white/15 text-white text-xs resize-none"
                            />
                          </div>

                          <div className="flex justify-end">
                            <Button
                              size="sm"
                              onClick={handleSaveCrmDetails}
                              disabled={isSavingCrm}
                              className="bg-primary hover:bg-primary/90 text-white text-xs font-bold"
                            >
                              <Save className="w-3.5 h-3.5 mr-1.5" />
                              {isSavingCrm
                                ? "Kaydediliyor..."
                                : "Proje & Cari Bilgilerini Kaydet"}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-slate-900/60 border-white/10 text-center py-20 rounded-3xl">
                      <CardContent className="space-y-2">
                        <Mail className="w-10 h-10 text-slate-500 mx-auto" />
                        <p className="text-slate-300 font-medium">
                          Detaylarını görmek için soldaki listeden bir müşteri seçin.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 3: CUSTOMER CARI & SUPPLIER ACCOUNTING
             ========================================== */}
          {activeTab === "accounting" && (
            <div className="space-y-6">
              {/* Accounting Financial KPI Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-slate-900/90 border-emerald-500/30 text-white rounded-2xl">
                  <CardContent className="p-5 space-y-1">
                    <div className="flex items-center justify-between text-emerald-400">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Tahsil Edilen (Müşteri Giriş)
                      </span>
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-white">
                      {formatCurrency(stats.totalCustomerPaid)}
                    </p>
                    <p className="text-xs text-slate-400">
                      Toplam Sözleşme: {formatCurrency(stats.totalQuoteVolume)}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-sky-500/30 text-white rounded-2xl">
                  <CardContent className="p-5 space-y-1">
                    <div className="flex items-center justify-between text-sky-400">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Müşterilerden Kalan Alacak
                      </span>
                      <Receipt className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-sky-300">
                      {formatCurrency(stats.totalCustomerReceivable)}
                    </p>
                    <p className="text-xs text-slate-400">
                      Montaj ve teslimde tahsil edilecek bakiye
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-amber-500/30 text-white rounded-2xl">
                  <CardContent className="p-5 space-y-1">
                    <div className="flex items-center justify-between text-amber-400">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Mal Alınan Yerlere Ödenen
                      </span>
                      <Truck className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-amber-300">
                      {formatCurrency(stats.totalSupplierPaid)}
                    </p>
                    <p className="text-xs text-slate-400">
                      Toplam Mal Alımı:{" "}
                      {formatCurrency(stats.totalSupplierPurchases)}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/90 border-rose-500/30 text-white rounded-2xl">
                  <CardContent className="p-5 space-y-1">
                    <div className="flex items-center justify-between text-rose-400">
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Tedarikçilere Kalan Borç
                      </span>
                      <ArrowDownRight className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-extrabold text-rose-400">
                      {formatCurrency(stats.totalSupplierDebt)}
                    </p>
                    <p className="text-xs text-emerald-400 font-semibold">
                      Net Kasa: {formatCurrency(stats.netCashBalance)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Section 1: Mal Alınan Yerler & Tedarikçi Ödemeleri */}
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Truck className="w-5 h-5 text-amber-400" />
                      Mal Alınan Yerler (Tedarikçi Cari &amp; Ödeme Takibi)
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Cam, alüminyum profil, motor, fitil ve aksesuar tedarikçilerine yapılan ödemeler ve kalan borç bakiyeleri
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <Input
                        value={accountingSearch}
                        onChange={(e) => setAccountingSearch(e.target.value)}
                        placeholder="Tedarikçi, fatura, cari ara..."
                        className="h-8 w-52 pl-8 pr-7 bg-slate-950 border-white/15 text-xs text-white"
                      />
                      {accountingSearch && (
                        <button
                          type="button"
                          onClick={() => setAccountingSearch("")}
                          aria-label="Aramayı Temizle"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportAccountingCsv}
                      className="bg-slate-800 border-white/15 text-xs text-slate-200"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                      Tedarikçi Ekstresi İndir
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        resetSupplierModalState();
                        setShowNewSupplierModal(true);
                      }}
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      Yeni Mal Alımı / Fatura Ekle
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 uppercase">
                          <th className="py-3 px-3">Mal Alınan Tedarikçi</th>
                          <th className="py-3 px-3">Kategori</th>
                          <th className="py-3 px-3">Malzeme / Fatura Detayı</th>
                          <th className="py-3 px-3">Toplam Tutar</th>
                          <th className="py-3 px-3">Ödenen</th>
                          <th className="py-3 px-3">Kalan Borç</th>
                          <th className="py-3 px-3">Vade</th>
                          <th className="py-3 px-3 text-right">Hızlı Ödeme İşlemi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {(() => {
                          const q = accountingSearch.trim().toLocaleLowerCase("tr-TR");
                          const filteredSuppliers = q
                            ? supplierTxs.filter((tx) =>
                                `${tx.supplierName} ${tx.category} ${tx.invoiceNo} ${tx.description} ${tx.paymentMethod}`
                                  .toLocaleLowerCase("tr-TR")
                                  .includes(q)
                              )
                            : supplierTxs;

                          if (supplierTxs.length === 0) {
                            return (
                              <tr>
                                <td
                                  colSpan={8}
                                  className="py-10 px-4 text-center text-slate-400"
                                >
                                  <div className="space-y-2.5">
                                    <Truck className="w-8 h-8 text-amber-400/70 mx-auto" />
                                    <p className="text-xs font-semibold text-slate-300">
                                      Henüz mal alımı veya tedarikçi ödeme kaydı eklenmemiş.
                                    </p>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() => {
                                        resetSupplierModalState();
                                        setShowNewSupplierModal(true);
                                      }}
                                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                                    >
                                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                                      İlk Tedarikçi / Mal Alım Kaydını Ekle
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          if (filteredSuppliers.length === 0) {
                            return (
                              <tr>
                                <td
                                  colSpan={8}
                                  className="py-8 px-4 text-center text-slate-400 text-xs"
                                >
                                  &quot;{accountingSearch}&quot; aramasıyla eşleşen tedarikçi/fatura kaydı bulunamadı.{" "}
                                  <button
                                    type="button"
                                    onClick={() => setAccountingSearch("")}
                                    className="text-sky-400 underline ml-1"
                                  >
                                    Aramayı Temizle
                                  </button>
                                </td>
                              </tr>
                            );
                          }

                          return filteredSuppliers.map((tx) => {
                            const debt = Math.max(
                              0,
                              (tx.totalAmount || 0) - (tx.paidAmount || 0)
                            );
                            const isPaid = debt === 0;
                            const submitCustomSupplier = () => {
                              const val = parseFloat(
                                customSupplierPay[tx.id] || "0"
                              );
                              if (!val || val <= 0) {
                                toast({
                                  title: "Geçersiz Tutar",
                                  description: "Lütfen 0'dan büyük bir ödeme tutarı girin.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              handlePaySupplier(tx.id, Math.min(debt, val));
                              setCustomSupplierPay((prev) => ({
                                ...prev,
                                [tx.id]: "",
                              }));
                            };

                            return (
                              <tr key={tx.id} className="hover:bg-slate-950/60">
                                <td className="py-3.5 px-3 font-bold text-white">
                                  {tx.supplierName}
                                  <div className="text-[10px] font-mono text-slate-400">
                                    {tx.invoiceNo} • {tx.paymentMethod}
                                  </div>
                                </td>
                                <td className="py-3.5 px-3">
                                  <Badge
                                    variant="outline"
                                    className="border-amber-500/30 bg-amber-500/10 text-amber-300 text-[10px]"
                                  >
                                    {tx.category}
                                  </Badge>
                                </td>
                                <td className="py-3.5 px-3 text-slate-300 max-w-xs">
                                  {tx.description}
                                </td>
                                <td className="py-3.5 px-3 font-bold text-white whitespace-nowrap">
                                  {formatCurrency(tx.totalAmount)}
                                </td>
                                <td className="py-3.5 px-3 font-bold text-emerald-400 whitespace-nowrap">
                                  {formatCurrency(tx.paidAmount)}
                                </td>
                                <td className="py-3.5 px-3 font-bold whitespace-nowrap">
                                  {isPaid ? (
                                    <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                                      Borç Yok (Ödendi)
                                    </Badge>
                                  ) : (
                                    <span className="text-rose-400 font-extrabold">
                                      {formatCurrency(debt)}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                                  {tx.dueDate}
                                </td>
                                <td className="py-3.5 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                    {!isPaid && (
                                      <>
                                        <div className="inline-flex items-center gap-1">
                                          <Input
                                            type="number"
                                            placeholder="Özel ₺"
                                            value={customSupplierPay[tx.id] || ""}
                                            onChange={(e) =>
                                              setCustomSupplierPay((prev) => ({
                                                ...prev,
                                                [tx.id]: e.target.value,
                                              }))
                                            }
                                            onKeyDown={(e) => {
                                              if (e.key === "Enter") {
                                                e.preventDefault();
                                                submitCustomSupplier();
                                              }
                                            }}
                                            className="w-24 h-7 bg-slate-950 border-white/20 text-white text-[11px] px-2"
                                          />
                                          <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={submitCustomSupplier}
                                            className="h-7 px-2 bg-amber-500/20 border-amber-500/40 text-[11px] text-amber-300 font-bold"
                                          >
                                            Öde
                                          </Button>
                                        </div>
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            handlePaySupplier(
                                              tx.id,
                                              Math.min(debt, 25000)
                                            )
                                          }
                                          className="h-7 px-2 bg-slate-800 border-white/15 text-[11px] text-amber-300"
                                        >
                                          +25.000 ₺
                                        </Button>
                                        <Button
                                          type="button"
                                          size="sm"
                                          onClick={() =>
                                            handlePaySupplier(tx.id, debt)
                                          }
                                          className="h-7 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-[11px] text-white font-bold"
                                        >
                                          Tamamını Kapat
                                        </Button>
                                      </>
                                    )}
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Fatura / Tedarikçi Düzenle"
                                      onClick={() => openEditSupplierModal(tx)}
                                      className="h-7 w-7 p-0 text-sky-400 hover:text-sky-300"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Kaydı Sil"
                                      onClick={() => handleDeleteSupplierTx(tx.id)}
                                      className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Section 2: Müşteri Cari Hesap & Tahsilat Takip Tablosu */}
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-emerald-400" />
                      Müşteri Cari Hesap, Kapora &amp; Alacak Takibi
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Müşterilere verilen fiyat teklifleri, alınan kapora/tahsilatlar ve kalan alacak bakiyeleri
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <Input
                        value={accountingSearch}
                        onChange={(e) => setAccountingSearch(e.target.value)}
                        placeholder="Müşteri adı, tel, ilçe ara..."
                        className="h-8 w-52 pl-8 pr-7 bg-slate-950 border-white/15 text-xs text-white"
                      />
                      {accountingSearch && (
                        <button
                          type="button"
                          onClick={() => setAccountingSearch("")}
                          aria-label="Aramayı Temizle"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleExportCsv}
                      className="bg-slate-800 border-white/15 text-xs text-slate-200"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                      Müşteri Cari CSV
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setShowNewLeadForm(true)}
                      className="bg-primary text-white text-xs font-bold"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      Yeni Müşteri Cari Kartı Aç
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 uppercase">
                          <th className="py-3 px-3">Müşteri Adı &amp; Tel</th>
                          <th className="py-3 px-3">Bölge &amp; Sistem</th>
                          <th className="py-3 px-3">Sözleşme / Teklif</th>
                          <th className="py-3 px-3">Alınan Tahsilat</th>
                          <th className="py-3 px-3">Kalan Alacak</th>
                          <th className="py-3 px-3 text-right">Hızlı Tahsilat &amp; İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {(() => {
                          const q = accountingSearch.trim().toLocaleLowerCase("tr-TR");
                          const filteredCustomers = q
                            ? messages.filter((m) =>
                                `${m.name} ${m.phone} ${m.email} ${m.district} ${m.systemType} ${m.notes}`
                                  .toLocaleLowerCase("tr-TR")
                                  .includes(q)
                              )
                            : messages;

                          if (messages.length === 0) {
                            return (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="py-10 px-4 text-center text-slate-400"
                                >
                                  <div className="space-y-2.5">
                                    <Wallet className="w-8 h-8 text-emerald-400/70 mx-auto" />
                                    <p className="text-xs font-semibold text-slate-300">
                                      Henüz müşteri cari kaydı bulunmuyor.
                                    </p>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() => setShowNewLeadForm(true)}
                                      className="bg-primary text-white text-xs font-bold"
                                    >
                                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                                      Yeni Müşteri Cari Kartı Ekle
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          if (filteredCustomers.length === 0) {
                            return (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="py-8 px-4 text-center text-slate-400 text-xs"
                                >
                                  &quot;{accountingSearch}&quot; aramasıyla eşleşen müşteri cari kaydı bulunamadı.{" "}
                                  <button
                                    type="button"
                                    onClick={() => setAccountingSearch("")}
                                    className="text-sky-400 underline ml-1"
                                  >
                                    Aramayı Temizle
                                  </button>
                                </td>
                              </tr>
                            );
                          }

                          return filteredCustomers.map((m) => {
                            const rem = Math.max(
                              0,
                              (m.quoteAmount || 0) - (m.paidAmount || 0)
                            );
                            const submitCustomQuote = () => {
                              const val = parseFloat(
                                customCustomerQuote[m.id] || "0"
                              );
                              if (!val || val <= 0) {
                                toast({
                                  title: "Geçersiz Teklif Tutarı",
                                  description: "Lütfen 0'dan büyük bir sözleşme tutarı girin.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              handleQuickCustomerQuote(m, val);
                              setCustomCustomerQuote((prev) => ({
                                ...prev,
                                [m.id]: "",
                              }));
                            };
                            const submitCustomPay = () => {
                              const val = parseFloat(
                                customCustomerPay[m.id] || "0"
                              );
                              if (!val || val <= 0) {
                                toast({
                                  title: "Geçersiz Tahsilat Tutarı",
                                  description: "Lütfen 0'dan büyük bir tahsilat tutarı girin.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              handleQuickCustomerPayment(m, val);
                              setCustomCustomerPay((prev) => ({
                                ...prev,
                                [m.id]: "",
                              }));
                            };

                            return (
                              <tr key={m.id} className="hover:bg-slate-950/60">
                                <td className="py-3.5 px-3">
                                  <div className="font-bold text-white">
                                    {m.name}
                                  </div>
                                  <div className="text-[11px] text-sky-400">
                                    {m.phone}
                                  </div>
                                </td>
                                <td className="py-3.5 px-3 text-slate-300">
                                  <strong>{m.district}</strong> • {m.systemType}{" "}
                                  {m.estimatedAreaM2 > 0
                                    ? `(${m.estimatedAreaM2} m²)`
                                    : ""}
                                </td>
                                <td className="py-3.5 px-3 font-bold text-white whitespace-nowrap">
                                  {m.quoteAmount > 0 ? (
                                    formatCurrency(m.quoteAmount)
                                  ) : (
                                    <div className="inline-flex items-center gap-1">
                                      <Input
                                        type="number"
                                        placeholder="Teklif ₺ gir"
                                        value={customCustomerQuote[m.id] || ""}
                                        onChange={(e) =>
                                          setCustomCustomerQuote((prev) => ({
                                            ...prev,
                                            [m.id]: e.target.value,
                                          }))
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter") {
                                            e.preventDefault();
                                            submitCustomQuote();
                                          }
                                        }}
                                        className="w-28 h-7 bg-slate-950 border-white/20 text-emerald-400 text-[11px] px-2"
                                      />
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={submitCustomQuote}
                                        className="h-7 px-2 bg-emerald-500/20 border-emerald-500/40 text-[10px] text-emerald-300 font-bold"
                                      >
                                        Tanımla
                                      </Button>
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-3 font-bold text-emerald-400 whitespace-nowrap">
                                  {formatCurrency(m.paidAmount || 0)}
                                </td>
                                <td className="py-3.5 px-3 font-bold whitespace-nowrap">
                                  {m.quoteAmount > 0 && rem === 0 ? (
                                    <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                                      Tamamı Tahsil Edildi
                                    </Badge>
                                  ) : rem > 0 ? (
                                    <span className="text-sky-300 font-extrabold">
                                      {formatCurrency(rem)}
                                    </span>
                                  ) : (
                                    <span className="text-slate-500">-</span>
                                  )}
                                </td>
                                <td className="py-3.5 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                    <div className="inline-flex items-center gap-1">
                                      <Input
                                        type="number"
                                        placeholder="Tahsilat ₺"
                                        value={customCustomerPay[m.id] || ""}
                                        onChange={(e) =>
                                          setCustomCustomerPay((prev) => ({
                                            ...prev,
                                            [m.id]: e.target.value,
                                          }))
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter") {
                                            e.preventDefault();
                                            submitCustomPay();
                                          }
                                        }}
                                        className="w-24 h-7 bg-slate-950 border-white/20 text-white text-[11px] px-2"
                                      />
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={submitCustomPay}
                                        className="h-7 px-2 bg-sky-500/20 border-sky-500/40 text-[11px] text-sky-300 font-bold"
                                      >
                                        Tahsil Et
                                      </Button>
                                    </div>
                                    {rem > 0 && (
                                      <>
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            handleQuickCustomerPayment(
                                              m,
                                              Math.min(rem, 25000)
                                            )
                                          }
                                          className="h-7 px-2 bg-slate-800 border-white/15 text-[11px] text-sky-300"
                                        >
                                          +25.000 ₺
                                        </Button>
                                        <Button
                                          type="button"
                                          size="sm"
                                          onClick={() =>
                                            handleQuickCustomerPayment(m, rem)
                                          }
                                          className="h-7 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-[11px] text-white font-bold"
                                        >
                                          Bakiyeyi Kapat
                                        </Button>
                                      </>
                                    )}
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedId(m.id);
                                        navigateTab("inbox");
                                      }}
                                      className="h-7 px-2.5 bg-slate-800 border-white/15 text-[11px] text-white"
                                    >
                                      Cari Düzenle
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ==========================================
              TAB 4: KANBAN PROJECT PIPELINE BOARD
             ========================================== */}
          {activeTab === "kanban" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Kanban className="w-5 h-5 text-primary" />
                    Proje &amp; Satış İş Akışı Panosu (Kanban)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Müşteri taleplerini ilk iletişimden keşif, teklif, üretim ve montaj teslimine kadar adım adım takip edin.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <Input
                      value={kanbanSearch}
                      onChange={(e) => setKanbanSearch(e.target.value)}
                      placeholder="Proje, müşteri, ilçe ara..."
                      className="h-8 w-52 pl-8 pr-7 bg-slate-900 border-white/15 text-xs text-white"
                    />
                    {kanbanSearch && (
                      <button
                        type="button"
                        onClick={() => setKanbanSearch("")}
                        aria-label="Aramayı Temizle"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("archived");
                      navigateTab("inbox");
                    }}
                    className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs text-slate-300 flex items-center gap-1.5"
                  >
                    Arşivlenmiş (
                    {messages.filter((m) => m.status === "archived").length})
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowNewLeadForm(true)}
                    className="bg-primary text-white text-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                    Yeni Proje Kartı Ekle
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
                {(
                  [
                    {
                      status: "new" as MessageStatus,
                      title: "1. Yeni Talep",
                      next: "discovery" as MessageStatus,
                    },
                    {
                      status: "discovery" as MessageStatus,
                      title: "2. Keşif Planlandı",
                      next: "quoted" as MessageStatus,
                    },
                    {
                      status: "quoted" as MessageStatus,
                      title: "3. Teklif Verildi",
                      next: "production" as MessageStatus,
                    },
                    {
                      status: "production" as MessageStatus,
                      title: "4. Üretim & Montaj",
                      next: "completed" as MessageStatus,
                    },
                    {
                      status: "completed" as MessageStatus,
                      title: "5. Tamamlandı",
                      next: null,
                    },
                  ] as const
                ).map((col) => {
                  const kQuery = kanbanSearch.trim().toLocaleLowerCase("tr-TR");
                  const colItems = messages.filter((m) => {
                    const statusMatch =
                      col.status === "new"
                        ? m.status === "new" || m.status === "read"
                        : m.status === col.status;
                    if (!statusMatch) return false;
                    if (!kQuery) return true;
                    return `${m.name} ${m.phone} ${m.district} ${m.systemType} ${m.message} ${m.notes}`
                      .toLocaleLowerCase("tr-TR")
                      .includes(kQuery);
                  });
                  const colTotalQuote = colItems.reduce(
                    (sum, item) => sum + (item.quoteAmount || 0),
                    0
                  );

                  return (
                    <div
                      key={col.status}
                      className="bg-slate-900/80 border border-white/10 rounded-2xl p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              STATUS_LABELS[col.status].dotClass
                            }`}
                          />
                          <h3 className="text-xs font-bold text-white">
                            {col.title}
                          </h3>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[10px] border-white/15 text-slate-300"
                        >
                          {colItems.length}
                        </Badge>
                      </div>

                      {colTotalQuote > 0 && (
                        <div className="text-[11px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                          Toplam: {formatCurrency(colTotalQuote)}
                        </div>
                      )}

                      <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                        {colItems.length === 0 ? (
                          <div className="text-center py-8 text-[11px] text-slate-500 border border-dashed border-white/10 rounded-xl">
                            {kQuery ? "Aramaya uygun kayıt yok" : "Bu aşamada kayıt yok"}
                          </div>
                        ) : (
                          colItems.map((item) => (
                            <div
                              key={item.id}
                              className="p-3 rounded-xl bg-slate-950/90 border border-white/10 hover:border-primary/40 space-y-2 transition-all"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  onClick={() => {
                                    setSelectedId(item.id);
                                    navigateTab("inbox");
                                  }}
                                  className="font-bold text-xs text-white hover:text-primary cursor-pointer"
                                >
                                  {item.name}
                                </span>
                                {item.priority === "urgent" && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                                    VIP
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] text-slate-400">
                                <span className="text-amber-300">
                                  {item.district}
                                </span>{" "}
                                • {item.systemType}
                              </div>

                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-300">
                                  {item.estimatedAreaM2 > 0
                                    ? `${item.estimatedAreaM2} m²`
                                    : "-"}
                                </span>
                                {item.quoteAmount > 0 && (
                                  <span className="font-bold text-emerald-400">
                                    {formatCurrency(item.quoteAmount)}
                                  </span>
                                )}
                              </div>

                              <div className="pt-2 border-t border-white/5 space-y-1.5">
                                <select
                                  value={item.status}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      item,
                                      e.target.value as MessageStatus
                                    )
                                  }
                                  className="w-full h-7 rounded-lg bg-slate-900 border border-white/15 text-[10px] text-slate-200 px-2"
                                >
                                  <option value="new">1. Yeni Talep</option>
                                  <option value="discovery">2. Keşif Planlandı</option>
                                  <option value="quoted">3. Teklif Verildi</option>
                                  <option value="production">4. Üretim &amp; Montaj</option>
                                  <option value="completed">5. Tamamlandı</option>
                                  <option value="archived">Arşivle</option>
                                </select>
                                <div className="flex items-center justify-between gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenInCalculator(item)}
                                    className="text-[10px] text-sky-400 hover:underline flex items-center gap-1"
                                  >
                                    <Calculator className="w-3 h-3" />
                                    Teklif Hazırla
                                  </button>

                                  {col.next && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleStatusChange(item, col.next!)
                                      }
                                      className="px-2 py-1 rounded bg-primary/20 hover:bg-primary/30 text-primary text-[10px] font-semibold flex items-center gap-0.5"
                                    >
                                      İlerlet
                                      <ChevronRight className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 5: SMART QUOTE CALCULATOR & PDF GENERATOR
             ========================================== */}
          {activeTab === "calculator" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Configuration Form */}
              <Card className="lg:col-span-7 bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="border-b border-white/10 pb-4">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-primary" />
                    Akıllı Kış Bahçesi &amp; Cam Balkon Teklif Hesaplayıcı (CPQ)
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    Kardeşler Cam Balkon &amp; Tiara Isıcam sistemleri için m², motor, LED ve aksesuar maliyetlerini hesaplayıp resmi PDF teklif oluşturun.
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 space-y-5">
                  {/* Customer Selector or Manual Entry */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-primary">
                        1. Müşteri Seçimi veya Girişi
                      </label>
                      <select
                        value={calcLinkedMsgId}
                        onChange={(e) => {
                          const found =
                            messages.find((m) => m.id === e.target.value) ||
                            null;
                          applyMessageToCalculator(found);
                        }}
                        className="h-8 rounded-lg bg-slate-900 border border-white/15 text-xs text-slate-200 px-2.5"
                      >
                        <option value="">-- Mevcut Müşterilerden Seç --</option>
                        {messages.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.phone})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Müşteri Adı Soyadı
                        </label>
                        <Input
                          value={calcCustomerName}
                          onChange={(e) => setCalcCustomerName(e.target.value)}
                          placeholder="Örn: Ahmet Yılmaz"
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Telefon (WhatsApp)
                        </label>
                        <Input
                          value={calcCustomerPhone}
                          onChange={(e) => setCalcCustomerPhone(e.target.value)}
                          placeholder="0532 000 00 00"
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Bölge / İlçe
                        </label>
                        <Input
                          value={calcCustomerDistrict}
                          onChange={(e) =>
                            setCalcCustomerDistrict(e.target.value)
                          }
                          placeholder="Çukurova / Adana"
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* System & Dimensions */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-primary block">
                      2. Sistem Grubu &amp; Ölçülendirme
                    </label>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">
                        Uygulanacak Sistem (Kardeşler Cam Balkon Katalog)
                      </label>
                      <select
                        value={calcSystemId}
                        onChange={(e) => setCalcSystemId(e.target.value)}
                        className="w-full h-10 rounded-xl bg-slate-900 border border-white/15 text-xs text-white px-3 font-semibold"
                      >
                        {systemPrices.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            [{sp.code}] {sp.name} —{" "}
                            {formatCurrency(sp.unitPriceM2)}/m²
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Cephe Genişliği / En (cm)
                        </label>
                        <Input
                          type="number"
                          value={calcWidthCm}
                          onChange={(e) =>
                            setCalcWidthCm(Number(e.target.value) || 0)
                          }
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Açılım / Yükseklik (cm)
                        </label>
                        <Input
                          type="number"
                          value={calcProjectionCm}
                          onChange={(e) =>
                            setCalcProjectionCm(Number(e.target.value) || 0)
                          }
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Modül / Cephe Adedi
                        </label>
                        <Input
                          type="number"
                          min={1}
                          value={calcQuantity}
                          onChange={(e) =>
                            setCalcQuantity(
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Alüminyum Profil Rengi (RAL / Eloksal)
                        </label>
                        <select
                          value={calcProfileColor}
                          onChange={(e) => setCalcProfileColor(e.target.value)}
                          className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                        >
                          <option value="Antrasit Gri (RAL 7016)">
                            Antrasit Gri (RAL 7016)
                          </option>
                          <option value="Mat Siyah (RAL 9005)">
                            Mat Siyah (RAL 9005)
                          </option>
                          <option value="Beyaz (RAL 9016)">
                            Beyaz (RAL 9016)
                          </option>
                          <option value="Bronz Eloksal">Bronz Eloksal</option>
                          <option value="Ahşap Desenli Transfer (+%8)">
                            Ahşap Desenli Transfer (+%8)
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Cam / Lamel / Membran Özelliği
                        </label>
                        <select
                          value={calcGlassColor}
                          onChange={(e) => setCalcGlassColor(e.target.value)}
                          className="w-full h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                        >
                          <option value="Füme Reflekte + Konfor Isıcam">
                            Füme Reflekte + Konfor Isıcam
                          </option>
                          <option value="Şeffaf Şişecam Temperli Isıcam">
                            Şeffaf Şişecam Temperli Isıcam
                          </option>
                          <option value="Bronz Reflekte Temperli">
                            Bronz Reflekte Temperli
                          </option>
                          <option value="Poliüretan Dolgulu Alüminyum Lamel">
                            Poliüretan Dolgulu Alüminyum Lamel
                          </option>
                          <option value="850 gr/m² Blackout PVC Membran">
                            850 gr/m² Blackout PVC Membran
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Add-ons & Discounts */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-primary block">
                      3. Otomasyon, Aydınlatma &amp; İskonto Seçenekleri
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-white/10 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={calcIncludeMotor}
                          onChange={(e) =>
                            setCalcIncludeMotor(e.target.checked)
                          }
                          className="rounded accent-sky-500"
                        />
                        <span>Somfy / Becker RTS Motor (+14.500 ₺/set)</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-white/10 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={calcIncludeLed}
                          onChange={(e) => setCalcIncludeLed(e.target.checked)}
                          className="rounded accent-sky-500"
                        />
                        <span>Samsung Dimmerli LED (+450 ₺/m²)</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-white/10 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={calcIncludeSensor}
                          onChange={(e) =>
                            setCalcIncludeSensor(e.target.checked)
                          }
                          className="rounded accent-sky-500"
                        />
                        <span>Rüzgar &amp; Yağmur Sensörü (+6.800 ₺)</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-white/10 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={calcIncludeDrainage}
                          onChange={(e) =>
                            setCalcIncludeDrainage(e.target.checked)
                          }
                          className="rounded accent-sky-500"
                        />
                        <span>Gizli Çelik Oluk &amp; Tahliye (+250 ₺/m²)</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          İskonto Oranı (%)
                        </label>
                        <Input
                          type="number"
                          min={0}
                          max={50}
                          value={calcDiscountPct}
                          onChange={(e) =>
                            setCalcDiscountPct(Number(e.target.value) || 0)
                          }
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          Teklif Geçerlilik Süresi (Gün)
                        </label>
                        <Input
                          type="number"
                          value={calcValidDays}
                          onChange={(e) =>
                            setCalcValidDays(Number(e.target.value) || 10)
                          }
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 p-2.5 w-full rounded-xl bg-slate-900 border border-white/15 cursor-pointer text-xs">
                          <input
                            type="checkbox"
                            checked={calcIncludeVat}
                            onChange={(e) =>
                              setCalcIncludeVat(e.target.checked)
                            }
                            className="rounded accent-sky-500"
                          />
                          <span>%20 KDV Ekle</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Right Live Summary & Actions */}
              <Card className="lg:col-span-5 bg-slate-900/95 border-primary/30 text-white rounded-3xl shadow-2xl sticky top-28">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-primary/20 text-primary border-primary/40">
                      Canlı Maliyet &amp; Teklif Özeti
                    </Badge>
                    <span className="text-xs font-mono text-slate-400">
                      {calcBreakdown.selectedSys.code}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-extrabold text-white mt-2">
                    {calcBreakdown.selectedSys.name}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-300">
                    Toplam Hesaplanan Alan:{" "}
                    <strong className="text-sky-400">
                      {calcBreakdown.areaM2} m²
                    </strong>{" "}
                    ({calcWidthCm}×{calcProjectionCm} cm × {calcQuantity} Adet)
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>
                        Baz Sistem Tutarı ({calcBreakdown.areaM2} m² ×{" "}
                        {formatCurrency(calcBreakdown.selectedSys.unitPriceM2)}
                        ):
                      </span>
                      <span className="font-semibold text-white">
                        {formatCurrency(calcBreakdown.baseSystemCost)}
                      </span>
                    </div>

                    {calcBreakdown.motorCost > 0 && (
                      <div className="flex justify-between text-slate-300">
                        <span>Somfy / Becker Motor &amp; Otomasyon:</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calcBreakdown.motorCost)}
                        </span>
                      </div>
                    )}

                    {calcBreakdown.ledCost > 0 && (
                      <div className="flex justify-between text-slate-300">
                        <span>Samsung Dimmerli LED Aydınlatma:</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calcBreakdown.ledCost)}
                        </span>
                      </div>
                    )}

                    {calcBreakdown.sensorCost > 0 && (
                      <div className="flex justify-between text-slate-300">
                        <span>Akıllı Rüzgar &amp; Yağmur Sensörü:</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calcBreakdown.sensorCost)}
                        </span>
                      </div>
                    )}

                    {calcBreakdown.drainageCost > 0 && (
                      <div className="flex justify-between text-slate-300">
                        <span>Gizli Su Tahliye &amp; EPDM İzolasyon:</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calcBreakdown.drainageCost)}
                        </span>
                      </div>
                    )}

                    {calcBreakdown.colorFinishCost > 0 && (
                      <div className="flex justify-between text-slate-300">
                        <span>Özel Renk / Ahşap Transfer Boya (+%8):</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calcBreakdown.colorFinishCost)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-2 flex justify-between text-slate-200 font-semibold">
                      <span>Ara Toplam:</span>
                      <span>{formatCurrency(calcBreakdown.subTotal)}</span>
                    </div>

                    {calcBreakdown.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Proje İskontosu (%{calcDiscountPct}):</span>
                        <span>
                          -{formatCurrency(calcBreakdown.discountAmount)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-slate-300">
                      <span>Net Tutar:</span>
                      <span>{formatCurrency(calcBreakdown.netTotal)}</span>
                    </div>

                    <div className="flex justify-between text-slate-400">
                      <span>KDV (%20):</span>
                      <span>
                        {calcIncludeVat
                          ? formatCurrency(calcBreakdown.vatAmount)
                          : "Hariç"}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 flex items-center justify-between mt-3">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-emerald-300 block font-bold">
                          Genel Toplam Teklif
                        </span>
                        <span className="text-2xl font-extrabold text-white">
                          {formatCurrency(calcBreakdown.grandTotal)}
                        </span>
                      </div>
                      <Award className="w-8 h-8 text-emerald-400" />
                    </div>
                  </div>

                  {/* Output Buttons */}
                  <div className="space-y-2.5 pt-2">
                    <Button
                      onClick={handlePrintQuotePdf}
                      className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-11 text-xs"
                    >
                      <Printer className="w-4 h-4 mr-2" />
                      Resmi Teklif Formu Yazdır / PDF Kaydet
                    </Button>

                    <Button
                      onClick={handleSaveQuoteToCustomer}
                      variant="outline"
                      className="w-full bg-slate-800 hover:bg-slate-700 border-white/15 text-white font-semibold h-10 text-xs"
                    >
                      <Save className="w-4 h-4 mr-2 text-sky-400" />
                      Bu Teklifi Müşteri Cari Kartına Kaydet
                    </Button>

                    <a
                      href={`https://wa.me/${formatPhoneForWhatsApp(
                        calcCustomerPhone
                      )}?text=${encodeURIComponent(
                        `Sayın ${
                          calcCustomerName || "Müşterimiz"
                        },\n\n*KARDEŞLER CAM BALKON & KIŞ BAHÇESİ SİSTEMLERİ* olarak projeniz için hazırladığımız fiyat teklifi özeti aşağıdadır:\n\n▪ *Sistem:* ${
                          calcBreakdown.selectedSys.name
                        } (${
                          calcBreakdown.selectedSys.code
                        })\n▪ *Ölçü:* ${calcWidthCm}x${calcProjectionCm} cm (${
                          calcBreakdown.areaM2
                        } m²)\n▪ *Profil & Cam:* ${calcProfileColor} / ${calcGlassColor}\n▪ *Garanti:* ${
                          calcBreakdown.selectedSys.warranty
                        }\n▪ *Toplam Teklif:* *${formatCurrency(
                          calcBreakdown.grandTotal
                        )}*\n\nDetaylar ve ücretsiz yerinde rölöve için bizimle iletişime geçebilirsiniz.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        if (!calcCustomerPhone.trim()) {
                          e.preventDefault();
                          toast({
                            title: "Müşteri Telefonu Eksik",
                            description:
                              "WhatsApp teklifi göndermek için önce müşteri seçin veya geçerli bir telefon numarası girin.",
                            variant: "destructive",
                          });
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Teklifi WhatsApp ile Müşteriye Gönder
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ==========================================
              TAB 6: DISCOVERY & FIELD TEAMS CALENDAR
             ========================================== */}
          {activeTab === "calendar" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {FIELD_TEAMS.slice(1).map((team) => {
                  const teamJobs = messages.filter(
                    (m) => m.assignedTeam === team
                  );
                  const isFiltered = calendarTeamFilter === team;
                  return (
                    <Card
                      key={team}
                      onClick={() => {
                        setCalendarTeamFilter((prev) =>
                          prev === team ? "all" : team
                        );
                        setCalTeam(team);
                      }}
                      className={`cursor-pointer transition-all text-white rounded-2xl ${
                        isFiltered
                          ? "bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/40"
                          : "bg-slate-900/90 border-white/10 hover:border-sky-500/40"
                      }`}
                    >
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge
                            className={`text-[10px] ${
                              isFiltered
                                ? "bg-sky-500 text-white border-sky-400"
                                : "bg-sky-500/15 text-sky-300 border-sky-500/30"
                            }`}
                          >
                            {isFiltered ? "Seçili Filtre" : "Aktif Saha Ekibi"}
                          </Badge>
                          <span className="text-xs font-bold text-white">
                            {teamJobs.length} Görev
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-white leading-snug">
                          {team}
                        </h3>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Quick Appointment & Field Team Scheduler for Existing Customers */}
              <Card className="bg-slate-900/90 border-primary/30 text-white rounded-3xl">
                <CardHeader className="pb-3 border-b border-white/10">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Mevcut Müşteriye Hızlı Keşif / Montaj Randevusu &amp; Saha Ekibi Ata
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    İletişim formundan gelen veya kayıtlı müşterilerden birini seçip tek tıkla randevu saatini ve ekibini planlayın.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-5">
                  <form
                    onSubmit={handleQuickScheduleAppointment}
                    className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                  >
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">
                        Müşteri Seçin
                      </label>
                      <select
                        value={calCustomerId}
                        onChange={(e) => setCalCustomerId(e.target.value)}
                        className="w-full h-9 rounded-xl bg-slate-950 border border-white/15 text-xs text-white px-3"
                      >
                        <option value="">-- Müşteri Seçin --</option>
                        {messages.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.district} • {m.systemType})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">
                        Randevu Tarih &amp; Saati
                      </label>
                      <Input
                        type="datetime-local"
                        value={calDate}
                        onChange={(e) => setCalDate(e.target.value)}
                        className="bg-slate-950 border-white/15 text-white h-9 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">
                        Yönlendirilecek Saha Ekibi
                      </label>
                      <select
                        value={calTeam}
                        onChange={(e) => setCalTeam(e.target.value)}
                        className="w-full h-9 rounded-xl bg-slate-950 border border-white/15 text-xs text-white px-3"
                      >
                        {FIELD_TEAMS.slice(1).map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      type="submit"
                      className="bg-primary hover:bg-primary/90 text-white text-xs font-bold h-9"
                    >
                      <Calendar className="w-3.5 h-3.5 mr-1.5" />
                      Randevuyu Takvime Kaydet
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {(() => {
                const visibleAppointments =
                  calendarTeamFilter === "all"
                    ? appointmentsList
                    : appointmentsList.filter(
                        (item) => item.assignedTeam === calendarTeamFilter
                      );
                return (
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-3">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      Keşif &amp; Montaj Randevu Takvimi ({visibleAppointments.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Tarih ve saha ekibi atanmış tüm müşteri ziyaretleri
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {calendarTeamFilter !== "all" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setCalendarTeamFilter("all")}
                        className="bg-sky-500/15 border-sky-400/40 text-sky-300 text-xs"
                      >
                        <X className="w-3.5 h-3.5 mr-1" />
                        Tüm Ekipler ({appointmentsList.length})
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setShowNewLeadForm(true)}
                      className="bg-primary text-white text-xs"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      Yeni Müşteri &amp; Randevu Ekle
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  {appointmentsList.length === 0 ? (
                    <div className="text-center py-12 space-y-3">
                      <Calendar className="w-10 h-10 text-slate-500 mx-auto" />
                      <p className="text-sm text-slate-300 font-semibold">
                        Planlanmış keşif veya montaj randevusu bulunmuyor
                      </p>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Yukarıdaki hızlı randevu panelinden mevcut bir müşteriye randevu atayabilir veya yeni müşteri kaydı oluşturabilirsiniz.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setShowNewLeadForm(true)}
                        className="bg-primary/20 text-primary border border-primary/30 text-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                        Yeni Keşif Randevusu Oluştur
                      </Button>
                    </div>
                  ) : visibleAppointments.length === 0 ? (
                    <div className="text-center py-10 space-y-3">
                      <Calendar className="w-8 h-8 text-sky-400/70 mx-auto" />
                      <p className="text-xs text-slate-300 font-semibold">
                        &quot;{calendarTeamFilter}&quot; için planlanmış randevu bulunmuyor.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setCalendarTeamFilter("all")}
                        className="bg-slate-800 border-white/15 text-xs text-sky-300"
                      >
                        Tüm Ekipleri Göster
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {visibleAppointments.map((item) => {
                        const parsedDate = new Date(item.appointmentDate);
                        const dateLabel = isNaN(parsedDate.getTime())
                          ? item.appointmentDate
                          : parsedDate.toLocaleString("tr-TR", {
                              weekday: "short",
                              day: "2-digit",
                              month: "long",
                              hour: "2-digit",
                              minute: "2-digit",
                            });
                        return (
                          <div
                            key={item.id}
                            className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                                  {dateLabel}
                                </Badge>
                                <span className="font-bold text-sm text-white">
                                  {item.name}
                                </span>
                                <span className="text-xs text-sky-400">
                                  ({item.phone})
                                </span>
                                <Badge
                                  variant="outline"
                                  className={
                                    STATUS_LABELS[item.status]?.badgeClass
                                  }
                                >
                                  {STATUS_LABELS[item.status]?.label}
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-300">
                                <strong>Bölge:</strong> {item.district} •{" "}
                                <strong>Sistem:</strong> {item.systemType} (
                                {item.estimatedAreaM2 || "?"} m²) •{" "}
                                <strong>Ekip:</strong>{" "}
                                <span className="text-amber-300">
                                  {item.assignedTeam || "Atanmadı"}
                                </span>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <a
                                href={`https://wa.me/${formatPhoneForWhatsApp(
                                  item.phone
                                )}?text=${encodeURIComponent(
                                  `Merhaba ${item.name}, Kardeşler Cam Balkon & Kış Bahçesi keşif ekibimiz (${
                                    item.assignedTeam || "Saha Ekibi"
                                  }) randevunuz için adresinize yönlendirilmiştir.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Ekip Yolda Mesajı
                              </a>
                              {item.status !== "completed" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleStatusChange(item, "completed")
                                  }
                                  className="bg-teal-500/15 border-teal-500/30 text-teal-300 text-xs"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                  Tamamlandı
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedId(item.id);
                                  navigateTab("inbox");
                                }}
                                className="bg-slate-800 border-white/15 text-xs text-white"
                              >
                                Detay &amp; Düzenle
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  setMessages((prev) =>
                                    prev.map((m) =>
                                      m.id === item.id
                                        ? { ...m, appointmentDate: "" }
                                        : m
                                    )
                                  );
                                  const ok = await updateContactMessage(
                                    item.id,
                                    {
                                      appointmentDate: "",
                                    }
                                  );
                                  setCloudStatus(getCloudSyncStatus());
                                  toast({
                                    title: ok
                                      ? "Randevu Takvimden Kaldırıldı"
                                      : "Bulut Kayıt Hatası",
                                    description: ok
                                      ? `${item.name} randevu tarihi temizlendi.`
                                      : "Randevu silinemedi, Cloud Firestore izinlerini kontrol edin.",
                                    variant: ok ? "default" : "destructive",
                                  });
                                }}
                                className="text-rose-400 hover:text-rose-300 h-8 w-8 p-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
                );
              })()}
            </div>
          )}

          {/* ==========================================
              TAB 7: SYSTEM CATALOG & UNIT PRICE MANAGER
             ========================================== */}
          {activeTab === "catalog" && (
            <div className="space-y-6">
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      Kardeşler Cam Balkon &amp; Kış Bahçesi Sistemleri Birim m² Fiyat Yönetimi
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Burada güncellediğiniz m² birim fiyatları ve teknik özellikler Teklif &amp; PDF Hesaplayıcıya ve B2B İhracat tablosuna anında yansır.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isCatalogDirty && (
                      <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-[10px]">
                        Kaydedilmemiş Değişiklik Var
                      </Badge>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowNewCatalogForm((v) => !v)}
                      className="bg-sky-500/15 border-sky-500/40 text-xs text-sky-300 font-bold"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      {showNewCatalogForm ? "Formu Kapat" : "Yeni Sistem Ekle"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        setSystemPrices(DEFAULT_SYSTEM_PRICES);
                        const ok = await saveSystemPrices(DEFAULT_SYSTEM_PRICES);
                        setCloudStatus(getCloudSyncStatus());
                        setIsCatalogDirty(!ok);
                        toast({
                          title: ok
                            ? "Varsayılan Fiyatlara Dönüldü"
                            : "Bulut Kayıt Hatası",
                          description: ok
                            ? "Standart katalog m² birim fiyatları buluta kaydedildi."
                            : "Varsayılan katalog Cloud Firestore'a yazılamadı.",
                          variant: ok ? "default" : "destructive",
                        });
                      }}
                      className="bg-slate-800 border-white/15 text-xs text-slate-300"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                      Varsayılana Sıfırla
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={async () => {
                        const ok = await saveSystemPrices(systemPrices);
                        setCloudStatus(getCloudSyncStatus());
                        setIsCatalogDirty(!ok);
                        toast({
                          title: ok
                            ? "Birim Fiyatlar Buluta Kaydedildi"
                            : "Bulut Kayıt Hatası",
                          description: ok
                            ? "Tüm sistem m² birim fiyatları Cloud Firestore üzerinde güncellendi."
                            : "Fiyat listesi Cloud Firestore'a yazılamadı.",
                          variant: ok ? "default" : "destructive",
                        });
                      }}
                      className="bg-primary text-white text-xs font-bold"
                    >
                      <Save className="w-3.5 h-3.5 mr-1.5" />
                      Fiyatları Kaydet
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-5">
                  {showNewCatalogForm && (
                    <div className="p-4 rounded-2xl bg-slate-950/80 border border-sky-500/30 space-y-3">
                      <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
                        <PlusCircle className="w-3.5 h-3.5" />
                        Kataloğa Yeni Sistem / Profil Serisi Ekle
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <Input
                          value={newCatalogSystem.code}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              code: e.target.value,
                            }))
                          }
                          placeholder="Katalog Kodu (Örn: ID 4100)"
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                        <Input
                          value={newCatalogSystem.name}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Sistem Adı"
                          className="bg-slate-900 border-white/15 text-white h-9 text-xs"
                        />
                        <select
                          value={newCatalogSystem.category}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              category: e.target
                                .value as SystemPriceItem["category"],
                            }))
                          }
                          className="h-9 rounded-lg bg-slate-900 border border-white/15 text-xs text-white px-2.5"
                        >
                          <option value="Kış Bahçesi & Pergola">
                            Kış Bahçesi &amp; Pergola
                          </option>
                          <option value="Cam Balkon">Cam Balkon</option>
                          <option value="Giyotin & Zip Perde">
                            Giyotin &amp; Zip Perde
                          </option>
                          <option value="Sürme Sistemler">Sürme Sistemler</option>
                        </select>
                        <Input
                          type="number"
                          value={newCatalogSystem.unitPriceM2}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              unitPriceM2: e.target.value,
                            }))
                          }
                          placeholder="m² Birim Fiyatı (₺)"
                          className="bg-slate-900 border-white/15 text-emerald-400 font-bold h-9 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Input
                          value={newCatalogSystem.profileSpec}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              profileSpec: e.target.value,
                            }))
                          }
                          placeholder="Alüminyum Profil & Detay"
                          className="bg-slate-900 border-white/15 text-slate-200 h-9 text-xs"
                        />
                        <Input
                          value={newCatalogSystem.glassSpec}
                          onChange={(e) =>
                            setNewCatalogSystem((prev) => ({
                              ...prev,
                              glassSpec: e.target.value,
                            }))
                          }
                          placeholder="Cam / Lamel Özelliği"
                          className="bg-slate-900 border-white/15 text-slate-200 h-9 text-xs"
                        />
                        <div className="flex gap-2">
                          <Input
                            value={newCatalogSystem.warranty}
                            onChange={(e) =>
                              setNewCatalogSystem((prev) => ({
                                ...prev,
                                warranty: e.target.value,
                              }))
                            }
                            placeholder="Garanti Süresi"
                            className="bg-slate-900 border-white/15 text-slate-200 h-9 text-xs flex-1"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={async () => {
                              if (
                                !newCatalogSystem.code.trim() ||
                                !newCatalogSystem.name.trim()
                              ) {
                                toast({
                                  title: "Eksik Sistem Bilgisi",
                                  description:
                                    "Katalog kodu ve sistem adı zorunludur.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              const newItem: SystemPriceItem = {
                                id: `sys-${Date.now()}`,
                                code: newCatalogSystem.code.trim(),
                                name: newCatalogSystem.name.trim(),
                                category: newCatalogSystem.category,
                                unitPriceM2:
                                  parseFloat(newCatalogSystem.unitPriceM2) || 0,
                                profileSpec:
                                  newCatalogSystem.profileSpec.trim() || "-",
                                glassSpec:
                                  newCatalogSystem.glassSpec.trim() || "-",
                                warranty:
                                  newCatalogSystem.warranty.trim() ||
                                  "10 Yıl Profil Garantisi",
                              };
                              const next = [...systemPrices, newItem];
                              setSystemPrices(next);
                              const ok = await saveSystemPrices(next);
                              setCloudStatus(getCloudSyncStatus());
                              setIsCatalogDirty(!ok);
                              setNewCatalogSystem({
                                code: "",
                                name: "",
                                category: "Kış Bahçesi & Pergola",
                                unitPriceM2: "6500",
                                profileSpec: "",
                                glassSpec: "",
                                warranty: "10 Yıl Profil & Mekanizma Garantisi",
                              });
                              setShowNewCatalogForm(false);
                              toast({
                                title: ok
                                  ? "Yeni Sistem Kataloğa Eklendi"
                                  : "Bulut Kayıt Hatası",
                                description: ok
                                  ? `${newItem.name} buluta kaydedildi ve teklif hesaplayıcıya eklendi.`
                                  : "Sistem eklendi ancak Cloud Firestore'a yazılamadı.",
                                variant: ok ? "default" : "destructive",
                              });
                            }}
                            className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold h-9 shrink-0"
                          >
                            Ekle
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 uppercase">
                          <th className="py-3 px-3">Katalog Kodu &amp; Kategori</th>
                          <th className="py-3 px-3">Sistem Adı &amp; Garanti</th>
                          <th className="py-3 px-3">Alüminyum Profil &amp; Detay</th>
                          <th className="py-3 px-3">Cam / Lamel Özelliği</th>
                          <th className="py-3 px-3 w-36">m² Birim Fiyatı (₺)</th>
                          <th className="py-3 px-2 text-right">Sil</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {systemPrices.map((sp, idx) => (
                          <tr key={sp.id} className="hover:bg-slate-950/60">
                            <td className="py-3 px-3 whitespace-nowrap space-y-1">
                              <div className="font-mono font-bold text-primary">
                                {sp.code}
                              </div>
                              <select
                                value={sp.category}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    category: e.target
                                      .value as SystemPriceItem["category"],
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                className="h-7 rounded bg-slate-950 border border-white/15 text-[10px] text-slate-300 px-1.5"
                              >
                                <option value="Kış Bahçesi & Pergola">
                                  Kış Bahçesi &amp; Pergola
                                </option>
                                <option value="Cam Balkon">Cam Balkon</option>
                                <option value="Giyotin & Zip Perde">
                                  Giyotin &amp; Zip Perde
                                </option>
                                <option value="Sürme Sistemler">
                                  Sürme Sistemler
                                </option>
                              </select>
                            </td>
                            <td className="py-3 px-3 space-y-1.5 min-w-[200px]">
                              <Input
                                value={sp.name}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    name: e.target.value,
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                className="bg-slate-950/80 border-white/15 text-white font-bold h-8 text-xs"
                              />
                              <Input
                                value={sp.warranty}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    warranty: e.target.value,
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                placeholder="Garanti"
                                className="bg-slate-950/60 border-white/10 text-slate-400 h-7 text-[10px]"
                              />
                            </td>
                            <td className="py-3 px-3 text-slate-300">
                              <Input
                                value={sp.profileSpec}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    profileSpec: e.target.value,
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                className="bg-slate-950/80 border-white/15 text-slate-200 h-8 text-xs"
                              />
                            </td>
                            <td className="py-3 px-3 text-slate-400">
                              <Input
                                value={sp.glassSpec}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    glassSpec: e.target.value,
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                className="bg-slate-950/80 border-white/15 text-slate-300 h-8 text-xs"
                              />
                            </td>
                            <td className="py-3 px-3">
                              <Input
                                type="number"
                                value={sp.unitPriceM2}
                                onChange={(e) => {
                                  const next = [...systemPrices];
                                  next[idx] = {
                                    ...sp,
                                    unitPriceM2: Number(e.target.value) || 0,
                                  };
                                  setSystemPrices(next);
                                  setIsCatalogDirty(true);
                                }}
                                className="bg-slate-950 border-white/20 text-emerald-400 font-bold h-8 text-xs"
                              />
                            </td>
                            <td className="py-3 px-2 text-right">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Sistemi Katalogdan Sil"
                                disabled={systemPrices.length <= 1}
                                onClick={async () => {
                                  if (systemPrices.length <= 1) return;
                                  const next = systemPrices.filter(
                                    (item) => item.id !== sp.id
                                  );
                                  setSystemPrices(next);
                                  if (calcSystemId === sp.id && next[0]) {
                                    setCalcSystemId(next[0].id);
                                  }
                                  const ok = await saveSystemPrices(next);
                                  setCloudStatus(getCloudSyncStatus());
                                  setIsCatalogDirty(!ok);
                                  toast({
                                    title: ok
                                      ? "Sistem Katalogdan Silindi"
                                      : "Bulut Kayıt Hatası",
                                    description: ok
                                      ? `${sp.name} listeden kaldırıldı ve buluta kaydedildi.`
                                      : "Sistem listeden kaldırıldı ancak buluta yazılamadı.",
                                    variant: ok ? "default" : "destructive",
                                  });
                                }}
                                className="h-7 w-7 p-0 text-red-400 hover:text-red-300 disabled:opacity-30"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ==========================================
              TAB 8: GLOBAL B2B & EXPORT MASTER PLAN
             ========================================== */}
          {activeTab === "b2b" && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-950/90 via-slate-900 to-emerald-950/60 border border-sky-500/30 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/40">
                      GLOBAL B2B &amp; EXPORT MASTER PLAN
                    </Badge>
                    <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                      15 Dil Desteği Aktif
                    </Badge>
                  </div>
                  <h2 className="text-xl font-extrabold text-white">
                    Kardeşler Cam Balkon &amp; Kış Bahçesi — Dünya Pazarına Açılım &amp; B2B Bayilik Yönetimi
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Adana üretim tesisimizden Mersin Uluslararası Limanı (FOB Mersin) ve Avrupa karayolu koridoru üzerinden <strong>Demonte Kit (Ready-to-Assemble)</strong> ve <strong>6m Toptan Alüminyum Profil</strong> ihracat ve bayi yönetim merkezi.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    resetB2BModalState();
                    setShowNewB2BModal(true);
                  }}
                  className="bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold h-10 px-4 shadow-lg shadow-sky-500/25"
                >
                  <PlusCircle className="w-4 h-4 mr-1.5" />
                  Yeni B2B Bayi / Distribütör Ekle
                </Button>
              </div>

              {b2bApplications.length > 0 && (
                <Card className="bg-amber-950/25 border-amber-500/35 text-white rounded-3xl">
                  <CardHeader className="border-b border-amber-500/20 pb-4">
                    <CardTitle className="text-base font-bold flex items-center gap-2 text-amber-300">
                      <Clock className="w-4 h-4 text-amber-400" />
                      Bekleyen B2B Bayi &amp; İhracat Başvuruları ({b2bApplications.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-300">
                      Herkese açık B2B başvuru formundan yazma-kısıtlı kuyruğa düşen başvurular. Onaylandığında aktif bayi listesine aktarılır.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 space-y-3">
                    {b2bApplications.map((app) => {
                      const isProcessing = processingAppId === app.id;
                      return (
                        <div
                          key={app.id}
                          className="p-4 rounded-2xl bg-slate-950/75 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-white">
                                {app.companyName}
                              </span>
                              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/35 text-[10px]">
                                Onay Bekliyor
                              </Badge>
                              <span className="text-xs text-sky-400 font-medium">
                                {app.country}
                                {app.city ? ` • ${app.city}` : ""}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                              <span>Yetkili: {app.contactPerson}</span>
                              <span>Tel: {app.phone}</span>
                              {app.email && <span>E-posta: {app.email}</span>}
                              <span>Hedef: €{(app.annualTargetEUR || 0).toLocaleString("tr-TR")}</span>
                              <span>Teslim: {app.incoterm}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Sistemler: {app.preferredSystems}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              type="button"
                              size="sm"
                              disabled={isProcessing}
                              onClick={() => handleApproveB2BApplication(app)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                              Onayla &amp; Bayi Yap
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={isProcessing}
                              onClick={() => handleDeleteB2BApplication(app)}
                              className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 text-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Reddet
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Active B2B Dealers & International Distributors Table (Cloud Firestore) */}
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                      <Globe className="w-5 h-5 text-sky-400" />
                      Kayıtlı B2B Bayiler &amp; İhracat Partnerleri ({b2bPartners.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Yurt dışı ve yurt içi kurumsal bayilerin iskonto kademeleri, teslim şekilleri ve yıllık ciro hedefleri
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleExportB2BCsv}
                      className="bg-slate-800 border-white/15 text-xs text-slate-200"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                      Bayi Listesi CSV
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        resetB2BModalState();
                        setShowNewB2BModal(true);
                      }}
                      className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      Yeni B2B Partner Ekle
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 uppercase">
                          <th className="py-3 px-3">Firma / Ülke &amp; Şehir</th>
                          <th className="py-3 px-3">Yetkili &amp; İletişim</th>
                          <th className="py-3 px-3">Bayilik Kademesi</th>
                          <th className="py-3 px-3">Teslim &amp; Odak Ürün</th>
                          <th className="py-3 px-3">Yıllık Hedef (€)</th>
                          <th className="py-3 px-3 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {b2bPartners.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-10 px-4 text-center text-slate-400"
                            >
                              <div className="space-y-2.5">
                                <Globe className="w-8 h-8 text-sky-400/70 mx-auto" />
                                <p className="text-xs font-semibold text-slate-300">
                                  Henüz kayıtlı B2B bayi veya ihracat partneri bulunmuyor.
                                </p>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => {
                                    resetB2BModalState();
                                    setShowNewB2BModal(true);
                                  }}
                                  className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                                >
                                  <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                                  İlk B2B Bayi Kaydını Oluştur
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          b2bPartners.map((partner) => (
                            <tr key={partner.id} className="hover:bg-slate-950/60">
                              <td className="py-3.5 px-3">
                                <div className="font-bold text-white">
                                  {partner.companyName}
                                </div>
                                <div className="text-[11px] text-sky-400">
                                  {partner.country} • {partner.city}
                                </div>
                                {partner.vatNumber && (
                                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                    Vergi/VAT: {partner.vatNumber}
                                  </div>
                                )}
                              </td>
                              <td className="py-3.5 px-3">
                                <div className="font-semibold text-slate-200">
                                  {partner.contactPerson}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {partner.phone} {partner.email ? `• ${partner.email}` : ""}
                                </div>
                              </td>
                              <td className="py-3.5 px-3">
                                <select
                                  value={partner.tier}
                                  onChange={(e) =>
                                    handleUpdateB2BTier(
                                      partner.id,
                                      e.target.value as B2BTier
                                    )
                                  }
                                  className="h-7 rounded-lg bg-slate-950 border border-white/15 text-[11px] text-amber-300 font-bold px-2"
                                >
                                  <option value="standard">
                                    Standart (%{partner.tier === "standard" ? partner.discountPercent : 10})
                                  </option>
                                  <option value="silver">
                                    Silver Partner (%15 İskonto)
                                  </option>
                                  <option value="gold">
                                    Gold Partner (%25 İskonto)
                                  </option>
                                  <option value="exclusive">
                                    Exclusive (%35 İskonto)
                                  </option>
                                </select>
                              </td>
                              <td className="py-3.5 px-3 text-slate-300">
                                <Badge
                                  variant="outline"
                                  className="border-sky-500/30 bg-sky-500/10 text-sky-300 text-[10px] mr-1.5"
                                >
                                  {partner.incoterm}
                                </Badge>
                                <span className="text-[11px]">
                                  {partner.preferredSystems}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 font-bold text-emerald-400 whitespace-nowrap">
                                {(partner.annualTargetEUR || 0).toLocaleString("tr-TR")} €
                              </td>
                              <td className="py-3.5 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  {partner.phone && (
                                    <a
                                      href={`https://wa.me/${formatPhoneForWhatsApp(
                                        partner.phone
                                      )}?text=${encodeURIComponent(
                                        `Hello ${partner.contactPerson} (${partner.companyName}), we are contacting you from Ideal Aluminum & Glass Systems Export Department regarding your ${partner.incoterm} B2B partnership.`
                                      )}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      WhatsApp
                                    </a>
                                  )}
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="B2B Bayi Bilgilerini Düzenle"
                                    onClick={() => openEditB2BModal(partner)}
                                    className="h-7 w-7 p-0 text-sky-400 hover:text-sky-300"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Bayi Kaydını Sil"
                                    onClick={() =>
                                      handleDeleteB2BPartner(partner.id)
                                    }
                                    className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Multi-Currency B2B Export Price List Calculator */}
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
                  <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-emerald-400" />
                      Çoklu Döviz İhracat &amp; Bayi Kademe Fiyat Tablosu (FOB Mersin / EXW Adana)
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Katalog m² fiyatlarının seçilen döviz kuruna göre canlı dönüşümü (1 € = 38.50 ₺ • 1 $ = 35.80 ₺ • 1 £ = 45.20 ₺)
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(["EUR", "USD", "GBP", "TRY"] as CurrencyCode[]).map(
                      (cur) => (
                        <button
                          key={cur}
                          type="button"
                          onClick={() => setCalcCurrency(cur)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            calcCurrency === cur
                              ? "bg-primary text-white shadow-lg"
                              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                          }`}
                        >
                          {CURRENCY_CONFIG[cur].label}
                        </button>
                      )
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 uppercase">
                          <th className="py-2.5 px-3">Katalog Kodu</th>
                          <th className="py-2.5 px-3">Sistem Adı</th>
                          <th className="py-2.5 px-3">Liste Fiyatı / m²</th>
                          <th className="py-2.5 px-3 text-slate-200">
                            Silver Bayi (-%15)
                          </th>
                          <th className="py-2.5 px-3 text-amber-300">
                            Gold Bayi (-%25)
                          </th>
                          <th className="py-2.5 px-3 text-emerald-300">
                            Exclusive (-%35)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {systemPrices.map((sp) => {
                          const sym = CURRENCY_CONFIG[calcCurrency].symbol;
                          const base = convertFromTRY(
                            sp.unitPriceM2,
                            calcCurrency
                          );
                          const silver = Math.round(base * 0.85);
                          const gold = Math.round(base * 0.75);
                          const exclusive = Math.round(base * 0.65);
                          return (
                            <tr key={sp.id} className="hover:bg-slate-950/60">
                              <td className="py-3 px-3 font-mono font-bold text-primary">
                                {sp.code}
                              </td>
                              <td className="py-3 px-3 font-bold text-white">
                                {sp.name}
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-300">
                                {base.toLocaleString("tr-TR")} {sym}
                              </td>
                              <td className="py-3 px-3 font-bold text-slate-200">
                                {silver.toLocaleString("tr-TR")} {sym}
                              </td>
                              <td className="py-3 px-3 font-bold text-amber-300">
                                {gold.toLocaleString("tr-TR")} {sym}
                              </td>
                              <td className="py-3 px-3 font-extrabold text-emerald-400">
                                {exclusive.toLocaleString("tr-TR")} {sym}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* 4 Global Target Regions */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    region: "1. Avrupa Birliği & UK",
                    countries:
                      "Almanya, Hollanda, Fransa, Belçika, İngiltere, İsviçre",
                    focus:
                      "Bioklimatik Pergola (ID 3165), Cam Tavan (ID 2004), Isıcamlı Sürme",
                    currency: "EUR (€) / GBP (£)",
                    advantage:
                      "AB üreticilerine göre %40 maliyet avantajı, 7-10 günde tır teslimatı.",
                  },
                  {
                    region: "2. Orta Doğu & Körfez (GCC)",
                    countries: "BAE (Dubai), Suudi Arabistan, Katar, Kuveyt, Irak",
                    focus:
                      "Motorlu Giyotin Cam (ID 2570), Fermuarlı Zip Perde (ID 2874), Rolling Roof",
                    currency: "USD ($) / SAR",
                    advantage:
                      "Kum fırtınası ve yüksek ısıya dayanıklı EPDM izolasyon, HoReCa projeleri.",
                  },
                  {
                    region: "3. Türk Cumhuriyetleri & Kafkasya",
                    countries: "Azerbaycan, Kazakistan, Özbekistan, Gürcistan",
                    focus:
                      "Tiara Isıcamlı Cam Balkon, Kış Bahçesi, Motorlu Tente (PR 1001)",
                    currency: "USD ($) / EUR (€)",
                    advantage:
                      "Doğrudan lojistik koridor, Türkçe/Rusça/Azerbaycan diliyle hızlı bayi ağı.",
                  },
                  {
                    region: "4. Kuzey Amerika & Kanada",
                    countries:
                      "ABD (New York, Florida, California), Kanada (Toronto)",
                    focus:
                      "Hurricane-Grade Bioklimatik Pergola, Panoramik Giyotin Cam",
                    currency: "USD ($)",
                    advantage:
                      "Mersin Limanı'ndan 40' HC konteyner sevkiyatı, restoran açık alan pazarı.",
                  },
                ].map((r) => (
                  <Card
                    key={r.region}
                    className="bg-slate-900/90 border-white/10 text-white rounded-2xl"
                  >
                    <CardContent className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">
                          {r.currency}
                        </Badge>
                        <Globe className="w-4 h-4 text-sky-400" />
                      </div>
                      <h3 className="text-sm font-bold text-white">
                        {r.region}
                      </h3>
                      <p className="text-xs text-sky-300 font-medium">
                        {r.countries}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        <strong>Odak Ürünler:</strong> {r.focus}
                      </p>
                      <p className="text-[11px] text-emerald-400 pt-1 border-t border-white/10">
                        {r.advantage}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* 3 B2B Export Packaging Models & Dealer Tiers */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7 bg-slate-900/90 border-white/15 text-white rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-base font-bold">
                      3 Ana B2B İhracat &amp; Satış Modeli
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Yurt dışı bayilere, mimarlara ve montaj firmalarına sunulacak paket yapıları
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-sky-500/30 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-sky-300 text-sm">
                          Paket A: Demonte &quot;Ready-to-Assemble&quot; (RTA) Sistem Kiti
                        </strong>
                        <Badge className="bg-emerald-500/20 text-emerald-300 text-[10px]">
                          En Yüksek Kârlılık
                        </Badge>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        Müşteri ölçüsüne göre CNC&apos;de kesilmiş ve işlenmiş alüminyum profiller, Somfy/Becker motor, EPDM fitiller, paslanmaz teker/rulman takımı ve QR kodlu montaj şeması tek sandıkta sevk edilir.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 space-y-1">
                      <strong className="text-amber-300 text-sm block">
                        Paket B: Toptan 6 Metre Boy Profil &amp; Aksesuar İhracatı
                      </strong>
                      <p className="text-slate-300 leading-relaxed">
                        Kendi üretim atölyesi olan yurt dışı üreticilere Kardeşler Cam Balkon Katalog Kodlarıyla (`ID 3165`, `PR 1001`, `ID 2004`, `ID 2570`, `ID 2874`, `ID 2483`) 6m boy profil ve aksesuar kolileri satışı.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 space-y-1">
                      <strong className="text-purple-300 text-sm block">
                        Paket C: Anahtar Teslim HoReCa (Otel, Restoran &amp; Villa) Projeleri
                      </strong>
                      <p className="text-slate-300 leading-relaxed">
                        200 m² üzeri kurumsal projelerde Şişecam temperli/lamine ısıcamlar dahil özel ihracat sandıklaması + süpervizör montaj ekibi desteği.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-5 bg-slate-900/90 border-white/15 text-white rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-base font-bold">
                      B2B Bayilik Kademeleri &amp; Sonraki Fazlar
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      `GLOBAL_B2B_EXPANSION_PLAN.md` yol haritası özeti
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10 flex justify-between items-center">
                      <div>
                        <strong className="text-white block">
                          Silver Dealer Partner
                        </strong>
                        <span className="text-slate-400">
                          Tekil sipariş &amp; montaj bayisi
                        </span>
                      </div>
                      <Badge className="bg-slate-800 text-slate-200">
                        %15 B2B İskonto
                      </Badge>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 flex justify-between items-center">
                      <div>
                        <strong className="text-amber-300 block">
                          Gold Dealer Partner
                        </strong>
                        <span className="text-slate-400">
                          Showroom &amp; düzenli konteyner alımı
                        </span>
                      </div>
                      <Badge className="bg-amber-500/20 text-amber-300">
                        %25 B2B İskonto
                      </Badge>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex justify-between items-center">
                      <div>
                        <strong className="text-emerald-300 block">
                          Exclusive Country Distributor
                        </strong>
                        <span className="text-slate-400">
                          Ülke/Bölge tek yetkili distribütörü
                        </span>
                      </div>
                      <Badge className="bg-emerald-500/20 text-emerald-300">
                        %35 B2B İskonto
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 9: SETTINGS & DATA BACKUP
             ========================================== */}
          {activeTab === "settings" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    Veri Yedekleme, Dışa Aktarma &amp; Geri Yükleme
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    Tüm müşteri cari hesaplarını, tedarikçi mal alım ödemelerini, B2B bayilerini ve teklifleri Excel (CSV) veya tam sistem yedeği (JSON) olarak indirin ya da geri yükleyin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    type="button"
                    onClick={handleExportCsv}
                    className="w-full justify-start bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold h-11"
                  >
                    <FileSpreadsheet className="w-4 h-4 mr-2.5" />
                    Müşteri Cari &amp; Teklif Listesini Excel (CSV) İndir
                  </Button>
                  <Button
                    type="button"
                    onClick={handleExportAccountingCsv}
                    className="w-full justify-start bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold h-11"
                  >
                    <Truck className="w-4 h-4 mr-2.5" />
                    Tedarikçi &amp; Mal Alım Ödemelerini Excel (CSV) İndir
                  </Button>
                  <Button
                    type="button"
                    onClick={handleExportJsonBackup}
                    variant="outline"
                    className="w-full justify-start bg-slate-800 border-white/15 text-slate-200 hover:bg-slate-700 text-xs h-11"
                  >
                    <Download className="w-4 h-4 mr-2.5 text-sky-400" />
                    Tam Sistem Yedeği İndir (.JSON)
                  </Button>
                  <label className="w-full flex items-center px-4 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-300 hover:bg-sky-500/25 text-xs font-bold h-11 cursor-pointer transition-all">
                    <RotateCcw className="w-4 h-4 mr-2.5" />
                    <span>JSON Sistem Yedeğinden Geri Yükle (Buluta Aktar)</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleRestoreJsonBackup}
                      className="hidden"
                    />
                  </label>
                  <Button
                    type="button"
                    onClick={handleResetAnalytics}
                    variant="outline"
                    className="w-full justify-start bg-rose-500/15 border-rose-500/30 text-rose-300 hover:bg-rose-500/25 text-xs h-11"
                  >
                    <Trash2 className="w-4 h-4 mr-2.5" />
                    Tıklama &amp; Ziyaretçi İstatistiklerini Sıfırla
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/90 border-white/15 text-white rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    Kurumsal İletişim &amp; Canlı Bulut Veritabanı Durumu
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    Sitede ve resmi PDF teklif formlarında yer alan aktif kurumsal bilgiler ve Firestore senkronizasyon özeti
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-slate-300">
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 flex justify-between">
                    <span className="text-slate-400">Süper Admin Hesabı:</span>
                    <span className="font-bold text-white">
                      {SUPER_ADMIN_EMAIL}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 flex justify-between">
                    <span className="text-slate-400">Kurumsal E-posta 1:</span>
                    <span className="font-bold text-sky-400">
                      info@kardeslercambalkon.com.tr
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 flex justify-between">
                    <span className="text-slate-400">Kurumsal E-posta 2:</span>
                    <span className="font-bold text-sky-400">
                      idealalimunyum@outlook.com
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 flex justify-between">
                    <span className="text-slate-400">
                      WhatsApp &amp; Keşif Hattı:
                    </span>
                    <span className="font-bold text-emerald-400">
                      0506 353 82 43
                    </span>
                  </div>
                  <div
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      cloudStatus.ok
                        ? "bg-emerald-950/30 border-emerald-500/30"
                        : "bg-rose-950/30 border-rose-500/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-bold ${
                          cloudStatus.ok ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        Cloud Firestore Veritabanı Durumu
                      </span>
                      <Badge
                        className={`text-[10px] ${
                          cloudStatus.ok
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        }`}
                      >
                        {cloudStatus.ok
                          ? "Canlı Senkron Aktif • Sıfır localStorage"
                          : `Bağlantı Hatası: ${cloudStatus.error || "İzin Reddedildi"}`}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-300">
                      <div>• Müşteri &amp; Mesajlar: <strong>{messages.length} kayıt</strong></div>
                      <div>• Tedarikçi Cari: <strong>{supplierTxs.length} kayıt</strong></div>
                      <div>• B2B Partnerler: <strong>{b2bPartners.length} bayi</strong></div>
                      <div>• Katalog Sistemleri: <strong>{systemPrices.length} sistem</strong></div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const res = await testCloudConnection();
                          setCloudStatus(getCloudSyncStatus());
                          toast({
                            title: res.ok
                              ? "Firestore Bağlantısı Doğrulandı"
                              : "Firestore Bağlantı Hatası",
                            description: res.message,
                            variant: res.ok ? "default" : "destructive",
                          });
                        }}
                        className="h-8 bg-slate-900 border-white/15 text-xs text-white"
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-sky-400" />
                        Cloud Firestore Bağlantısını Test Et
                      </Button>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        {[
                          { label: "sitemap.xml", href: "/sitemap.xml" },
                          { label: "robots.txt", href: "/robots.txt" },
                          { label: "llms.txt", href: "/llms.txt" },
                          { label: "entity.jsonld", href: "/entity.jsonld" },
                        ].map((ep) => (
                          <a
                            key={ep.href}
                            href={ep.href}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/10 text-sky-300 font-mono"
                          >
                            {ep.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          </main>

          {/* Mobile Quick Bottom Navigation Bar (App-like PWA Dock) */}
          <nav
            aria-label="Hızlı Mobil Menü"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#02050e]/95 backdrop-blur-xl border-t-2 border-slate-800 grid grid-cols-5 h-16 px-1"
          >
            <button
              type="button"
              onClick={() => navigateTab("overview")}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                activeTab === "overview"
                  ? "text-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Özet</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTab("inbox")}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                activeTab === "inbox"
                  ? "text-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Talepler</span>
              {stats.unread > 0 && (
                <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                  {stats.unread}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowNewLeadForm(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold text-primary"
            >
              <PlusCircle className="w-5 h-5" />
              <span>+ Müşteri</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTab("calendar")}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                activeTab === "calendar"
                  ? "text-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Takvim</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTab("calculator")}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                activeTab === "calculator"
                  ? "text-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Teklif</span>
            </button>
          </nav>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
