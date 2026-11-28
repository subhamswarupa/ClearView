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
  const baseClasses = "inline-flex items-center justify-center font-semibold transition-all duration-200 select-none text-xs min-h-[38px] px-4 py-2 rounded-btn focus-ring cursor-pointer";

  let variantClasses = "";
  let iconElement: React.ReactNode = null;

  switch (variant) {
    case 'primary':
      variantClasses = "bg-[#110300] hover:bg-[#611609] text-white hover:-translate-y-0.5 active:translate-y-0 shadow-sm";
      if (icon === 'arrow') {
        iconElement = <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-0.5" />;
      }
      break;

    case 'secondary':
      variantClasses = "bg-white border border-[#DFD5C6] hover:bg-[#ECE2D2] text-[#110300] hover:border-[#8C7F76] shadow-2xs";
      if (icon === 'play') {
        iconElement = <PlayCircle className="w-3.5 h-3.5 mr-1.5 text-[#611609]" />;
      }
      break;

    case 'light':
      variantClasses = "bg-[#ECE2D2] hover:bg-[#DFD5C6] text-[#110300] font-semibold hover:-translate-y-0.5";
      if (icon === 'arrow') {
        iconElement = <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-0.5" />;
      }
      break;

    case 'ai':
      variantClasses = "bg-white border border-[#611609]/40 hover:bg-[#611609]/10 text-[#611609] hover:border-[#611609]";
      if (icon === 'sparkles') {
        iconElement = <Sparkles className="w-3.5 h-3.5 mr-1.5 text-[#611609]" />;
      }
      break;

    case 'tertiary':
      variantClasses = "bg-transparent text-[#611609] hover:text-[#7D1E0C] p-0 min-h-0 h-auto hover:underline font-semibold inline-flex items-center";
      break;
  }

  return (
    <button
      className={`group ${baseClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
      {iconElement}
    </button>
  );
};
