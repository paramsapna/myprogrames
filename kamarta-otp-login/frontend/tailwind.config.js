/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      keyframes: {
        pulseOnce: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 }
        },
        tick: {
          '0%': { transform: 'scale(0)' },
          '60%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' }
        }
      },
      animation: {
        pulseOnce: 'pulseOnce 0.6s ease-in-out 1',
        tick: 'tick 500ms ease-out forwards'
      }
    }
  },
  plugins: []
};
