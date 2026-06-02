import React from "react";

interface FalconLogoProps {
  className?: string;
  size?: number;
}

export function FalconLogo({ className, size = 36 }: FalconLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="falconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />  {/* Light Orange */}
          <stop offset="50%" stopColor="#f97316" />  {/* Brand Orange */}
          <stop offset="100%" stopColor="#ea580c" /> {/* Deep Orange */}
        </linearGradient>
        <linearGradient id="falconWingGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ffedd5" stopOpacity="0.4" />
        </linearGradient>
        <filter id="falconGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#f97316" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Main Falcon Wings & Body in sleek geometric cuts (origami/modern tech style) */}
      <g filter="url(#falconGlow)">
        {/* Back Wing */}
        <path
          d="M 25 35 L 55 15 L 45 45 Z"
          fill="url(#falconGradient)"
          opacity="0.6"
        />
        
        {/* Tail Feather */}
        <path
          d="M 30 75 L 40 85 L 45 65 Z"
          fill="#ea580c"
        />

        {/* Main Wing Body */}
        <path
          d="M 15 45 L 65 25 L 48 60 L 30 68 Z"
          fill="url(#falconGradient)"
        />

        {/* Forewing Highlight (Adds depth) */}
        <path
          d="M 15 45 L 65 25 L 48 60 Z"
          fill="url(#falconWingGrad)"
        />

        {/* Falcon Head & Beak looking forward (right) */}
        <path
          d="M 65 25 L 85 30 L 78 38 L 74 34 L 62 38 Z"
          fill="url(#falconGradient)"
        />
        
        {/* Sharp beak edge */}
        <path
          d="M 85 30 L 82 35 L 78 38 Z"
          fill="#c2410c"
        />

        {/* Eye - sleek cut */}
        <circle cx="73" cy="31" r="2.5" fill="#ffffff" />
      </g>
    </svg>
  );
}
