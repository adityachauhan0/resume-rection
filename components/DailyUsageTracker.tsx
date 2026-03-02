"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

interface DailyUsageTrackerProps {
    userId: string;
    triggerRefresh?: boolean; // To reload usage after a scan
}

export default function DailyUsageTracker({ userId, triggerRefresh }: DailyUsageTrackerProps) {
    const [remaining, setRemaining] = useState<number | null>(null);

    useEffect(() => {
        const fetchUsage = async () => {
            try {
                // Relative path is proxied to backend via Next.js rewrites.
                const res = await fetch(`/api/usage/${userId}`);
                if (res.ok) {
                    const data = await res.json();
                    setRemaining(data.remaining);
                }
            } catch (error) {
                console.error("Failed to fetch usage limit", error);
            }
        };

        if (userId) {
            fetchUsage();
        }
    }, [userId, triggerRefresh]);

    if (remaining === null) return null;

    const isUnlimited = remaining < 0;
    const isLimitReached = remaining === 0;

    return (
        <div className={`
            inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-colors
            ${isLimitReached
                ? "bg-red-900/20 border-red-500/50 text-red-400"
                : "bg-surface border-white/10 text-gray-400"
            }
        `}>
            <Zap className={`w-4 h-4 ${isLimitReached ? "fill-red-500" : "fill-none"}`} />
            {isUnlimited
                ? <span>Scans remaining: <span className="text-white font-bold">Unlimited</span></span>
                : isLimitReached
                ? "Daily Limit Reached"
                : <span>Scans remaining: <span className="text-white font-bold">{remaining}/5</span></span>
            }
        </div>
    );
}
