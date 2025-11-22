import React from 'react';

export const Button = ({ children, onClick, disabled, variant = "primary", className = "" }) => {
  const baseStyle = `px-6 py-3 font-bold uppercase tracking-widest transition-all transform border-2 rounded shadow-lg active:translate-y-[1px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed`;

  const variants = {
    primary: "bg-cyan-600 border-cyan-500 text-white hover:bg-cyan-500 shadow-cyan-900/50",
    secondary: "bg-slate-700 border-slate-600 text-white hover:bg-slate-600 shadow-slate-900/50",
    danger: "bg-red-600 border-red-500 text-white hover:bg-red-500 shadow-red-900/50",
    success: "bg-green-600 border-green-500 text-white hover:bg-green-500 shadow-green-900/50"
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
    className={`w-full bg-slate-700 border-2 border-slate-600 px-4 py-2 rounded text-lg font-sans outline-none text-white placeholder-slate-400 focus:border-cyan-500 focus:shadow-[0_0_10px_rgba(34,211,238,0.3)] transition-all ${className}`}
  />
);

export const Card = ({ children, className = "" }) => (
  <div className={`bg-slate-800 border-2 border-slate-700 rounded-xl p-6 shadow-xl ${className}`}>
    {children}
  </div>
);
