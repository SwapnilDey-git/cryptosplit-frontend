import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeCanvas } from "qrcode.react";
import toast from "react-hot-toast";

export default function ShareSheet({ isOpen, onClose, url, amount, currency }) {
    const [showQR, setShowQR] = useState(false);

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(url);
            toast.success("Link copied to clipboard!");
        } catch {
            toast.error("Failed to copy link");
        }
    };

    const shareViaWhatsApp = () => {
        const message = encodeURIComponent(
            `Hey! Please pay your share of ${amount} ${currency} for our split bill: ${url}`
        );
        window.open(`https://wa.me/?text=${message}`, "_blank");
    };

    const shareViaTelegram = () => {
        const message = encodeURIComponent(
            `Please pay your share of ${amount} ${currency} for our split bill`
        );
        window.open(`https://t.me/share/url?url=${url}&text=${message}`, "_blank");
    };

    const shareViaSMS = () => {
        const message = encodeURIComponent(
            `Please pay your share of ${amount} ${currency} for our split bill: ${url}`
        );
        window.location.href = `sms:?body=${message}`;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
                >
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-gradient-to-br from-[#1a1f3a] to-[#0c1533] border border-white/20 rounded-3xl p-6 w-full max-w-md shadow-2xl"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-[Oxanium] font-bold text-white">
                                Share Payment Link
                            </h2>
                            <button
                                onClick={onClose}
                                className="text-white/60 hover:text-white transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Amount Display */}
                        <div className="bg-gradient-to-r from-[#4A70A9]/20 to-[#06B6D4]/20 border border-white/10 rounded-2xl p-4 mb-6 text-center">
                            <div className="text-sm text-white/60 mb-1">Amount to Pay</div>
                            <div className="text-3xl font-[Oxanium] font-bold text-white">
                                {amount} {currency}
                            </div>
                        </div>

                        {/* URL Display */}
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
                            <div className="text-xs text-white/60 mb-2">Payment Link</div>
                            <div className="flex items-center gap-3">
                                <div className="flex-1 text-sm font-mono text-white truncate">
                                    {url}
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={copyToClipboard}
                                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                                >
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                </motion.button>
                            </div>
                        </div>

                        {/* QR Code Toggle */}
                        <AnimatePresence>
                            {showQR ? (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-white p-6 rounded-2xl mb-6 flex justify-center"
                                >
                                    <QRCodeCanvas value={url} size={200} />
                                </motion.div>
                            ) : null}
                        </AnimatePresence>

                        <button
                            onClick={() => setShowQR(!showQR)}
                            className="w-full mb-6 p-3 rounded-xl bg-white/5 border border-white/10 text-white font-[Manrope] hover:bg-white/10 transition-colors"
                        >
                            {showQR ? "Hide QR Code" : "Show QR Code"}
                        </button>

                        {/* Share Buttons */}
                        <div className="space-y-3">
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={shareViaWhatsApp}
                                className="w-full p-4 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white font-[Oxanium] font-bold flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-green-500/50 transition-all"
                            >
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                </svg>
                                Share via WhatsApp
                            </motion.button>

                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={shareViaTelegram}
                                className="w-full p-4 rounded-xl bg-gradient-to-r from-[#0088cc] to-[#0077b5] text-white font-[Oxanium] font-bold flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                            >
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                                </svg>
                                Share via Telegram
                            </motion.button>

                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={shareViaSMS}
                                className="w-full p-4 rounded-xl bg-gradient-to-r from-[#4A70A9] to-[#06B6D4] text-white font-[Oxanium] font-bold flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                Share via SMS
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
