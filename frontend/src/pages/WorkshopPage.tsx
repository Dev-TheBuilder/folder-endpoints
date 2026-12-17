
import { useState } from "react";
import { Link } from "react-router-dom";

const files = [
  {
    name: "Event Proposal.txt",
    version: 2,
  },
  {
    name: "Agenda.pdf",
    version: 1,
  },
];

export default function WorkshopPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-50 px-8 py-10">
      <Link to="/" className="text-blue-700 hover:underline">
        ← Back to repositories
      </Link>

      <h1 className="mt-6 mb-2 text-4xl font-bold text-slate-900">
        Workshop
      </h1>

      <p className="mb-6 text-lg text-slate-500">
        Workshop File Explorer
      </p>

      <input
        type="text"
        placeholder="Search files..."
        aria-label="Search files"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        className="mb-8 w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
      />

      {filteredFiles.length > 0 ? (
        <div className="space-y-4">
          {filteredFiles.map((file) => (
            <div
              key={file.name}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h2 className="font-semibold text-slate-900">
                {file.name === "Event Proposal.txt" ? (
                    <Link
                        to="/repositories/workshop/files/event-proposal"
                        className="text-blue-700 hover:underline"
                    >
                        {file.name}
                    </Link>
                  ) : (
                    file.name
                  )}
                </h2>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                v{file.version}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-lg text-slate-500">
          No files found
        </p>
      )}
    </main>
  );
}
