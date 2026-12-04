import React from 'react';
import { Sparkles } from 'lucide-react';

interface LinhChuTransitionProps {
  targetName: string;
  targetTier: string;
}

export const LinhChuTransition: React.FC<LinhChuTransitionProps> = ({
  targetName,
  targetTier,
}) => {
  return (
    <div
      data-testid="linh-chu-transition"
      className="animate-linhchu-stage fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(135deg, #09182e 0%, #143757 45%, #1d4e6e 72%, #0c223c 100%)',
      }}
    >
      {/* Sweeping Upper Cloud Ribbon */}
      <div className="animate-linhchu-cloud-mid pointer-events-none absolute top-[12%] -left-[25%] w-[190%] h-24 opacity-45">
        <svg viewBox="0 0 800 90" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0,70 Q60,20 130,52 T270,40 T430,58 T590,32 T740,55 L800,70 L800,90 L0,90 Z"
            fill="#e0f2fe"
          />
        </svg>
      </div>

      {/* Sweeping Lower Cloud Sea */}
      <div className="animate-linhchu-cloud-fast pointer-events-none absolute bottom-[6%] -left-[20%] w-[200%] h-36 opacity-80">
        <svg viewBox="0 0 800 120" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0,72 Q55,22 125,58 T265,36 T415,62 T560,28 T710,56 L800,45 L800,120 L0,120 Z"
            fill="#f0f9ff"
          />
          <path
            d="M0,92 Q70,48 160,78 T320,62 T490,82 T660,55 L800,76 L800,120 L0,120 Z"
            fill="#bae6fd"
            fillOpacity="0.65"
          />
        </svg>
      </div>

      {/* Destination Banner */}
      <div className="relative z-10 text-center px-4 mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#071525]/78 border border-amber-300/60 text-[10px] font-bold text-amber-200 tracking-widest uppercase mb-1.5">
          <Sparkles className="w-3 h-3 text-cyan-300" />
          <span>Ngự Linh Chu · Phá Vân Độ Hải</span>
        </div>
        <div className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-wide drop-shadow">
          Hướng tới {targetName}
        </div>
        <div className="text-xs text-cyan-200/90 font-semibold mt-0.5">
          Cảnh giới khuyến nghị: {targetTier}
        </div>
      </div>

      {/* Soaring Pixel-Inspired Spirit Ship (Linh Chu) */}
      <div className="animate-linhchu-ship relative z-10 flex items-center">
        {/* Luminous Cyan Qi Contrail */}
        <div className="w-28 sm:w-40 h-2.5 rounded-full bg-gradient-to-l from-cyan-300 via-teal-300/70 to-transparent -mr-4 blur-[1px]" />

        <svg
          width="136"
          height="78"
          viewBox="0 0 136 78"
          className="pixel-canvas drop-shadow-[0_6px_16px_rgba(56,189,248,0.65)]"
          aria-hidden="true"
        >
          {/* Qi aura beneath hull */}
          <ellipse cx="68" cy="64" rx="54" ry="8" fill="#38bdf8" fillOpacity="0.38" />
          {/* Curved Xianxia Wooden Hull */}
          <path
            d="M12,48 L30,62 L106,62 L126,44 L114,44 L102,52 L34,52 L22,44 Z"
            fill="#8b5a2b"
            stroke="#fde047"
            strokeWidth="2"
          />
          <rect x="34" y="54" width="68" height="4" fill="#d97706" />
          {/* Dragon Prow Crest */}
          <path d="M116,44 L132,34 L126,46 Z" fill="#facc15" />
          {/* Pavilion Deck Cabin */}
          <rect x="44" y="32" width="42" height="20" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          {/* Curved Jade Tile Roof */}
          <path d="M36,34 L65,20 L96,34 L90,36 L42,36 Z" fill="#0f766e" stroke="#5eead4" strokeWidth="1.5" />
          {/* Luminous Spirit Mast & Cloud Sail */}
          <rect x="64" y="6" width="3" height="26" fill="#fef08a" />
          <path d="M67,8 Q98,16 86,32 L67,30 Z" fill="#e0f2fe" fillOpacity="0.92" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Hanging Red Lanterns */}
          <circle cx="42" cy="40" r="3.5" fill="#ef4444" />
          <circle cx="88" cy="40" r="3.5" fill="#ef4444" />
        </svg>
      </div>
    </div>
  );
};
