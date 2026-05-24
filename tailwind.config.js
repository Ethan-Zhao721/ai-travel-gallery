/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        'cream-bg': '#ffffff',
        'cream-card': '#ffffff',
        sand: '#f5f5f5',
        'sand-deep': '#e8e8e8',
        terracotta: '#111111',
        rust: '#444444',
        ink: '#111111',
        'ink-soft': '#444444',
        'ink-muted': '#888888',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 12px 40px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}

