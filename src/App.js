import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import Preloader from "./components/Preloader";
import NumericKeypad from "./components/NumericKeypad";
import ParticipantSelector from "./components/ParticipantSelector";
import ShareSheet from "./components/ShareSheet";
import TrackingDashboard from "./components/TrackingDashboard";
import API_URL from "./config";

import "@fontsource/oxanium/400.css";
import "@fontsource/oxanium/600.css";
import "@fontsource/oxanium/700.css";
import "@fontsource/oxanium/800.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";

export default function App() {
  // State management
  const [currentStep, setCurrentStep] = useState(1); // 1: Setup, 2: Share, 3: Track
  const [amount, setAmount] = useState("0");
  const [participantCount, setParticipantCount] = useState(4);
  const [currency, setCurrency] = useState("USDC");
  const [loading, setLoading] = useState(false);
  const [generatedLinks, setGeneratedLinks] = useState([]);
  const [currentSplit, setCurrentSplit] = useState(null);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [selectedShare, setSelectedShare] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    document.title = "CryptoSplit — Split Crypto Payments Effortlessly";
    const saved = localStorage.getItem("cs_history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("cs_history", JSON.stringify(history));
  }, [history]);

  const perPersonAmount = () => {
    const total = parseFloat(amount) || 0;
    return (total / participantCount).toFixed(2);
  };

  const resetFlow = () => {
    setCurrentStep(1);
    setAmount("0");
    setParticipantCount(4);
    setGeneratedLinks([]);
    setCurrentSplit(null);
  };

  const generatePaymentLinks = async () => {
    setLoading(true);

    try {
      const total = parseFloat(amount);
      if (total <= 0) {
        throw new Error("Please enter a valid amount");
      }

      const share = total / participantCount;

      // Generate payment links for each participant
      const requests = Array.from({ length: participantCount }, (_, i) =>
        fetch(`${API_URL}/api/link/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currency,
            receiver: "0xed4b8dD9DC52CBAAff37712329BC8A571c55e312", // Your wallet
            price: Number(share.toFixed(6)),
            name: `CryptoSplit: ${share.toFixed(2)} ${currency} (${i + 1}/${participantCount})`,
            redirectUrl: window.location.origin,
          }),
        }).then((res) => res.json())
      );

      const responses = await Promise.all(requests);

      const links = responses.map((r, i) => {
        if (!r?.url) throw new Error("Payment link generation failed");
        return {
          id: i,
          name: `Participant ${i + 1}`,
          url: r.url,
          code: r.code || r.url.split("/").pop(),
          amount: share,
          status: "PENDING",
        };
      });

      setGeneratedLinks(links);

      const splitData = {
        id: Date.now(),
        total,
        currency,
        participantCount,
        participants: links,
        createdAt: new Date().toISOString(),
      };

      setCurrentSplit(splitData);
      setHistory((h) => [splitData, ...h.slice(0, 9)]); // Keep last 10
      setCurrentStep(2);
      toast.success("Payment links created successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to generate links");
    } finally {
      setLoading(false);
    }
  };

  const openShareSheet = (participant) => {
    setSelectedShare(participant);
    setShareSheetOpen(true);
  };

  const refreshStatus = async () => {
    if (!currentSplit || !generatedLinks.length) return;

    try {
      // Check status for each payment link
      const updatedLinks = await Promise.all(
        generatedLinks.map(async (link) => {
          try {
            const code = link.code || link.url.split("/").pop();
            const response = await fetch(`${API_URL}/api/link/${code}/status`);
            const data = await response.json();

            return {
              ...link,
              status: data.isPaid ? "PAID" : "PENDING",
            };
          } catch (err) {
            console.error(`Error checking status for ${link.name}:`, err);
            return link; // Keep original status on error
          }
        })
      );

      setGeneratedLinks(updatedLinks);

      // Update current split
      setCurrentSplit({
        ...currentSplit,
        participants: updatedLinks,
      });

      console.log("✅ Payment status refreshed");
    } catch (err) {
      console.error("Error refreshing status:", err);
    }
  };

  return (
    <>
      <Preloader />
      <div className="min-h-screen bg-gradient-to-br from-[#030617] via-[#0c1533] to-[#1a1f3a] font-[Manrope] text-white">
        <Toaster position="top-right" />

        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-lg bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex justify-between items-center">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl font-[Oxanium] font-extrabold bg-gradient-to-r from-[#4A70A9] via-[#06B6D4] to-[#8B5CF6] bg-clip-text text-transparent"
              >
                CryptoSplit
              </motion.h1>

              {currentStep > 1 && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetFlow}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-[Manrope] text-sm"
                >
                  New Split
                </motion.button>
              )}
            </div>
          </div>
        </header>

        {/* Progress Indicator */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center gap-4">
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${currentStep >= step
                    ? "border-cyan-400 bg-cyan-400 text-black"
                    : "border-white/30 text-white/30"
                    }`}
                >
                  <span className="font-[Oxanium] font-bold">{step}</span>
                </div>
                {step < 3 && (
                  <div
                    className={`h-0.5 w-16 transition-colors ${currentStep > step ? "bg-cyan-400" : "bg-white/30"
                      }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="flex justify-center gap-20 mt-4">
            <span
              className={`text-sm ${currentStep === 1 ? "text-white font-medium" : "text-white/40"
                }`}
            >
              Setup
            </span>
            <span
              className={`text-sm ${currentStep === 2 ? "text-white font-medium" : "text-white/40"
                }`}
            >
              Share
            </span>
            <span
              className={`text-sm ${currentStep === 3 ? "text-white font-medium" : "text-white/40"
                }`}
            >
              Track
            </span>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 pb-24">
          <AnimatePresence mode="wait">
            {/* Step 1: Setup */}
            {currentStep === 1 && (
              <motion.div
                key="setup"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Left: Intro */}
                <div className="flex flex-col justify-center">
                  <motion.h2
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-5xl font-[Oxanium] font-extrabold mb-4"
                  >
                    Split Crypto Bills
                    <br />
                    <span className="bg-gradient-to-r from-[#4A70A9] via-[#06B6D4] to-[#8B5CF6] bg-clip-text text-transparent">
                      Effortlessly
                    </span>
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg text-white/60 mb-8"
                  >
                    Generate payment links, share with friends, and track who's paid—all
                    powered by crypto.
                  </motion.p>

                  {/* Calculation Summary */}
                  {parseFloat(amount) > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-r from-[#4A70A9]/20 to-[#06B6D4]/20 border border-white/20 rounded-2xl p-6"
                    >
                      <div className="text-sm text-white/60 mb-2">
                        Each person pays:
                      </div>
                      <div className="text-4xl font-[Oxanium] font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                        ~${perPersonAmount()} {currency}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Right: Input Form */}
                <div className="space-y-6">
                  {/* Currency Selector */}
                  <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
                    <label className="text-sm text-white/60 mb-3 block">
                      You Receive (Token)
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white font-[Oxanium] font-bold text-lg focus:outline-none focus:border-cyan-400 transition-colors [&>option]:bg-slate-900 [&>option]:text-white"
                    >
                      <option value="USDC" className="bg-slate-900 text-white">USDC</option>
                      <option value="USDT" className="bg-slate-900 text-white">USDT</option>
                      <option value="ETH" className="bg-slate-900 text-white">ETH</option>
                    </select>
                  </div>

                  {/* Numeric Keypad */}
                  <NumericKeypad value={amount} onChange={setAmount} />

                  {/* Participant Selector */}
                  <ParticipantSelector
                    count={participantCount}
                    onChange={setParticipantCount}
                  />

                  {/* Generate Button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={generatePaymentLinks}
                    disabled={loading || parseFloat(amount) <= 0}
                    className="w-full p-5 rounded-2xl bg-gradient-to-r from-[#4A70A9] to-[#06B6D4] font-[Oxanium] font-bold text-xl hover:shadow-2xl hover:shadow-cyan-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Creating Links..." : "Create Payment Links"}
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Share */}
            {currentStep === 2 && (
              <motion.div
                key="share"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-3xl mx-auto"
              >
                <h2 className="text-4xl font-[Oxanium] font-bold mb-2 text-center">
                  Share Payment Links
                </h2>
                <p className="text-white/60 text-center mb-8">
                  Send these links to each participant
                </p>

                <div className="space-y-4 mb-8">
                  {generatedLinks.map((participant) => (
                    <motion.div
                      key={participant.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: participant.id * 0.1 }}
                      className="bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6 hover:from-white/15 hover:to-white/10 transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#4A70A9] to-[#06B6D4] flex items-center justify-center text-white font-[Oxanium] font-bold text-lg">
                            {participant.id + 1}
                          </div>
                          <div>
                            <div className="font-[Manrope] font-semibold text-lg">
                              {participant.name}
                            </div>
                            <div className="text-sm text-white/60">
                              ${participant.amount.toFixed(2)} {currency}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => openShareSheet(participant)}
                          className="flex-1 p-3 rounded-xl bg-gradient-to-r from-[#4A70A9] to-[#06B6D4] font-[Oxanium] font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                        >
                          Share Link
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(participant.url);
                              toast.success("Link copied!");
                            } catch {
                              toast.error("Failed to copy");
                            }
                          }}
                          className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                        >
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentStep(3)}
                  className="w-full p-5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-[Oxanium] font-bold text-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all"
                >
                  Start Tracking Payments
                </button>
              </motion.div>
            )}

            {/* Step 3: Track */}
            {currentStep === 3 && (
              <motion.div
                key="track"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto"
              >
                <TrackingDashboard
                  splitData={currentSplit}
                  onRefresh={refreshStatus}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Share Sheet Modal */}
        {selectedShare && (
          <ShareSheet
            isOpen={shareSheetOpen}
            onClose={() => setShareSheetOpen(false)}
            url={selectedShare.url}
            amount={selectedShare.amount}
            currency={currency}
          />
        )}
      </div>
    </>
  );
}
