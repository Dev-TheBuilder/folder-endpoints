import { useState } from "react";
import { Link } from "react-router-dom";
import { files } from "../data/workshop";
import VersionHistory, {
  versions,
} from "../components/VersionHistory";

const FILE_PATH = "/repositories/workshop/files/event-proposal";

export default function FilePage() {
  const file = files.find((f) => f.path === FILE_PATH);

    const [selectedVersion, setSelectedVersion] = useState(
    () => versions.find((version) => version.current)?.version
      ?? versions[0].version
  );

  const activeVersion = versions.find(
    (version) => version.version === selectedVersion
  );
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/repositories/workshop"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Back to Workshop
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <h1 className="break-all text-2xl font-bold text-slate-900 sm:text-4xl">
            {file?.name ?? "Event Proposal.txt"}
          </h1>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
            Viewing v{selectedVersion}
          </span>
        </div>

        <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              File Preview
            </h2>

            <span className="text-sm text-slate-500">
              {activeVersion?.current
                ? "Current version"
                : "Previous version"}
            </span>
          </div>

          <pre className="min-h-48 whitespace-pre-wrap break-words p-5 font-mono text-sm leading-relaxed text-slate-800">
            {activeVersion?.content}
          </pre>
        </section>

        <VersionHistory
          selectedVersion={selectedVersion}
          onVersionSelect={setSelectedVersion}
        />
      </div>
    </main>
  );
}