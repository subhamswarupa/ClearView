import React from 'react';
import { ArrowRight, PlayCircle, Sparkles } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ai' | 'tertiary' | 'light';
  icon?: 'arrow' | 'play' | 'sparkles' | 'none';
  children: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  icon = 'none',
  children,
  className = '',
  ...props
}) => {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-all duration-200 select-none text-sm min-h-[44px] px-5 py-2.5 rounded-btn focus-ring";

  let variantClasses = "";
  let iconElement: React.ReactNode = null;

  switch (variant) {
    case 'primary':
      variantClasses = "bg-[#79A8A6] hover:bg-[#67C6C9] text-[#060D0F] font-semibold hover:-translate-y-0.5 active:translate-y-0 shadow-sm";
      if (icon === 'arrow') {
        iconElement = <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />;
      }
      break;

    case 'secondary':
      variantClasses = "bg-transparent border border-[#213A42] hover:bg-[#213A42]/60 text-[#F1F8FA] hover:border-[#79A8A6]/60";
      if (icon === 'play') {
        iconElement = <PlayCircle className="w-4 h-4 mr-2 text-[#67C6C9]" />;
      }
      break;

    case 'light':
      variantClasses = "bg-[#060D0F] hover:bg-[#213A42] text-[#F1F8FA] font-semibold hover:-translate-y-0.5";
      if (icon === 'arrow') {
        iconElement = <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />;
      }
      break;

    case 'ai':
      variantClasses = "bg-transparent border border-[#67C6C9]/50 hover:bg-[#67C6C9]/10 text-[#67C6C9] hover:border-[#67C6C9]";
      if (icon === 'sparkles') {
        iconElement = <Sparkles className="w-4 h-4 mr-2 text-[#67C6C9]" />;
      }
      break;

    case 'tertiary':
      variantClasses = "bg-transparent text-[#67C6C9] hover:text-[#F1F8FA] p-0 min-h-0 h-auto hover:underline font-medium inline-flex items-center";
      break;
  }

  return (
    <button
      className={`group ${baseClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {variant === 'secondary' && iconElement}
      {variant === 'ai' && iconElement}
      <span>{children}</span>
      {(variant === 'primary' || variant === 'light') && iconElement}
    </button>
  );
};
