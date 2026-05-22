/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        'cream-bg': '#FAF6F0',
        'cream-card': '#FFFBF4',
        sand: '#F5E9D9',
        'sand-deep': '#E8D5B7',
        terracotta: '#D85A30',
        rust: '#993C1D',
        ink: '#4A1B0C',
        'ink-soft': '#5F5E5A',
        'ink-muted': '#888780',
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

