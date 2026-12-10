import { useState, useRef } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import {
  ScanLine,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Search,
  MapPin,
  Sparkles,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import {
  type AppMode,
  type Category,
  type Channel,
  CURATED_LOOKS,
  DISCOVER_SPOTS,
  GARMENTS,
  INITIAL_UAP_PERMISSIONS,
} from './data/catalog';
import { BodyTwin3D } from './components/BodyTwin3D';
import { AgentOrb3D } from './components/AgentOrb3D';
import { type ChatMessage, Sheets, type SheetType } from './components/Sheets';

const CATEGORIES: Category[] = ['All', 'Trousers', 'Blazers', 'Coats', 'Denim'];

export default function App() {
  const [channel, setChannel] = useState<Channel>('store');
  const [mode, setMode] = useState<AppMode>('style');
  const [lookIdx, setLookIdx] = useState(0);
  const [physicsVal, setPhysicsVal] = useState(68);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const [discoverIdx, setDiscoverIdx] = useState(0);
  const [discoverDepth, setDiscoverDepth] = useState(1);
  const [savedSpots, setSavedSpots] = useState<string[]>([]);
  const [bodyTimeline, setBodyTimeline] = useState(1); // 0 = Oct SCANBE, 1 = Dec AP-LC
  const [bodyZone, setBodyZone] = useState<'shoulders' | 'waist' | 'inseam' | null>('shoulders');
  const [uapPerms, setUapPerms] = useState(INITIAL_UAP_PERMISSIONS);

  const [bagIds, setBagIds] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<SheetType>(null);
  const [showCeoLens, setShowCeoLens] = useState(true);
  const [refBrand, setRefBrand] = useState<'UNIQLO M' | 'ZARA S' | 'AURALEE 1'>('AURALEE 1');
  const [perspective, setPerspective] = useState<'customer' | 'staff'>('customer');

  // Voice & Dynamic Island Agent state
  const [listening, setListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [dockInput, setDockInput] = useState('');
  const [whisperOverride, setWhisperOverride] = useState<string | null>(null);
  const [islandText, setIslandText] = useState<string | null>(null);
  const [islandDone, setIslandDone] = useState(false);
  const islandTimerRef = useRef<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'ma',
      text: 'Morning Mika. It drops to 9°C for your Ginza gallery dinner tonight, and your December scan puts you between S and M at the shoulder. I quietly recalibrated your structured blazer fit across 12 partner brands.',
    },
  ]);

  const activeLook = CURATED_LOOKS[lookIdx];
  const activeSpot = DISCOVER_SPOTS[discoverIdx];

  const runDynamicAgent = (steps: string[], finalWhisper?: string) => {
    if (islandTimerRef.current) window.clearTimeout(islandTimerRef.current);
    setIslandDone(false);

    let i = 0;
    const tick = () => {
      setIslandText(steps[i]);
      if (i < steps.length - 1) {
        i += 1;
        islandTimerRef.current = window.setTimeout(tick, 580);
      } else {
        setIslandDone(true);
        if (finalWhisper) setWhisperOverride(finalWhisper);
        islandTimerRef.current = window.setTimeout(() => {
          setIslandText(null);
          setIslandDone(false);
        }, 2800);
      }
    };
    tick();
  };

  const toggleBagItem = (id: string, label: string) => {
    setBagIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        runDynamicAgent([`Removed ${label}`]);
        return prev.filter((x) => x !== id);
      }
      runDynamicAgent(
        [
          'Reading private UAP Passport…',
          channel === 'store' ? `Holding ${label}…` : `Locking ${label}…`,
          channel === 'store' ? 'Ready · Booth 2 (MA-402)' : 'Verified Fit in Bag',
        ],
        channel === 'store'
          ? `Held ${label} anonymously in Fitting Room 2 under code MA-402.`
          : `Added ${label} to bag with 98% Ground Truth fit confidence.`
      );
      return [...prev, id];
    });
  };

  const holdEntireLook = () => {
    const allHeld = activeLook.pieceIds.every((id) => bagIds.includes(id));
    if (allHeld) {
      setBagIds((prev) => prev.filter((id) => !activeLook.pieceIds.includes(id)));
      runDynamicAgent(['Released look hold']);
      return;
    }
    setBagIds((prev) => Array.from(new Set([...prev, ...activeLook.pieceIds])));
    runDynamicAgent(
      [
        'Reading private UAP Passport…',
        channel === 'store' ? `Holding ${activeLook.sizeSummary}…` : `Verifying ${activeLook.sizeSummary}…`,
        channel === 'store' ? 'Ready · Booth 2 (MA-402)' : 'Verified Look in Bag',
      ],
      channel === 'store'
        ? `Held ${activeLook.title} (${activeLook.sizeSummary}) anonymously in Booth 2 under code MA-402.`
        : `Locked ${activeLook.title} (${activeLook.sizeSummary}). Express Tokyo delivery arrives tomorrow AM.`
    );
  };

  const handleAgentQuery = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const q = text.toLowerCase();
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };

    let reply = '';
    if (q.includes('coat') || q.includes('ginza') || q.includes('dinner')) {
      setMode('style');
      setLookIdx(1);
      if (!bagIds.includes('aton-coat')) setBagIds((p) => [...p, 'aton-coat']);
      reply =
        'Done. I switched to the ATON Cashmere-Wool Coat (Size 02) and held the last piece at Ginza Six 3F under code MA-402 until 18:30. Hits 4 cm below the knee cleanly.';
      runDynamicAgent(['Checking Ginza Six 3F…', 'Verifying Size 02 drape…', 'Held · Code MA-402'], reply);
    } else if (q.includes('trouser') || q.includes('hem') || q.includes('find') || q.includes('denim')) {
      setMode('find');
      setCategory(q.includes('denim') ? 'Denim' : 'Trousers');
      setSearchQuery('');
      reply =
        'Filtered to your exact 72.0 cm inseam matches with zero hemming needed: Auralee Size 1 (99%) translates directly to Studio Nicholson Size 0 (96%).';
      runDynamicAgent(['Translating 72.1cm inseam…', 'Zero-hem matches ready'], reply);
    } else if (q.includes('posture') || q.includes('scanbe') || q.includes('3d') || q.includes('body')) {
      setMode('body');
      setBodyZone('shoulders');
      setBodyTimeline(1);
      reply =
        'Opened your interactive 3D UAP Body Twin. Drag to rotate or scrub Oct 18 (SCANBE base) → Dec 5 (Aoyama AP-LC) to compare the two scans.';
      runDynamicAgent(['Loading 3D UAP Twin…', 'Posture shift loaded'], reply);
    } else if (q.includes('discover') || q.includes('walk') || q.includes('aoyama')) {
      setMode('discover');
      reply = 'Switched to Quiet Discovery: 3 Tokyo spots within walking distance, zero spoilers.';
      runDynamicAgent(['Scanning quiet Aoyama cues…', '3 spots ready nearby'], reply);
    } else {
      setMode('style');
      reply =
        'Checked against your clothed 1s UAP scan: Size M in structured blazers and Size 1 (72 cm inseam) in wide trousers give you the cleanest drape.';
      runDynamicAgent(['Checking UAP Fit Passport…', 'Fit verified · 98% match'], reply);
    }

    setMessages((prev) => [...prev, userMsg, { id: `m-${Date.now() + 1}`, role: 'ma', text: reply }]);
  };

  const triggerVoice = () => {
    if (listening) return;
    setListening(true);
    setVoiceTranscript('Listening…');
    const sample =
      channel === 'store'
        ? 'Hold the Ginza espresso coat for tonight'
        : 'Find charcoal trousers with zero hemming';

    window.setTimeout(() => setVoiceTranscript(`“${sample}”`), 600);
    window.setTimeout(() => {
      setListening(false);
      setVoiceTranscript('');
      handleAgentQuery(sample);
    }, 1650);
  };

  const handleLookDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      setWhisperOverride(null);
      setLookIdx((i) => (i + 1) % CURATED_LOOKS.length);
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      setWhisperOverride(null);
      setLookIdx((i) => (i + CURATED_LOOKS.length - 1) % CURATED_LOOKS.length);
    }
  };

  const filteredGarments = GARMENTS.filter((g) => {
    const catOk = category === 'All' || g.category === category;
    const q = searchQuery.trim().toLowerCase();
    const qOk =
      !q ||
      g.brand.toLowerCase().includes(q) ||
      g.name.toLowerCase().includes(q) ||
      g.fitDetail.toLowerCase().includes(q) ||
      g.fabric.toLowerCase().includes(q);
    return catOk && qOk;
  });
  // Surface the honest "skip" card near the top, where it is seen.
  const skipIdx = filteredGarments.findIndex((g) => g.skip);
  if (skipIdx > 2) filteredGarments.splice(2, 0, ...filteredGarments.splice(skipIdx, 1));

  const lookHeld = activeLook.pieceIds.every((id) => bagIds.includes(id));
  const physicsOpacity = Math.max(0, (physicsVal - 15) / 85);

  const ceoLensCopy: Record<AppMode, { title: string; stack: string; edge: string }> = {
    style: {
      title: 'Full-Bleed Editorial + Diegetic Fit Physics',
      stack: 'Zara/SSENSE gesture-swipe canvas + Leica Look↔Fit Physics scrubber + VRC Dec ’25 2D GenAI VTO.',
      edge: 'A try-on image built on a measured body, so the size advice and the picture agree.',
    },
    find: {
      title: 'Precision Find (Zero Restyling)',
      stack: 'Live search/filter + UAP Cross-Brand Size Translation (Auralee 1 → Studio Nicholson 0).',
      edge: 'Replaces typed-in height and weight with a one-second clothed scan, and tells the shopper which pieces to skip.',
    },
    discover: {
      title: 'Quiet Tokyo Discovery (OMO Foot Traffic)',
      stack: 'Interactive neighborhood cues + adjustable Quietness Dial + UAP invisible fit filter.',
      edge: 'Drives high-intent foot traffic across Tokyo select shops & malls without spoiling self-guided discovery.',
    },
    body: {
      title: 'Real Three.js 3D Body Twin + UAP Flywheel',
      stack: 'WebGL rotatable 3D silhouette + Oct→Dec Time-Series morph (Wacoal SCANBE base × Aoyama AP-LC) + per-brand UAP privacy toggles.',
      edge: 'Turns VRC’s patented user-sovereign UAP & 5-axis tracking into a celebratory Runna-style habit loop.',
    },
  };

  const shoulderCm = (38.1 + bodyTimeline * 1.1).toFixed(1);
  const posturePct = Math.round(bodyTimeline * 14);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-6xl flex items-center justify-center gap-8">
        {/* LEFT STUDIO DEMO SHORTCUTS (Desktop Outside Device) */}
        <div className="hidden xl:flex flex-col gap-3 w-56 shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-couture text-3xl text-[#FAF7F2]">MA</span>
              <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#F57355] to-[#C83E22] text-white flex items-center justify-center font-couture text-xs shadow-lg shadow-[#E85D3F]/30">
                間
              </span>
            </div>
            <p className="text-xs text-white/55 mt-1.5 leading-relaxed">
              React · TypeScript · Three.js WebGL 3D · Framer Motion · Smoked Apple Liquid Glass
            </p>
          </div>

          <div className="h-px bg-white/10" />
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">Live Interactive Views</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <button
              onClick={() => setMode('style')}
              className="text-left px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/90 transition"
            >
              01 · Swipeable Style & Fit Lens
            </button>
            <button
              onClick={() => setMode('find')}
              className="text-left px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/90 transition"
            >
              02 · Live Search & Size Translate
            </button>
            <button
              onClick={() => setMode('discover')}
              className="text-left px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/90 transition"
            >
              03 · Interactive Tokyo Discovery
            </button>
            <button
              onClick={() => setMode('body')}
              className="text-left px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/90 transition"
            >
              04 · Interactive 3D Body Twin
            </button>
            <button
              onClick={() => setActiveSheet('qr')}
              className="text-left px-3 py-2 rounded-xl bg-[#E85D3F]/15 hover:bg-[#E85D3F]/25 border border-[#E85D3F]/30 text-[#FFB5A4] transition"
            >
              ◎ Live Garment QR Scanner
            </button>
            <button
              onClick={() => setActiveSheet('clothed')}
              className="text-left px-3 py-2 rounded-xl bg-[#E85D3F]/15 hover:bg-[#E85D3F]/25 border border-[#E85D3F]/30 text-[#FFB5A4] transition"
            >
              ✦ 3D 1-Second Clothed Scan
            </button>
            <button
              onClick={() => setActiveSheet('bag')}
              className="text-left px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-[#66E5B9] transition"
            >
              ◈ Booth 2 / Verified Bag ({bagIds.length})
            </button>
          </div>

          <p className="text-[10px] leading-relaxed text-white/40 px-1">
            Concept prototype. Brands, prices, stock and measurements are illustrative.
          </p>
          <div className="pt-1 space-y-1.5">
            <button
              onClick={() => setPerspective((p) => (p === 'customer' ? 'staff' : 'customer'))}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold transition ${
                perspective === 'staff' ? 'btn-lacquer' : 'btn-glass text-[#F3D9B1]'
              }`}
            >
              {perspective === 'staff' ? '← Back to Customer App' : 'View Ten’in (Staff) Tablet'}
            </button>
            <button onClick={() => setShowCeoLens((s) => !s)} className="w-full py-2.5 rounded-xl btn-glass text-xs font-medium">
              {showCeoLens ? 'Hide strategy lens' : 'Show strategy lens'}
            </button>
          </div>
        </div>

        {/* ============================================================
            CENTER: NATIVE MOBILE APP (393 × 836)
            ============================================================ */}
        <div className="device-shell" id="device">
          {/* STORE ASSOCIATE (TEN'IN) CLIENTELING VIEW OVERLAY */}
          {perspective === 'staff' && (
            <div className="absolute inset-0 z-50 bg-[#11100E] text-[#FAF7F2] flex flex-col p-5 pt-14 space-y-4 overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#38D39F] font-semibold">
                    Ten’in Clienteling Co-Pilot · Floor 2
                  </p>
                  <h2 className="font-couture text-2xl mt-0.5">Fitting Room 2 · MA-402</h2>
                </div>
                <button
                  onClick={() => setPerspective('customer')}
                  className="btn-glass px-3 py-1.5 rounded-full text-[11px] font-semibold"
                >
                  Exit Staff
                </button>
              </div>

              <div className="rounded-2xl bg-[#38D39F]/14 border border-[#38D39F]/35 p-3.5 flex items-center gap-2.5 text-xs">
                <Shield className="w-4 h-4 text-[#38D39F] shrink-0" />
                <div>
                  <div className="font-semibold text-[#66E5B9]">UAP Privacy Active — Zero Raw cm Exposed</div>
                  <div className="text-[11px] text-white/75">Guest shared fit match only. Never displays body measurements.</div>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#F3D9B1] font-semibold">
                  Bring to Fitting Room 2 ({bagIds.length || 2} pieces)
                </p>
                {(bagIds.length ? GARMENTS.filter((g) => bagIds.includes(g.id)) : GARMENTS.slice(0, 2)).map((g) => (
                  <div key={g.id} className="liquid-glass rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#F3D9B1] font-semibold">{g.brand}</span>
                      <span className="px-2.5 py-0.5 rounded-full btn-lacquer text-[11px] font-semibold">Bring {g.size}</span>
                    </div>
                    <div className="font-couture text-lg text-white">{g.name}</div>
                    <div className="text-xs text-white/80">{g.fitDetail}</div>
                    <div className="text-[11px] text-[#38D39F]">📍 {g.stockStore}</div>
                  </div>
                ))}
              </div>

              <div className="liquid-glass rounded-2xl p-3.5 space-y-2">
                <div className="text-[10px] uppercase tracking-[0.16em] text-[#FF8A6E] font-semibold">
                  AI Omotenashi Upsell Cue (+18% AOV)
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Guest has a 19:30 Ginza dinner (9°C). Suggest trying the <strong>ATON Espresso Coat (Size 02)</strong> — 96% shoulder & midi hem match.
                </p>
              </div>
            </div>
          )}
          {/* FULL-BLEED BACKGROUND LAYER */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            {mode === 'style' && (
              <motion.div
                key={activeLook.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleLookDragEnd}
                initial={{ opacity: 0.4, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full cursor-grab active:cursor-grabbing"
              >
                <img
                  src={activeLook.image}
                  alt={activeLook.title}
                  draggable={false}
                  className="w-full h-full object-cover object-top select-none"
                  style={{ filter: `brightness(${1 - physicsOpacity * 0.14})` }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(10,9,9,0.55) 0%, rgba(10,9,9,0.0) 24%, rgba(10,9,9,0.08) 46%, rgba(10,9,9,0.80) 70%, rgba(10,9,9,0.97) 100%)',
                  }}
                />

                {/* Interactive Diegetic Fit Pins (Tap to open Drape sheet!) */}
                <div className="absolute inset-0" style={{ opacity: physicsOpacity }}>
                  {activeLook.nodes.map((n) => (
                    <button
                      key={n.label}
                      type="button"
                      onClick={() => {
                        setBodyZone(n.zone);
                        setActiveSheet('drape');
                      }}
                      style={{
                        top: n.top,
                        left: n.left,
                        transform: `translate(-50%,-50%) scale(${0.86 + physicsOpacity * 0.14})`,
                      }}
                      className="absolute flex items-center gap-2 text-left transition-transform active:scale-95"
                    >
                      <span className="seam-beacon w-3 h-3 rounded-full bg-[#E85D3F] border-2 border-white shrink-0" />
                      <div className="liquid-glass px-2.5 py-1.5 rounded-2xl text-[11px] leading-tight whitespace-nowrap text-white">
                        <div className="font-semibold text-[#FAF7F2]">{n.label}</div>
                        <div className="text-[#F3D9B1] text-[10px]">{n.detail}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Tactile Glass Chevrons */}
                <button
                  type="button"
                  onClick={() => {
                    setWhisperOverride(null);
                    setLookIdx((i) => (i + CURATED_LOOKS.length - 1) % CURATED_LOOKS.length);
                  }}
                  aria-label="Previous look"
                  className="btn-glass absolute left-3 top-[38%] w-9 h-9 rounded-full flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWhisperOverride(null);
                    setLookIdx((i) => (i + 1) % CURATED_LOOKS.length);
                  }}
                  aria-label="Next look"
                  className="btn-glass absolute right-3 top-[38%] w-9 h-9 rounded-full flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {mode === 'discover' && (
              <div className="relative w-full h-full">
                <img src="images/boutique.jpg" alt="Omotesando Boutique" className="w-full h-full object-cover scale-105" />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(10,9,9,0.58) 0%, rgba(10,9,9,0.22) 32%, rgba(10,9,9,0.75) 60%, rgba(10,9,9,0.97) 100%)',
                  }}
                />
              </div>
            )}

            {mode === 'find' && (
              <div className="relative w-full h-full">
                <img
                  src="images/aoyama.jpg"
                  alt=""
                  className="w-full h-full object-cover object-top scale-105"
                  style={{ filter: 'blur(26px) brightness(0.28) saturate(1.2)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#12100E]/55 via-[#0E0D0C]/85 to-[#080707]" />
              </div>
            )}

            {mode === 'body' && (
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(460px 400px at 50% 18%, rgba(232, 93, 63, 0.24), transparent 64%), radial-gradient(360px 320px at 85% 42%, rgba(243, 217, 177, 0.12), transparent 60%), linear-gradient(180deg, #161311 0%, #090808 100%)',
                }}
              />
            )}
          </div>

          {/* TOP IOS STATUS BAR + DYNAMIC ISLAND + FLOATING LIQUID GLASS BAR */}
          <div className="absolute top-0 inset-x-0 z-30 pointer-events-none">
            <div className="h-12 px-7 flex items-center justify-between text-[12px] font-semibold text-white drop-shadow">
              <span className="tabular">10:30</span>
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-auto h-7 px-3 min-w-[106px] rounded-full bg-black border border-white/15 flex items-center justify-center gap-2 shadow-xl"
              >
                {islandText && (
                  <>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        islandDone
                          ? 'bg-[#38D39F] shadow-[0_0_8px_#38D39F]'
                          : 'bg-[#E85D3F] shadow-[0_0_8px_#E85D3F] animate-pulse'
                      }`}
                    />
                    <span className="text-[11px] font-medium text-[#FAF7F2] whitespace-nowrap">{islandText}</span>
                  </>
                )}
              </motion.div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span>5G</span>
                <span className="inline-block w-5 h-2.5 rounded-[3px] border border-white/90 p-[1px]">
                  <span className="block w-3.5 h-full bg-white rounded-[1px]" />
                </span>
              </div>
            </div>

            <div className="px-5 pt-1 flex items-center justify-between pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  setChannel((c) => (c === 'store' ? 'ec' : 'store'));
                  setWhisperOverride(null);
                }}
                className="liquid-glass px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs text-white active:scale-95 transition"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    channel === 'store'
                      ? 'bg-[#38D39F] shadow-[0_0_8px_#38D39F]'
                      : 'bg-[#E85D3F] shadow-[0_0_8px_#E85D3F]'
                  }`}
                />
                <span className="font-medium tracking-wide">{channel === 'store' ? 'Aoyama · In-Store' : 'At Home · EC'}</span>
                <span className="text-white/55 text-[10px]">⇄</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSheet('clothed')}
                  className="liquid-glass px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#F3D9B1] active:scale-95 transition flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E85D3F] shadow-[0_0_8px_#E85D3F]" />
                  <span>1s Scan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSheet('bag')}
                  aria-label="Open Held Items / Bag"
                  className="liquid-glass relative w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-95 transition"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {bagIds.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E85D3F] text-white text-[10px] font-bold flex items-center justify-center shadow">
                      {bagIds.length}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ============================================================
              INTERACTIVE FOREGROUND STAGE (PER MODE)
              ============================================================ */}
          <div className="absolute inset-0 z-10 flex flex-col justify-end pb-[154px] pointer-events-none">
            <AnimatePresence mode="wait">
              {/* MODE 1: STYLE ME */}
              {mode === 'style' && (
                <motion.div
                  key="mode-style"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  className="px-5 space-y-2.5 pointer-events-auto"
                >
                  {/* Tap Whisper to open full Concierge Thread */}
                  <button
                    type="button"
                    onClick={() => setActiveSheet('chat')}
                    className="w-full text-left liquid-glass rounded-[20px] px-3.5 py-2 flex items-start gap-2.5 active:scale-[0.99] transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FF8A6E] mt-0.5 shrink-0" />
                    <p className="text-[12px] text-white leading-snug">{whisperOverride || activeLook.proactive}</p>
                  </button>

                  {/* Leica-Style Machined Fit Physics Scrubber */}
                  <div className="space-y-0.5 px-1">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]">
                      <span className="text-white/90 font-medium drop-shadow">Editorial Look</span>
                      <span className="text-[#FF8A6E] font-semibold drop-shadow tabular">Fit Physics · {physicsVal}%</span>
                    </div>
                    <div className="scrubber-track-wrap">
                      <div className="scrubber-ticks">
                        {Array.from({ length: 21 }).map((_, idx) => (
                          <span key={idx} />
                        ))}
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={physicsVal}
                        onChange={(e) => setPhysicsVal(Number(e.target.value))}
                        className="machined-range"
                        aria-label="Fit Physics Overlay"
                      />
                    </div>
                  </div>

                  {/* Couture Editorial Title + Look Dots */}
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#F3D9B1] font-semibold">
                        {activeLook.kicker}
                      </p>
                      <h1 className="font-couture text-[30px] leading-none text-white mt-1 drop-shadow">
                        {activeLook.title}
                      </h1>
                      <p className="text-xs text-white/95 mt-1.5 tabular">
                        {activeLook.sizeSummary} · <span className="text-[#38D39F] font-semibold">適合 {activeLook.match}%</span>
                      </p>
                    </div>
                    <div className="flex gap-1.5 pb-1.5">
                      {CURATED_LOOKS.map((l, i) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setWhisperOverride(null);
                            setLookIdx(i);
                          }}
                          aria-label={`View ${l.title}`}
                          className={`h-1.5 rounded-full transition-all ${
                            i === lookIdx ? 'w-6 bg-[#E85D3F] shadow-[0_0_10px_#E85D3F]' : 'w-1.5 bg-white/35'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Tactile Carved Porcelain CTA + Liquid Glass Drape Button */}
                  <div className="flex items-center gap-2.5 pt-0.5">
                    <button
                      type="button"
                      onClick={holdEntireLook}
                      className={`flex-1 py-3.5 rounded-full text-xs font-semibold tracking-wide ${
                        lookHeld ? 'btn-jade' : 'btn-porcelain'
                      }`}
                    >
                      {lookHeld
                        ? channel === 'store'
                          ? '✓ Held · Code MA-402'
                          : '✓ In Verified Bag'
                        : channel === 'store'
                        ? activeLook.storeAction
                        : activeLook.ecAction}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSheet('drape')}
                      className="btn-glass px-5 py-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Drape</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* MODE 2: FIND IT (100% REAL SEARCH + FILTER + CROSS-BRAND TRANSLATION) */}
              {mode === 'find' && (
                <motion.div
                  key="mode-find"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.28 }}
                  className="px-5 pt-28 h-full flex flex-col justify-end space-y-2.5 pointer-events-auto"
                >
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8A6E] font-semibold">
                      No Restyling · Cross-Brand UAP Precision
                    </p>
                    <h2 className="font-couture text-[26px] leading-tight text-white mt-0.5">
                      Exact fit across Japanese brands.
                    </h2>
                  </div>

                  {/* Real Live Search Input */}
                  <div className="liquid-glass rounded-full px-3.5 py-2 flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-white/60 shrink-0" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search brand, wool, denim, zero hem…"
                      className="w-full bg-transparent text-xs text-white placeholder:text-white/55 focus:outline-none"
                    />
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                          category === c ? 'btn-porcelain' : 'btn-glass text-white/80'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  {/* Interactive Brand-to-Brand Size Translator */}
                  <div className="flex items-center justify-between gap-2 text-[11px] px-1">
                    <span className="text-white/65 shrink-0">Translate from:</span>
                    <div className="flex gap-1">
                      {(['UNIQLO M', 'ZARA S', 'AURALEE 1'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setRefBrand(b)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
                            refBrand === b ? 'btn-lacquer' : 'bg-white/10 text-white/75 hover:text-white'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filtered Garments List */}
                  <div className="space-y-2.5 overflow-y-auto no-scrollbar max-h-[315px] pr-0.5">
                    {filteredGarments.map((item) => {
                      const held = bagIds.includes(item.id);
                      if (item.skip) {
                        return (
                          <div
                            key={item.id}
                            data-skip-card
                            className="rounded-[24px] p-3.5 space-y-1.5 border border-dashed border-[#FF8A6E]/45 bg-[#E85D3F]/[0.08]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[10px] uppercase tracking-[0.15em] text-white/55 font-semibold">
                                  {item.brand}
                                </div>
                                <div className="font-couture text-[17px] text-white/70 leading-snug line-through decoration-[#FF8A6E]/70">
                                  {item.name}
                                </div>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#E85D3F]/20 border border-[#FF8A6E]/45 text-[#FFB5A4] text-[11px] font-semibold shrink-0">
                                Skip
                              </span>
                            </div>
                            <div className="text-xs text-white/85">{item.translatedFrom}</div>
                            <div className="pt-2 border-t border-white/12 text-[11px] text-[#FFB5A4]">{item.skip}</div>
                          </div>
                        );
                      }
                      return (
                        <div key={item.id} className="liquid-glass rounded-[24px] p-3.5 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] uppercase tracking-[0.15em] text-[#F3D9B1] font-semibold">
                                {item.brand}
                              </div>
                              <div className="font-couture text-[17px] text-white leading-snug">{item.name}</div>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#38D39F]/18 border border-[#38D39F]/35 text-[#66E5B9] text-[11px] font-semibold tabular shrink-0">
                              適合 {item.match}%
                            </span>
                          </div>
                          <div className="text-xs text-white/95">
                            <strong>{item.size}</strong> · Translated from {refBrand} via UAP
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-white/12">
                            <span className="text-[11px] text-white/75 truncate pr-2">
                              {channel === 'store' ? `📍 ${item.stockStore.split('(')[0]}` : `📦 ${item.stockEc}`} ·{' '}
                              <strong className="text-white tabular">{item.price}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleBagItem(item.id, `${item.brand} ${item.size}`)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 ${
                                held ? 'btn-jade' : 'btn-porcelain'
                              }`}
                            >
                              {held ? '✓ Held' : channel === 'store' ? 'Hold Size' : 'Buy Size'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* MODE 3: DISCOVER (INTERACTIVE SPATIAL PINS + QUIETNESS DIAL) */}
              {mode === 'discover' && (
                <motion.div
                  key="mode-discover"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.28 }}
                  className="px-5 space-y-3 pointer-events-auto"
                >
                  {/* Interactive Minimalist Tokyo Spatial Map Pins */}
                  <div className="liquid-glass rounded-[24px] p-3 relative h-32 overflow-hidden">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-white/60 flex items-center justify-between">
                      <span>Aoyama · Omotesando · Ginza</span>
                      <span className="text-[#F3D9B1]">Tap a spot</span>
                    </div>
                    {DISCOVER_SPOTS.map((spot, idx) => {
                      const active = idx === discoverIdx;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setDiscoverIdx(idx)}
                          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5"
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full border-2 border-white transition-all ${
                              active ? 'bg-[#E85D3F] seam-beacon scale-110' : 'bg-white/50'
                            }`}
                          />
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                              active ? 'bg-[#FAF7F2] text-[#141311]' : 'bg-black/75 text-white/80'
                            }`}
                          >
                            {spot.walkMins}m
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <span className="liquid-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.16em] text-[#FF8A6E] font-semibold">
                      <MapPin className="w-3 h-3" />
                      {activeSpot.area}
                    </span>
                    <h2 className="font-couture text-[28px] leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                      Hints without spoiling the hunt.
                    </h2>
                  </div>

                  <div className="liquid-glass rounded-[28px] p-4 space-y-3">
                    <p className="font-couture text-[19px] leading-snug text-[#FAF7F2]">
                      “{discoverDepth === 0 ? activeSpot.whisper : discoverDepth === 1 ? activeSpot.lightCue : activeSpot.openMap}”
                    </p>

                    <div className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-white/80">Quietness dial</span>
                        <span className="text-[#FF8A6E] font-semibold">
                          {['Whisper', 'Light Cue', 'Open Map'][discoverDepth]}
                        </span>
                      </div>
                      <div className="scrubber-track-wrap">
                        <div className="scrubber-ticks">
                          {Array.from({ length: 13 }).map((_, idx) => (
                            <span key={idx} />
                          ))}
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={2}
                          step={1}
                          value={discoverDepth}
                          onChange={(e) => setDiscoverDepth(Number(e.target.value))}
                          className="machined-range"
                          aria-label="Quietness Dial"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const exists = savedSpots.includes(activeSpot.id);
                        setSavedSpots((p) => (exists ? p.filter((x) => x !== activeSpot.id) : [...p, activeSpot.id]));
                        runDynamicAgent([
                          exists ? 'Removed from walk list' : `Saved ${activeSpot.store} · Zero spoilers`,
                        ]);
                      }}
                      className={`w-full py-3 rounded-full text-xs font-semibold ${
                        savedSpots.includes(activeSpot.id) ? 'btn-jade' : 'btn-porcelain'
                      }`}
                    >
                      {savedSpots.includes(activeSpot.id) ? '✓ Saved for Walk · Zero Spoilers' : 'Keep in Mind · Zero Spoilers'}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* MODE 4: MY BODY (REAL THREE.JS 3D TWIN + OCT->DEC SCRUBBER + UAP SWITCHES) */}
              {mode === 'body' && (
                <motion.div
                  key="mode-body"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.28 }}
                  className="px-5 pt-24 h-full flex flex-col justify-end space-y-2.5 pointer-events-auto overflow-y-auto no-scrollbar"
                >
                  {/* Interactive 3D WebGL Digital Body Twin */}
                  <div className="liquid-glass rounded-[26px] p-3 relative overflow-hidden">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] px-1">
                      <span className="text-[#F3D9B1] font-semibold">Interactive 3D UAP Twin</span>
                      <span className="text-white/60">Drag to rotate</span>
                    </div>
                    <BodyTwin3D timeline={bodyTimeline} highlightZone={bodyZone} height={185} />
                    <div className="flex items-center justify-center gap-1.5 pt-1">
                      {(['shoulders', 'waist', 'inseam'] as const).map((z) => (
                        <button
                          key={z}
                          type="button"
                          onClick={() => setBodyZone(bodyZone === z ? null : z)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize transition ${
                            bodyZone === z ? 'btn-lacquer' : 'bg-white/10 text-white/80'
                          }`}
                        >
                          {z}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Oct -> Dec Time-Series Scrubber */}
                  <div className="liquid-glass rounded-[22px] px-3.5 py-2.5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] tabular">
                      <span className="text-white/75">Oct 18 · SCANBE</span>
                      <span className="text-[#38D39F] font-semibold">
                        Shoulder {shoulderCm} cm · Posture +{posturePct}%
                      </span>
                      <span className="text-[#F3D9B1] font-semibold">Dec 5</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={bodyTimeline}
                      onChange={(e) => setBodyTimeline(Number(e.target.value))}
                      className="machined-range"
                      aria-label="Oct to Dec Body Timeline"
                    />
                  </div>

                  {/* Working Per-Brand UAP Privacy Switches */}
                  <div className="liquid-glass rounded-[24px] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-white">
                        <Shield className="w-3.5 h-3.5 text-[#38D39F]" />
                        <span>UAP Brand Consent</span>
                      </div>
                      <span className="text-[10px] text-[#66E5B9]">Zero raw cm shared</span>
                    </div>
                    <div className="space-y-1.5">
                      {uapPerms.slice(0, 3).map((perm) => (
                        <div key={perm.id} className="flex items-center justify-between text-[11px]">
                          <div>
                            <div className="text-white/90 font-medium">{perm.brand}</div>
                            <div className="text-[10px] text-white/55">{perm.scope}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setUapPerms((prev) =>
                                prev.map((p) => (p.id === perm.id ? { ...p, enabled: !p.enabled } : p))
                              )
                            }
                            aria-label={`Toggle ${perm.brand}`}
                            className={`w-10 h-5 rounded-full p-0.5 transition-colors ${
                              perm.enabled ? 'bg-[#38D39F]' : 'bg-white/20'
                            }`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                                perm.enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ============================================================
              THUMB-ZONE LIQUID GLASS AGENT DOCK
              ============================================================ */}
          <div className="absolute bottom-0 inset-x-0 z-30 px-4 pb-5 pt-4 bg-gradient-to-t from-black/95 via-black/72 to-transparent space-y-2.5">
            {/* Shared layoutId Spring Segmented Mode Dial */}
            <div className="liquid-glass rounded-full p-1 flex items-center justify-between relative">
              {(
                [
                  ['style', 'Style me'],
                  ['find', 'Find it'],
                  ['discover', 'Discover'],
                  ['body', 'My Body'],
                ] as [AppMode, string][]
              ).map(([k, label]) => {
                const active = mode === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setMode(k);
                      setWhisperOverride(null);
                    }}
                    className={`relative flex-1 py-1.5 rounded-full text-[11px] font-semibold tracking-wide transition-colors ${
                      active ? 'text-[#121110]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dialActivePill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-white to-[#EFE8DC] shadow-md -z-10"
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Unified Liquid Glass Agent Composer + Three.js 3D Orb + QR Camera */}
            <div className="liquid-glass rounded-[32px] p-1.5 pl-2 flex items-center gap-2.5">
              <AgentOrb3D listening={listening} onClick={triggerVoice} />

              {!listening ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAgentQuery(dockInput);
                    setDockInput('');
                  }}
                  className="flex-1 min-w-0"
                >
                  <input
                    value={dockInput}
                    onChange={(e) => setDockInput(e.target.value)}
                    placeholder="Ask MA, or tap 3D orb to speak…"
                    className="w-full bg-transparent text-[13px] text-white placeholder:text-white/60 focus:outline-none"
                  />
                </form>
              ) : (
                <div className="flex-1 flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1 h-6 shrink-0">
                    <span className="vbar" />
                    <span className="vbar" />
                    <span className="vbar" />
                    <span className="vbar" />
                    <span className="vbar" />
                  </div>
                  <span className="text-xs text-[#F3D9B1] font-medium truncate">{voiceTranscript}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveSheet('qr')}
                aria-label="Scan Garment QR"
                className="btn-glass w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              >
                <ScanLine className="w-4 h-4" />
              </button>
            </div>

            <div className="w-32 h-1 rounded-full bg-white/35 mx-auto" />
          </div>

          {/* ALL 5 NATIVE FRAMER MOTION BOTTOM SHEETS */}
          <Sheets
            activeSheet={activeSheet}
            onClose={() => setActiveSheet(null)}
            channel={channel}
            activeLook={activeLook}
            bagIds={bagIds}
            onToggleBag={toggleBagItem}
            onJumpToBody={() => setMode('body')}
            messages={messages}
            onSendChat={handleAgentQuery}
          />
        </div>

        {/* RIGHT FLOATING VRC CEO STRATEGY LENS (Desktop Outside Device) */}
        {showCeoLens && (
          <aside className="hidden lg:block w-80 shrink-0">
            <div className="rounded-[28px] liquid-glass-deep p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8A6E] font-semibold">
                    Strategy lens
                  </p>
                  <h2 className="font-couture text-lg text-[#FAF7F2]">Real 3D Stack × Business Moat</h2>
                </div>
                <button onClick={() => setShowCeoLens(false)} className="text-xs text-white/50 hover:text-white">
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="px-3 py-1.5 rounded-xl bg-white/10 text-[#F3D9B1] font-semibold">
                  {ceoLensCopy[mode].title}
                </div>
                <p className="text-white/85 leading-relaxed">{ceoLensCopy[mode].stack}</p>
                <div className="p-3 rounded-xl bg-[#E85D3F]/15 border border-[#E85D3F]/30 text-white/95 leading-relaxed">
                  <strong className="text-[#FF8A6E]">Why it matters:</strong> {ceoLensCopy[mode].edge}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <div className="text-[#F3D9B1] font-medium">AP-LC + Clothed</div>
                  <div className="text-white/60">1s scan · Jan ’26</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <div className="text-[#F3D9B1] font-medium">UAP Passport</div>
                  <div className="text-white/60">SCANBE × Apparel</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <div className="text-[#F3D9B1] font-medium">Dec ’25 2D VTO</div>
                  <div className="text-white/60">Zero 3D CAD wait</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <div className="text-[#F3D9B1] font-medium">Pilot measures</div>
                  <div className="text-white/60 tabular">First-size fit · CVR</div>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
