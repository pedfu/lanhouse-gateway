import React from 'react';

export const Button = ({ children, onClick, disabled, variant = "primary", className = "" }) => {
  const baseStyle = `px-6 py-3 font-bold uppercase tracking-widest transition-all transform border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`;

  const variants = {
    primary: "bg-black text-white hover:bg-gray-800",
    secondary: "bg-white text-black hover:bg-gray-100",
    danger: "bg-[#8b0000] text-white hover:bg-red-900",
    success: "bg-green-600 text-white hover:bg-green-700"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const Input = ({ value, onChange, placeholder, maxLength, id, type = "text", className = "" }) => (
  <input
    id={id}
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    maxLength={maxLength}
    className={`w-full bg-transparent border-b-2 border-black px-2 py-2 text-xl font-mono outline-none placeholder-gray-500 focus:border-blue-600 transition-colors ${className}`}
  />
);

export const Card = ({ children, className = "" }) => (
  <div className={`bg-white border-2 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] ${className}`}>
    {children}
  </div>
);

