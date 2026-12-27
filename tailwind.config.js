/** @type {import('tailwindcss').Config} */
const token = name => 'color-mix(in srgb, var(--' + name + ') calc(<alpha-value> * 100%), transparent)'

module.exports = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)'],
        inter: ['var(--font-inter)'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        background: token('bg-primary'),
        foreground: token('text-primary'),
        card: { DEFAULT: token('bg-card'), foreground: token('text-primary') },
        popover: { DEFAULT: token('bg-card'), foreground: token('text-primary') },
        primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
        secondary: { DEFAULT: token('bg-muted'), foreground: token('text-primary') },
        muted: { DEFAULT: token('bg-muted'), foreground: token('muted-ink') },
        accent: { DEFAULT: token('bg-muted'), foreground: token('text-primary') },
        destructive: { DEFAULT: token('danger'), foreground: token('destructive-foreground') },
        border: token('border-color'),
        input: token('border-color'),
        ring: token('primary'),
        chart: {
          '1': token('chart-1'),
          '2': token('chart-2'),
          '3': token('chart-3'),
          '4': token('chart-4'),
          '5': token('chart-5'),
        },
        sidebar: {
          DEFAULT: token('bg-card'),
          foreground: token('text-primary'),
          primary: token('primary'),
          'primary-foreground': token('primary-foreground'),
          accent: token('bg-muted'),
          'accent-foreground': token('text-primary'),
          border: token('border-color'),
          ring: token('primary'),
        },
        'primary-hover': token('primary-hover'),
        gold: token('accent-gold'),
        hero: token('hero'),
        whatsapp: token('whatsapp'),
        success: token('success'),
        warning: token('warning'),
        danger: token('danger'),
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};