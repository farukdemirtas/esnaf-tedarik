import { ShelfScene } from "./delivery-scene";
import { Logo } from "./brand";

/** Giriş ve şifre sayfaları için ortak çerçeve */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh overflow-x-hidden bg-[#f4f6f9] lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,440px)]">
      <section className="relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b1f33] via-[#12324d] to-[#1d4e89]" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="pointer-events-none absolute top-10 -left-10 h-56 w-56 rounded-full bg-sky-300/10 blur-3xl" />

        <div className="relative z-10">
          <Logo size="lg" inverted />
          <p className="mt-10 text-xs font-bold tracking-[0.16em] text-orange-300 uppercase">Kapalı devre B2B</p>
          <h2 className="mt-3 max-w-md text-4xl font-extrabold tracking-tight text-balance xl:text-5xl">Koli fiyatı, tek ekranda</h2>
          <p className="mt-3 max-w-sm text-sm text-sky-100">Onaylı tedarikçi, odaya özel fiyat.</p>
        </div>

        <ShelfScene className="relative z-10 mx-auto w-full max-w-[480px]" />
        <p className="relative z-10 text-sm text-sky-100">Samsun Bakkallar ve Her Çeşit Bayiler Esnaf Odası</p>
      </section>

      <section className="flex w-full min-w-0 flex-col">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0b1f33] via-[#12324d] to-[#1d4e89] px-5 py-6 text-white lg:hidden">
          <Logo inverted />
          <p className="mt-4 text-lg font-extrabold">Koli fiyatı, tek ekranda</p>
        </div>

        <div className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-10">
          <div className="mx-auto w-full max-w-sm">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
              <h1 className="text-xl font-extrabold tracking-tight text-[#0b1f33]">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
              <div className="mt-5">{children}</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
