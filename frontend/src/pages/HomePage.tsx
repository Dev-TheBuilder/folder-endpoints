export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-900">
      <section className="max-w-xl text-center">
        <p className="mb-3 text-sm font-semibold tracking-widest text-blue-700 uppercase">
          DocStack
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Your documents, organized.
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          The frontend is ready for workspace, document, and version-management
          features.
        </p>
      </section>
    </main>
  );
}
