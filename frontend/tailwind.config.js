/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ink': { DEFAULT: '#0F1117', light: '#161B27', lighter: '#1E2535' },
        'gold': { DEFAULT: '#C8A96E', muted: '#8B7355', glow: 'rgba(200,169,110,0.13)' },
        'warm': { DEFAULT: '#E8E0D0', secondary: '#9A8F7E', muted: '#5A5248' },
        'border': { DEFAULT: '#2A2420' },
        'pubmed': { bg: '#2D4A3E', text: '#6BCB8B' },
        'openalex': { bg: '#2A3A5C', text: '#7BA8E8' },
        'trial': { bg: '#4A2D3A', text: '#E8849A' },
        'success': '#6BCB8B',
        'error': '#E8566A',
        'warning': '#C8A96E',
      },
      fontFamily: {
        'display': ['"Playfair Display"', 'Georgia', 'serif'],
        'body': ['"DM Sans"', 'system-ui', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'pulse-gold': { '0%, 100%': { boxShadow: '0 0 0 0 rgba(200,169,110,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(200,169,110,0)' } },
        'typing-bounce': { '0%, 80%, 100%': { transform: 'translateY(0)' }, '40%': { transform: 'translateY(-6px)' } },
      },
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
        'typing-1': 'typing-bounce 1.4s ease-in-out infinite',
        'typing-2': 'typing-bounce 1.4s ease-in-out 0.2s infinite',
        'typing-3': 'typing-bounce 1.4s ease-in-out 0.4s infinite',
      },
      boxShadow: {
        'gold-glow': '0 4px 24px rgba(200,169,110,0.15)',
        'card': '0 2px 8px rgba(0,0,0,0.3)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
