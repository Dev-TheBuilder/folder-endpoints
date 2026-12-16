
import { Link } from "react-router-dom";

type RepositoryCardProps = {
  name: string;
  description: string;
  fileCount: number;
  path?: string;
};

export default function RepositoryCard({
  name,
  description,
  fileCount,
  path,
}: RepositoryCardProps) {
  const card = (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-black">
        {name}
      </h2>

      <p className="mt-4 text-lg text-slate-500">
        {description}
      </p>

      <span className="mt-5 inline-block rounded-full bg-blue-100 px-4 py-2 text-blue-700">
        {fileCount} {fileCount === 1 ? "file" : "files"}
      </span>
    </div>
  );

  return path ? (
    <Link to={path} className="block rounded-2xl hover:shadow-md">
      {card}
    </Link>
  ) : (
    card
  );
}

