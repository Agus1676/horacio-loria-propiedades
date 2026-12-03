/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        alabaster: '#F8F7F4',
        surface: '#FFFFFF',
        charcoal: {
          DEFAULT: '#141414',
          light: '#262626',
          muted: '#3D3D3D',
        },
        stone: {
          border: '#E5E2DC',
          secondary: '#5C5C5C',
          light: '#8C8C88',
          tag: '#F0EEE9',
        },
        bronze: {
          DEFAULT: '#8C7355',
          dark: '#725C43',
          light: '#A58B6D',
          subtle: '#F4EFEA',
        },
        obsidian: '#0B0C0E',
        graphite: '#14161A',
        ivory: '#F5F5F3',
        gallery: '#FFFFFF',
        paper: '#F4F4F2',
        hairline: '#E5E5E0',
        coast: { DEFAULT: '#0F3D5E', light: '#1D4ED8' },
        sand: '#C8B6A6',
        forest: {
          DEFAULT: '#1B3B2B',
          dark: '#142C20',
          light: '#28543E',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'card': '0 4px 12px -2px rgba(20, 20, 20, 0.04), 0 2px 6px -1px rgba(20, 20, 20, 0.02)',
        'elevated': '0 12px 28px -4px rgba(20, 20, 20, 0.08), 0 4px 12px -2px rgba(20, 20, 20, 0.04)',
      }
    },
  },
  plugins: [],
}
