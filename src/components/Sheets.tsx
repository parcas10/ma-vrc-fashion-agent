import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sparkles, QrCode, ShoppingBag, Trash2, ShieldCheck, Send } from 'lucide-react';
import { type Channel, type CuratedLook, type GarmentItem, GARMENTS } from '../data/catalog';
import { BodyTwin3D } from './BodyTwin3D';

export type SheetType = 'drape' | 'qr' | 'clothed' | 'bag' | 'chat' | null;

export interface ChatMessage {
  id: string;
  role: 'user' | 'ma';
  text: string;
}

interface SheetsProps {
  activeSheet: SheetType;
  onClose: () => void;
  channel: Channel;
  activeLook: CuratedLook;
  bagIds: string[];
  onToggleBag: (id: string, label: string) => void;
  onJumpToBody: () => void;
  messages: ChatMessage[];
  onSendChat: (text: string) => void;
}

export const Sheets: React.FC<SheetsProps> = ({
  activeSheet,
  onClose,
  channel,
  activeLook,
  bagIds,
  onToggleBag,
  onJumpToBody,
  messages,
  onSendChat,
}) => {
  const [qrStep, setQrStep] = useState<'scanning' | 'result'>('scanning');
  const [qrTargetIdx, setQrTargetIdx] = useState(0);
  const [scanState, setScanState] = useState<'ready' | 'capturing' | 'done'>('ready');
  const [chatDraft, setChatDraft] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);

  const qrCandidates = [GARMENTS[0], GARMENTS[3], GARMENTS[2]];
  const scannedGarment = qrCandidates[qrTargetIdx % qrCandidates.length];

  useEffect(() => {
    if (activeSheet === 'qr') {
      setQrStep('scanning');
      const timer = setTimeout(() => setQrStep('result'), 950);
      return () => clearTimeout(timer);
    }
    if (activeSheet === 'clothed') {
      setScanState('ready');
    }
    if (activeSheet === 'bag') {
      setCheckedOut(false);
    }
  }, [activeSheet, qrTargetIdx]);

  const lookPieces = activeLook.pieceIds
    .map((id) => GARMENTS.find((g) => g.id === id))
    .filter((g): g is GarmentItem => Boolean(g));

  const bagItems = bagIds
    .map((id) => GARMENTS.find((g) => g.id === id))
    .filter((g): g is GarmentItem => Boolean(g));
  const bagTotal = bagItems.reduce((sum, g) => sum + g.priceNum, 0);

  return (
    <AnimatePresence>
      {activeSheet && (
        <motion.div
          key="sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="absolute inset-0 z-40 bg-black/60 backdrop-blur-md flex items-end"
        >
          <motion.div
            key={activeSheet}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[86%] rounded-t-[36px] liquid-glass-deep text-[#FAF7F2] p-5 pb-8 overflow-y-auto no-scrollbar space-y-4"
          >
            <div className="w-11 h-1 rounded-full bg-white/25 mx-auto" />

            {/* 1. GARMENT DRAPE & INDIVIDUAL PIECES SHEET */}
            {activeSheet === 'drape' && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8A6E] font-semibold">
                      VRC Ground Truth · Fabric Ease Breakdown
                    </p>
                    <h3 className="font-couture text-2xl mt-0.5">{activeLook.title}</h3>
                  </div>
                  <button onClick={onClose} className="btn-glass w-8 h-8 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-white/80 leading-relaxed">{activeLook.proactive}</p>

                <div className="space-y-3">
                  {lookPieces.map((piece) => {
                    const inBag = bagIds.includes(piece.id);
                    return (
                      <div key={piece.id} className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#F3D9B1] font-semibold">
                              {piece.brand} · {piece.price}
                            </div>
                            <div className="font-couture text-lg text-white leading-tight">{piece.name}</div>
                            <div className="text-[11px] text-white/65 mt-0.5">{piece.fabric}</div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#38D39F]/18 border border-[#38D39F]/35 text-[#66E5B9] text-[11px] font-semibold tabular shrink-0">
                            適合 {piece.match}%
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {piece.ease.map((e) => (
                            <div key={e.zone} className="px-2.5 py-2 rounded-xl bg-black/35 border border-white/10">
                              <div className="text-[10px] text-white/55">{e.zone}</div>
                              <div
                                className={`text-[11px] font-semibold mt-0.5 ${
                                  e.status === 'jade'
                                    ? 'text-[#38D39F]'
                                    : e.status === 'gold'
                                    ? 'text-[#F3D9B1]'
                                    : 'text-[#FF8A6E]'
                                }`}
                              >
                                {e.feel}
                              </div>
                            </div>
                          ))}
                        </div>

                        <button
                          onClick={() => onToggleBag(piece.id, `${piece.brand} ${piece.size}`)}
                          className={`w-full py-2.5 rounded-full text-xs font-semibold ${
                            inBag ? 'btn-jade' : 'btn-porcelain'
                          }`}
                        >
                          {inBag
                            ? channel === 'store'
                              ? '✓ Held in Fitting Room 2'
                              : '✓ In Verified Bag'
                            : channel === 'store'
                            ? `Hold ${piece.size} in Booth 2`
                            : `Add ${piece.size} to Bag`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* 2. LIVE GARMENT QR SCANNER SHEET */}
            {activeSheet === 'qr' && (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#FF8A6E]" />
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF8A6E]">
                      Garment Tag Whisper
                    </span>
                  </div>
                  <button onClick={onClose} className="btn-glass w-8 h-8 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {qrStep === 'scanning' ? (
                  <div className="relative rounded-3xl bg-black h-60 overflow-hidden flex items-center justify-center border border-white/15">
                    <div className="absolute inset-x-8 top-0 beam" />
                    <div className="w-44 h-44 border border-[#E85D3F]/55 rounded-2xl flex flex-col items-center justify-center gap-1.5">
                      <span className="font-couture text-2xl text-[#F3D9B1]">間</span>
                      <span className="text-[11px] text-white/75">Reading garment QR & UAP fit…</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#38D39F] font-semibold">
                          Instant Fit Whisper · 適合 {scannedGarment.match}%
                        </p>
                        <h3 className="font-couture text-2xl mt-0.5">{scannedGarment.name}</h3>
                        <p className="text-xs text-white/65">
                          {scannedGarment.brand} · {scannedGarment.price}
                        </p>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-full btn-lacquer text-xs font-semibold shrink-0">
                        Take {scannedGarment.size}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/12 space-y-2">
                      <p className="text-xs text-white/90 leading-relaxed">{scannedGarment.fitDetail}</p>
                      <div className="text-[11px] text-[#F3D9B1]">
                        {channel === 'store' ? `📍 ${scannedGarment.stockStore}` : `📦 ${scannedGarment.stockEc}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onToggleBag(scannedGarment.id, `${scannedGarment.brand} ${scannedGarment.size}`);
                          onClose();
                        }}
                        className="flex-1 py-3 rounded-full btn-porcelain text-xs font-semibold"
                      >
                        {bagIds.includes(scannedGarment.id)
                          ? '✓ Already Held'
                          : channel === 'store'
                          ? `Hold ${scannedGarment.size} in Booth 2`
                          : `Add ${scannedGarment.size} to Bag`}
                      </button>
                      <button
                        onClick={() => setQrTargetIdx((i) => i + 1)}
                        className="btn-glass px-4 py-3 rounded-full text-xs font-semibold"
                      >
                        Scan Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 3. REAL 3D WEBGL CLOTHED 1-SECOND SCAN SHEET (AP-LC + Jan '26 Inner Body Algo) */}
            {activeSheet === 'clothed' && (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8A6E] font-semibold">
                      VRC AP-LC · Jan ’26 Clothed Inner Body AI
                    </p>
                    <h3 className="font-couture text-2xl mt-0.5">1-Second Clothed 3D Scan</h3>
                  </div>
                  <button onClick={onClose} className="btn-glass w-8 h-8 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-white/75 leading-relaxed">
                  Stay in your everyday street clothes — zero undressing. Drag the 3D silhouette below or capture a live 1.0-second update directly into your private UAP Passport.
                </p>

                <div className="relative rounded-3xl overflow-hidden bg-[#070606] border border-white/14">
                  <BodyTwin3D
                    timeline={scanState === 'done' ? 1 : 0.35}
                    scanning={scanState === 'capturing'}
                    highlightZone={scanState === 'done' ? 'shoulders' : null}
                    height={230}
                  />
                  <div className="absolute bottom-3 inset-x-0 text-center pointer-events-none">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                        scanState === 'done'
                          ? 'bg-[#38D39F]/20 text-[#66E5B9] border border-[#38D39F]/40'
                          : 'bg-black/70 text-[#F3D9B1] border border-white/15'
                      }`}
                    >
                      {scanState === 'ready'
                        ? 'Drag to rotate 3D twin · Street clothes OK'
                        : scanState === 'capturing'
                        ? 'Volumetric 1.0s laser sweep active…'
                        : '✓ Synced to UAP (< 0.5 cm precision)'}
                    </span>
                  </div>
                </div>

                {scanState !== 'done' ? (
                  <button
                    disabled={scanState === 'capturing'}
                    onClick={() => {
                      setScanState('capturing');
                      setTimeout(() => setScanState('done'), 1200);
                    }}
                    className="w-full py-3.5 rounded-full btn-lacquer text-xs font-semibold disabled:opacity-70"
                  >
                    {scanState === 'capturing' ? 'Capturing in 1.0 second…' : 'Start 1.0s Clothed 3D Capture'}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onClose();
                      onJumpToBody();
                    }}
                    className="w-full py-3.5 rounded-full btn-porcelain text-xs font-semibold"
                  >
                    Open Interactive 3D Body Story
                  </button>
                )}
              </>
            )}

            {/* 4. REAL DYNAMIC FITTING ROOM / SHOPPING BAG SHEET */}
            {activeSheet === 'bag' && (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#38D39F] font-semibold">
                      {channel === 'store' ? 'Fitting Room 2 · Anonymous UAP Hold' : 'Zero-Return Verified Bag'}
                    </p>
                    <h3 className="font-couture text-2xl mt-0.5">
                      {channel === 'store' ? 'Waiting in Booth 2' : 'Ready for Checkout'} ({bagItems.length})
                    </h3>
                  </div>
                  <button onClick={onClose} className="btn-glass w-8 h-8 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {bagItems.length === 0 ? (
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 text-center space-y-2">
                    <ShoppingBag className="w-6 h-6 mx-auto text-white/40" />
                    <p className="text-xs text-white/70">No pieces held yet. Hold any curated look, trouser, or scanned tag.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {bagItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-white/[0.06] border border-white/12 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#F3D9B1] font-semibold">
                            {item.brand} · {item.size}
                          </div>
                          <div className="font-couture text-base text-white truncate">{item.name}</div>
                          <div className="text-[11px] text-[#38D39F] tabular">
                            適合 {item.match}% · {item.price}
                          </div>
                        </div>
                        <button
                          onClick={() => onToggleBag(item.id, item.name)}
                          className="btn-glass w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-[#FF8A6E] shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    <div className="rounded-2xl bg-[#38D39F]/12 border border-[#38D39F]/30 p-3.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-[#66E5B9]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{channel === 'store' ? 'Atelier Code: MA-402' : 'Total (Free Express Tokyo)'}</span>
                      </div>
                      <span className="font-semibold text-white tabular">¥{bagTotal.toLocaleString()}</span>
                    </div>

                    <button
                      onClick={() => setCheckedOut(true)}
                      className={`w-full py-3.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 ${
                        checkedOut ? 'btn-jade' : 'btn-porcelain'
                      }`}
                    >
                      {checkedOut ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>
                            {channel === 'store'
                              ? 'Confirmed — Ten’in notified for Booth 2'
                              : 'Order Confirmed · Arrives Tomorrow AM'}
                          </span>
                        </>
                      ) : channel === 'store' ? (
                        'Confirm Anonymous Hold (Code MA-402)'
                      ) : (
                        'Complete Verified-Fit Checkout'
                      )}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* 5. FULL AGENTIC CONCIERGE CONVERSATION SHEET */}
            {activeSheet === 'chat' && (
              <>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF8A6E]" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8A6E] font-semibold">
                        Proactive Concierge Thread
                      </p>
                      <h3 className="font-couture text-xl">MA · 間</h3>
                    </div>
                  </div>
                  <button onClick={onClose} className="btn-glass w-8 h-8 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto no-scrollbar pr-0.5">
                  {messages.map((m) => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-[#FAF7F2] text-[#141311] rounded-br-sm font-medium'
                            : 'bg-white/[0.08] border border-white/12 text-white/95 rounded-bl-sm'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Hold the Ginza espresso coat for tonight',
                    'Find charcoal trousers with zero hemming',
                    'Show my 3D posture shift from SCANBE',
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => onSendChat(q)}
                      className="px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/14 text-[11px] text-[#F3D9B1] hover:bg-white/[0.14] transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatDraft.trim()) return;
                    onSendChat(chatDraft.trim());
                    setChatDraft('');
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder="Ask MA to style, translate size, or hold…"
                    className="flex-1 bg-white/[0.07] border border-white/15 rounded-full px-4 py-2.5 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#E85D3F]"
                  />
                  <button type="submit" className="btn-lacquer w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
