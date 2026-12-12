import Image from "next/image";
import Link from "next/link";

export function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link className="brand" href="/" aria-label="Oralyn home">
      <Image
        src="/assets/oralyn-official-logo.png"
        alt="Oralyn"
        width={377}
        height={125}
        priority={!footer}
        unoptimized
      />
    </Link>
  );
}
