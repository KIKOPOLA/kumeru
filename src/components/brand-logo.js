import Image from "next/image";
import Link from "next/link";

export function BrandLogo({ size = 34, showTagline = false, href = "/" }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group focus-visible:rounded-lg">
      <span
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#120b20]"
        style={{ width: size, height: size }}
      >
        <Image
          src="/image/logo/logo kumeru.png"
          alt="Logo KUMERU"
          width={size}
          height={size}
          className="h-full w-full object-cover"
          loading="eager"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-bold tracking-tight text-[#14111d] group-hover:text-[#d94e16] transition-colors">
          KUMERU
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium text-[#524e5e]">
            Discover What&apos;s Happening.
          </span>
        )}
      </span>
    </Link>
  );
}
