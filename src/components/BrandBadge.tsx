import type { BrandId } from "../domain/brands";
import "./brandBadge.css";

const brands: Record<BrandId, { label: string; image: string }> = {
  fmfb: { label: "FMFB logo", image: "/brands/fmfb-logo.png" },
};

export function BrandBadge({ brand, size = 28 }: { brand: BrandId; size?: number }) {
  const asset = brands[brand];
  return <span className="brand-badge" style={{ width: size, height: size, padding: size * .12 }} title={asset.label}><img src={asset.image} alt={asset.label} width={size} height={size} draggable={false} /></span>;
}
