import React, { useMemo, useState } from 'react';
import {
  Compass,
  Lock,
  MapPin,
  Ship,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import type { HudSnapshot, PlayableZoneId, ZoneId } from '../game/types';
import {
  IMMORTAL_ISLANDS,
  LOWER_REALM_ZONES,
  isZonePlayable,
  type WorldMapZoneNode,
} from '../game/zoneConfig';

interface WorldMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onDepartZone: (targetZone: PlayableZoneId) => void;
}

type WorldTab = 'lower' | 'immortal';

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  hud,
  onClose,
  onDepartZone,
}) => {
  const [tab, setTab] = useState<WorldTab>('lower');
  const [selectedId, setSelectedId] = useState<ZoneId>(
    hud.zoneId === 'thanh_van_chau' ? 'huyen_bang_coc' : 'thanh_van_chau',
  );

  const selectedZone: WorldMapZoneNode =
    LOWER_REALM_ZONES.find((z) => z.id === selectedId) ?? LOWER_REALM_ZONES[0];

  const routePairs = useMemo(() => {
    const seen = new Set<string>();
    const pairs: Array<{ from: WorldMapZoneNode; to: WorldMapZoneNode; unlocked: boolean }> = [];
    for (const z of LOWER_REALM_ZONES) {
      for (const targetId of z.connections) {
        const key = [z.id, targetId].sort().join('__');
        if (seen.has(key)) continue;
        seen.add(key);
        const target = LOWER_REALM_ZONES.find((item) => item.id === targetId);
        if (!target) continue;
        pairs.push({
          from: z,
          to: target,
          unlocked: z.unlocked && target.unlocked,
        });
      }
    }
    return pairs;
  }, []);

  const isCurrentZone = selectedZone.id === hud.zoneId;
  const canDepart = selectedZone.unlocked && isZonePlayable(selectedZone.id) && !isCurrentZone;

  return (
    <div
      data-testid="world-map-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#04070e]/80 p-2 sm:p-3 select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Antique Ink-Wash Scroll Frame */}
      <div className="relative w-full max-w-[760px] h-full max-h-[360px] sm:max-h-[430px] flex flex-col rounded-xl overflow-hidden border-2 border-amber-500/75 bg-[#13100c] shadow-2xl">
        {/* Scroll Header Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:py-2 bg-gradient-to-r from-[#1f1810] via-[#2b2116] to-[#1f1810] border-b border-amber-500/45 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Compass className="w-4 h-4 text-amber-300 shrink-0" />
            <h2 className="font-display text-xs sm:text-sm font-extrabold tracking-wider text-amber-200 uppercase truncate">
              Bản Đồ Thế Giới
            </h2>
            <span className="hidden sm:inline text-[10px] text-amber-200/70">
              · Hiện tại: {hud.zoneName}
            </span>
          </div>

          {/* Realm Tabs: HẠ GIỚI / TIÊN GIỚI */}
          <div className="flex items-center gap-1 bg-[#0e0b08]/85 p-0.5 rounded-lg border border-amber-500/40 shrink-0">
            <button
              type="button"
              data-testid="tab-lower-realm"
              onClick={() => setTab('lower')}
              className={`touch-btn px-2.5 sm:px-3.5 py-1 rounded-md text-[10px] sm:text-xs font-extrabold tracking-wide transition-colors ${
                tab === 'lower'
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1c1308]'
                  : 'text-amber-200/75 hover:text-amber-100'
              }`}
            >
              HẠ GIỚI (7 Châu)
            </button>
            <button
              type="button"
              data-testid="tab-immortal-realm"
              onClick={() => setTab('immortal')}
              className={`touch-btn flex items-center gap-1 px-2.5 sm:px-3.5 py-1 rounded-md text-[10px] sm:text-xs font-extrabold tracking-wide transition-colors ${
                tab === 'immortal'
                  ? 'bg-gradient-to-b from-sky-300 to-indigo-400 text-[#090d1f]'
                  : 'text-sky-200/75 hover:text-sky-100'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>TIÊN GIỚI</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-close-world-map"
            aria-label="Đóng bản đồ"
            onClick={onClose}
            className="touch-btn flex items-center justify-center w-7 h-7 rounded-md bg-[#2a1f14] border border-amber-400/50 text-amber-200 hover:bg-amber-900/50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BODY CONTENT */}
        {tab === 'lower' ? (
          <div className="flex-1 min-h-0 grid grid-cols-[1.58fr_1fr] bg-[#1a150f]">
            {/* LEFT: Seamless Ancient Parchment Continent Map (7 Regions) */}
            <div className="relative overflow-hidden border-r border-amber-600/35 bg-gradient-to-br from-[#efe1c2] via-[#e2cfa7] to-[#cfb685]">
              {/* Subtle parchment ink-wash vignette border */}
              <div className="pointer-events-none absolute inset-0 border-[6px] border-[#b79a66]/35" />

              {/* Decorative ink-wash continent SVG */}
              <svg
                viewBox="0 0 100 72"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="continentGlow" cx="50%" cy="50%" r="52%">
                    <stop offset="0%" stopColor="#d8c192" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#b99c68" stopOpacity="0.2" />
                  </radialGradient>
                </defs>

                {/* Surrounding Cloud-Sea Ink Waves */}
                <path
                  d="M2,10 Q10,7 18,11 T34,10 M6,62 Q14,59 22,63 M74,12 Q84,8 95,12 M78,66 Q88,63 97,66"
                  fill="none"
                  stroke="#8b7355"
                  strokeWidth="0.45"
                  strokeOpacity="0.35"
                />

                {/* Seamless Lower Realm Continent Silhouette */}
                <path
                  d="M8,46 C7,34 14,22 26,18 C36,14 48,17 58,13 C68,9 82,11 92,20 C97,26 96,38 89,45 C86,52 78,60 66,61 C54,63 44,64 33,59 C22,56 10,56 8,46 Z"
                  fill="#cbb282"
                  fillOpacity="0.62"
                  stroke="#6b5234"
                  strokeWidth="0.7"
                  strokeOpacity="0.65"
                />

                {/* Biome Ink Washes across the 7 Regions */}
                {/* 1. Thanh Vân Châu (Jade Hills) */}
                <ellipse cx="17" cy="45" rx="9" ry="7" fill="#3b7a57" fillOpacity="0.24" />
                {/* 2. Huyền Băng Cốc (Frost Valley) */}
                <ellipse cx="30" cy="23" rx="10" ry="6.5" fill="#38bdf8" fillOpacity="0.26" />
                {/* 3. Xích Hỏa Hoang Mạc (Lava Desert) */}
                <ellipse cx="45" cy="49" rx="10" ry="7" fill="#ea580c" fillOpacity="0.22" />
                {/* 4. Vạn Độc Đầm Lầy (Poison Marsh) */}
                <ellipse cx="59" cy="32" rx="8.5" ry="6.5" fill="#7e22ce" fillOpacity="0.2" />
                {/* 5. Lôi Minh Sơn Mạch (Thunder Peaks) */}
                <ellipse cx="69" cy="17" rx="9" ry="5.5" fill="#ca8a04" fillOpacity="0.2" />
                {/* 6. U Minh Cổ Thành (Ancient Ruins) */}
                <ellipse cx="78" cy="43" rx="8.5" ry="6.5" fill="#9f1239" fillOpacity="0.2" />
                {/* 7. Đăng Tiên Đài (Ascension Peak) */}
                <ellipse cx="89" cy="24" rx="7" ry="6" fill="#fef08a" fillOpacity="0.34" />

                {/* Ink-brush Mountain Silhouettes */}
                <path
                  d="M23,23 L26,17 L29,23 M31,22 L34,16 L37,22 M64,17 L68,11 L72,17 M85,23 L89,15 L93,23"
                  fill="none"
                  stroke="#57422a"
                  strokeWidth="0.55"
                  strokeOpacity="0.45"
                />

                {/* Linh Chu Sea & Cloud Flight Routes */}
                {routePairs.map(({ from, to, unlocked }) => {
                  const x1 = from.mapX;
                  const y1 = from.mapY * 0.72;
                  const x2 = to.mapX;
                  const y2 = to.mapY * 0.72;
                  return (
                    <line
                      key={`${from.id}-${to.id}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={unlocked ? '#0f766e' : '#785d3c'}
                      strokeWidth={unlocked ? '0.9' : '0.55'}
                      strokeDasharray={unlocked ? '2.2 1.2' : '1.4 1.6'}
                      strokeOpacity={unlocked ? 0.92 : 0.45}
                    />
                  );
                })}
              </svg>

              {/* Parchment Title Stamp (Top-Left Seal) */}
              <div className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded bg-[#2a1f14]/82 border border-amber-500/60 text-[9px] font-display font-bold text-amber-200 tracking-wider">
                HẠ GIỚI · CỬU CHÂU ĐỒ
              </div>

              {/* Legend (Bottom-Left) */}
              <div className="pointer-events-none absolute bottom-1.5 left-2 flex items-center gap-2 px-2 py-0.5 rounded bg-[#211910]/82 text-[8px] text-amber-100/90">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-teal-400 inline-block" /> Đã mở
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-stone-500 inline-block" /> Phong ấn
                </span>
              </div>

              {/* 7 Interactive Lower Realm Region Nodes */}
              {LOWER_REALM_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZone.id;
                const isHere = zone.id === hud.zoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    data-testid={`zone-node-${zone.id}`}
                    onClick={() => setSelectedId(zone.id)}
                    style={{
                      left: `${zone.mapX}%`,
                      top: `${zone.mapY}%`,
                    }}
                    className="touch-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none"
                  >
                    <div
                      className={`relative flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 transition-transform ${
                        isSelected ? 'scale-115 ring-2 ring-amber-400' : 'scale-100'
                      } ${
                        zone.unlocked
                          ? isHere
                            ? 'bg-teal-600 border-amber-200 text-white shadow-md'
                            : 'bg-[#103846] border-sky-300 text-sky-100 shadow-md'
                          : 'bg-[#3b3126]/92 border-[#7b6750] text-[#c7b394]'
                      }`}
                    >
                      {zone.unlocked ? (
                        isHere ? (
                          <MapPin className="w-3.5 h-3.5 text-amber-200" />
                        ) : (
                          <Ship className="w-3 h-3 text-sky-200" />
                        )
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}

                      {/* Order numeral micro-badge */}
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#1a130b] border border-amber-400/70 text-[7px] font-mono font-bold text-amber-200 flex items-center justify-center">
                        {zone.order}
                      </span>
                    </div>

                    <span
                      className={`mt-0.5 px-1.5 py-[1px] rounded text-[8px] sm:text-[9px] font-bold whitespace-nowrap leading-tight shadow ${
                        isSelected
                          ? 'bg-[#1e140a] text-amber-200 border border-amber-400/80'
                          : zone.unlocked
                            ? 'bg-[#12262f]/90 text-teal-100 border border-teal-400/45'
                            : 'bg-[#2a2118]/85 text-[#e5d5ba]/90 border border-[#6e5a42]/60'
                      }`}
                    >
                      {zone.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* RIGHT: Selected Region Detail & Linh Chu Departure Card */}
            <div className="flex flex-col justify-between p-2.5 sm:p-3.5 bg-gradient-to-b from-[#1e1811] to-[#14100b] text-amber-50 overflow-y-auto">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-amber-400/85">
                      Khu Vực {selectedZone.order} / 7 · Hạ Giới
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-extrabold text-amber-100 leading-tight mt-0.5">
                      {selectedZone.name}
                    </h3>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 border ${
                      isCurrentZone
                        ? 'bg-teal-950/90 border-teal-400/70 text-teal-200'
                        : selectedZone.unlocked
                          ? 'bg-sky-950/90 border-sky-400/70 text-sky-200'
                          : 'bg-stone-900 border-stone-600 text-stone-300'
                    }`}
                  >
                    {isCurrentZone ? 'Tại Đây' : selectedZone.unlocked ? 'Đã Mở' : 'Khóa'}
                  </span>
                </div>

                {/* Realm Tier */}
                <div className="flex items-center justify-between px-2 py-1 rounded bg-[#292015] border border-amber-500/30 text-[10px]">
                  <span className="text-amber-200/75">Cảnh Giới:</span>
                  <span className="font-bold text-amber-200">{selectedZone.realmTier}</span>
                </div>

                {/* World Boss */}
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#241315] border border-rose-500/35 text-[10px]">
                  <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="text-rose-200/85 truncate">
                    Boss: <strong className="text-rose-100">{selectedZone.bossName}</strong>
                  </span>
                </div>

                {/* Description */}
                <p className="text-[10px] sm:text-[11px] leading-relaxed text-amber-100/85">
                  {selectedZone.description}
                </p>
              </div>

              {/* Action Footer */}
              <div className="pt-2 border-t border-amber-500/25 mt-2">
                {isCurrentZone ? (
                  <div className="w-full py-2 px-3 rounded-lg bg-teal-950/75 border border-teal-400/50 text-center text-[11px] font-bold text-teal-200">
                    Đạo hữu đang ở {selectedZone.name}
                  </div>
                ) : canDepart ? (
                  <button
                    type="button"
                    data-testid="btn-depart-linh-chu"
                    onClick={() => onDepartZone(selectedZone.id as PlayableZoneId)}
                    className="touch-btn w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-r from-teal-500 via-cyan-400 to-amber-300 text-[#071822] font-display text-xs sm:text-sm font-extrabold shadow-lg active:scale-96"
                  >
                    <Ship className="w-4 h-4 shrink-0" />
                    <span>Lên Linh Chu Khởi Hành</span>
                  </button>
                ) : (
                  <div className="w-full py-2 px-2.5 rounded-lg bg-[#241c14] border border-amber-500/35 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-amber-300">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedZone.requirementText}</span>
                    </div>
                    <div className="text-[9px] text-amber-200/65 mt-0.5">
                      Cần tu luyện đột phá để mở hải trình Linh Chu
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* TAB TIÊN GIỚI: Starry Cosmic Sky, Cloud Sea & Floating Tiên Đảo (Sealed) */
          <div
            data-testid="immortal-realm-view"
            className="relative flex-1 min-h-0 overflow-hidden bg-gradient-to-b from-[#070b1e] via-[#101a3c] to-[#1a2b56]"
          >
            {/* Starry Sky + Celestial Cloud Sea + Floating Islands SVG */}
            <svg
              viewBox="0 0 100 54"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="celestialGlow" cx="54%" cy="46%" r="48%">
                  <stop offset="0%" stopColor="#fde047" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#070b1e" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect x="0" y="0" width="100" height="54" fill="url(#celestialGlow)" />

              {/* Crisp Pixel Starfield */}
              {[
                [7, 8], [14, 15], [22, 6], [28, 22], [35, 9], [44, 14], [52, 6],
                [61, 11], [68, 7], [79, 13], [88, 8], [93, 18], [12, 34], [25, 42],
                [46, 38], [64, 41], [82, 39], [91, 33], [18, 24], [75, 22],
              ].map(([sx, sy], i) => (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={i % 3 === 0 ? 0.55 : 0.35}
                  fill={i % 4 === 0 ? '#fef08a' : '#e0f2fe'}
                  fillOpacity={0.85}
                />
              ))}

              {/* Drifting Celestial Cloud Sea Bands */}
              <path
                d="M-5,46 Q14,39 32,45 T68,43 T105,46 L105,56 L-5,56 Z"
                fill="#e0f2fe"
                fillOpacity="0.16"
              />
              <path
                d="M-5,50 Q22,44 45,49 T85,47 T105,50 L105,56 L-5,56 Z"
                fill="#bae6fd"
                fillOpacity="0.22"
              />

              {/* Starlight Bridges connecting Floating Tiên Đảo */}
              <polyline
                points="20,31 38,15 54,32 73,16 84,31"
                fill="none"
                stroke="#fde047"
                strokeWidth="0.45"
                strokeDasharray="1.8 1.5"
                strokeOpacity="0.55"
              />
            </svg>

            {/* Top Stamp */}
            <div className="pointer-events-none absolute top-2 left-3 px-2.5 py-0.5 rounded bg-[#0c1430]/85 border border-sky-400/50 text-[9px] sm:text-[10px] font-display font-bold text-sky-200 tracking-widest uppercase">
              CỬU TRÙNG TIÊN GIỚI · VẠN ĐẢO PHIÊU BỒNG
            </div>

            {/* 5 Floating Tiên Đảo */}
            {IMMORTAL_ISLANDS.map((island) => (
              <div
                key={island.id}
                style={{
                  left: `${island.mapX}%`,
                  top: `${island.mapY * 0.78}%`,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                {/* Floating Island Silhouette */}
                <div className="relative flex flex-col items-center">
                  <div
                    className={`rounded-full border px-2 py-1 flex items-center justify-center shadow-lg ${
                      island.size === 'lg' ? 'w-14 h-7 sm:w-16 sm:h-8' : 'w-11 h-6 sm:w-13 sm:h-7'
                    }`}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(224,242,254,0.28) 0%, rgba(30,58,138,0.68) 100%)',
                      borderColor: island.accentColor,
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" style={{ color: island.accentColor }} />
                  </div>
                  {/* Island tapering stone underside */}
                  <div
                    className="w-5 h-2 -mt-0.5 opacity-75"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      backgroundColor: '#334155',
                    }}
                  />
                </div>
                <div className="mt-0.5 px-1.5 py-[1px] rounded bg-[#080f26]/88 border border-sky-300/40 text-center">
                  <div className="text-[8px] sm:text-[9.5px] font-bold text-amber-100 whitespace-nowrap leading-tight">
                    {island.name}
                  </div>
                  <div className="text-[7px] text-sky-300/85 whitespace-nowrap leading-tight">
                    {island.subtitle}
                  </div>
                </div>
              </div>
            ))}

            {/* Sealed Ascension Notice Banner */}
            <div className="absolute inset-x-0 bottom-2.5 sm:bottom-4 flex justify-center px-3">
              <div
                data-testid="immortal-realm-lock-banner"
                className="flex items-center gap-2.5 px-3.5 sm:px-5 py-2 rounded-xl bg-[#090e24]/92 border-2 border-amber-400/75 shadow-xl max-w-[560px]"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/20 border border-amber-300/70 text-amber-300 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[11px] sm:text-xs font-extrabold text-amber-200 tracking-wide uppercase">
                    Tiên Giới Chưa Mở · Phong Ấn Thiên Đạo
                  </div>
                  <p className="text-[10px] sm:text-xs text-sky-100/95 leading-snug">
                    Cần đột phá Đại Thừa tại Đăng Tiên Đài để Phi Thăng Tiên Giới
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
