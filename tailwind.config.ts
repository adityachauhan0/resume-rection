import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                paper: "#0a0a0a",      // Soft Matte Black
                surface: "#111111",    // Slightly lighter for cards
                "surface-highlight": "#1A1A1A",
                border: "#333333",     // Subtle borders
                ink: "#FFFFFF",        // White text
                "ink-light": "#A1A1AA",// Muted gray text
                clay: "#FFFFFF",       // Accents White

                // Keep functional colors but muted
                "success-soft": "#064E3B",
                "success-text": "#34D399",
                "error-soft": "#7F1D1D",
                "error-text": "#F87171",
            },
            fontFamily: {
                heading: ["var(--font-inter)", "sans-serif"], // Force Sans
                body: ["var(--font-inter)", "sans-serif"],    // Force Sans
            },
            boxShadow: {
                "soft": "0 2px 10px rgba(0, 0, 0, 0.3)",
                "medium": "0 8px 30px rgba(0, 0, 0, 0.5)",
                "glow": "0 0 20px rgba(255, 255, 255, 0.1)",
            },
            backgroundImage: {
                "dot-pattern": "radial-gradient(#333333 1px, transparent 1px)",
            }
        },
    },
    plugins: [],
};
export default config;
