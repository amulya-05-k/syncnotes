"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Types for data coming from the backend API
interface TranscriptEntry {
    speaker: string;
    text: string;
}

interface ActionItem {
    id: string;
    task: string;
    assignedTo: string;
    dueDate: string;
    completed?: boolean;
}

interface MeetingResults {
    transcript: TranscriptEntry[];
    summary: string[];
    actionItems: ActionItem[];
    fileName?: string;
}

export default function ResultsPage() {
    const router = useRouter();
    const [results, setResults] = useState<MeetingResults | null>(null);
    const [items, setItems] = useState<(ActionItem & { completed: boolean })[]>([]);
    const [trelloSynced, setTrelloSynced] = useState(false);

    // On mount, read the API response from localStorage
    useEffect(() => {
        const stored = localStorage.getItem("syncnotes-results");
        if (!stored) {
            // No data found — redirect back to upload
            router.push("/upload");
            return;
        }

        try {
            const data: MeetingResults = JSON.parse(stored);
            setResults(data);
            // Add "completed" field to each action item for checkbox state
            setItems(
                data.actionItems.map((item) => ({
                    ...item,
                    completed: item.completed ?? false,
                }))
            );
        } catch {
            router.push("/upload");
        }
    }, [router]);

    const toggleItem = (id: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, completed: !item.completed } : item
            )
        );
    };

    const handleTrelloSync = () => {
        setTrelloSynced(true);
        setTimeout(() => setTrelloSynced(false), 3000);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    // Show loading state while data is being read
    if (!results) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <svg
                        className="mx-auto h-8 w-8 animate-spin text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="mt-3 text-sm text-gray-500">Loading results…</p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50">
            {/* Top Bar */}
            <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <Link
                        href="/"
                        className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
                    >
                        Sync<span className="text-blue-600">Notes</span>
                    </Link>
                    <Link
                        href="/upload"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        New Upload
                    </Link>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Page heading */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Meeting Results</h1>
                    <p className="mt-1 text-sm text-gray-400">
                        {results.fileName && (
                            <span className="font-medium text-gray-500">{results.fileName} • </span>
                        )}
                        Processed on {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    </p>
                </div>

                {/* Two-Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column — Transcript */}
                    <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 text-blue-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                                    />
                                </svg>
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">Transcript</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto max-h-[600px] space-y-4 pr-2 scrollbar-thin">
                            {results.transcript.map((entry, i) => (
                                <div key={i} className="group">
                                    <p className="text-sm">
                                        <span className="font-bold text-blue-600">
                                            {entry.speaker}:
                                        </span>{" "}
                                        <span className="text-gray-700">{entry.text}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Column — Summary + Action Items */}
                    <div className="flex flex-col gap-6">
                        {/* Summary */}
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-4 w-4 text-purple-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">Summary</h2>
                            </div>
                            <ul className="space-y-2">
                                {results.summary.map((point, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                        <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Action Items */}
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-4 w-4 text-amber-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                        />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">Action Items</h2>
                            </div>
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <label
                                        key={item.id}
                                        className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-all duration-200 ${item.completed
                                            ? "border-green-200 bg-green-50"
                                            : "border-gray-100 hover:border-blue-200 hover:bg-blue-50/30"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={item.completed}
                                            onChange={() => toggleItem(item.id)}
                                            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p
                                                className={`text-sm font-medium ${item.completed
                                                    ? "text-gray-400 line-through"
                                                    : "text-gray-900"
                                                    }`}
                                            >
                                                {item.task}
                                            </p>
                                            <div className="mt-1 flex flex-wrap gap-2">
                                                <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-3 w-3"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth={2}
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                        />
                                                    </svg>
                                                    {item.assignedTo}
                                                </span>
                                                <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-3 w-3"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth={2}
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                        />
                                                    </svg>
                                                    {formatDate(item.dueDate)}
                                                </span>
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>

                            {/* Sync to Trello Button */}
                            <button
                                onClick={handleTrelloSync}
                                className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200"
                            >
                                {trelloSynced ? (
                                    <>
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
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                        Synced to Trello!
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                        >
                                            <path d="M21 3H3a2 2 0 00-2 2v14a2 2 0 002 2h18a2 2 0 002-2V5a2 2 0 00-2-2zM10.5 18h-5a1.5 1.5 0 01-1.5-1.5v-11A1.5 1.5 0 015.5 4h5A1.5 1.5 0 0112 5.5v11a1.5 1.5 0 01-1.5 1.5zm8-5h-5A1.5 1.5 0 0112 11.5v-6A1.5 1.5 0 0113.5 4h5A1.5 1.5 0 0120 5.5v6a1.5 1.5 0 01-1.5 1.5z" />
                                        </svg>
                                        Sync to Trello
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
