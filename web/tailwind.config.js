/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    green: '#10b981',
                    'green-hover': '#34d399',
                    'green-dim': 'rgba(16, 185, 129, 0.15)',
                    purple: '#7c3aed',
                },
                dark: {
                    base: '#040404',        // Deep black background
                    surface: '#121212',     // Standard surface (e.g. sidebar, main content body)
                    card: '#181818',        // Cards, secondary boxes
                    hover: '#282828',       // Hover state highlight
                    elevated: '#242424',   // Elevated panels, dialogs
                    border: '#282828',      // Thin separator borders
                    muted: '#b3b3b3',       // Secondary muted text
                    subtle: '#727272',      // Very dark text/placeholder
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'brand-glow': '0 4px 20px rgba(16, 185, 129, 0.25)',
                'card-glow': '0 8px 24px rgba(0, 0, 0, 0.5)',
                'glow-purple': '0 0 20px rgba(124, 58, 237, 0.4)',
            },
            animation: {
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
            },
            keyframes: {
                'pulse-glow': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.6' },
                }
            }
        },
    },
    plugins: [],
}
