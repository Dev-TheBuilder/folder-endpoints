import { Link } from "react-router-dom";
import Icon from "./Icon";

type RepositoryCardProps = {
  name: string;
  fileCount: number;
  path?: string;
  tone?: "primary" | "secondary";
};

const tones = {
  primary: {
    card: "border-primary-border bg-primary-container",
    hover: "hover:bg-primary-border/35 focus-visible:ring-primary",
    icon: "text-primary",
  },
  secondary: {
    card: "border-secondary-border bg-secondary-container",
    hover: "hover:bg-secondary-border/40 focus-visible:ring-secondary",
    icon: "text-secondary",
  },
};

export default function RepositoryCard({
  name,
  fileCount,
  path,
  tone = "primary",
}: RepositoryCardProps) {
  const colors = tones[tone];
  const base = `flex h-full items-center gap-4 rounded-2xl border px-5 py-4 ${colors.card}`;

  const content = (
    <>
      <Icon name="folder" filled className={`shrink-0 text-[28px] ${colors.icon}`} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-body text-title text-on-surface">{name}</span>
        <span className="text-label-md text-on-surface-muted">
          {fileCount} {fileCount === 1 ? "file" : "files"}
        </span>
      </span>
    </>
  );

  return path ? (
    <Link
      to={path}
      className={`${base} transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${colors.hover}`}
    >
      {content}
    </Link>
  ) : (
    <div className={base}>{content}</div>
  );
}
