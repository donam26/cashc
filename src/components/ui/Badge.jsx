import React from 'react';
import { cn } from '../../lib/utils';

const Badge = React.forwardRef(({ className, variant = "default", ...props }, ref) => {
  const variants = {
    default: "bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border-primary-300 shadow-sm",
    secondary: "bg-gradient-to-r from-secondary-100 to-secondary-200 text-secondary-800 border-secondary-300 shadow-sm",
    success: "bg-gradient-to-r from-green-100 to-green-200 text-green-800 border-green-300 shadow-sm",
    warning: "bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border-yellow-300 shadow-sm",
    error: "bg-gradient-to-r from-red-100 to-red-200 text-red-800 border-red-300 shadow-sm",
    outline: "text-secondary-700 border-secondary-300 bg-white hover:bg-secondary-50 transition-colors",
    solid: "bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md",
    glow: "bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-lg shadow-primary-500/25"
  };

  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});

Badge.displayName = "Badge";

export { Badge };
