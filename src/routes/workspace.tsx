import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  LayoutGrid,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Store,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export const Route = createFileRoute("/workspace")({
  head: () => ({ meta: [{ title: "Ruang Kerja — Telcohauz BOZ" }] }),
  component: Workspace,
});

function trustedUrl(value: string | undefined) {
  try {
    const url = new URL(value || "");
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const internalModules = [
  {
    name: "Telcohauz POS Kedai",
    description: "Log masuk sebagai staf untuk semak inventori, pembaikan dan jualan tunai.",
    label: "Buka POS Kedai",
    to: "/pos",
    icon: Store,
  },
  {
    name: "Telcohauz Market",
    description: "Lihat katalog BOZ dan buka laman Market. Jualan silang saluran belum aktif.",
    label: "Buka Telcohauz Market",
    to: "/market",
    icon: PackageSearch,
  },
  {
    name: "Katalog Produk",
    description: "Cari pilihan produk dan semak status ketersediaannya.",
    label: "Buka katalog",
    to: "/catalog",
    icon: LayoutGrid,
  },
  {
    name: "Master Produk BOZ",
    description: "Semak katalog dalaman dengan akaun pemilik atau pentadbir.",
    label: "Log masuk pentadbir",
    to: "/master-products",
    icon: ShieldCheck,
  },
] as const;

const externalModules = [
  {
    name: "BOZ Boss",
    description: "Urus syarikat, invois, staf dan dokumen.",
    url: trustedUrl(import.meta.env.VITE_BOZ_BUSINESS_URL),
    icon: Building2,
  },
  {
    name: "Dokumen & Audit",
    description: "Semak bukti dan rekod dalaman mengikut peranan anda.",
    url: trustedUrl(import.meta.env.VITE_BOZ_AUDIT_URL),
    icon: ClipboardCheck,
  },
  {
    name: "Peta Telcohauz",
    description: "Cari kedai dan servis peranti.",
    url: trustedUrl(import.meta.env.VITE_BOZ_MAP_URL),
    icon: MapPin,
  },
];

const actionClass =
  "inline-flex min-h-10 items-center gap-2 self-start rounded-md font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

function ModuleCard({
  name,
  description,
  icon: Icon,
  children,
}: {
  name: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors focus-within:border-primary/60 sm:p-6">
      <span className="mb-5 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon size={20} aria-hidden="true" />
      </span>
      <h3 className="font-display text-xl font-semibold text-card-foreground">{name}</h3>
      <p className="mt-2 mb-4 grow text-sm leading-relaxed text-muted-foreground">{description}</p>
      {children}
    </article>
  );
}

function Workspace() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-7 sm:px-8 sm:py-10">
      <Link to="/" className={actionClass}>
        <ArrowLeft size={16} aria-hidden="true" /> Telcohauz
      </Link>

      <header className="mt-5 flex items-end justify-between gap-5 rounded-3xl border border-primary/30 bg-linear-to-br from-primary/15 via-card to-background px-6 py-8 sm:px-10 sm:py-11">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
            Ruang Kerja BOZ
          </h1>
          <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">
            Buka alat untuk operasi kedai, Marketplace dan katalog. Akses dalaman mengikut peranan
            akaun anda.
          </p>
        </div>
        <ArrowDownRight
          size={40}
          className="hidden shrink-0 text-primary sm:block"
          aria-hidden="true"
        />
      </header>

      <section className="mt-9" aria-labelledby="workspace-tools">
        <h2 id="workspace-tools" className="mb-4 font-display text-2xl font-semibold">
          Alat BOZ
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {internalModules.map(({ to, label, ...module }) => (
            <ModuleCard key={to} {...module}>
              <Link to={to} className={actionClass}>
                {label}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </ModuleCard>
          ))}
        </div>
      </section>

      <section className="mt-9" aria-labelledby="workspace-apps">
        <h2 id="workspace-apps" className="mb-4 font-display text-2xl font-semibold">
          Aplikasi lain
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {externalModules.map(({ url, ...module }) => (
            <ModuleCard key={module.name} {...module}>
              {url ? (
                <a href={url} rel="noopener noreferrer" className={actionClass}>
                  Buka {module.name}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ) : (
                <p className="flex min-h-10 items-center text-sm text-muted-foreground">
                  Belum disambung
                </p>
              )}
            </ModuleCard>
          ))}
        </div>
      </section>
    </main>
  );
}
