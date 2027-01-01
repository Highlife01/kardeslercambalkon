import {
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase";
import { KCB_ADMIN_EMAIL, KCB_SESSION_KEY } from "@/lib/tenant";

export { KCB_ADMIN_EMAIL };

export interface KcbAuthSession {
  idToken: string;
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  expiresAt: number;
}

let inMemorySession: KcbAuthSession | null = null;

export function isAuthorizedKcbAdmin(user: User | null): boolean {
  if (!user || !user.email) return false;
  return (
    user.email.trim().toLowerCase() === KCB_ADMIN_EMAIL.toLowerCase() &&
    user.emailVerified === true
  );
}

async function userToSession(user: User): Promise<KcbAuthSession> {
  const tokenResult = await user.getIdTokenResult();
  return {
    idToken: tokenResult.token,
    uid: user.uid,
    email: user.email || KCB_ADMIN_EMAIL,
    displayName: user.displayName || "Süper Admin",
    photoURL: user.photoURL || undefined,
    expiresAt: new Date(tokenResult.expirationTime).getTime(),
  };
}

export function getCurrentAuthSession(): KcbAuthSession | null {
  return inMemorySession;
}

export async function clearFirebaseSession(): Promise<void> {
  inMemorySession = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(KCB_SESSION_KEY);
    } catch {
      // ignore
    }
  }
  try {
    await signOut(firebaseAuth);
  } catch {
    // ignore
  }
}

export async function getValidFirebaseIdToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (user && isAuthorizedKcbAdmin(user)) {
    try {
      const token = await user.getIdToken(false);
      if (inMemorySession) {
        inMemorySession.idToken = token;
      }
      return token;
    } catch {
      return null;
    }
  }
  return null;
}

export async function restoreFirebaseSession(): Promise<{
  session: KcbAuthSession | null;
  error?: string;
}> {
  // Check redirect result with a 3s timeout so the login UI never hangs
  try {
    const redirectRes = await Promise.race([
      getRedirectResult(firebaseAuth),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
    ]);
    if (redirectRes?.user) {
      if (!isAuthorizedKcbAdmin(redirectRes.user)) {
        const badEmail = redirectRes.user.email || "bilinmeyen hesap";
        await signOut(firebaseAuth);
        return {
          session: null,
          error: `Yetkisiz hesap (${badEmail}). Bu yönetim paneli yalnızca ${KCB_ADMIN_EMAIL} Süper Admin hesabına açıktır.`,
        };
      }
      const session = await userToSession(redirectRes.user);
      inMemorySession = session;
      return { session };
    }
  } catch (err) {
    return {
      session: null,
      error:
        err instanceof Error
          ? `Google giriş hatası: ${err.message}`
          : "Google giriş doğrulanamadı.",
    };
  }

  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        unsub();
        resolve({ session: null });
      }
    }, 3000);

    const unsub = onAuthStateChanged(firebaseAuth, async (user) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      unsub();
      if (!user) {
        inMemorySession = null;
        resolve({ session: null });
        return;
      }
      if (!isAuthorizedKcbAdmin(user)) {
        const badEmail = user.email || "bilinmeyen hesap";
        await signOut(firebaseAuth).catch(() => {});
        inMemorySession = null;
        resolve({
          session: null,
          error: `Yetkisiz hesap (${badEmail}). Yalnızca ${KCB_ADMIN_EMAIL} giriş yapabilir.`,
        });
        return;
      }
      try {
        const session = await userToSession(user);
        inMemorySession = session;
        resolve({ session });
      } catch {
        inMemorySession = null;
        resolve({ session: null });
      }
    });
  });
}

export async function signInWithGoogleAdmin(): Promise<{
  ok: boolean;
  session?: KcbAuthSession;
  redirecting?: boolean;
  error?: string;
}> {
  // IMPORTANT: Call signInWithPopup synchronously first — no prior await!
  // Any await before signInWithPopup breaks the browser user-gesture token and triggers popup blocking.
  try {
    const res = await signInWithPopup(firebaseAuth, googleProvider);
    if (!isAuthorizedKcbAdmin(res.user)) {
      const badEmail = res.user.email || "bilinmeyen hesap";
      await signOut(firebaseAuth);
      inMemorySession = null;
      return {
        ok: false,
        error: `Yetkisiz hesap (${badEmail}). Bu panel yalnızca ${KCB_ADMIN_EMAIL} Süper Admin hesabına açıktır.`,
      };
    }
    const session = await userToSession(res.user);
    inMemorySession = session;
    return { ok: true, session };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || "";
    if (code === "auth/popup-blocked") {
      try {
        await signInWithRedirect(firebaseAuth, googleProvider);
        return { ok: false, redirecting: true };
      } catch (rErr) {
        return {
          ok: false,
          error:
            rErr instanceof Error
              ? `Tarayıcı açılır pencereyi engelledi ve yönlendirme başlatılamadı: ${rErr.message}`
              : "Tarayıcı açılır pencereyi engelledi. Lütfen normal Chrome/Edge sekmesinde açın veya açılır pencerelere izin verin.",
        };
      }
    }
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return { ok: false, error: "Google giriş penceresi kapatıldı. Yeniden deneyin." };
    }
    if (code === "auth/unauthorized-domain") {
      return {
        ok: false,
        error:
          "Bu alan adı Firebase Authentication → Authorized Domains listesinde ekli değil. Lütfen kardeslercambalkon.firebaseapp.com ve kardeslercambalkon.web.app alan adlarını ekleyin.",
      };
    }
    if (code === "auth/operation-not-allowed") {
      return {
        ok: false,
        error:
          "Firebase Console → Authentication → Sign-in method bölümünde Google sağlayıcısı aktif edilmelidir.",
      };
    }
    if (code === "auth/network-request-failed") {
      return {
        ok: false,
        error:
          "Ağ/DNS hatası: Google kimlik doğrulama sunucusuna ulaşılamadı. DNS veya internet bağlantınızı kontrol edin.",
      };
    }
    const msg = err instanceof Error ? err.message : "Google giriş hatası";
    return { ok: false, error: `${msg}${code ? ` (${code})` : ""}` };
  }
}

export async function signInWithFirebasePassword(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: KcbAuthSession; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== KCB_ADMIN_EMAIL.toLowerCase()) {
    return {
      ok: false,
      error: `Bu panel yalnızca ${KCB_ADMIN_EMAIL} Süper Admin hesabına açıktır.`,
    };
  }
  try {
    const res = await signInWithEmailAndPassword(
      firebaseAuth,
      normalizedEmail,
      password
    );
    if (!isAuthorizedKcbAdmin(res.user)) {
      await signOut(firebaseAuth);
      return {
        ok: false,
        error:
          "E-posta doğrulaması eksik veya yetkisiz kullanıcı kimliği — lütfen Google ile giriş yapın.",
      };
    }
    const session = await userToSession(res.user);
    inMemorySession = session;
    return { ok: true, session };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || "";
    if (
      code.includes("invalid-credential") ||
      code.includes("wrong-password") ||
      code.includes("user-not-found")
    ) {
      return {
        ok: false,
        error:
          "E-posta veya şifre hatalı. Google ile Giriş Yap butonunu kullanabilir veya şifre sıfırlama e-postası gönderebilirsiniz.",
      };
    }
    if (code.includes("too-many-requests")) {
      return {
        ok: false,
        error: "Çok fazla hatalı deneme yapıldı. Lütfen biraz sonra yeniden deneyin.",
      };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Kimlik doğrulama hatası.",
    };
  }
}

export async function sendFirebasePasswordReset(
  email: string
): Promise<{ ok: boolean; message: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== KCB_ADMIN_EMAIL.toLowerCase()) {
    return {
      ok: false,
      message: "Şifre sıfırlama yalnızca tanımlı Süper Admin adresi için kullanılabilir.",
    };
  }
  try {
    await sendPasswordResetEmail(firebaseAuth, normalizedEmail);
    return {
      ok: true,
      message: `${normalizedEmail} adresine Firebase şifre sıfırlama bağlantısı gönderildi.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Sıfırlama e-postası gönderilemedi: ${err.message}`
          : "Sıfırlama e-postası gönderilemedi.",
    };
  }
}
