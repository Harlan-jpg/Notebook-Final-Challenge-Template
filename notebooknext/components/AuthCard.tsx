import Image from "next/image";

/** Card layout shared by the login and register pages (see design reference). */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-zinc-50 to-zinc-200 px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <Image src="/pocket-notebook-logo.svg" alt="" width={32} height={32} />
          <span className="text-xl font-semibold text-zinc-900">Pocket Notebook</span>
        </div>
        <h1 className="text-3xl font-semibold text-zinc-900">{title}</h1>
        <p className="mt-1 mb-8 text-zinc-600">{subtitle}</p>
        {children}
        <p className="mt-6 text-center text-zinc-600">{footer}</p>
      </div>
    </main>
  );
}

export const inputClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-3 text-zinc-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export const primaryButtonClass =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-50";

export const linkClass = "font-medium text-brand underline underline-offset-2";
