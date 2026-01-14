import React from "react";
import { motion } from "framer-motion";

export default function NumericKeypad({ value, onChange }) {
    const handleNumberClick = (num) => {
        if (value === "0") {
            onChange(num.toString());
        } else {
            onChange(value + num);
        }
    };

    const handleDecimal = () => {
        if (!value.includes(".")) {
            onChange(value + ".");
        }
    };

    const handleBackspace = () => {
        if (value.length > 1) {
            onChange(value.slice(0, -1));
        } else {
            onChange("0");
        }
    };

    const handleClear = () => {
        onChange("0");
    };

    const buttonVariants = {
        tap: { scale: 0.92 },
        hover: { scale: 1.05 },
    };

    const Button = ({ children, onClick, className = "" }) => (
        <motion.button
            variants={buttonVariants}
            whileTap="tap"
            whileHover="hover"
            onClick={onClick}
            className={`h-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 font-[Oxanium] font-bold text-xl text-white hover:from-white/20 hover:to-white/10 transition-all ${className}`}
        >
            {children}
        </motion.button>
    );

    return (
        <div className="space-y-4">
            {/* Display */}
            <div className="bg-gradient-to-br from-[#4A70A9]/20 to-[#06B6D4]/20 border border-white/10 rounded-3xl p-6 mb-6">
                <div className="text-sm font-[Manrope] text-white/60 mb-2">Total Amount</div>
                <div className="text-5xl font-[Oxanium] font-bold text-white">
                    ${value || "0"}
                </div>
            </div>

            {/* Keypad Grid */}
            <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <Button key={num} onClick={() => handleNumberClick(num)}>
                        {num}
                    </Button>
                ))}

                <Button onClick={handleDecimal}>.</Button>
                <Button onClick={() => handleNumberClick(0)}>0</Button>
                <Button onClick={handleBackspace}>
                    <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
                    </svg>
                </Button>
            </div>

            {/* Clear Button */}
            <Button
                onClick={handleClear}
                className="w-full bg-gradient-to-r from-red-500/20 to-red-600/20 border-red-500/30 hover:from-red-500/30 hover:to-red-600/30"
            >
                Clear
            </Button>
        </div>
    );
}
