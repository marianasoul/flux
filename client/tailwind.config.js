/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Cores do sistema de design clean
      colors: {
        // Fundos neutros
        'clean': 'hsl(var(--background))',
        'clean-secondary': 'hsl(var(--background-secondary))',
        'clean-tertiary': 'hsl(var(--background-tertiary))',
        
        // Texto
        'primary': 'hsl(var(--foreground))',
        'secondary': 'hsl(var(--foreground-secondary))',
        
        // Cores funcionais neutras
        'aulas': {
          DEFAULT: 'hsl(var(--color-aulas))',
          light: 'hsl(var(--color-aulas-light))',
          dark: 'hsl(var(--color-aulas-dark))',
        },
        'tarefas': {
          DEFAULT: 'hsl(var(--color-tarefas))',
          light: 'hsl(var(--color-tarefas-light))',
          dark: 'hsl(var(--color-tarefas-dark))',
        },
        'sucesso': {
          DEFAULT: 'hsl(var(--color-sucesso))',
          light: 'hsl(var(--color-sucesso-light))',
          dark: 'hsl(var(--color-sucesso-dark))',
        },
        'urgencia': {
          DEFAULT: 'hsl(var(--color-urgencia))',
          light: 'hsl(var(--color-urgencia-light))',
          dark: 'hsl(var(--color-urgencia-dark))',
        },
      },
      
      // Espaçamento consistente (múltiplos de 8px)
      spacing: {
        'xs': 'var(--spacing-xs)', // 8px
        'sm': 'var(--spacing-sm)', // 16px
        'md': 'var(--spacing-md)', // 24px
        'lg': 'var(--spacing-lg)', // 32px
        'xl': 'var(--spacing-xl)', // 40px
        '2xl': 'var(--spacing-2xl)', // 48px
      },
      
      // Raios de borda
      borderRadius: {
        'sm': 'var(--radius-sm)', // 6px
        'md': 'var(--radius-md)', // 8px
        'lg': 'var(--radius-lg)', // 12px
      },
      
      // Tipografia
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'display': ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      
      // Sombras suaves
      boxShadow: {
        'clean': '0 1px 3px 0 hsl(var(--card-shadow)), 0 1px 2px -1px hsl(var(--card-shadow))',
        'clean-hover': '0 4px 6px -1px hsl(var(--card-shadow)), 0 2px 4px -2px hsl(var(--card-shadow))',
      },
    },
  },
  plugins: [],
}