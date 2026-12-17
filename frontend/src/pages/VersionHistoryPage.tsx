
import { Link } from "react-router-dom";

const versions = [
  {
    version: 2,
    current: true,
    uploader: "Adithya",
    date: "December 17, 2026",
    changeNote: "Updated event schedule and budget details.",
  },
  {
    version: 1,
    current: false,
    uploader: "Adithya",
    date: "December 15, 2026",
    changeNote: "Initial event proposal uploaded.",
  },
];

export default function VersionHistoryPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-8 py-10">
      <Link
        to="/repositories/workshop"
        className="text-blue-700 hover:underline"
      >
        ← Back to Workshop
      </Link>

      <h1 className="mt-6 mb-2 text-4xl font-bold text-slate-900">
        Event Proposal.txt
      </h1>

      <p className="mb-8 text-lg text-slate-500">
        Version History
      </p>

      <div className="space-y-4">
        {versions.map((version) => (
          <div
            key={version.version}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-3">
              <h2 className="text-xl font-semibold text-slate-900">
                v{version.version}
              </h2>

              {version.current && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                  Current
                </span>
              )}
            </div>

            <p className="text-slate-600">
              Uploaded by: {version.uploader}
            </p>

            <p className="text-slate-600">
              Date: {version.date}
            </p>

            <p className="mt-3 text-slate-900">
              {version.changeNote}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
