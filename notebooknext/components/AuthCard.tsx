import Image from "next/image";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-100 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Image src="/pocket-notebook-logo.svg" alt="Pocket Notebook" width={64} height={64} />
          <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>
        </div>
        {children}
      </div>
    </main>
  );
}
