import {
  siReact,
  siNextdotjs,
  siVuedotjs,
  siAngular,
  siHtml5,
  siJavascript,
  siTypescript,
  siLaravel,
  siNodedotjs,
  siExpress,
  siNestjs,
  siDjango,
  siSpringboot,
  siMysql,
  siPostgresql,
  siMongodb,
  siRedis,
  siElasticsearch,
  siRabbitmq,
  siApachekafka,
  siNginx,
  siApache,
  siDocker,
  siKubernetes,
  siLinux,
  siHaproxy,
} from "simple-icons";
import type { SimpleIcon } from "simple-icons";

export const categories = [
  "Frontend",
  "Backend",
  "Databases",
  "Messaging",
  "Infrastructure",
  "Generic",
] as const;
export type Category = (typeof categories)[number];
export interface Technology {
  id: string;
  label: string;
  category: Category;
  color: string;
  path?: string;
  glyph?: string;
}
const brand = (
  id: string,
  label: string,
  category: Category,
  icon: SimpleIcon,
  color?: string,
): Technology => ({
  id,
  label,
  category,
  path: icon.path,
  color: color ?? `#${icon.hex}`,
});
const generic = (
  id: string,
  label: string,
  glyph: string,
  category: Category = "Generic",
): Technology => ({ id, label, glyph, category, color: "#7c6aef" });

export const technologies: Technology[] = [
  brand("react", "React", "Frontend", siReact, "#09a9cd"),
  brand("nextjs", "Next.js", "Frontend", siNextdotjs, "#454552"),
  brand("vue", "Vue", "Frontend", siVuedotjs),
  brand("angular", "Angular", "Frontend", siAngular),
  brand("html", "HTML", "Frontend", siHtml5),
  brand("javascript", "JavaScript", "Frontend", siJavascript, "#b49a00"),
  brand("typescript", "TypeScript", "Frontend", siTypescript),
  brand("laravel", "Laravel", "Backend", siLaravel),
  brand("nodejs", "Node.js", "Backend", siNodedotjs),
  brand("express", "Express", "Backend", siExpress, "#636473"),
  brand("nestjs", "NestJS", "Backend", siNestjs),
  brand("django", "Django", "Backend", siDjango, "#29976a"),
  brand("springboot", "Spring Boot", "Backend", siSpringboot),
  brand("mysql", "MySQL", "Databases", siMysql),
  brand("postgresql", "PostgreSQL", "Databases", siPostgresql),
  brand("mongodb", "MongoDB", "Databases", siMongodb),
  brand("redis", "Redis", "Databases", siRedis),
  generic("sqlserver", "SQL Server", "database", "Databases"),
  brand(
    "elasticsearch",
    "Elasticsearch",
    "Databases",
    siElasticsearch,
    "#d6a11b",
  ),
  brand("rabbitmq", "RabbitMQ", "Messaging", siRabbitmq),
  brand("kafka", "Apache Kafka", "Messaging", siApachekafka, "#62616d"),
  brand("nginx", "Nginx", "Infrastructure", siNginx),
  brand("apache", "Apache", "Infrastructure", siApache),
  brand("docker", "Docker", "Infrastructure", siDocker),
  brand("kubernetes", "Kubernetes", "Infrastructure", siKubernetes),
  brand("linux", "Linux", "Infrastructure", siLinux, "#aa890b"),
  brand("haproxy", "HAProxy", "Infrastructure", siHaproxy, "#3688bb"),
  generic("user", "User", "user"),
  generic("browser", "Browser", "browser"),
  generic("server", "Server", "server"),
  generic("api", "API", "api"),
  generic("database", "Database", "database"),
  generic("worker", "Worker", "worker"),
  generic("cloud", "Cloud", "cloud"),
  generic("custom", "Custom Node", "custom"),
];
export const technologyById: Record<string, Technology | undefined> =
  Object.assign(
    Object.create(null) as Record<string, Technology | undefined>,
    Object.fromEntries(technologies.map((item) => [item.id, item])),
  );
