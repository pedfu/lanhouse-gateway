import React from 'react';

const Logo = ({ className = "w-12 h-12" }) => {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Parrot Head */}
      <path d="M70 40C70 23.4315 56.5685 10 40 10C23.4315 10 10 23.4315 10 40C10 56.5685 23.4315 70 40 70" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      
      {/* Beak */}
      <path d="M70 40L90 45C90 45 85 60 70 55" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M70 48L85 50" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      
      {/* Eye */}
      <circle cx="55" cy="30" r="4" fill="currentColor"/>
      
      {/* Brush/Pen Body */}
      <path d="M40 70L30 90L50 90L40 70Z" fill="currentColor"/> 
      <path d="M40 70V90" stroke="white" strokeWidth="1"/>
      
      {/* Feathers/Hair */}
      <path d="M25 15L20 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <path d="M40 10L45 2" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
};

export default Logo;

