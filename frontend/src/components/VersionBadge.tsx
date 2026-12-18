export default function VersionBadge({ version }: { version: number }) {
  return (
    <span className="shrink-0 rounded-full border border-secondary-border bg-secondary-container px-2.5 py-0.5 font-mono text-mono-sm text-on-secondary-container">
      v{version}
    </span>
  );
}
