import { Database } from "lucide-react";

export function DbUnavailableNotice({ compact = false }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-[#e4c9b8] bg-[#fff7f2] p-5 text-[#14111d]"
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#fde6d8] text-[#bd400e]">
          <Database className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[#14111d]">
            Database PostgreSQL belum dihubungkan
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#524e5e]">
            Halaman dan antarmuka KUMERU sudah siap. Isi kredensial PostgreSQL pada{" "}
            <code className="rounded bg-[#f2e4da] px-1.5 py-0.5 font-mono text-xs text-[#14111d]">
              .env.local
            </code>{" "}
            lalu jalankan migrasi dan seed untuk menampilkan data nyata dari database.
          </p>
          {!compact && (
            <pre className="mt-3 overflow-x-auto rounded-lg border border-[#e4d5cb] bg-[#14111d] px-3.5 py-2.5 font-mono text-xs text-[#eef1f6]">
              npm run db:migrate{"\n"}npm run db:seed
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
