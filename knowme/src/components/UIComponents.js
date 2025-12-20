import React from 'react';

export const Button = ({ children, onClick, disabled, variant = "primary", className = "" }) => {
  const baseStyle = `px-6 py-3 font-black uppercase tracking-widest transition-all transform rounded-2xl border-b-4 active:border-b-0 active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed`;

  const variants = {
    primary: "bg-gradient-to-r from-cyan-400 to-fuchsia-500 border-fuchsia-700 text-white shadow-lg shadow-fuchsia-200/50 hover:brightness-110",
    secondary: "bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-lg shadow-slate-200/50",
    danger: "bg-gradient-to-r from-red-500 to-orange-500 border-orange-700 text-white shadow-lg shadow-red-200/50 hover:brightness-110",
    success: "bg-gradient-to-r from-lime-500 to-emerald-500 border-emerald-700 text-white shadow-lg shadow-lime-200/50 hover:brightness-110"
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
    className={`w-full bg-white border-2 border-slate-200 px-6 py-3 rounded-2xl text-xl font-bold outline-none text-slate-900 placeholder-slate-400 focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-100 transition-all shadow-inner ${className}`}
  />
);

export const Card = ({ children, className = "" }) => (
  <div className={`bg-white border-2 border-slate-100 rounded-[2rem] p-8 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-slate-200/60 transition-all ${className}`}>
    {children}
  </div>
);
