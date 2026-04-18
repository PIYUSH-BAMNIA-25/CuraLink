/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0F1117',
        'bg-secondary': '#161B27',
        'bg-tertiary': '#1E2535',
        'accent': '#C8A96E',
        'accent-dim': '#8B7355',
        'accent-glow': '#C8A96E1A',
        'text-warm': '#E8E0D0',
        'text-muted': '#9A8F7E',
        'text-faint': '#5A5248',
        'border-warm': '#2A2420',
        'pubmed-bg': '#2D4A3E',
        'pubmed-fg': '#6BCB8B',
        'openalex-bg': '#2A3A5C',
        'openalex-fg': '#7BA8E8',
        'trial-bg': '#4A2D3A',
        'trial-fg': '#E8849A',
        'error-red': '#E8566A',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        pulse_dot: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.4)', opacity: '0.6' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease forwards',
        'blink': 'blink 1s ease-in-out infinite',
        'pulse-dot': 'pulse_dot 1.5s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      boxShadow: {
        'gold': '0 0 20px #C8A96E22',
        'card': '0 4px 24px #00000033',
        'input': '0 0 0 2px #C8A96E44',
      },
      typography: () => ({
        curalink: {
          css: {
            '--tw-prose-body': '#9A8F7E',
            '--tw-prose-headings': '#E8E0D0',
            '--tw-prose-links': '#C8A96E',
            '--tw-prose-bold': '#E8E0D0',
            '--tw-prose-bullets': '#5A5248',
            '--tw-prose-hr': '#2A2420',
            '--tw-prose-quotes': '#C8A96E',
            '--tw-prose-code': '#C8A96E',
            '--tw-prose-pre-bg': '#1E2535',
            maxWidth: 'none',
            h1: { fontFamily: '"Playfair Display", serif' },
            h2: { fontFamily: '"Playfair Display", serif' },
            h3: { fontFamily: '"Playfair Display", serif' },
            a: { textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
