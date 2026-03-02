"use client";

import { useState, useRef } from "react";
import RoastDisplay from "@/components/RoastDisplay";
import DailyUsageTracker from "@/components/DailyUsageTracker";
import { UploadCloud, Loader2, Settings, BarChart3, Search, X } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

const LOCAL_USER_ID = "local-user";

interface Weakness {
  text_match: string;
  comment: string;
}

interface RoastData {
  score: number;
  summary: string;
  weaknesses: Weakness[];
}

export default function Home() {
  /* MOCK DATA REMOVED */

  const [loading, setLoading] = useState(false);
  const [roastData, setRoastData] = useState<RoastData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];

    if (file.type !== "application/pdf") {
      setError("Please ensure your resume is a PDF file.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", LOCAL_USER_ID);

    // Relative path is proxied to backend via next.config.ts rewrites.

    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        if (response.status === 429) {
          throw new Error("Daily limit reached. Please try again tomorrow.");
        }
        throw new Error(errData.detail || "Analysis failed.");
      }

      const data: RoastData = await response.json();
      setRoastData(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const resetRoast = () => {
    setRoastData(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (roastData) {
    return <RoastDisplay data={roastData} onReset={resetRoast} userId={LOCAL_USER_ID} />;
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-white/20">

      {/* Container: Max Width 6xl, Centered, Padding 6 */}
      <div className="max-w-6xl mx-auto px-6 flex flex-col min-h-screen">

        {/* Header */}
        <header className="py-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo Image */}
            <div className="relative w-10 h-10 rounded-full border border-white/10 bg-white/5 overflow-hidden">
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                className="object-cover"
              />
            </div>
            <span className="font-bold text-xl tracking-tight">Resume-rection</span>
          </div>

          <div className="flex items-center gap-4">
            <DailyUsageTracker userId={LOCAL_USER_ID} triggerRefresh={!loading} />
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-gray-300">
              Local Mode
            </span>
          </div>
        </header>

        {/* Hero Content */}
        <div className="flex-1 flex flex-col justify-center py-12 text-center">

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold mb-8 tracking-tighter"
          >
            Refine your <i className="font-serif italic font-light text-gray-200">professional</i> narrative.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto mb-16 leading-relaxed"
          >
            Stop guessing what recruiters want. Our advanced analysis engine deconstructs your resume to provide actionable, data-driven improvements in seconds.
          </motion.p>

          {/* Upload Zone - Full Width of Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full relative group mb-12"
          >
            <div
              className="relative w-full bg-white/5 rounded-2xl border-2 border-dashed border-white/20 p-16 hover:border-white/40 hover:bg-white/10 transition-all duration-300 cursor-pointer overflow-hidden group"
              onClick={() => fileInputRef.current?.click()}
            >
              {/* Clear Button - Top Right */}
              <div className="absolute top-4 right-4 z-20">
                <button
                  onClick={(e) => { e.stopPropagation(); resetRoast(); }}
                  className="bg-black/50 hover:bg-black/80 text-xs text-white px-4 py-2 rounded-full flex items-center gap-2 transition-colors border border-white/10 backdrop-blur-md"
                >
                  Clear <X className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="text-white/90 group-hover:text-white transition-colors group-hover:scale-110 duration-300 transform">
                  {loading ? <Loader2 className="w-16 h-16 animate-spin" /> : <UploadCloud className="w-16 h-16" />}
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-medium text-white">Upload your Resume</h3>
                  <p className="text-sm text-gray-400">PDF files supported (Max 5MB)</p>
                </div>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="application/pdf"
              className="hidden"
            />
            {error && (
              <p className="mt-4 text-red-400 bg-red-900/20 py-2 px-4 rounded-lg inline-block border border-red-900/50">{error}</p>
            )}
          </motion.div>

          {/* Features Grid - 3 Columns - Gap 6 */}
          <div className="grid grid-cols-3 gap-6 w-full text-left">

            {/* Feature 1 */}
            <div className="bg-white/5 rounded-2xl border border-white/10 p-8 flex flex-col gap-6 hover:border-white/30 transition-colors duration-200 h-full">
              <div className="text-white/80">
                <Settings className="w-12 h-12 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Structural Integrity</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Optimization of information hierarchy for ATS algorithms.</p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/5 rounded-2xl border border-white/10 p-8 flex flex-col gap-6 hover:border-white/30 transition-colors duration-200 h-full">
              <div className="text-white/80">
                <Search className="w-12 h-12 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Content Density</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Evaluation of impact-per-word ratio to highlight achievements.</p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/5 rounded-2xl border border-white/10 p-8 flex flex-col gap-6 hover:border-white/30 transition-colors duration-200 h-full">
              <div className="text-white/80">
                <BarChart3 className="w-12 h-12 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Competitive Edge</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Market position benchmarking against industry standards.</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Floating Pill - Fixed Bottom Left */}
      <div className="fixed bottom-8 left-8 z-50">
        <div className="bg-[#111]/90 backdrop-blur border border-white/10 text-white text-xs font-bold px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          1 Issue
        </div>
      </div>

    </main>
  );
}
