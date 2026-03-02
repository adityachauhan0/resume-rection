"use client";

import { useState } from "react";
import {
    ChevronDown,
    GraduationCap,
    Brain,
    Calendar,
    Trophy,
    Gamepad2,
    FileText,
    User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import DailyUsageTracker from "@/components/DailyUsageTracker";

interface Weakness {
    text_match: string;
    comment: string;
}

interface RoastData {
    score: number;
    summary: string;
    weaknesses: Weakness[];
}

interface RoastDisplayProps {
    data: RoastData;
    onReset: () => void;
    userId: string;
}

// Icon mapping helper
const getIconForWeakness = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes("gpa") || t.includes("grade") || t.includes("percentage")) return GraduationCap;
    if (t.includes("skill") || t.includes("expertise") || t.includes("know")) return Brain;
    if (t.includes("date") || t.includes("year") || t.includes("20")) return Calendar;
    if (t.includes("award") || t.includes("prize") || t.includes("competition")) return Trophy;
    if (t.includes("game") || t.includes("sport") || t.includes("team")) return Gamepad2;
    if (t.includes("cert") || t.includes("course")) return FileText;
    return User;
};

export default function RoastDisplay({ data, onReset, userId }: RoastDisplayProps) {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    const toggleExpand = (index: number) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    // Circular Progress Calculation
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (data.score / 100) * circumference;

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-red-500/30">

            {/* Header */}
            <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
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
                    <button
                        onClick={onReset}
                        className="text-sm font-medium bg-white text-black px-6 py-2.5 rounded-full hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                        New Scan
                    </button>
                    <DailyUsageTracker userId={userId} />
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-gray-300">
                        Local Mode
                    </span>
                </div>
            </div>

            {/* Main Content Dashboard */}
            <main className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-16">

                {/* LEFT COLUMN: Score & Verdict (40%) */}
                <div className="lg:w-[40%] flex flex-col items-center text-center lg:sticky lg:top-12 h-fit">

                    {/* Glowing Circular Score */}
                    <div className="relative w-64 h-64 mb-12">
                        {/* Glow Effect */}
                        <div className="absolute inset-0 bg-red-600/20 blur-3xl rounded-full animate-pulse" />

                        <svg className="w-full h-full transform -rotate-90 drop-shadow-2xl">
                            {/* Background Ring */}
                            <circle
                                cx="50%"
                                cy="50%"
                                r={radius}
                                fill="transparent"
                                stroke="#1a1a1a"
                                strokeWidth="12"
                            />
                            {/* Progress Ring */}
                            <motion.circle
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                cx="50%"
                                cy="50%"
                                r={radius}
                                fill="transparent"
                                stroke="#DC2626"
                                strokeWidth="12"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                className="filter drop-shadow-[0_0_10px_rgba(220,38,38,0.5)]"
                            />
                        </svg>

                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <motion.span
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 }}
                                className="text-7xl font-bold text-white tracking-tighter"
                            >
                                {data.score}
                            </motion.span>
                            <span className="text-xs font-bold text-red-500 tracking-[0.2em] mt-2">ROAST SCORE</span>
                        </div>
                    </div>

                    {/* The Verdict */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                    >
                        <h2 className="text-4xl font-bold text-white mb-6 tracking-tight uppercase">The Verdict</h2>
                        <p className="text-gray-300 text-lg leading-relaxed max-w-md mx-auto">
                            {data.summary}
                        </p>
                    </motion.div>
                </div>

                {/* RIGHT COLUMN: Critical Weaknesses (60%) */}
                <div className="lg:w-[60%]">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-8 flex items-center gap-2">
                        Critical Weaknesses
                        <div className="h-px bg-gray-800 flex-1 ml-4" />
                    </h3>

                    <div className="space-y-4">
                        {data.weaknesses.map((weakness, index) => {
                            const Icon = getIconForWeakness(weakness.text_match);
                            const isExpanded = expandedIndex === index;

                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.2 + index * 0.1 }}
                                    className={`
                                        group relative overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer
                                        ${isExpanded
                                            ? "bg-[#111] border-red-500/50 shadow-[0_0_30px_rgba(220,38,38,0.1)]"
                                            : "bg-white/5 border-red-500/20 hover:border-red-500/40 hover:bg-white/10"
                                        }
                                    `}
                                    onClick={() => toggleExpand(index)}
                                >
                                    <div className="p-5 flex items-start gap-5">
                                        {/* Icon Container */}
                                        <div className={`
                                            shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-300
                                            ${isExpanded ? "bg-red-500/20 text-red-400" : "bg-[#1a1a1a] text-gray-500 group-hover:text-red-400"}
                                        `}>
                                            <Icon className="w-6 h-6" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0 pt-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="text-lg font-bold text-white truncate pr-4">
                                                    {weakness.text_match}
                                                </h4>
                                                <ChevronDown
                                                    className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${isExpanded ? "rotate-180 text-red-500" : ""}`}
                                                />
                                            </div>

                                            {/* Collapsed Preview (First line only) */}
                                            {!isExpanded && (
                                                <p className="text-gray-400 text-sm truncate">
                                                    {weakness.comment}
                                                </p>
                                            )}

                                            {/* Expanded Content */}
                                            <AnimatePresence>
                                                {isExpanded && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <p className="text-gray-300 text-sm leading-relaxed mt-2 border-t border-white/5 pt-4">
                                                            {weakness.comment}
                                                        </p>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

            </main>
        </div>
    );
}
