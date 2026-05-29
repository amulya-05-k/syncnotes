import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* Hero Section */}
      <div className="text-center max-w-2xl">
        {/* Logo / Icon */}
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 shadow-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m-4-4h8m-4-12a3 3 0 00-3 3v4a3 3 0 006 0V7a3 3 0 00-3-3z"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
          Sync<span className="text-blue-600">Notes</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-lg text-gray-500 sm:text-xl">
          AI meeting notes and task automation
        </p>

        {/* Description */}
        <p className="mt-2 text-sm text-gray-400 max-w-md mx-auto">
          Upload your meeting audio and instantly get a full transcript, concise
          summary, and actionable tasks — all powered by AI.
        </p>

        {/* CTA Button */}
        <Link
          href="/upload"
          className="mt-10 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-md transition-all duration-200 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12"
            />
          </svg>
          Upload Meeting Audio
        </Link>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-xs text-gray-300">
        © 2026 SyncNotes. Built with ❤️.
      </p>
    </main>
  );
}
