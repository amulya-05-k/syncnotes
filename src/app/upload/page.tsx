"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function UploadPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file && (file.name.endsWith(".mp3") || file.name.endsWith(".wav"))) {
            setSelectedFile(file);
            setError(null);
        } else {
            setError("Please upload a .mp3 or .wav file.");
        }
    };

    const handleSubmit = async () => {
        if (!selectedFile) return;

        setIsProcessing(true);
        setError(null);

        try {
            // Build FormData with the audio file
            const formData = new FormData();
            formData.append("audio", selectedFile);

            // Send to backend API (use NEXT_PUBLIC_API_URL if provided at build time)
            const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
            const response = await fetch(`${apiBase}/api/upload`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Upload failed");
            }

            const data = await response.json();

            // Store the API response in localStorage so the results page can read it
            localStorage.setItem("syncnotes-results", JSON.stringify(data));

            // Navigate to results page
            router.push("/results");
        } catch (err) {
            console.error("Upload error:", err);
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Make sure the backend server is running on port 5000."
            );
            setIsProcessing(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4 bg-gray-50">
            {/* Header */}
            <Link
                href="/"
                className="absolute top-6 left-6 text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
            >
                Sync<span className="text-blue-600">Notes</span>
            </Link>

            {/* Upload Card */}
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-900 text-center">
                    Upload Meeting Audio
                </h2>
                <p className="mt-1 text-sm text-gray-400 text-center">
                    Supported formats: .mp3, .wav
                </p>

                {/* Error Message */}
                {error && (
                    <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Drag & Drop Zone */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`mt-6 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 cursor-pointer transition-colors ${dragActive
                        ? "border-blue-500 bg-blue-50"
                        : selectedFile
                            ? "border-green-400 bg-green-50"
                            : "border-gray-200 hover:border-blue-400 hover:bg-blue-50/50"
                        }`}
                >
                    {selectedFile ? (
                        <>
                            {/* File selected icon */}
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-green-600"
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
                            </div>
                            <p className="text-sm font-medium text-gray-700">{selectedFile.name}</p>
                            <p className="text-xs text-gray-400">
                                {(selectedFile.size / 1024).toFixed(1)} KB • Click or drag to replace
                            </p>
                        </>
                    ) : (
                        <>
                            {/* Upload icon */}
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-blue-600"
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
                            </div>
                            <p className="text-sm font-medium text-gray-600">
                                Drag & drop your audio file here
                            </p>
                            <p className="text-xs text-gray-400">or click to browse</p>
                        </>
                    )}

                    <input
                        ref={fileInputRef}
                        id="file-upload"
                        type="file"
                        accept=".mp3,.wav"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </div>

                {/* Submit Button */}
                <button
                    onClick={handleSubmit}
                    disabled={!selectedFile || isProcessing}
                    className={`mt-6 w-full rounded-xl py-3.5 text-base font-semibold text-white transition-all duration-200 ${!selectedFile || isProcessing
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
                        }`}
                >
                    {isProcessing ? (
                        <span className="inline-flex items-center gap-2">
                            {/* Spinner */}
                            <svg
                                className="h-5 w-5 animate-spin text-white"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                />
                            </svg>
                            Processing audio…
                        </span>
                    ) : (
                        "Process Audio"
                    )}
                </button>
            </div>
        </main>
    );
}
