"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";

const SuccessIcon = ({ size = 114 }: { size?: number }) => {
  const primaryColor = "#7B57FC";

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <style>{`
        @keyframes mainPop {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes ripple {
          0% { transform: scale(1); opacity: 0.5; border-width: 4px; }
          100% { transform: scale(1.8); opacity: 0; border-width: 0px; }
        }
        @keyframes drawCheck {
          from { stroke-dashoffset: 35; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes confettiBurst {
          0% { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 1; }
          100% { transform: translate(var(--tw-translate-x), var(--tw-translate-y)) scale(1) rotate(var(--tw-rotate)); opacity: 0; }
        }

        .animate-main-pop { animation: mainPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        
        .animate-ripple { 
          animation: ripple 0.8s 0.2s ease-out forwards; 
          border: 2px solid ${primaryColor};
        }

        .animate-check svg path { 
          stroke-dasharray: 35; 
          stroke-dashoffset: 35; 
          animation: drawCheck 0.4s 0.4s ease-out forwards; 
        }

        .confetti-particle {
          position: absolute;
          top: 50%;
          left: 50%;
          opacity: 0;
          animation: confettiBurst 0.9s 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
      `}</style>

      <div
        className="animate-ripple absolute rounded-full"
        style={{ width: "60%", height: "60%" }}
      />

      <div
        className="animate-main-pop relative z-1 flex items-center justify-center rounded-full shadow-2xl"
        style={{
          backgroundColor: primaryColor,
          width: "65%",
          height: "65%",
          boxShadow: `0 10px 35px -5px ${primaryColor}66`,
        }}
      >
        <div className="animate-check text-white">
          <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
        </div>
      </div>

      {/* Enhanced Confetti (Mix of Squares and Circles) */}
      {[...new Array(16)].map((_, i) => {
        const angle = (i * 22.5 * Math.PI) / 180;
        const distance = size * (i % 2 === 0 ? 0.7 : 0.9); // Varying distances
        return (
          <div
            className="confetti-particle"
            key={i}
            style={
              {
                backgroundColor:
                  i % 3 === 0
                    ? primaryColor
                    : i % 3 === 1
                      ? "#A78BFF"
                      : "#D1C4FF",
                width: i % 2 === 0 ? "6px" : "4px",
                height: i % 2 === 0 ? "6px" : "8px",
                borderRadius: i % 4 === 0 ? "50%" : "2px", // Mix of circles and rectangles
                "--tw-translate-x": `${Math.cos(angle) * distance}px`,
                "--tw-translate-y": `${Math.sin(angle) * distance}px`,
                "--tw-rotate": `${Math.random() * 360}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};

export default SuccessIcon;
// V2
// "use client"

// import React from "react"
// import { Check } from "lucide-react"

// const SuccessIcon = ({ size = 105.78 }: { size?: number }) => {
//   const primaryColor = "#7B57FC"

//   return (
//     <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
//       {/* Custom Keyframe Animations */}
//       <style>{`
//         @keyframes popIn {
//           0% { transform: scale(0.8); opacity: 0; }
//           70% { transform: scale(1.1); }
//           100% { transform: scale(1); opacity: 1; }
//         }
//         @keyframes drawCheck {
//           from { stroke-dashoffset: 30; }
//           to { stroke-dashoffset: 0; }
//         }
//         @keyframes confettiBurst {
//           0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
//           100% { transform: translate(var(--tw-translate-x), var(--tw-translate-y)) scale(1); opacity: 0; }
//         }
//         .animate-pop { animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }

//         /* Targets the Lucide SVG path specifically */
//         .animate-check svg path {
//           stroke-dasharray: 30;
//           stroke-dashoffset: 30;
//           animation: drawCheck 0.5s 0.3s ease-out forwards;
//         }

//         .confetti-particle {
//           position: absolute;
//           top: 50%;
//           left: 50%;
//           width: 6px;
//           height: 6px;
//           border-radius: 1px;
//           opacity: 0;
//           animation: confettiBurst 0.7s 0.4s ease-out forwards;
//         }
//       `}</style>

//       {/* Main Filled Circle */}
//       <div
//         className="animate-pop flex items-center justify-center rounded-full shadow-lg"
//         style={{
//           backgroundColor: primaryColor,
//           width: "65%",
//           height: "65%",
//           boxShadow: `0 10px 30px -5px ${primaryColor}80`,
//         }}
//       >
//         <div className="animate-check text-white">
//           <Check
//             size={size * 0.35}
//             strokeWidth={2} // Sleek, thinner stroke
//           />
//         </div>
//       </div>

//       {/* Confetti Burst Particles */}
//       {[...Array(12)].map((_, i) => (
//         <div
//           key={i}
//           className="confetti-particle"
//           style={
//             {
//               backgroundColor: i % 2 === 0 ? primaryColor : "#A78BFF",
//               "--tw-translate-x": `${Math.cos((i * 30 * Math.PI) / 180) * (size / 1.6)}px`,
//               "--tw-translate-y": `${Math.sin((i * 30 * Math.PI) / 180) * (size / 1.6)}px`,
//               transform: `rotate(${i * 30}deg)`,
//             } as React.CSSProperties
//           }
//         />
//       ))}
//     </div>
//   )
// }

// export default SuccessIcon

// V!
// 'use client';

// import React from 'react';

// const SuccessConfetti = ({ size = 100 }: { size?: number }) => {
//   const primaryColor = '#7B57FC';

//   return (
//     <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
//       {/* Internal CSS for custom burst and draw animations */}
//       <style>{`
//         @keyframes scaleIn {
//           0% { transform: scale(0); opacity: 0; }
//           60% { transform: scale(1.1); }
//           100% { transform: scale(1); opacity: 1; }
//         }
//         @keyframes drawCheck {
//           to { stroke-dashoffset: 0; }
//         }
//         @keyframes burst {
//           0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
//           70% { opacity: 1; }
//           100% { transform: translate(var(--tw-translate-x), var(--tw-translate-y)) scale(1); opacity: 0; }
//         }
//         .animate-scale-in { animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
//         .animate-draw { stroke-dasharray: 100; stroke-dashoffset: 100; animation: drawCheck 0.6s 0.3s ease-out forwards; }
//         .confetti {
//           position: absolute;
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background-color: ${primaryColor};
//           opacity: 0;
//           top: 50%;
//           left: 50%;
//           animation: burst 0.8s 0.4s ease-out forwards;
//         }
//       `}</style>

//       {/* Main Success Circle and Check */}
//       <svg
//         viewBox="0 0 100 100"
//         className="animate-scale-in overflow-visible"
//         style={{ width: '80%', height: '80%' }}
//       >
//         <circle
//           cx="50"
//           cy="50"
//           r="45"
//           fill="none"
//           stroke={primaryColor}
//           strokeWidth="8"
//           className="opacity-20"
//         />
//         <circle
//           cx="50"
//           cy="50"
//           r="45"
//           fill="none"
//           stroke={primaryColor}
//           strokeWidth="8"
//           strokeLinecap="round"
//           className="animate-draw"
//           style={{ strokeDasharray: 283, strokeDashoffset: 283 }}
//         />
//         <path
//           d="M30 50 L45 65 L70 35"
//           fill="none"
//           stroke={primaryColor}
//           strokeWidth="8"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           className="animate-draw"
//         />
//       </svg>

//       {/* Confetti Particles */}
//       {[...Array(8)].map((_, i) => (
//         <div
//           key={i}
//           className="confetti"
//           style={{
//             /* Calculating coordinates for an 8-point burst */
//             '--tw-translate-x': `${Math.cos((i * 45 * Math.PI) / 180) * 60}px`,
//             '--tw-translate-y': `${Math.sin((i * 45 * Math.PI) / 180) * 60}px`,
//           } as React.CSSProperties}
//         />
//       ))}
//     </div>
//   );
// };

// export default SuccessConfetti;
