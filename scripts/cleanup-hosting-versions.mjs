import { execFileSync } from "node:child_process";

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "osgb-c8120";
const SITE_ID = process.env.FIREBASE_HOSTING_SITE || "kardeslercambalkon";
const KEEP_COUNT = Number(process.env.HOSTING_KEEP_VERSIONS || 5);
const API_BASE = "https://firebasehosting.googleapis.com/v1beta1";

function getAccessToken() {
  if (process.env.FIREBASE_ACCESS_TOKEN) {
    return process.env.FIREBASE_ACCESS_TOKEN.trim();
  }
  if (process.env.GOOGLE_OAUTH_ACCESS_TOKEN) {
    return process.env.GOOGLE_OAUTH_ACCESS_TOKEN.trim();
  }
  try {
    const cmd = process.platform === "win32" ? "gcloud.cmd" : "gcloud";
    const token = execFileSync(cmd, ["auth", "print-access-token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (token) return token;
  } catch {
    // gcloud not available or not authenticated
  }
  return null;
}

async function apiRequest(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text.slice(0, 300)}`);
  }
  return res.status === 204 ? null : res.json();
}

async function main() {
  const token = getAccessToken();
  if (!token) {
    console.log(
      `[cleanup] Access token bulunamadi (FIREBASE_ACCESS_TOKEN veya gcloud auth). ` +
        `Eski surum temizligi atlandi (hedef: ${SITE_ID}, son ${KEEP_COUNT} surum).`
    );
    return;
  }

  const sitePath = `projects/${PROJECT_ID}/sites/${SITE_ID}`;

  // Live kanalinda saklama sayisini da KEEP_COUNT olarak guncelle
  try {
    await apiRequest(
      `${API_BASE}/${sitePath}/channels/live?updateMask=retainedReleaseCount`,
      token,
      {
        method: "PATCH",
        body: JSON.stringify({ retainedReleaseCount: KEEP_COUNT }),
      }
    );
  } catch (err) {
    console.warn(`[cleanup] retainedReleaseCount guncellenemedi: ${err.message}`);
  }

  // Tum yayinlanmis (FINALIZED) surumleri cek
  const versions = [];
  let pageToken = "";
  do {
    const qs = new URLSearchParams({ pageSize: "100" });
    if (pageToken) qs.set("pageToken", pageToken);
    const data = await apiRequest(`${API_BASE}/${sitePath}/versions?${qs}`, token);
    if (Array.isArray(data?.versions)) {
      versions.push(...data.versions);
    }
    pageToken = data?.nextPageToken || "";
  } while (pageToken);

  const finalized = versions
    .filter((v) => v.status === "FINALIZED")
    .sort((a, b) => {
      const ta = new Date(a.finalizeTime || a.createTime || 0).getTime();
      const tb = new Date(b.finalizeTime || b.createTime || 0).getTime();
      return tb - ta;
    });

  // Aktif live release surumunu her zaman koru
  let activeVersionName = null;
  try {
    const live = await apiRequest(`${API_BASE}/${sitePath}/channels/live`, token);
    activeVersionName = live?.release?.version?.name || null;
  } catch {
    // Opsiyonel
  }

  const toKeep = new Set(finalized.slice(0, KEEP_COUNT).map((v) => v.name));
  if (activeVersionName) toKeep.add(activeVersionName);

  const toDelete = finalized.filter((v) => !toKeep.has(v.name));
  if (toDelete.length === 0) {
    console.log(
      `[cleanup] ${SITE_ID}: toplam ${finalized.length} FINALIZED surum var; silinecek eski surum yok (limit: ${KEEP_COUNT}).`
    );
    return;
  }

  let deleted = 0;
  for (const v of toDelete) {
    try {
      await apiRequest(`${API_BASE}/${v.name}`, token, { method: "DELETE" });
      deleted += 1;
      console.log(`[cleanup] Silindi: ${v.name}`);
    } catch (err) {
      console.warn(`[cleanup] Silinemedi (${v.name}): ${err.message}`);
    }
  }
  console.log(
    `[cleanup] ${SITE_ID}: ${deleted}/${toDelete.length} eski surum temizlendi (tutulan: ${toKeep.size}).`
  );
}

main().catch((err) => {
  console.warn(`[cleanup] Uyari: ${err.message}`);
});
