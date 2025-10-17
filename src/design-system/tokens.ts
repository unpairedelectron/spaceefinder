/**
 * Design System - Design Tokens
 * Based on the vision blueprint for Mental Health Platform
 */

export const designTokens = {
  colors: {
    // Primary Brand Colors - Calming blues for mental health
    primary: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9', // Main brand color
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
    },
    
    // Secondary - Supportive purple
    secondary: {
      50: '#faf5ff',
      100: '#f3e8ff',
      200: '#e9d5ff',
      300: '#d8b4fe',
      400: '#c084fc',
      500: '#a855f7',
      600: '#9333ea',
      700: '#7e22ce',
      800: '#6b21a8',
      900: '#581c87',
    },
    
    // Semantic Colors
    semantic: {
      success: {
        light: '#dcfce7',
        DEFAULT: '#22c55e',
        dark: '#15803d',
        text: '#166534'
      },
      warning: {
        light: '#fef3c7',
        DEFAULT: '#f59e0b',
        dark: '#d97706',
        text: '#92400e'
      },
      error: {
        light: '#fee2e2',
        DEFAULT: '#ef4444',
        dark: '#dc2626',
        text: '#991b1b'
      },
      info: {
        light: '#dbeafe',
        DEFAULT: '#3b82f6',
        dark: '#1d4ed8',
        text: '#1e40af'
      }
    },
    
    // Neutral Colors
    neutral: {
      0: '#ffffff',
      50: '#fafafa',
      100: '#f4f4f5',
      200: '#e4e4e7',
      300: '#d4d4d8',
      400: '#a1a1aa',
      500: '#71717a',
      600: '#52525b',
      700: '#3f3f46',
      800: '#27272a',
      900: '#18181b',
      950: '#09090b'
    },
    
    // Accessibility Colors
    accessibility: {
      wheelchair: '#22c55e',
      hearing: '#3b82f6',
      vision: '#f59e0b',
      cognitive: '#a855f7',
      service_animal: '#14b8a6'
    },
    
    // Mental Health Specific
    mentalHealth: {
      anxiety: '#f59e0b',
      depression: '#6366f1',
      trauma: '#dc2626',
      wellness: '#22c55e',
      support: '#a855f7'
    }
  },
  
  typography: {
    fonts: {
      primary: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      secondary: 'Georgia, "Times New Roman", serif',
      mono: '"Fira Code", "Courier New", monospace'
    },
    scale: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem',    // 48px
      '6xl': '3.75rem', // 60px
      '7xl': '4.5rem',  // 72px
    },
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800
    },
    lineHeights: {
      none: 1,
      tight: 1.25,
      snug: 1.375,
      normal: 1.5,
      relaxed: 1.625,
      loose: 2
    },
    letterSpacing: {
      tighter: '-0.05em',
      tight: '-0.025em',
      normal: '0em',
      wide: '0.025em',
      wider: '0.05em',
      widest: '0.1em'
    }
  },
  
  spacing: {
    px: '1px',
    0: '0',
    0.5: '0.125rem',  // 2px
    1: '0.25rem',     // 4px
    1.5: '0.375rem',  // 6px
    2: '0.5rem',      // 8px
    2.5: '0.625rem',  // 10px
    3: '0.75rem',     // 12px
    3.5: '0.875rem',  // 14px
    4: '1rem',        // 16px
    5: '1.25rem',     // 20px
    6: '1.5rem',      // 24px
    7: '1.75rem',     // 28px
    8: '2rem',        // 32px
    9: '2.25rem',     // 36px
    10: '2.5rem',     // 40px
    11: '2.75rem',    // 44px
    12: '3rem',       // 48px
    14: '3.5rem',     // 56px
    16: '4rem',       // 64px
    20: '5rem',       // 80px
    24: '6rem',       // 96px
    28: '7rem',       // 112px
    32: '8rem',       // 128px
    36: '9rem',       // 144px
    40: '10rem',      // 160px
    44: '11rem',      // 176px
    48: '12rem',      // 192px
    52: '13rem',      // 208px
    56: '14rem',      // 224px
    60: '15rem',      // 240px
    64: '16rem',      // 256px
    72: '18rem',      // 288px
    80: '20rem',      // 320px
    96: '24rem',      // 384px
  },
  
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },
  
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    
    // Colored shadows for emphasis
    primary: '0 10px 15px -3px rgb(14 165 233 / 0.3)',
    secondary: '0 10px 15px -3px rgb(168 85 247 / 0.3)',
    success: '0 10px 15px -3px rgb(34 197 94 / 0.3)',
    error: '0 10px 15px -3px rgb(239 68 68 / 0.3)',
  },
  
  borderRadius: {
    none: '0',
    sm: '0.125rem',   // 2px
    DEFAULT: '0.25rem', // 4px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    '3xl': '1.5rem',  // 24px
    full: '9999px'
  },
  
  animation: {
    durations: {
      fastest: '100ms',
      fast: '150ms',
      normal: '300ms',
      slow: '500ms',
      slowest: '700ms'
    },
    easings: {
      linear: 'linear',
      ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      // Custom easings for smooth mental health UX
      smooth: 'cubic-bezier(0.32, 0, 0.67, 0)',
      bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
    }
  },
  
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
    notification: 1080,
    max: 9999
  },
  
  // Component-specific tokens
  components: {
    button: {
      heights: {
        sm: '32px',
        md: '40px',
        lg: '48px',
        xl: '56px'
      },
      paddingX: {
        sm: '12px',
        md: '16px',
        lg: '24px',
        xl: '32px'
      }
    },
    input: {
      heights: {
        sm: '32px',
        md: '40px',
        lg: '48px'
      },
      paddingX: {
        sm: '12px',
        md: '16px',
        lg: '20px'
      }
    },
    card: {
      padding: {
        sm: '16px',
        md: '24px',
        lg: '32px'
      }
    },
    modal: {
      widths: {
        sm: '400px',
        md: '600px',
        lg: '800px',
        xl: '1000px',
        full: '100vw'
      }
    }
  }
} as const

// Export type for TypeScript
export type DesignTokens = typeof designTokens

// Helper functions to access tokens
export const getColor = (path: string): string => {
  const keys = path.split('.')
  let value: any = designTokens.colors
  
  for (const key of keys) {
    value = value[key]
    if (!value) return ''
  }
  
  return value
}

export const getSpacing = (size: keyof typeof designTokens.spacing): string => {
  return designTokens.spacing[size]
}

export const getFontSize = (size: keyof typeof designTokens.typography.scale): string => {
  return designTokens.typography.scale[size]
}
