/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary:     '#6366f1',
        'primary-d': '#4f46e5',
        accent:      '#06b6d4',
        success:     '#10b981',
        warning:     '#f59e0b',
        bg:          '#030712',
        surface:     '#0f172a',
        surface2:    '#111827',
        border:      '#1e293b',
        border2:     '#334155',
        muted:       '#475569',
        subtle:      '#64748b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      animation: {
        'fade-in':  'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1)',
        'ping-slow':'ping 2s cubic-bezier(0,0,0.2,1) infinite',
      },
      keyframes: {
        fadeIn:  { from:{ opacity:'0' },                             to:{ opacity:'1' } },
        slideUp: { from:{ opacity:'0', transform:'translateY(10px)' }, to:{ opacity:'1', transform:'translateY(0)' } },
      },
      boxShadow: {
        'glow': '0 0 20px -4px rgba(99,102,241,0.35)',
        'card': '0 1px 3px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}
