export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { bg: 'var(--bg)', card: 'var(--card)', line: 'var(--line)', fg: 'var(--fg)', mute: 'var(--mute)', amb: 'var(--amb)' },
      fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'], display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'monospace'], auth: ['Nunito', 'system-ui', 'sans-serif'], title: ['Fredoka', 'system-ui', 'sans-serif'] },
    },
  },
};
