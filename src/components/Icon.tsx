import {
  Box,
  Braces,
  Cloud,
  Cog,
  Database,
  Globe,
  Server,
  UserRound,
} from "lucide-react";
import { technologyById } from "../features/library/registry";

const glyphs = {
  user: UserRound,
  browser: Globe,
  server: Server,
  api: Braces,
  database: Database,
  worker: Cog,
  cloud: Cloud,
  custom: Box,
};
export function TechnologyIcon({
  technology,
  size = 22,
}: {
  technology: string;
  size?: number;
}) {
  const item = technologyById[technology];
  if (!item) return <Box size={size} />;
  const Glyph = glyphs[item.glyph as keyof typeof glyphs] ?? Box;
  return (
    <span className="technology-icon" style={{ color: item.color }}>
      {item.path ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={item.path} />
        </svg>
      ) : (
        <Glyph size={size} strokeWidth={1.7} />
      )}
    </span>
  );
}
