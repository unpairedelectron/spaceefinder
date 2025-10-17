import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline';
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const variantStyles = {
      default: 'bg-primary text-white',
      outline: 'border border-gray-300 bg-transparent',
    };

    return (
      <span
        ref={ref}
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
          variantStyles[variant]
        } ${className || ''}`}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';

export { Badge };
