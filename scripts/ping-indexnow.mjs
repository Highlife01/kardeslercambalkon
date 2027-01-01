#!/usr/bin/env node
/**
 * IndexNow Ping Script (Bing / ChatGPT Search / Copilot / Yandex / DuckDuckGo)
 * Fails gracefully if network/DNS is unavailable so deploys never break.
 */

const HOST = "kardeslercambalkon.com.tr";
const KEY = "a7f3c91d4b82e6059c2f14d8b3e76a90";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/kurumsal`,
  `https://${HOST}/islerimiz`,
  `https://${HOST}/haberler`,
  `https://${HOST}/iletisim`,
  `https://${HOST}/katlanir-cam-balkon-sistemleri`,
  `https://${HOST}/isi-camli-cam-balkon`,
  `https://${HOST}/surgulu-cam-balkon-sistemleri`,
  `https://${HOST}/yapistirmali-plise-perde`,
  `https://${HOST}/kis-bahcesi-sistemleri`,
  `https://${HOST}/giyotin-cam-balkon-sistemleri`,
  `https://${HOST}/aluminyum-dograma-sistemleri`,
  `https://${HOST}/aluminyum-korkuluk-sistemleri`,
  `https://${HOST}/web-sitemiz-yenilendi`,
];

async function main() {
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList: URL_LIST,
      }),
    });
    console.log(`[indexnow] Yanıt: HTTP ${res.status} (${URL_LIST.length} URL)`);
  } catch (err) {
    console.log(`[indexnow] Bildirim atlandı (ağ/DNS): ${err.message}`);
  }
}

main();
