// 100% Real-Time Cloud Firestore Click & Visitor Telemetry Store (Zero localStorage, Isolated Write-Only Intake)
import { getValidFirebaseIdToken } from "@/lib/firebaseAuth";
import {
  KCB_FIRESTORE_BASE_URL,
  KCB_SESSION_KEY,
  KCB_TENANT_ID,
} from "@/lib/tenant";

export type ConsentStatus = "granted" | "essential_only" | "pending";

export type TelemetryEventType =
  | "page_view"
  | "whatsapp_click"
  | "phone_click"
  | "quote_click"
  | "form_submit"
  | "cta_click";

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  status: ConsentStatus;
  language: string;
  updatedAt: string;
}

export interface TelemetryEventItem {
  id: string;
  type: TelemetryEventType;
  label: string;
  targetUrl?: string;
  path: string;
  source: string;
  device: "Mobil" | "Masaüstü" | "Tablet";
  lang: string;
  consent: ConsentStatus;
  timestamp: string;
}

export interface VisitorAnalyticsSummary {
  totalVisitors: number;
  totalPageViews: number;
  totalClicks: number;
  whatsappClicks: number;
  phoneClicks: number;
  quoteClicks: number;
  formSubmits: number;
  consentedVisitors: number;
  essentialOnlyVisitors: number;
  activeToday: number;
  byLanguage: Record<string, number>;
  byPage: Record<string, number>;
  byPageClicks: Record<string, number>;
  bySource: Record<string, number>;
  byDevice: Record<string, number>;
  byClickTarget: Record<string, number>;
  recentEvents: TelemetryEventItem[];
  recentSessionIds?: string[];
}

const FIRESTORE_ANALYTICS_DOC_URL = `${KCB_FIRESTORE_BASE_URL}/visitor_analytics_v1`;
const FIRESTORE_TELEMETRY_QUEUE_URL = `${KCB_FIRESTORE_BASE_URL}/telemetry_events/items`;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __kcbTelemetryInitialized?: boolean;
  }
}

export const EMPTY_ANALYTICS: VisitorAnalyticsSummary = {
  totalVisitors: 0,
  totalPageViews: 0,
  totalClicks: 0,
  whatsappClicks: 0,
  phoneClicks: 0,
  quoteClicks: 0,
  formSubmits: 0,
  consentedVisitors: 0,
  essentialOnlyVisitors: 0,
  activeToday: 0,
  byLanguage: {},
  byPage: {},
  byPageClicks: {},
  bySource: {},
  byDevice: {},
  byClickTarget: {},
  recentEvents: [],
  recentSessionIds: [],
};

// In-memory runtime state synced with Cloud Firestore when Admin authenticated (No localStorage)
let memoryConsent: CookiePreferences | null = null;
let memoryAnalytics: VisitorAnalyticsSummary = structuredClone(EMPTY_ANALYTICS);
let sessionCountedInMemory = false;
let currentSelectedLang = "tr";

export function clearAnalyticsMemory(): void {
  memoryAnalytics = structuredClone(EMPTY_ANALYTICS);
  memoryConsent = null;
}

function getTabSessionId(): string {
  if (typeof window === "undefined") return "srv";
  try {
    const existing = window.sessionStorage.getItem(KCB_SESSION_KEY);
    if (existing) return existing;
    const generated = `sid_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(KCB_SESSION_KEY, generated);
    return generated;
  } catch {
    return `sid_${Date.now()}`;
  }
}

export function setRuntimeLanguage(code: string): void {
  currentSelectedLang = normalizeLangCode(code);
}

export function getRuntimeLanguage(): string {
  return currentSelectedLang;
}

export function detectVisitorLanguage(): string {
  if (typeof window === "undefined") return "tr";

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const queryLang = urlParams.get("lang")?.toLowerCase();
    if (queryLang) {
      return normalizeLangCode(queryLang);
    }

    if (currentSelectedLang && currentSelectedLang !== "tr") {
      return normalizeLangCode(currentSelectedLang);
    }

    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/tr\/([a-zA-Z-]+)/);
    if (match && match[1]) {
      return normalizeLangCode(match[1]);
    }

    return "tr";
  } catch {
    return "tr";
  }
}

export function normalizeLangCode(raw: string): string {
  const clean = raw.toLowerCase().trim().split("-")[0];
  const supported = [
    "tr",
    "en",
    "de",
    "ru",
    "ar",
    "es",
    "fr",
    "it",
    "nl",
    "pl",
    "zh",
  ];
  if (supported.includes(clean)) return clean;
  return "en";
}

export function detectDeviceType(): "Mobil" | "Masaüstü" | "Tablet" {
  if (typeof window === "undefined") return "Masaüstü";
  const ua = navigator.userAgent || "";
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "Tablet";
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated/i.test(ua)) {
    return "Mobil";
  }
  return window.innerWidth < 768 ? "Mobil" : "Masaüstü";
}

export function detectTrafficSource(): string {
  if (typeof window === "undefined") return "Doğrudan Giriş";
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || params.get("ref") || params.get("source");
    if (utmSource) {
      const s = utmSource.toLowerCase();
      if (s.includes("google") || s.includes("gclid")) return "Google Arama / Ads";
      if (s.includes("ig") || s.includes("instagram")) return "Instagram";
      if (s.includes("fb") || s.includes("facebook")) return "Facebook";
      if (s.includes("wa") || s.includes("whatsapp")) return "WhatsApp Paylaşımı";
      return `Kampanya (${utmSource})`;
    }

    if (params.get("gclid")) return "Google Ads";
    if (params.get("fbclid")) return "Instagram / Facebook";

    const ref = document.referrer;
    if (!ref) return "Doğrudan Giriş (Direct)";
    const refHost = new URL(ref).hostname.toLowerCase().replace(/^www\./, "");
    if (
      refHost.includes("kardeslercambalkon.com.tr") ||
      refHost.includes("localhost")
    ) {
      return "Site İçi Gezinme";
    }
    if (refHost.includes("google.")) return "Google Organik Arama";
    if (refHost.includes("bing.")) return "Bing Arama";
    if (refHost.includes("yandex.")) return "Yandex Arama";
    if (refHost.includes("instagram.") || refHost.includes("l.instagram.com")) return "Instagram";
    if (refHost.includes("facebook.") || refHost.includes("fb.")) return "Facebook";
    if (
      refHost.includes("chatgpt.com") ||
      refHost.includes("openai.com") ||
      refHost.includes("perplexity.ai") ||
      refHost.includes("claude.ai")
    ) {
      return "Yapay Zeka (ChatGPT / Perplexity)";
    }
    return refHost;
  } catch {
    return "Doğrudan Giriş (Direct)";
  }
}

export function getStoredCookieConsent(): CookiePreferences | null {
  return memoryConsent;
}

export function getVisitorAnalytics(): VisitorAnalyticsSummary {
  return memoryAnalytics;
}

function mergeCounterMaps(
  a: Record<string, number> = {},
  b: Record<string, number> = {}
): Record<string, number> {
  const result: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    result[k] = Math.max(result[k] || 0, Number(v) || 0);
  }
  return result;
}

interface FirestoreTelemetryDoc {
  name?: string;
  fields?: Record<string, { stringValue?: string }>;
}

async function pushPublicTelemetryEvent(event: {
  type: TelemetryEventType | "consent_update";
  label: string;
  targetUrl?: string;
  path: string;
  source: string;
  device: "Mobil" | "Masaüstü" | "Tablet";
  lang: string;
  consent: ConsentStatus;
  timestamp: string;
}): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const fields: Record<string, { stringValue: string }> = {
      tenantId: { stringValue: KCB_TENANT_ID },
      type: { stringValue: event.type },
      label: { stringValue: event.label.slice(0, 140) || "Etkinlik" },
      path: { stringValue: (event.path || "/").slice(0, 240) },
      source: { stringValue: (event.source || "Doğrudan Giriş").slice(0, 100) },
      device: { stringValue: event.device },
      lang: { stringValue: event.lang.slice(0, 16) },
      consent: { stringValue: event.consent },
      sessionId: { stringValue: getTabSessionId().slice(0, 64) },
      timestamp: { stringValue: event.timestamp.slice(0, 40) },
    };
    if (event.targetUrl) {
      fields.targetUrl = { stringValue: event.targetUrl.slice(0, 300) };
    }

    await fetch(FIRESTORE_TELEMETRY_QUEUE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
    });
  } catch {
    // Telemetry ingestion should never interrupt UX
  }
}

// Admin-only cloud analytics reader & queued-event aggregator (requires valid Firebase Auth token)
export async function syncVisitorAnalyticsFromCloud(): Promise<VisitorAnalyticsSummary> {
  try {
    const token = await getValidFirebaseIdToken();
    if (!token) return memoryAnalytics;

    const authHeaders = { Authorization: `Bearer ${token}` };
    const [summaryRes, queueRes] = await Promise.all([
      fetch(FIRESTORE_ANALYTICS_DOC_URL, {
        method: "GET",
        headers: authHeaders,
        cache: "no-store",
      }),
      fetch(`${FIRESTORE_TELEMETRY_QUEUE_URL}?pageSize=200`, {
        method: "GET",
        headers: authHeaders,
        cache: "no-store",
      }),
    ]);

    let summary: VisitorAnalyticsSummary = structuredClone(memoryAnalytics);

    if (summaryRes.ok) {
      const data = await summaryRes.json();
      const raw = data?.fields?.payload?.stringValue;
      if (raw) {
        const remote = JSON.parse(raw) as Partial<VisitorAnalyticsSummary>;
        summary = {
          totalVisitors: Math.max(summary.totalVisitors, Number(remote.totalVisitors) || 0),
          totalPageViews: Math.max(summary.totalPageViews, Number(remote.totalPageViews) || 0),
          totalClicks: Math.max(summary.totalClicks, Number(remote.totalClicks) || 0),
          whatsappClicks: Math.max(summary.whatsappClicks, Number(remote.whatsappClicks) || 0),
          phoneClicks: Math.max(summary.phoneClicks, Number(remote.phoneClicks) || 0),
          quoteClicks: Math.max(summary.quoteClicks, Number(remote.quoteClicks) || 0),
          formSubmits: Math.max(summary.formSubmits, Number(remote.formSubmits) || 0),
          consentedVisitors: Math.max(summary.consentedVisitors, Number(remote.consentedVisitors) || 0),
          essentialOnlyVisitors: Math.max(
            summary.essentialOnlyVisitors,
            Number(remote.essentialOnlyVisitors) || 0
          ),
          activeToday: Math.max(summary.activeToday, Number(remote.activeToday) || 0),
          byLanguage: mergeCounterMaps(summary.byLanguage, remote.byLanguage),
          byPage: mergeCounterMaps(summary.byPage, remote.byPage),
          byPageClicks: mergeCounterMaps(summary.byPageClicks, remote.byPageClicks),
          bySource: mergeCounterMaps(summary.bySource, remote.bySource),
          byDevice: mergeCounterMaps(summary.byDevice, remote.byDevice),
          byClickTarget: mergeCounterMaps(summary.byClickTarget, remote.byClickTarget),
          recentEvents: Array.isArray(remote.recentEvents)
            ? [...remote.recentEvents]
            : [...summary.recentEvents],
          recentSessionIds: Array.isArray(remote.recentSessionIds)
            ? [...remote.recentSessionIds]
            : [...(summary.recentSessionIds || [])],
        };
      }
    }

    const queuedDocs: FirestoreTelemetryDoc[] = queueRes.ok
      ? (await queueRes.json())?.documents || []
      : [];

    if (queuedDocs.length > 0) {
      const seenSessions = new Set(summary.recentSessionIds || []);
      const existingEventIds = new Set(summary.recentEvents.map((e) => e.id));
      const newUiEvents: TelemetryEventItem[] = [];
      const docIdsToDelete: string[] = [];

      for (const doc of queuedDocs) {
        const parts = String(doc.name || "").split("/");
        const docId = parts[parts.length - 1];
        if (!docId || !doc.fields) continue;
        docIdsToDelete.push(docId);

        const f = doc.fields;
        if (f.tenantId?.stringValue && f.tenantId.stringValue !== KCB_TENANT_ID) {
          continue;
        }
        const evType = (f.type?.stringValue || "cta_click") as
          | TelemetryEventType
          | "consent_update";
        const label = f.label?.stringValue || "Etkinlik";
        const path = f.path?.stringValue || "/";
        const source = f.source?.stringValue || "Doğrudan Giriş (Direct)";
        const device = (f.device?.stringValue as "Mobil" | "Masaüstü" | "Tablet") || "Masaüstü";
        const lang = f.lang?.stringValue || "tr";
        const consent = (f.consent?.stringValue as ConsentStatus) || "pending";
        const sessionId = f.sessionId?.stringValue || "";
        const timestamp = f.timestamp?.stringValue || new Date().toISOString();
        const targetUrl = f.targetUrl?.stringValue;

        if (sessionId && !seenSessions.has(sessionId)) {
          seenSessions.add(sessionId);
          summary.totalVisitors += 1;
          summary.activeToday += 1;
          summary.byLanguage[lang] = (summary.byLanguage[lang] || 0) + 1;
          summary.byDevice[device] = (summary.byDevice[device] || 0) + 1;
          if (source !== "Site İçi Gezinme") {
            summary.bySource[source] = (summary.bySource[source] || 0) + 1;
          }
        }

        if (evType === "consent_update") {
          if (consent === "granted") {
            summary.consentedVisitors += 1;
          } else {
            summary.essentialOnlyVisitors += 1;
          }
          continue;
        }

        if (evType === "page_view") {
          summary.totalPageViews += 1;
          summary.byPage[path] = (summary.byPage[path] || 0) + 1;
        } else {
          summary.totalClicks += 1;
          if (evType === "whatsapp_click") summary.whatsappClicks += 1;
          if (evType === "phone_click") summary.phoneClicks += 1;
          if (evType === "quote_click") summary.quoteClicks += 1;
          if (evType === "form_submit") summary.formSubmits += 1;
          summary.byPageClicks[path] = (summary.byPageClicks[path] || 0) + 1;
          const targetKey = `${path} → ${label}`;
          summary.byClickTarget[targetKey] = (summary.byClickTarget[targetKey] || 0) + 1;
        }

        if (!existingEventIds.has(docId)) {
          existingEventIds.add(docId);
          newUiEvents.push({
            id: docId,
            type: evType,
            label,
            targetUrl,
            path,
            source,
            device,
            lang,
            consent,
            timestamp,
          });
        }
      }

      summary.recentEvents = [...newUiEvents, ...summary.recentEvents]
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, 80);
      summary.recentSessionIds = Array.from(seenSessions).slice(-300);

      const saved = await persistAnalyticsToCloud(summary);
      if (saved) {
        // Delete ingested queue events sequentially/in small batches to keep queue clean
        await Promise.all(
          docIdsToDelete.map((id) =>
            fetch(`${FIRESTORE_TELEMETRY_QUEUE_URL}/${encodeURIComponent(id)}`, {
              method: "DELETE",
              headers: authHeaders,
            }).catch(() => {})
          )
        );
      }
    }

    memoryAnalytics = summary;
    return memoryAnalytics;
  } catch {
    return memoryAnalytics;
  }
}

async function persistAnalyticsToCloud(summary: VisitorAnalyticsSummary): Promise<boolean> {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("kcb-analytics-updated", { detail: summary })
    );
  }
  try {
    const token = await getValidFirebaseIdToken();
    if (!token) return false;
    const res = await fetch(FIRESTORE_ANALYTICS_DOC_URL, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fields: {
          tenantId: { stringValue: KCB_TENANT_ID },
          payload: { stringValue: JSON.stringify(summary) },
          updatedAt: { stringValue: new Date().toISOString() },
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function resetCloudAnalytics(): Promise<{
  summary: VisitorAnalyticsSummary;
  persisted: boolean;
}> {
  memoryAnalytics = structuredClone(EMPTY_ANALYTICS);
  const persisted = await persistAnalyticsToCloud(memoryAnalytics);

  try {
    const token = await getValidFirebaseIdToken();
    if (token) {
      const queueRes = await fetch(`${FIRESTORE_TELEMETRY_QUEUE_URL}?pageSize=200`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (queueRes.ok) {
        const docs: FirestoreTelemetryDoc[] = (await queueRes.json())?.documents || [];
        await Promise.all(
          docs
            .map((d) => String(d.name || "").split("/").pop())
            .filter(Boolean)
            .map((id) =>
              fetch(`${FIRESTORE_TELEMETRY_QUEUE_URL}/${encodeURIComponent(id!)}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
              }).catch(() => {})
            )
        );
      }
    }
  } catch {
    // Ignore queue cleanup error
  }

  return { summary: memoryAnalytics, persisted };
}

export function initGoogleConsentMode(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  const existing = getStoredCookieConsent();
  const isDenied = existing?.status === "essential_only";

  window.gtag("consent", "default", {
    ad_storage: isDenied ? "denied" : "granted",
    ad_user_data: isDenied ? "denied" : "granted",
    ad_personalization: isDenied ? "denied" : "granted",
    analytics_storage: isDenied ? "denied" : "granted",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500,
  });

  if (!isDenied) {
    loadAndTriggerGA4(existing?.language || detectVisitorLanguage());
  }
}

export function loadAndTriggerGA4(lang: string): void {
  if (typeof window === "undefined") return;
  const p = window.location.pathname || "/";
  if (p.startsWith("/dashboard") || p.startsWith("/admin")) return;

  const envObj =
    (import.meta as unknown as { env?: Record<string, string | undefined> })
      .env || {};
  const measurementId =
    envObj.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
    envObj.VITE_GA_MEASUREMENT_ID ||
    "G-N3GL8MY2SV";

  const hasGtagScript =
    Boolean(document.getElementById("kcb-ga4-script")) ||
    Boolean(
      document.querySelector(
        `script[src*="googletagmanager.com/gtag/js?id=${measurementId}"]`
      )
    );

  if (!hasGtagScript) {
    const script = document.createElement("script");
    script.id = "kcb-ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      measurementId
    )}`;
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  window.gtag("consent", "update", {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
  window.gtag("config", measurementId, {
    page_path: window.location.pathname,
    language: lang,
  });
  window.gtag("event", "cookie_consent_granted", {
    event_category: "engagement",
    event_label: lang,
    page_location: window.location.href,
  });
}

export async function recordPageView(pathname: string): Promise<void> {
  if (typeof window === "undefined") return;
  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return;

  const lang = detectVisitorLanguage();
  const device = detectDeviceType();
  const source = detectTrafficSource();
  const consent = getStoredCookieConsent();
  const consentStatus: ConsentStatus = consent?.status || "pending";
  const cleanPath = pathname === "" ? "/" : pathname;
  const timestamp = new Date().toISOString();

  if (!sessionCountedInMemory) {
    sessionCountedInMemory = true;
    memoryAnalytics.totalVisitors += 1;
    memoryAnalytics.activeToday += 1;
    memoryAnalytics.byLanguage[lang] = (memoryAnalytics.byLanguage[lang] || 0) + 1;
    memoryAnalytics.byDevice[device] = (memoryAnalytics.byDevice[device] || 0) + 1;
    if (source !== "Site İçi Gezinme") {
      memoryAnalytics.bySource[source] = (memoryAnalytics.bySource[source] || 0) + 1;
    }
  }

  memoryAnalytics.totalPageViews += 1;
  memoryAnalytics.byPage[cleanPath] = (memoryAnalytics.byPage[cleanPath] || 0) + 1;

  await pushPublicTelemetryEvent({
    type: "page_view",
    label: `Sayfa Görüntüleme (${cleanPath})`,
    path: cleanPath,
    source,
    device,
    lang,
    consent: consentStatus,
    timestamp,
  });

  if (consent?.status !== "essential_only" && window.gtag) {
    window.gtag("event", "page_view", {
      page_path: cleanPath,
      language: lang,
    });
  }
}

export async function recordClickEvent(input: {
  type: Exclude<TelemetryEventType, "page_view">;
  label: string;
  targetUrl?: string;
  path?: string;
}): Promise<void> {
  if (typeof window === "undefined") return;
  const currentPath = input.path || window.location.pathname || "/";
  if (currentPath.startsWith("/admin") || currentPath.startsWith("/dashboard")) {
    return;
  }

  const lang = detectVisitorLanguage();
  const device = detectDeviceType();
  const source = detectTrafficSource();
  const consent = getStoredCookieConsent();
  const consentStatus: ConsentStatus = consent?.status || "pending";
  const cleanPath = currentPath === "" ? "/" : currentPath;
  const cleanLabel = input.label.trim().slice(0, 90) || "Buton Tıklaması";
  const timestamp = new Date().toISOString();

  memoryAnalytics.totalClicks += 1;
  if (input.type === "whatsapp_click") memoryAnalytics.whatsappClicks += 1;
  if (input.type === "phone_click") memoryAnalytics.phoneClicks += 1;
  if (input.type === "quote_click") memoryAnalytics.quoteClicks += 1;
  if (input.type === "form_submit") memoryAnalytics.formSubmits += 1;

  const targetKey = `${cleanPath} → ${cleanLabel}`;
  memoryAnalytics.byPageClicks[cleanPath] =
    (memoryAnalytics.byPageClicks[cleanPath] || 0) + 1;
  memoryAnalytics.byClickTarget[targetKey] =
    (memoryAnalytics.byClickTarget[targetKey] || 0) + 1;

  await pushPublicTelemetryEvent({
    type: input.type,
    label: cleanLabel,
    targetUrl: input.targetUrl,
    path: cleanPath,
    source,
    device,
    lang,
    consent: consentStatus,
    timestamp,
  });

  if (consent?.status !== "essential_only" && window.gtag) {
    window.gtag("event", input.type, {
      event_category: "click_telemetry",
      event_label: targetKey,
      page_path: cleanPath,
    });
  }
}

export function initGlobalClickTelemetry(): void {
  if (typeof window === "undefined" || window.__kcbTelemetryInitialized) return;
  window.__kcbTelemetryInitialized = true;

  const originalOpen = window.open.bind(window);
  window.open = function (
    url?: string | URL,
    target?: string,
    features?: string
  ): Window | null {
    const urlStr = url ? String(url) : "";
    if (urlStr.includes("wa.me") || urlStr.includes("whatsapp.com")) {
      recordClickEvent({
        type: "whatsapp_click",
        label: `WhatsApp Teklif / Mesaj (${window.location.pathname || "/"})`,
        targetUrl: urlStr,
      });
    }
    return originalOpen(url, target, features);
  };

  document.addEventListener(
    "click",
    (e: MouseEvent) => {
      const pathname = window.location.pathname || "/";
      if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactiveEl = target.closest(
        "a, button, [role='button']"
      ) as HTMLElement | null;
      if (!interactiveEl) return;

      if (interactiveEl.closest("aside[aria-label]")) return;

      const rawText = (
        interactiveEl.getAttribute("aria-label") ||
        interactiveEl.textContent ||
        ""
      )
        .replace(/\s+/g, " ")
        .trim();
      const href =
        (interactiveEl as HTMLAnchorElement).getAttribute?.("href") || "";

      if (href.startsWith("tel:")) {
        recordClickEvent({
          type: "phone_click",
          label: `Telefon Arama: ${rawText || href.replace("tel:", "")}`,
          targetUrl: href,
          path: pathname,
        });
        return;
      }

      if (href.includes("wa.me") || href.includes("whatsapp.com")) {
        recordClickEvent({
          type: "whatsapp_click",
          label: `WhatsApp Butonu: ${rawText || "Hızlı Destek"}`,
          targetUrl: href,
          path: pathname,
        });
        return;
      }

      const lowerText = rawText.toLowerCase();
      if (
        href.includes("#hesaplayici") ||
        lowerText.includes("fiyat hesapla") ||
        lowerText.includes("teklif al") ||
        lowerText.includes("proforma") ||
        lowerText.includes("ücretsiz keşif")
      ) {
        if (lowerText.includes("whatsapp")) return;
        recordClickEvent({
          type: "quote_click",
          label: rawText || "Fiyat / Teklif Butonu",
          targetUrl: href || undefined,
          path: pathname,
        });
        return;
      }

      if (
        href.startsWith("/") &&
        rawText.length >= 2 &&
        rawText.length <= 60
      ) {
        recordClickEvent({
          type: "cta_click",
          label: `Menü / Sayfa Geçişi: ${rawText}`,
          targetUrl: href,
          path: pathname,
        });
      }
    },
    true
  );
}

export function saveCookieConsentDecision(
  decision: "granted" | "essential_only",
  options?: { analytics?: boolean; marketing?: boolean; language?: string }
): CookiePreferences {
  const lang = options?.language || detectVisitorLanguage();
  const timestamp = new Date().toISOString();
  const prefs: CookiePreferences = {
    necessary: true,
    analytics: decision === "granted" ? (options?.analytics ?? true) : false,
    marketing: decision === "granted" ? (options?.marketing ?? true) : false,
    status: decision,
    language: lang,
    updatedAt: timestamp,
  };

  memoryConsent = prefs;

  if (decision === "granted") {
    memoryAnalytics.consentedVisitors += 1;
    loadAndTriggerGA4(lang);
  } else {
    memoryAnalytics.essentialOnlyVisitors += 1;
    if (window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }

  pushPublicTelemetryEvent({
    type: "consent_update",
    label:
      decision === "granted"
        ? "Çerez Onayı (Tüm Çerezler)"
        : "Çerez Onayı (Yalnızca Gerekli)",
    path: typeof window !== "undefined" ? window.location.pathname || "/" : "/",
    source: detectTrafficSource(),
    device: detectDeviceType(),
    lang,
    consent: decision,
    timestamp,
  }).catch(() => {});

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("ideal-cookie-consent-updated", { detail: prefs })
    );
  }

  return prefs;
}
