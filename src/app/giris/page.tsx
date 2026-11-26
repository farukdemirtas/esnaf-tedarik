import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Alert } from "@/components/brand";
import { AuthShell } from "@/components/auth-shell";
import { getAuth } from "@/lib/auth/server";
import { homePanel, PANEL_PATHS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Giriş" };

const ERRORS: Record<string, string> = {
  gecersiz: "Kullanıcı adı veya şifre hatalı.",
  kilitli: "Çok fazla hatalı deneme yapıldı. Lütfen 15 dakika sonra tekrar deneyin.",
  pasif: "Hesabınız pasif durumdadır. Lütfen Oda ile iletişime geçin.",
  "tedarikci-onaysiz": "Firma hesabınız henüz onaylanmamış veya askıya alınmıştır.",
  "uye-pasif": "Üyeliğiniz aktif değildir. Lütfen Oda ile iletişime geçin.",
  "yetki-yok": "Hesabınıza tanımlı bir yetki bulunmuyor. Lütfen Oda ile iletişime geçin.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string; next?: string; cikis?: string; sifirlandi?: string }>;
}) {
  const auth = await getAuth();
  if (auth) {
    const panel = homePanel(auth.permissions);
    redirect(auth.mustChangePassword ? "/sifre-degistir" : panel ? PANEL_PATHS[panel] : "/yetkisiz");
  }
  const sp = await searchParams;

  return (
    <AuthShell title="Giriş">
      <div className="space-y-4">
        {sp.hata && <Alert tone="error">{ERRORS[sp.hata] ?? ERRORS.gecersiz}</Alert>}
        {sp.cikis && <Alert tone="info">Güvenli çıkış yapıldı.</Alert>}
        {sp.sifirlandi && <Alert tone="success">Şifreniz yenilendi. Yeni şifrenizle giriş yapabilirsiniz.</Alert>}

        <form method="post" action={withBase("/api/auth/login")} className="space-y-4">
          <input type="hidden" name="next" value={sp.next ?? ""} />
          <div>
            <label htmlFor="username" className="label">
              Kullanıcı adı
            </label>
            <input id="username" name="username" className="input" autoComplete="username" required autoFocus maxLength={100} />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Şifre
            </label>
            <input id="password" name="password" type="password" className="input" autoComplete="current-password" required maxLength={200} />
          </div>
          <button type="submit" className="w-full rounded-xl bg-orange-500 py-3 text-base font-extrabold text-white transition hover:bg-orange-600">
            Giriş yap
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm font-bold">
          <Link href="/sifremi-unuttum" className="text-orange-600 hover:underline">
            Şifremi unuttum
          </Link>
          <Link href="/basvuru" className="text-[#0b1f33] hover:underline">
            Başvuru
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
