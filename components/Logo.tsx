
import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-48 h-48" }) => (
  <div className={`flex flex-col items-center justify-center ${className} mx-auto`}>
    <div className="relative w-full h-full flex items-center justify-center">
      <img 
        src="https://i.ibb.co/hRyVw1Q6/Logo-A-6.png" 
        alt="Joy Sushi Logo" 
        className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(249,115,22,0.4)]"
      />
    </div>
  </div>
);
