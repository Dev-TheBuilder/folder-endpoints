
import { Link } from "react-router-dom";
import { files } from "./WorkshopPage";
import VersionHistory from "../components/VersionHistory";

const FILE_PATH = "/repositories/workshop/files/event-proposal";

const content = "This is just some sample content :)";

export default function FilePage() {
  const file = files.find((f) => f.path === FILE_PATH);

  return (
    <main className="min-h-screen bg-slate-50 px-8 py-10">
      <Link to="/repositories/workshop" className="text-blue-700 hover:underline">
        ← Back to Workshop
      </Link>

      <div className="mt-6 flex items-center gap-4">
        <h1 className="text-4xl font-bold text-slate-900">
          {file?.name ?? "Event Proposal.txt"}
        </h1>

        {file && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
            v{file.version}
          </span>
        )}
      </div>

      <pre className="mt-8 max-w-3xl whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-6 font-mono text-sm leading-relaxed text-slate-800 shadow-sm">
        {content}
      </pre>

      <VersionHistory />
    </main>
  );
}
