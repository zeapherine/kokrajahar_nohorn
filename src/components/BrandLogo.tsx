import Image from "next/image";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 44, className = "" }: BrandLogoProps) {
  // Decorative: every place that shows the logo names the campaign in text beside it.
  return <Image src="/images/logo-seal.png" alt="" width={size} height={size} className={className} />;
}
