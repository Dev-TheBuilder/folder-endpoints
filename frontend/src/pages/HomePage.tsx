
import { useState } from "react";
import RepositoryCard from "../components/RepositoryCard";

const repositories = [
  {
    name: "Workshop",
    description: "Workshop materials and project files.",
    fileCount: 12,
    path: "/repositories/workshop",
  },
  {
    name: "Club Handbook",
    description: "Club guidelines and documentation.",
    fileCount: 8,
  },
  {
    name: "Design Resources",
    description: "UI assets and design references.",
    fileCount: 16,
  },
  {
    name: "Meeting Notes",
    description: "Team meeting notes and decisions.",
    fileCount: 5,
  },
];

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRepositories = repositories.filter((repo) =>
    repo.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-50 px-8 py-10">
      <h1 className="mb-6 text-4xl font-bold text-slate-900">
        Top Repositories
      </h1>

      <input
        type="text"
        placeholder="Search repositories..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        className="mb-8 w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
      />

      {filteredRepositories.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {filteredRepositories.map((repo) => (
            <RepositoryCard
              key={repo.name}
              name={repo.name}
              description={repo.description}
              fileCount={repo.fileCount}
              path={repo.path}
            />
          ))}
        </div>
      ) : (
        <p className="text-lg text-slate-500">
          No repositories found.
        </p>
      )}
    </main>
  );
}
