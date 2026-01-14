import React from "react";
import { motion } from "framer-motion";

export default function ParticipantSelector({ count, onChange, min = 2, max = 20 }) {
    const increment = () => {
        if (count < max) {
            onChange(count + 1);
        }
    };

    const decrement = () => {
        if (count > min) {
            onChange(count - 1);
        }
    };

    return (
        <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <div className="text-sm font-[Manrope] text-white/60 mb-4 text-center">
                Number of Participants
            </div>

            <div className="flex items-center justify-center gap-6">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.1 }}
                    onClick={decrement}
                    disabled={count <= min}
                    className={`w-14 h-14 rounded-full bg-gradient-to-br from-[#4A70A9] to-[#06B6D4] flex items-center justify-center text-2xl font-bold transition-opacity ${count <= min ? "opacity-40 cursor-not-allowed" : "hover:shadow-lg hover:shadow-cyan-500/50"
                        }`}
                >
                    −
                </motion.button>

                <motion.div
                    key={count}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-6xl font-[Oxanium] font-extrabold bg-gradient-to-r from-[#4A70A9] via-[#06B6D4] to-[#8B5CF6] bg-clip-text text-transparent min-w-[100px] text-center"
                >
                    {count}
                </motion.div>

                <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.1 }}
                    onClick={increment}
                    disabled={count >= max}
                    className={`w-14 h-14 rounded-full bg-gradient-to-br from-[#4A70A9] to-[#06B6D4] flex items-center justify-center text-2xl font-bold transition-opacity ${count >= max ? "opacity-40 cursor-not-allowed" : "hover:shadow-lg hover:shadow-cyan-500/50"
                        }`}
                >
                    +
                </motion.button>
            </div>

            <div className="text-xs font-[Manrope] text-white/40 mt-4 text-center">
                {min} to {max} people
            </div>
        </div>
    );
}
