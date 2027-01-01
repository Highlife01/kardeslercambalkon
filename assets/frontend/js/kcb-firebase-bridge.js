(function () {
  "use strict";
  var pathname = window.location.pathname || "/";
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) return;

  var TENANT_ID = "kardeslercambalkon";
  var BASE =
    "https://firestore.googleapis.com/v1/projects/osgb-c8120/databases/(default)/documents/kardesler_cambalkon";
  var TELEMETRY_URL = BASE + "/telemetry_events/items";
  var MESSAGES_URL = BASE + "/messages/items";

  function getSessionId() {
    try {
      var sid = window.sessionStorage.getItem("kcb_visitor_sid_v1");
      if (sid) return sid;
      sid = "sid_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
      window.sessionStorage.setItem("kcb_visitor_sid_v1", sid);
      return sid;
    } catch (_) {
      return "sid_" + Date.now();
    }
  }

  function detectDevice() {
    var ua = navigator.userAgent || "";
    if (/tablet|ipad/i.test(ua)) return "Tablet";
    if (/Mobile|Android|iPhone|iPod/i.test(ua) || window.innerWidth < 768) return "Mobil";
    return "Masaüstü";
  }

  function detectSource() {
    try {
      var p = new URLSearchParams(window.location.search);
      var utm = p.get("utm_source") || p.get("ref");
      if (utm) return String(utm).slice(0, 80);
      if (p.get("gclid")) return "Google Ads";
      var ref = document.referrer;
      if (!ref) return "Doğrudan Giriş (Direct)";
      var host = new URL(ref).hostname.toLowerCase().replace(/^www\./, "");
      if (
        host.includes("kardeslercambalkon.") ||
        host.includes("localhost") ||
        host.includes("127.0.0.1")
      ) {
        return "Site İçi Gezinme";
      }
      if (host.includes("google.")) return "Google Organik Arama";
      if (host.includes("bing.")) return "Bing Arama";
      if (host.includes("yandex.")) return "Yandex Arama";
      if (host.includes("instagram.")) return "Instagram";
      if (host.includes("facebook.")) return "Facebook";
      if (
        host.includes("chatgpt.") ||
        host.includes("openai.") ||
        host.includes("perplexity.") ||
        host.includes("claude.")
      ) {
        return "Yapay Zeka (ChatGPT / Perplexity)";
      }
      return host.slice(0, 80);
    } catch (_) {
      return "Doğrudan Giriş (Direct)";
    }
  }

  function pushEvent(type, label, targetUrl) {
    try {
      var fields = {
        tenantId: { stringValue: TENANT_ID },
        type: { stringValue: type },
        label: { stringValue: String(label || "Etkinlik").slice(0, 140) },
        path: { stringValue: String(pathname || "/").slice(0, 240) },
        source: { stringValue: detectSource().slice(0, 100) },
        device: { stringValue: detectDevice() },
        lang: { stringValue: "tr" },
        consent: { stringValue: "pending" },
        sessionId: { stringValue: getSessionId().slice(0, 64) },
        timestamp: { stringValue: new Date().toISOString() },
      };
      if (targetUrl) {
        fields.targetUrl = { stringValue: String(targetUrl).slice(0, 300) };
      }
      fetch(TELEMETRY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: fields }),
        keepalive: true,
      }).catch(function () {});
    } catch (_) {}
  }

  // Initial page view
  pushEvent("page_view", "Sayfa Görüntüleme (" + pathname + ")");

  // Click tracking (WhatsApp, Phone, Quote CTA)
  document.addEventListener(
    "click",
    function (e) {
      var el = e.target && e.target.closest ? e.target.closest("a, button") : null;
      if (!el) return;
      var href = el.getAttribute("href") || "";
      var txt = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
      if (href.indexOf("tel:") === 0) {
        pushEvent("phone_click", "Telefon Arama: " + (txt || href.replace("tel:", "")), href);
      } else if (href.indexOf("wa.me") !== -1 || href.indexOf("whatsapp.com") !== -1) {
        pushEvent("whatsapp_click", "WhatsApp: " + (txt || "Hızlı Destek"), href);
      } else if (href.indexOf("iletisim") !== -1) {
        pushEvent("quote_click", "Teklif / İletişim: " + (txt || "İletişim"), href);
      }
    },
    true
  );

  // Wire #iletisimkayit forms straight to Cloud Firestore
  document.addEventListener("DOMContentLoaded", function () {
    var forms = document.querySelectorAll("#iletisimkayit");
    forms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameEl = form.querySelector('[name="adsoyad"]');
        var phoneEl = form.querySelector('[name="telefon"]');
        var emailEl = form.querySelector('[name="email"]');
        var svcEl = form.querySelector('[name="hizmet"]');
        var msgEl = form.querySelector('[name="mesaj"], textarea');

        var name = nameEl ? nameEl.value.trim() : "";
        var phone = phoneEl ? phoneEl.value.trim() : "";
        var email = emailEl ? emailEl.value.trim() : "";
        var svc = svcEl && svcEl.value && svcEl.value !== "0" ? svcEl.value.trim() : "Katlanır Cam Balkon Sistemleri";
        var msg = msgEl ? msgEl.value.trim() : "Web sitesi teklif / geri arama talebi (" + svc + ")";
        if (!msg) msg = "Web sitesi teklif / geri arama talebi (" + svc + ")";

        var statusBox = form.querySelector(".kcb-form-status");
        if (!statusBox) {
          statusBox = document.createElement("div");
          statusBox.className = "kcb-form-status";
          statusBox.style.cssText = "margin-top:12px;padding:12px 14px;border-radius:8px;font-size:14px;font-weight:600;";
          form.appendChild(statusBox);
        }

        if (name.length < 2 || phone.length < 5) {
          statusBox.style.background = "#fee2e2";
          statusBox.style.color = "#991b1b";
          statusBox.textContent = "Lütfen adınız soyadınız ve geçerli telefon numaranızı girin.";
          return;
        }

        var btn = form.querySelector('button[type="submit"], input[type="submit"]');
        if (btn) btn.disabled = true;
        statusBox.style.background = "#e0f2fe";
        statusBox.style.color = "#075985";
        statusBox.textContent = "Talebiniz gönderiliyor...";

        var payload = {
          fields: {
            tenantId: { stringValue: TENANT_ID },
            name: { stringValue: name.slice(0, 160) },
            phone: { stringValue: phone.slice(0, 40) },
            email: { stringValue: email.slice(0, 200) },
            subject: { stringValue: ("Teklif Talebi — " + svc).slice(0, 240) },
            message: { stringValue: msg.slice(0, 8000) },
            source: { stringValue: ("Web Form (" + pathname + ")").slice(0, 160) },
            status: { stringValue: "new" },
            priority: { stringValue: "normal" },
            district: { stringValue: "Çukurova / Adana" },
            systemType: { stringValue: svc.slice(0, 120) },
            estimatedAreaM2: { doubleValue: 0 },
            quoteAmount: { doubleValue: 0 },
            paidAmount: { doubleValue: 0 },
            paymentMethod: { stringValue: "Havale / EFT" },
            appointmentDate: { stringValue: "" },
            assignedTeam: { stringValue: "Atanmadı" },
            notes: { stringValue: "" },
            createdAt: { stringValue: new Date().toISOString() },
          },
        };

        fetch(MESSAGES_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            statusBox.style.background = "#dcfce7";
            statusBox.style.color = "#166534";
            statusBox.textContent = "Talebiniz başarıyla alındı! En kısa sürede size dönüş yapacağız.";
            form.reset();
            pushEvent("form_submit", "Teklif Formu: " + svc);
          })
          .catch(function () {
            statusBox.style.background = "#fee2e2";
            statusBox.style.color = "#991b1b";
            statusBox.textContent = "Gönderim sırasında bir hata oluştu. Lütfen 0322 232 59 78 veya WhatsApp üzerinden ulaşın.";
          })
          .finally(function () {
            if (btn) btn.disabled = false;
          });
      });
    });
  });
})();
