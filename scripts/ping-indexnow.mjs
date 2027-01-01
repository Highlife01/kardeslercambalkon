#!/usr/bin/env node
/**
 * IndexNow Ping Script (Bing / ChatGPT Search / Copilot / Yandex / DuckDuckGo)
 */
const HOST = "kardeslercambalkon.com.tr";
const KEY = "a7f3c91d4b82e6059c2f14d8b3e76a90";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const URL_LIST = [
  "https://kardeslercambalkon.com.tr/",
  "https://kardeslercambalkon.com.tr/kurumsal",
  "https://kardeslercambalkon.com.tr/islerimiz",
  "https://kardeslercambalkon.com.tr/katlanir-cam-balkon-sistemleri",
  "https://kardeslercambalkon.com.tr/isi-camli-cam-balkon",
  "https://kardeslercambalkon.com.tr/surgulu-cam-balkon-sistemleri",
  "https://kardeslercambalkon.com.tr/yapistirmali-plise-perde",
  "https://kardeslercambalkon.com.tr/kis-bahcesi-sistemleri",
  "https://kardeslercambalkon.com.tr/giyotin-cam-balkon-sistemleri",
  "https://kardeslercambalkon.com.tr/aluminyum-dograma-sistemleri",
  "https://kardeslercambalkon.com.tr/aluminyum-korkuluk-sistemleri",
  "https://kardeslercambalkon.com.tr/cukurova-cam-balkon",
  "https://kardeslercambalkon.com.tr/seyhan-cam-balkon",
  "https://kardeslercambalkon.com.tr/yuregir-cam-balkon",
  "https://kardeslercambalkon.com.tr/saricam-cam-balkon",
  "https://kardeslercambalkon.com.tr/adana-cam-balkon-fiyatlari",
  "https://kardeslercambalkon.com.tr/katlanir-mi-surgulu-mu-cam-balkon",
  "https://kardeslercambalkon.com.tr/adana-isicamli-cam-balkon-rehberi",
  "https://kardeslercambalkon.com.tr/sss",
  "https://kardeslercambalkon.com.tr/haberler",
  "https://kardeslercambalkon.com.tr/web-sitemiz-yenilendi",
  "https://kardeslercambalkon.com.tr/iletisim"
];

async function main() {
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: URL_LIST }),
    });
    console.log(`[indexnow] Yanıt: HTTP ${res.status} (${URL_LIST.length} URL)`);
  } catch (err) {
    console.log(`[indexnow] Bildirim atlandı (ağ/DNS): ${err.message}`);
  }
}

main();
