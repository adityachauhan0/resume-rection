"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, AlertCircle } from "lucide-react";
import clsx from "clsx";

interface DragDropUploadProps {
    onFileSelect: (file: File) => void;
    loading: boolean;
}

export default function DragDropUpload({ onFileSelect, loading }: DragDropUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndUpload(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            validateAndUpload(e.target.files[0]);
        }
    };

    const validateAndUpload = (file: File) => {
        if (file.type !== "application/pdf") {
            setError("Resume must be a PDF. We don't read napkins.");
            return;
        }
        setError(null);
        onFileSelect(file);
    };

    return (
        <div className="w-full max-w-xl mx-auto">
            <motion.div
                onClick={() => !loading && fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                whileHover={{ scale: 1.01 }}
                animate={{
                    borderColor: isDragging ? "#ff4d4d" : "rgba(255, 77, 77, 0.3)",
                    backgroundColor: isDragging ? "rgba(255, 77, 77, 0.05)" : "rgba(0,0,0,0.4)"
                }}
                className={clsx(
                    "relative cursor-pointer rounded-3xl border-2 border-dashed transition-colors backdrop-blur-md p-12 text-center overflow-hidden group",
                    loading ? "opacity-50 pointer-events-none" : ""
                )}
            >
                {/* Glowing Background Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-roast-red/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div className="relative z-10 flex flex-col items-center gap-4">
                    <div className={clsx(
                        "p-4 rounded-full transition-all duration-300",
                        isDragging ? "bg-roast-red text-white shadow-[0_0_30px_rgba(255,77,77,0.5)]" : "bg-roast-red/10 text-roast-red"
                    )}>
                        {isDragging ? <UploadCloud className="w-10 h-10" /> : <FileText className="w-10 h-10" />}
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-white">
                            Drag & Drop Your Resume Here
                        </h3>
                        <p className="text-gray-400">
                            (PDF only. Don&apos;t be shy, we&apos;ve seen worse.)
                        </p>
                    </div>

                    <button className="mt-4 px-6 py-2 bg-roast-red text-white font-bold rounded-full shadow-[0_0_15px_rgba(255,77,77,0.3)] group-hover:shadow-[0_0_25px_rgba(255,77,77,0.5)] transition-shadow">
                        Browse Files
                    </button>
                </div>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="application/pdf"
                    className="hidden"
                />
            </motion.div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex items-center gap-2 text-roast-red bg-roast-red/10 p-3 rounded-lg justify-center border border-roast-red/20"
                >
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                </motion.div>
            )}
        </div>
    );
}
