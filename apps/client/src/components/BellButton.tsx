// ─── Bell Button ──────────────────────────────────────────────
// Large, always-accessible circular BELL button with premium 3D haptic feedback.

import { useState, useCallback } from "react";
import { BellRing } from "lucide-react";

type BellButtonProps = {
  onRing: () => void;
  disabled?: boolean;
  cooldown?: boolean;
};

export function BellButton({
  onRing,
  disabled = false,
  cooldown = false,
}: BellButtonProps) {
  const [isRinging, setIsRinging] = useState(false);

  const handlePress = useCallback(() => {
    if (disabled || cooldown) return;

    setIsRinging(true);
    onRing();

    setTimeout(() => setIsRinging(false), 300);
  }, [disabled, cooldown, onRing]);

  return (
    <button
      id="bell-button"
      onClick={handlePress}
      disabled={disabled || cooldown}
      className={`
        relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center
        transition-all duration-200 select-none group border-none outline-none
        ${
          disabled || cooldown
            ? "bg-surface-800 text-surface-600 cursor-not-allowed opacity-70"
            : "cursor-pointer hover:scale-105 active:scale-95"
        }
        ${isRinging ? "animate-[bell-ring_0.3s_ease-in-out]" : ""}
      `}
      style={
        !disabled && !cooldown
          ? {
              backgroundImage:
                "radial-gradient(circle at 35% 25%, #fef08a 0%, #f59e0b 35%, #ea580c 75%, #7c2d12 100%)",
              boxShadow:
                "0 15px 35px -10px rgba(234, 88, 12, 0.7), inset 0 8px 20px rgba(255, 255, 255, 0.6), inset 0 -12px 30px rgba(124, 45, 18, 0.9)",
            }
          : {
              background: "var(--color-surface-800)",
              boxShadow:
                "inset 0 4px 10px rgba(255,255,255,0.03), inset 0 -8px 20px rgba(0,0,0,0.5)",
            }
      }
    >
      {/* 3D Glass / Metal reflection rim */}
      {!disabled && !cooldown && (
        <>
          <div 
            className="absolute inset-[2px] rounded-full pointer-events-none"
            style={{
               borderTop: "3px solid rgba(255,255,255,0.8)",
               borderBottom: "3px solid rgba(0,0,0,0.3)",
               filter: "blur(1px)"
            }}
          />
          {/* Top volumetric highlight */}
          <div className="absolute top-[8%] left-[18%] w-[40%] h-[25%] bg-white/60 rounded-[40%] blur-[6px] pointer-events-none rotate-[-20deg]" />
        </>
      )}

      {/* Button content */}
      <span 
        className={`relative z-10 transition-transform duration-100 flex items-center justify-center ${
          !disabled && !cooldown 
            ? "group-active:scale-90 group-active:translate-y-1 drop-shadow-[0_4px_6px_rgba(124,45,18,0.6)]" 
            : ""
        }`}
      >
         <BellRing 
           size={disabled ? 52 : 68} 
           strokeWidth={1.5} 
           className={disabled ? 'text-surface-600' : 'text-[#431407] drop-shadow-sm'} 
           fill={disabled ? "transparent" : "#fdba74"} 
         />
      </span>
    </button>
  );
}
