export const versions = [
  {
    version: 2,
    current: true,
    uploader: "Adithya",
    date: "December 17, 2026",
    changeNote: "Updated event schedule and budget details.",
    content: `Event Proposal

Event: Web Development Workshop
Duration: 3 hours
Expected participants: 50
Budget: Rs. 5,000

Updated schedule and budget approved.`,
  },
  {
    version: 1,
    current: false,
    uploader: "Adithya",
    date: "December 15, 2026",
    changeNote: "Initial event proposal uploaded.",
    content: `Event Proposal

Event: Web Development Workshop
Duration: 2 hours
Expected participants: 30

Budget and schedule pending approval.`,
  },
];

type VersionHistoryProps = {
  selectedVersion: number;
  onVersionSelect: (version: number) => void;
};

export default function VersionHistory({
  selectedVersion,
  onVersionSelect,
}: VersionHistoryProps) {
  return (
    <section className="mt-8">
      <h2 className="mb-2 text-2xl font-bold text-slate-900">
        Version History
      </h2>

      <p className="mb-5 text-sm text-slate-500">
        Select a version to preview its contents.
      </p>

      <div className="space-y-3">
        {versions.map((version) => (
          <button
            type="button"
            key={version.version}
            aria-pressed={selectedVersion === version.version}
            onClick={() => onVersionSelect(version.version)}
            className={`w-full rounded-xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              selectedVersion === version.version
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 bg-white hover:border-blue-300"
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">
                v{version.version}
              </h3>

              {version.current && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                  Current
                </span>
              )}

              {selectedVersion === version.version && (
                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                  Viewing
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600">
              Uploaded by: {version.uploader}
            </p>

            <p className="text-sm text-slate-600">
              Date: {version.date}
            </p>

            <p className="mt-3 text-sm text-slate-900">
              {version.changeNote}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}