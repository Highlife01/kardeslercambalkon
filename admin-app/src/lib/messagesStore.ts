// 100% Cloud Firestore Data Store (No localStorage, No Mock Data, Firebase Auth Isolated)
import { recordClickEvent } from "@/lib/analyticsStore";
import { getValidFirebaseIdToken } from "@/lib/firebaseAuth";
import { KCB_FIRESTORE_BASE_URL, KCB_TENANT_ID } from "@/lib/tenant";

export type MessageStatus =
  | "new"
  | "read"
  | "discovery"
  | "quoted"
  | "production"
  | "completed"
  | "archived";

export type MessagePriority = "low" | "normal" | "high" | "urgent";

export interface IdealMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  status: MessageStatus;
  priority: MessagePriority;
  district: string;
  systemType: string;
  estimatedAreaM2: number;
  quoteAmount: number;
  paidAmount: number;
  paymentMethod: string;
  appointmentDate: string;
  assignedTeam: string;
  notes: string;
  createdAt: string;
}

export interface SystemPriceItem {
  id: string;
  code: string;
  name: string;
  category:
    | "Kış Bahçesi & Pergola"
    | "Cam Balkon"
    | "Giyotin & Zip Perde"
    | "Sürme Sistemler";
  unitPriceM2: number;
  profileSpec: string;
  glassSpec: string;
  warranty: string;
}

export type CurrencyCode = "TRY" | "EUR" | "USD" | "GBP";

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; label: string; rateFromTRY: number }
> = {
  TRY: { symbol: "₺", label: "TRY (₺)", rateFromTRY: 1 },
  EUR: { symbol: "€", label: "EUR (€)", rateFromTRY: 1 / 38.5 },
  USD: { symbol: "$", label: "USD ($)", rateFromTRY: 1 / 35.8 },
  GBP: { symbol: "£", label: "GBP (£)", rateFromTRY: 1 / 45.2 },
};

export function convertFromTRY(amountTRY: number, currency: CurrencyCode): number {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.TRY;
  return Math.round(amountTRY * cfg.rateFromTRY);
}

export function formatMultiCurrency(
  amountTRY: number,
  currency: CurrencyCode = "TRY"
): string {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.TRY;
  const converted = Math.round(amountTRY * cfg.rateFromTRY);
  return `${converted.toLocaleString("tr-TR")} ${cfg.symbol}`;
}

export type B2BTier = "standard" | "silver" | "gold" | "exclusive";

export interface B2BPartner {
  id: string;
  companyName: string;
  country: string;
  city: string;
  contactPerson: string;
  phone: string;
  email: string;
  vatNumber: string;
  tier: B2BTier;
  discountPercent: number;
  annualTargetEUR: number;
  preferredSystems: string;
  incoterm: "EXW Adana" | "FOB Mersin" | "CIF / DAP";
  status: "active" | "pending" | "vip";
  createdAt: string;
}

export type SupplierCategory =
  | "Alüminyum Profil"
  | "Temperli & Isıcam"
  | "Motor & LED Otomasyon"
  | "Aksesuar & EPDM Fitil"
  | "Boya & Eloksal"
  | "İşçilik & Saha Gideri";

export interface SupplierTransaction {
  id: string;
  supplierName: string;
  category: SupplierCategory;
  description: string;
  invoiceNo: string;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: string;
  dueDate: string;
  createdAt: string;
}

const FIRESTORE_BASE_URL = KCB_FIRESTORE_BASE_URL;
const MESSAGES_COLLECTION_URL = `${FIRESTORE_BASE_URL}/messages/items`;
const B2B_APPLICATIONS_URL = `${FIRESTORE_BASE_URL}/b2b_applications/items`;
const SUPPLIERS_doc_URL = `${FIRESTORE_BASE_URL}/suppliers_doc`;
const B2B_PARTNERS_DOC_URL = `${FIRESTORE_BASE_URL}/b2b_partners_doc`;
const SYSTEM_PRICES_DOC_URL = `${FIRESTORE_BASE_URL}/system_prices_doc`;

export interface B2BApplicationRecord extends B2BPartner {
  notes?: string;
}

export const DEFAULT_SYSTEM_PRICES: SystemPriceItem[] = [
  {
    id: "katlanir-cam-balkon",
    code: "KCB-01",
    name: "Katlanır Cam Balkon Sistemleri",
    category: "Cam Balkon",
    unitPriceM2: 4200,
    profileSpec: "Düz, köşeli ve oval alanlara özel alüminyum profil tasarım",
    glassSpec: "8 mm / 10 mm temperli cam",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "isi-camli-cam-balkon",
    code: "KCB-02",
    name: "Isı Camlı Cam Balkon (24mm 4+16+4)",
    category: "Cam Balkon",
    unitPriceM2: 5800,
    profileSpec: "Yalıtımlı alüminyum kasa ve kanat sistemi (%50 ısı kaybı azalımı)",
    glassSpec: "24mm (4+16+4) çift temperli ısıcam (~5 kat darbe dayanımı)",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "surgulu-cam-balkon",
    code: "KCB-03",
    name: "Sürgülü Cam Balkon (Eşikli / Eşiksiz Sürme)",
    category: "Sürme Sistemler",
    unitPriceM2: 5200,
    profileSpec: "Yatay hareketli alt bilyalı rulmanlı eşiksiz veya eşikli ray",
    glassSpec: "Temperli cam seçenekleri",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "yapistirmali-plise-perde",
    code: "KCB-04",
    name: "Yapıştırmalı Plise Perde",
    category: "Giyotin & Zip Perde",
    unitPriceM2: 1150,
    profileSpec: "Güneş ışınlarını keser, klima elektrik tasarrufu sağlar",
    glassSpec: "Polyester, kir-su tutmaz ve alev almaz kumaş",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "kis-bahcesi",
    code: "KCB-05",
    name: "Kış Bahçesi Sistemleri",
    category: "Kış Bahçesi & Pergola",
    unitPriceM2: 9800,
    profileSpec: "Sabit, tamamen açılır-kapanır veya kısmi açılır cam tavan",
    glassSpec: "Projeye göre ısıcamlı / temperli cam tavan",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "giyotin-cam-balkon",
    code: "KCB-06",
    name: "Giyotin Cam Balkon Sistemleri",
    category: "Giyotin & Zip Perde",
    unitPriceM2: 7500,
    profileSpec: "Dikey hareketli, temizliği kolay ergonomik tasarım",
    glassSpec: "Projeye göre temperli / ısıcamlı paneller",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "aluminyum-dograma",
    code: "KCB-07",
    name: "Alüminyum Doğrama Sistemleri",
    category: "Sürme Sistemler",
    unitPriceM2: 6400,
    profileSpec: "Modern mimari projelere özel alüminyum kapı ve pencere sistemleri",
    glassSpec: "Projeye göre ısıcam / güvenlik camı",
    warranty: "Katalogdan güncelleyin",
  },
  {
    id: "aluminyum-korkuluk",
    code: "KCB-08",
    name: "Alüminyum Korkuluk (Küpeşte) Sistemleri",
    category: "Cam Balkon",
    unitPriceM2: 3200,
    profileSpec: "Merdiven, balkon ve teraslar için güvenli dekoratif küpeşte",
    glassSpec: "Alüminyum veya camlı korkuluk seçeneği",
    warranty: "Katalogdan güncelleyin",
  },
];

// Clean empty defaults — NO mock data!
export const DEFAULT_SUPPLIER_TRANSACTIONS: SupplierTransaction[] = [];
export const DEFAULT_B2B_PARTNERS: B2BPartner[] = [];

// Live in-memory state synced with Cloud Firestore (Zero localStorage)
let memorySystemPrices: SystemPriceItem[] = [...DEFAULT_SYSTEM_PRICES];
let memorySuppliers: SupplierTransaction[] = [];
let memoryB2BPartners: B2BPartner[] = [];
let memoryB2BApplications: B2BApplicationRecord[] = [];
let memoryMessages: IdealMessage[] = [];
let cloudSyncStatus: {
  ok: boolean;
  error: string | null;
  lastSyncedAt: string | null;
} = {
  ok: true,
  error: null,
  lastSyncedAt: null,
};

export function clearProtectedStoreMemory(): void {
  memoryMessages = [];
  memorySuppliers = [];
  memoryB2BPartners = [];
  memoryB2BApplications = [];
}

async function buildRequestHeaders(
  requireAuth = false
): Promise<Record<string, string> | null> {
  const token = await getValidFirebaseIdToken();
  if (requireAuth && !token) {
    recordCloudFailure("Yetkilendirme gerekli", "Yönetici oturumu bulunamadı");
    return null;
  }
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function recordCloudSuccess() {
  cloudSyncStatus = {
    ok: true,
    error: null,
    lastSyncedAt: new Date().toISOString(),
  };
}

function recordCloudFailure(context: string, detail?: string) {
  cloudSyncStatus = {
    ok: false,
    error: detail ? `${context}: ${detail}` : context,
    lastSyncedAt: cloudSyncStatus.lastSyncedAt,
  };
}

export function getCloudSyncStatus() {
  return cloudSyncStatus;
}

export async function testCloudConnection(): Promise<{
  ok: boolean;
  status: number;
  message: string;
}> {
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) {
      return {
        ok: false,
        status: 401,
        message: "Yönetici oturumu (Firebase Auth) doğrulanamadı.",
      };
    }
    const res = await fetch(`${MESSAGES_COLLECTION_URL}?pageSize=1`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    if (res.ok) {
      recordCloudSuccess();
      return { ok: true, status: res.status, message: "İzole Cloud Firestore bağlantısı aktif." };
    }
    const errText = await res.text().catch(() => "");
    recordCloudFailure(`HTTP ${res.status}`, errText.slice(0, 120));
    return {
      ok: false,
      status: res.status,
      message: `Firestore HTTP ${res.status} hatası`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Ağ hatası";
    recordCloudFailure("Bağlantı hatası", msg);
    return { ok: false, status: 0, message: msg };
  }
}

async function readPayloadDoc<T>(
  docUrl: string,
  fallback: T,
  requireAuth = true
): Promise<T> {
  try {
    const headers = await buildRequestHeaders(requireAuth);
    if (!headers) return fallback;
    const res = await fetch(docUrl, { method: "GET", headers, cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const docTenant = data?.fields?.tenantId?.stringValue;
      if (docTenant && docTenant !== KCB_TENANT_ID) {
        recordCloudFailure("İzolasyon ihlali engellendi", "Farklı kiracı verisi");
        return fallback;
      }
      const raw = data?.fields?.payload?.stringValue;
      recordCloudSuccess();
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as T;
      }
    } else if (res.status === 404) {
      recordCloudSuccess();
    } else {
      recordCloudFailure(`Firestore okuma hatası`, `HTTP ${res.status}`);
    }
  } catch (err) {
    recordCloudFailure("Ağ hatası", err instanceof Error ? err.message : "okuma başarısız");
  }
  return fallback;
}

async function writePayloadDoc(docUrl: string, payload: unknown): Promise<boolean> {
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return false;
    const res = await fetch(docUrl, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        fields: {
          tenantId: { stringValue: KCB_TENANT_ID },
          payload: { stringValue: JSON.stringify(payload) },
          updatedAt: { stringValue: new Date().toISOString() },
        },
      }),
    });
    if (res.ok) {
      recordCloudSuccess();
      return true;
    }
    recordCloudFailure("Firestore yazma hatası", `HTTP ${res.status}`);
    return false;
  } catch (err) {
    recordCloudFailure("Ağ hatası", err instanceof Error ? err.message : "yazma başarısız");
    return false;
  }
}

export function getSystemPrices(): SystemPriceItem[] {
  return memorySystemPrices;
}

export async function fetchSystemPricesFromCloud(): Promise<SystemPriceItem[]> {
  const remote = await readPayloadDoc<SystemPriceItem[]>(
    SYSTEM_PRICES_DOC_URL,
    memorySystemPrices,
    false
  );
  if (Array.isArray(remote) && remote.length > 0) {
    memorySystemPrices = remote;
  }
  return memorySystemPrices;
}

export async function saveSystemPrices(prices: SystemPriceItem[]): Promise<boolean> {
  memorySystemPrices = [...prices];
  return writePayloadDoc(SYSTEM_PRICES_DOC_URL, prices);
}

// Hydrate public price catalog on module load so public calculators use live cloud prices
if (typeof window !== "undefined") {
  fetchSystemPricesFromCloud().catch(() => {});
}

export function getB2BPartners(): B2BPartner[] {
  return memoryB2BPartners;
}

export async function fetchB2BPartnersFromCloud(): Promise<B2BPartner[]> {
  const remote = await readPayloadDoc<B2BPartner[]>(
    B2B_PARTNERS_DOC_URL,
    memoryB2BPartners,
    true
  );
  if (Array.isArray(remote)) {
    memoryB2BPartners = remote;
  }
  return memoryB2BPartners;
}

export async function saveB2BPartners(partners: B2BPartner[]): Promise<boolean> {
  memoryB2BPartners = [...partners];
  return writePayloadDoc(B2B_PARTNERS_DOC_URL, partners);
}

export function getB2BApplications(): B2BApplicationRecord[] {
  return memoryB2BApplications;
}

export async function submitB2BApplication(input: {
  companyName: string;
  country: string;
  city: string;
  contactPerson: string;
  phone: string;
  email: string;
  vatNumber: string;
  tier: B2BTier;
  discountPercent: number;
  annualTargetEUR: number;
  preferredSystems: string;
  notes?: string;
}): Promise<boolean> {
  const createdAt = new Date().toISOString();
  try {
    const res = await fetch(B2B_APPLICATIONS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          tenantId: { stringValue: KCB_TENANT_ID },
          companyName: { stringValue: input.companyName.trim().slice(0, 160) },
          country: { stringValue: (input.country || "International").trim().slice(0, 100) },
          city: { stringValue: (input.city || "-").trim().slice(0, 100) },
          contactPerson: { stringValue: (input.contactPerson || input.companyName).trim().slice(0, 160) },
          phone: { stringValue: input.phone.trim().slice(0, 40) },
          email: { stringValue: (input.email || "").trim().slice(0, 200) },
          vatNumber: { stringValue: (input.vatNumber || "Pending").trim().slice(0, 80) },
          tier: { stringValue: input.tier },
          discountPercent: { integerValue: String(input.discountPercent || 0) },
          annualTargetEUR: { doubleValue: Number(input.annualTargetEUR || 0) },
          preferredSystems: { stringValue: (input.preferredSystems || "").slice(0, 300) },
          incoterm: { stringValue: "FOB Mersin" },
          notes: { stringValue: (input.notes || "").slice(0, 2000) },
          status: { stringValue: "pending" },
          createdAt: { stringValue: createdAt },
        },
      }),
    });
    if (res.ok) {
      recordCloudSuccess();
      return true;
    }
    recordCloudFailure("B2B başvuru hatası", `HTTP ${res.status}`);
    return false;
  } catch (err) {
    recordCloudFailure("B2B başvuru ağ hatası", err instanceof Error ? err.message : "hata");
    return false;
  }
}

export async function fetchB2BApplicationsFromCloud(): Promise<B2BApplicationRecord[]> {
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return memoryB2BApplications;
    const res = await fetch(`${B2B_APPLICATIONS_URL}?pageSize=100`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status !== 404) {
        recordCloudFailure("B2B başvuru okuma hatası", `HTTP ${res.status}`);
      }
      return memoryB2BApplications;
    }
    const data = await res.json();
    const docs: B2BApplicationRecord[] = (data.documents || [])
      .filter((doc: FirestoreDocument) => {
        const dt = doc.fields?.tenantId?.stringValue;
        return !dt || dt === KCB_TENANT_ID;
      })
      .map(
      (doc: FirestoreDocument) => {
        const parts = String(doc.name || "").split("/");
        const id = parts[parts.length - 1];
        const f = doc.fields || {};
        return {
          id,
          companyName: f.companyName?.stringValue || "",
          country: f.country?.stringValue || "International",
          city: f.city?.stringValue || "-",
          contactPerson: f.contactPerson?.stringValue || "",
          phone: f.phone?.stringValue || "",
          email: f.email?.stringValue || "",
          vatNumber: f.vatNumber?.stringValue || "",
          tier: (f.tier?.stringValue as B2BTier) || "standard",
          discountPercent: Number(f.discountPercent?.integerValue ?? f.discountPercent?.doubleValue ?? 0),
          annualTargetEUR: Number(f.annualTargetEUR?.doubleValue ?? f.annualTargetEUR?.integerValue ?? 0),
          preferredSystems: f.preferredSystems?.stringValue || "",
          incoterm: (f.incoterm?.stringValue as B2BPartner["incoterm"]) || "FOB Mersin",
          status: "pending",
          notes: f.notes?.stringValue || "",
          createdAt: f.createdAt?.stringValue || doc.createTime || new Date().toISOString(),
        };
      }
    );
    memoryB2BApplications = docs.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return memoryB2BApplications;
  } catch {
    return memoryB2BApplications;
  }
}

export async function deleteB2BApplication(id: string): Promise<boolean> {
  memoryB2BApplications = memoryB2BApplications.filter((a) => a.id !== id);
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return false;
    const res = await fetch(`${B2B_APPLICATIONS_URL}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getSupplierTransactions(): SupplierTransaction[] {
  return memorySuppliers;
}

export async function fetchSupplierTransactionsFromCloud(): Promise<SupplierTransaction[]> {
  const remote = await readPayloadDoc<SupplierTransaction[]>(
    SUPPLIERS_doc_URL,
    memorySuppliers,
    true
  );
  if (Array.isArray(remote)) {
    memorySuppliers = remote;
  }
  return memorySuppliers;
}

export async function saveSupplierTransactions(
  txs: SupplierTransaction[]
): Promise<boolean> {
  memorySuppliers = [...txs];
  return writePayloadDoc(SUPPLIERS_doc_URL, txs);
}

function inferSystemFromText(subject: string, message: string): string {
  const combined = `${subject} ${message}`.toLowerCase();
  if (combined.includes("ısıcam") || combined.includes("isicam") || combined.includes("ısı cam"))
    return "Isı Camlı Cam Balkon";
  if (combined.includes("sürgülü") || combined.includes("surgulu") || combined.includes("sürme") || combined.includes("surme"))
    return "Sürgülü Cam Balkon Sistemleri";
  if (combined.includes("plise") || combined.includes("perde"))
    return "Yapıştırmalı Plise Perde";
  if (combined.includes("kış bahçesi") || combined.includes("kis bahcesi") || combined.includes("cam tavan"))
    return "Kış Bahçesi Sistemleri";
  if (combined.includes("giyotin"))
    return "Giyotin Cam Balkon Sistemleri";
  if (combined.includes("doğrama") || combined.includes("dograma"))
    return "Alüminyum Doğrama Sistemleri";
  if (combined.includes("korkuluk") || combined.includes("küpeşte") || combined.includes("kupeste"))
    return "Alüminyum Korkuluk Sistemleri";
  return "Katlanır Cam Balkon Sistemleri";
}

function inferDistrictFromText(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("çukurova") ||
    lower.includes("cukurova") ||
    lower.includes("güzelyalı") ||
    lower.includes("türkmenbaşı") ||
    lower.includes("yurt")
  )
    return "Çukurova";
  if (
    lower.includes("seyhan") ||
    lower.includes("ziyapaşa") ||
    lower.includes("gazipaşa") ||
    lower.includes("yeşiloba")
  )
    return "Seyhan";
  if (
    lower.includes("sarıçam") ||
    lower.includes("saricam") ||
    lower.includes("balcalı")
  )
    return "Sarıçam";
  if (lower.includes("yüreğir") || lower.includes("yuregir")) return "Yüreğir";
  if (lower.includes("ceyhan")) return "Ceyhan";
  if (lower.includes("kozan")) return "Kozan";
  if (lower.includes("karataş") || lower.includes("yumurtalık"))
    return "Karataş / Sahil";
  if (
    lower.includes("mersin") ||
    lower.includes("tarsus") ||
    lower.includes("mezitli")
  )
    return "Mersin / Tarsus";
  return "Çukurova / Adana";
}

function inferAreaFromText(message: string): number {
  const match = message.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²|metrekare)/i);
  if (match) {
    const val = parseFloat(match[1].replace(",", "."));
    if (!isNaN(val) && val > 0 && val < 2000) return val;
  }
  return 0;
}

function toFirestoreFields(msg: Omit<IdealMessage, "id">) {
  return {
    fields: {
      tenantId: { stringValue: KCB_TENANT_ID },
      name: { stringValue: msg.name || "" },
      phone: { stringValue: msg.phone || "" },
      email: { stringValue: msg.email || "" },
      subject: { stringValue: msg.subject || "İletişim Formu Mesajı" },
      message: { stringValue: msg.message || "" },
      source: { stringValue: msg.source || "Web Sitesi" },
      status: { stringValue: msg.status || "new" },
      priority: { stringValue: msg.priority || "normal" },
      district: { stringValue: msg.district || "Çukurova / Adana" },
      systemType: { stringValue: msg.systemType || "Katlanır Cam Balkon" },
      estimatedAreaM2: { doubleValue: Number(msg.estimatedAreaM2 || 0) },
      quoteAmount: { doubleValue: Number(msg.quoteAmount || 0) },
      paidAmount: { doubleValue: Number(msg.paidAmount || 0) },
      paymentMethod: { stringValue: msg.paymentMethod || "Havale / EFT" },
      appointmentDate: { stringValue: msg.appointmentDate || "" },
      assignedTeam: { stringValue: msg.assignedTeam || "" },
      notes: { stringValue: msg.notes || "" },
      createdAt: { stringValue: msg.createdAt || new Date().toISOString() },
    },
  };
}

interface FirestoreValue {
  stringValue?: string;
  doubleValue?: number;
  integerValue?: string | number;
}

interface FirestoreDocument {
  name?: string;
  createTime?: string;
  fields?: Record<string, FirestoreValue>;
}

function fromFirestoreDoc(doc: FirestoreDocument | null | undefined): IdealMessage | null {
  if (!doc || !doc.name || !doc.fields) return null;
  const parts = String(doc.name).split("/");
  const id = parts[parts.length - 1];
  const f = doc.fields;
  if (f.tenantId?.stringValue && f.tenantId.stringValue !== KCB_TENANT_ID) {
    return null;
  }
  const subject = f.subject?.stringValue || "İletişim Formu";
  const message = f.message?.stringValue || "";

  const rawArea =
    f.estimatedAreaM2?.doubleValue ??
    f.estimatedAreaM2?.integerValue ??
    inferAreaFromText(message);
  const rawQuote =
    f.quoteAmount?.doubleValue ?? f.quoteAmount?.integerValue ?? 0;
  const rawPaid = f.paidAmount?.doubleValue ?? f.paidAmount?.integerValue ?? 0;

  return {
    id,
    name: f.name?.stringValue || "",
    phone: f.phone?.stringValue || "",
    email: f.email?.stringValue || "",
    subject,
    message,
    source: f.source?.stringValue || "Web Sitesi",
    status: (f.status?.stringValue as MessageStatus) || "new",
    priority: (f.priority?.stringValue as MessagePriority) || "normal",
    district: f.district?.stringValue || inferDistrictFromText(message),
    systemType:
      f.systemType?.stringValue || inferSystemFromText(subject, message),
    estimatedAreaM2: Number(rawArea) || 0,
    quoteAmount: Number(rawQuote) || 0,
    paidAmount: Number(rawPaid) || 0,
    paymentMethod: f.paymentMethod?.stringValue || "Havale / EFT",
    appointmentDate: f.appointmentDate?.stringValue || "",
    assignedTeam: f.assignedTeam?.stringValue || "",
    notes: f.notes?.stringValue || "",
    createdAt:
      f.createdAt?.stringValue || doc.createTime || new Date().toISOString(),
  };
}

export async function submitContactMessage(input: {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
  source?: string;
  priority?: MessagePriority;
  district?: string;
  systemType?: string;
  estimatedAreaM2?: number;
  quoteAmount?: number;
  paidAmount?: number;
  paymentMethod?: string;
  appointmentDate?: string;
  assignedTeam?: string;
  status?: MessageStatus;
  notes?: string;
}): Promise<IdealMessage> {
  const subject = (input.subject || "Ücretsiz Keşif & Fiyat Teklifi").trim();
  const message = input.message.trim();

  const headers = await buildRequestHeaders(false);
  const isAuthedAdmin = Boolean(headers?.Authorization);

  const newMsg: Omit<IdealMessage, "id"> = {
    name: input.name.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 40),
    email: (input.email || "").trim().slice(0, 200),
    subject: subject.slice(0, 240),
    message: message.slice(0, 8000),
    source: (input.source || "İletişim Formu (/iletisim)").slice(0, 160),
    status: isAuthedAdmin ? input.status || "new" : "new",
    priority: input.priority || "normal",
    district: input.district || inferDistrictFromText(message),
    systemType: input.systemType || inferSystemFromText(subject, message),
    estimatedAreaM2: input.estimatedAreaM2 ?? inferAreaFromText(message),
    quoteAmount: isAuthedAdmin ? input.quoteAmount ?? 0 : 0,
    paidAmount: isAuthedAdmin ? input.paidAmount ?? 0 : 0,
    paymentMethod: input.paymentMethod || "Havale / EFT",
    appointmentDate: input.appointmentDate || "",
    assignedTeam: input.assignedTeam || "",
    notes: (input.notes || "").slice(0, 2000),
    createdAt: new Date().toISOString(),
  };

  let createdId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  try {
    const res = await fetch(MESSAGES_COLLECTION_URL, {
      method: "POST",
      headers: headers || { "Content-Type": "application/json" },
      body: JSON.stringify(toFirestoreFields(newMsg)),
    });
    if (res.ok) {
      recordCloudSuccess();
      const data = await res.json();
      const parsed = fromFirestoreDoc(data);
      if (parsed) {
        createdId = parsed.id;
      }
    } else {
      recordCloudFailure("Mesaj gönderme hatası", `HTTP ${res.status}`);
    }
  } catch (err) {
    recordCloudFailure("Mesaj ağı hatası", err instanceof Error ? err.message : "hata");
  }

  const finalMsg: IdealMessage = { id: createdId, ...newMsg };
  if (isAuthedAdmin) {
    memoryMessages = [finalMsg, ...memoryMessages.filter((m) => m.id !== createdId)];
  }

  // Record form submission in real-time click & conversion telemetry
  recordClickEvent({
    type: "form_submit",
    label: `Form Gönderimi: ${newMsg.source} (${newMsg.systemType})`,
    path: typeof window !== "undefined" ? window.location.pathname : "/iletisim",
  }).catch(() => {});

  return finalMsg;
}

export async function fetchContactMessages(): Promise<IdealMessage[]> {
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return memoryMessages;
    const res = await fetch(`${MESSAGES_COLLECTION_URL}?pageSize=300`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    if (res.ok) {
      recordCloudSuccess();
      const data = await res.json();
      const remoteDocs: IdealMessage[] = (data.documents || [])
        .map(fromFirestoreDoc)
        .filter(Boolean) as IdealMessage[];

      memoryMessages = remoteDocs.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return memoryMessages;
    } else {
      recordCloudFailure("Mesaj okuma hatası", `HTTP ${res.status}`);
    }
  } catch (err) {
    recordCloudFailure("Mesaj okuma ağ hatası", err instanceof Error ? err.message : "hata");
  }

  return memoryMessages;
}

export async function updateContactMessage(
  id: string,
  updates: Partial<
    Pick<
      IdealMessage,
      | "name"
      | "phone"
      | "email"
      | "subject"
      | "message"
      | "source"
      | "status"
      | "notes"
      | "priority"
      | "district"
      | "systemType"
      | "estimatedAreaM2"
      | "quoteAmount"
      | "paidAmount"
      | "paymentMethod"
      | "appointmentDate"
      | "assignedTeam"
    >
  >
): Promise<boolean> {
  memoryMessages = memoryMessages.map((m) =>
    m.id === id ? { ...m, ...updates } : m
  );

  const maskParams: string[] = [];
  const fields: Record<string, unknown> = {};

  const stringFields: Array<
    keyof Pick<
      IdealMessage,
      | "name"
      | "phone"
      | "email"
      | "subject"
      | "message"
      | "source"
      | "status"
      | "notes"
      | "priority"
      | "district"
      | "systemType"
      | "paymentMethod"
      | "appointmentDate"
      | "assignedTeam"
    >
  > = [
    "name",
    "phone",
    "email",
    "subject",
    "message",
    "source",
    "status",
    "notes",
    "priority",
    "district",
    "systemType",
    "paymentMethod",
    "appointmentDate",
    "assignedTeam",
  ];

  for (const key of stringFields) {
    if (updates[key] !== undefined) {
      maskParams.push(`updateMask.fieldPaths=${key}`);
      fields[key] = { stringValue: String(updates[key]) };
    }
  }

  if (updates.estimatedAreaM2 !== undefined) {
    maskParams.push("updateMask.fieldPaths=estimatedAreaM2");
    fields.estimatedAreaM2 = { doubleValue: Number(updates.estimatedAreaM2) };
  }

  if (updates.quoteAmount !== undefined) {
    maskParams.push("updateMask.fieldPaths=quoteAmount");
    fields.quoteAmount = { doubleValue: Number(updates.quoteAmount) };
  }

  if (updates.paidAmount !== undefined) {
    maskParams.push("updateMask.fieldPaths=paidAmount");
    fields.paidAmount = { doubleValue: Number(updates.paidAmount) };
  }

  if (maskParams.length === 0) return true;

  maskParams.push("updateMask.fieldPaths=tenantId");
  fields.tenantId = { stringValue: KCB_TENANT_ID };

  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return false;
    const res = await fetch(`${MESSAGES_COLLECTION_URL}/${id}?${maskParams.join("&")}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ fields }),
    });
    if (res.ok) {
      recordCloudSuccess();
      return true;
    }
    recordCloudFailure("Mesaj güncelleme hatası", `HTTP ${res.status}`);
    return false;
  } catch (err) {
    recordCloudFailure("Mesaj güncelleme ağ hatası", err instanceof Error ? err.message : "hata");
    return false;
  }
}

export async function upsertContactMessage(msg: IdealMessage): Promise<boolean> {
  const { id, ...rest } = msg;
  memoryMessages = [msg, ...memoryMessages.filter((m) => m.id !== id)];
  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return false;
    const res = await fetch(`${MESSAGES_COLLECTION_URL}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(toFirestoreFields(rest)),
    });
    if (res.ok) {
      recordCloudSuccess();
      return true;
    }
    recordCloudFailure("Yedek geri yükleme hatası", `HTTP ${res.status}`);
    return false;
  } catch (err) {
    recordCloudFailure("Yedek geri yükleme ağ hatası", err instanceof Error ? err.message : "hata");
    return false;
  }
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  memoryMessages = memoryMessages.filter((m) => m.id !== id);

  try {
    const headers = await buildRequestHeaders(true);
    if (!headers) return false;
    const res = await fetch(`${MESSAGES_COLLECTION_URL}/${id}`, {
      method: "DELETE",
      headers,
    });
    if (res.ok) {
      recordCloudSuccess();
      return true;
    }
    recordCloudFailure("Silme hatası", `HTTP ${res.status}`);
    return false;
  } catch (err) {
    recordCloudFailure("Silme ağ hatası", err instanceof Error ? err.message : "hata");
    return false;
  }
}
