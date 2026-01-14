import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function TrackingDashboard({ splitData, onRefresh }) {
    const [autoRefresh, setAutoRefresh] = useState(true);

    useEffect(() => {
        if (!autoRefresh || !splitData) return;

        const interval = setInterval(() => {
            onRefresh && onRefresh();
        }, 10000); // Refresh every 10 seconds

        return () => clearInterval(interval);
    }, [autoRefresh, splitData, onRefresh]);

    if (!splitData) return null;

    const { total, currency, participants = [] } = splitData;
    const paidCount = participants.filter((p) => p.status === "PAID").length;
    const totalPaid = participants
        .filter((p) => p.status === "PAID")
        .reduce((sum, p) => sum + p.amount, 0);
    const progress = (paidCount / participants.length) * 100;
    const isComplete = paidCount === participants.length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-[Oxanium] font-bold text-white">
                    Payment Tracking
                </h2>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onRefresh && onRefresh()}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </motion.button>
            </div>

            {/* Progress Overview */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-3xl p-6">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <div className="text-sm text-white/60">Total Collected</div>
                        <div className="text-3xl font-[Oxanium] font-bold text-white">
                            {totalPaid.toFixed(2)} / {total} {currency}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-white/60">Participants Paid</div>
                        <div className="text-3xl font-[Oxanium] font-bold text-white">
                            {paidCount} / {participants.length}
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="relative h-4 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-[#4A70A9] via-[#06B6D4] to-[#8B5CF6] rounded-full"
                    />
                </div>
                <div className="text-sm text-white/60 mt-2 text-center">
                    {progress.toFixed(0)}% Complete
                </div>
            </div>

            {/* Completion Celebration */}
            <AnimatePresence>
                {isComplete && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/40 rounded-2xl p-6 text-center"
                    >
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 0.5, repeat: 2 }}
                            className="text-5xl mb-3"
                        >
                            🎉
                        </motion.div>
                        <div className="text-xl font-[Oxanium] font-bold text-green-400">
                            All Payments Received!
                        </div>
                        <div className="text-sm text-white/60 mt-1">
                            Everyone has paid their share
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Auto-refresh Toggle */}
            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-4">
                <span className="text-sm text-white/60">Auto-refresh (10s)</span>
                <button
                    onClick={() => setAutoRefresh(!autoRefresh)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${autoRefresh ? "bg-gradient-to-r from-[#4A70A9] to-[#06B6D4]" : "bg-white/20"
                        }`}
                >
                    <motion.div
                        animate={{ x: autoRefresh ? 24 : 2 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full"
                    />
                </button>
            </div>

            {/* Participant List */}
            <div className="space-y-3">
                <h3 className="text-lg font-[Oxanium] font-bold text-white/80">
                    Participants
                </h3>
                {participants.map((participant, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4A70A9] to-[#06B6D4] flex items-center justify-center text-white font-[Oxanium] font-bold">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-white font-[Manrope] font-medium">
                                            {participant.name || `Participant ${index + 1}`}
                                        </div>
                                        <div className="text-sm text-white/60">
                                            {participant.amount.toFixed(2)} {currency}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {participant.status === "PAID" ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/40"
                                    >
                                        <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-sm font-[Manrope] font-medium text-green-400">
                                            Paid
                                        </span>
                                    </motion.div>
                                ) : (
                                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20">
                                        <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span className="text-sm font-[Manrope] font-medium text-yellow-400">
                                            Pending
                                        </span>
                                    </div>
                                )}

                                {participant.url && (
                                    <button
                                        onClick={() => window.open(participant.shareUrl, "_blank")}
                                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                                        title="View payment link"
                                    >
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
