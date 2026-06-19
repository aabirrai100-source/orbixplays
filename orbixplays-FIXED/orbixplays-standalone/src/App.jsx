import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from "react";
import {
  ShoppingCart, Menu, Search, User, ArrowRight, ArrowLeft, ChevronLeft, ChevronDown, Gamepad2,
  Flame, Swords, Ghost, Calendar, Clock, Wifi, Filter, ShieldCheck, Download, MonitorPlay, X,
  Map, Globe, Brain, Box, Puzzle, Trophy, HandMetal, Crosshair, Gamepad, Coffee, Users, Plus,
  Minus, Trash2, Facebook, Twitter, Instagram, Mail, MessageCircle, Send, Heart, CheckCircle2,
  CreditCard, Lock, Zap, Sparkles, Star
} from "lucide-react";
import GAMES from "./data/games.json";
import BUNDLES from "./data/bundles.json";

/* ORBIXPLAYS — RAWG.io cover art integration (lazy IntersectionObserver, fade-in, shimmer fallback). Add VITE_RAWG_KEY to .env to activate. */

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Orbitron:wght@600;700;800;900&display=swap');
.orbix, .orbix * { box-sizing: border-box; -webkit-font-smoothing: antialiased; }
.orbix {
  --bg: 240 40% 4%; --fg: 220 25% 94%;
  --primary: 217 91% 60%;        /* electric blue */
  --secondary: 262 83% 68%;      /* violet */
  --accent: 190 95% 55%;         /* cyan */
  --destructive: 350 90% 60%;
  --muted-fg: 230 15% 65%;
  --card: 240 28% 9%;
  --line: 225 60% 60%;
  font-family: 'Space Grotesk', system-ui, sans-serif;
  color: hsl(var(--fg)); background: hsl(var(--bg));
}
.font-display{font-family:'Orbitron',sans-serif;letter-spacing:.02em}
.text-fg{color:hsl(var(--fg))} .text-primary{color:hsl(var(--primary))} .text-secondary{color:hsl(var(--secondary))}
.text-accent{color:hsl(var(--accent))} .text-destructive{color:hsl(var(--destructive))} .text-muted{color:hsl(var(--muted-fg))}
.bg-card{background:hsl(var(--card))} .bg-card-60{background:hsl(var(--card)/.6)} .bg-card-40{background:hsl(var(--card)/.4)}
.bg-primary{background:hsl(var(--primary))} .bg-secondary{background:hsl(var(--secondary))} .bg-destructive{background:hsl(var(--destructive))}
.bg-primary-10{background:hsl(var(--primary)/.1)} .bg-primary-20{background:hsl(var(--primary)/.18)}
.border-c{border-color:hsl(var(--line)/.18)} .border-primary-40{border-color:hsl(var(--primary)/.4)} .border-primary-60{border-color:hsl(var(--primary)/.6)}
.ph::placeholder{color:hsl(var(--muted-fg))}
.neon-text{text-shadow:0 0 8px hsl(var(--primary)/.7),0 0 22px hsl(var(--secondary)/.5)}
.glass{background:hsl(var(--bg)/.6);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid hsl(var(--line)/.16)}

/* animated cosmic background */
.cosmic{position:fixed;inset:0;z-index:-50;overflow:hidden;background:radial-gradient(120% 80% at 50% -10%, #131a45 0%, #0a0c22 45%, #04050f 100%)}
.cosmic-grid{position:absolute;inset:-40% -10% -10%;background-image:linear-gradient(hsl(var(--line)/.22) 1px,transparent 1px),linear-gradient(90deg,hsl(var(--line)/.22) 1px,transparent 1px);background-size:54px 54px;mask-image:linear-gradient(to bottom, transparent, #000 18%, #000 70%, transparent);-webkit-mask-image:linear-gradient(to bottom, transparent, #000 18%, #000 70%, transparent);animation:gridpan 16s linear infinite}
.orb{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55;will-change:transform}
.orb1{width:46vmax;height:46vmax;left:-12vmax;top:-10vmax;background:radial-gradient(circle,hsl(var(--primary)/.9),transparent 65%);animation:drift1 22s ease-in-out infinite}
.orb2{width:40vmax;height:40vmax;right:-12vmax;top:20vmax;background:radial-gradient(circle,hsl(var(--secondary)/.85),transparent 65%);animation:drift2 26s ease-in-out infinite}
.orb3{width:30vmax;height:30vmax;left:30vmax;bottom:-14vmax;background:radial-gradient(circle,hsl(var(--accent)/.7),transparent 65%);animation:drift3 30s ease-in-out infinite}
@keyframes gridpan{to{background-position:0 54px}}
@keyframes drift1{0%,100%{transform:translate(0,0)}50%{transform:translate(8vmax,6vmax)}}
@keyframes drift2{0%,100%{transform:translate(0,0)}50%{transform:translate(-7vmax,4vmax)}}
@keyframes drift3{0%,100%{transform:translate(0,0)}50%{transform:translate(5vmax,-6vmax)}}

/* buttons */
.btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;border-radius:.6rem;font-weight:600;transition:transform .15s, box-shadow .25s, background .2s;cursor:pointer}
.btn:active{transform:scale(.96)}
.btn-grad{background:linear-gradient(90deg,hsl(var(--primary)),hsl(var(--secondary)));color:#fff}
.btn-grad:hover{box-shadow:0 0 26px hsl(var(--primary)/.6),0 0 40px hsl(var(--secondary)/.35)}
.btn-grad::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);transform:translateX(-160%) skewX(-18deg)}
.btn-grad:hover::after{animation:sheen .85s ease}
.btn-outline{background:transparent;border:1px solid hsl(var(--primary)/.5);color:hsl(var(--fg))}
.btn-outline:hover{background:hsl(var(--primary)/.12);box-shadow:0 0 20px hsl(var(--primary)/.35)}
.btn-ghost{background:transparent;color:hsl(var(--muted-fg))}.btn-ghost:hover{color:hsl(var(--fg))}
@keyframes sheen{to{transform:translateX(160%) skewX(-18deg)}}

/* card + misc */
.card-hover{transition:transform .3s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s}
.card-hover:hover{transform:translateY(-6px);border-color:hsl(var(--primary)/.5);box-shadow:0 18px 50px -16px hsl(var(--secondary)/.5)}
.card-sheen{position:absolute;top:0;left:0;height:100%;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);transform:translateX(-130%) skewX(-18deg);pointer-events:none}
.group:hover .card-sheen{animation:sheen 1s ease}
@keyframes pop{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
.pop{opacity:0;animation:pop .5s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes ping{75%,100%{transform:scale(2);opacity:0}} .animate-ping{animation:ping 1s cubic-bezier(0,0,.2,1) infinite}
@keyframes pulse{50%{opacity:.45}} .animate-pulse{animation:pulse 2s ease infinite}
@keyframes spin{to{transform:rotate(360deg)}} .spin{animation:spin 1s linear infinite}
@keyframes orbfloat{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(8%,-10%) scale(1.12)}}
.cover-orb{position:absolute;border-radius:9999px;filter:blur(18px);opacity:.8;animation:orbfloat 7s ease-in-out infinite}
.line-clamp-1{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.line-clamp-2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.line-clamp-3{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{-ms-overflow-style:none;scrollbar-width:none}
.orbix ::selection{background:hsl(var(--secondary));color:#fff}
.orbix :focus-visible{outline:2px solid hsl(var(--primary));outline-offset:2px}
@media (prefers-reduced-motion: reduce){*{animation-duration:.001ms!important;animation-iteration-count:1!important}}

/* ===== 3D UPGRADE LAYER ===== */
.glass{box-shadow:0 1px 0 hsla(0,0%,100%,.10) inset,0 20px 50px -28px rgba(0,0,0,.85)}
.grid-3d{perspective:1300px}
.card-hover{transform-style:preserve-3d;will-change:transform}
.card-hover::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;z-index:5;pointer-events:none;opacity:.7;background:linear-gradient(135deg,hsla(0,0%,100%,.3),transparent 38%,hsl(var(--secondary)/.3));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.glare3d{position:absolute;inset:0;border-radius:inherit;z-index:6;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(circle at var(--mx,50%) var(--my,50%),hsla(0,0%,100%,.22),transparent 46%)}
.tilting .glare3d{opacity:1}
.btn-grad{box-shadow:0 1px 0 hsla(0,0%,100%,.4) inset,0 -3px 0 hsl(258 60% 28%/.65) inset,0 10px 20px -7px hsl(var(--primary)/.6),0 4px 8px -4px rgba(0,0,0,.6)}
.btn-grad:active{transform:translateY(4px);box-shadow:0 1px 0 hsla(0,0%,100%,.25) inset,0 4px 10px -6px hsl(var(--primary)/.5)}
.btn-outline{box-shadow:0 8px 18px -10px rgba(0,0,0,.85),0 1px 0 hsla(0,0%,100%,.08) inset}
.btn-outline:active{transform:translateY(4px)}







}
@media(max-width:980px){}
/* ============ SPLIT HERO + SLIDERS ============ */
.hsplit{display:grid;grid-template-columns:1.5fr 1fr;gap:1.4rem;padding:2.2rem 16px}
@media(max-width:920px){.hsplit{grid-template-columns:1fr}}
.panel{position:relative;border-radius:1.1rem;overflow:hidden;min-height:440px;border:1px solid hsl(var(--line)/.22);box-shadow:0 24px 60px -28px rgba(0,0,0,.85),0 0 60px -30px hsl(var(--secondary)/.5)}
.panel-label{position:absolute;top:14px;left:16px;z-index:6;display:inline-flex;align-items:center;gap:.4rem;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:hsl(var(--fg));background:hsl(var(--bg)/.55);backdrop-filter:blur(8px);border:1px solid hsl(var(--line)/.2);padding:.35rem .7rem;border-radius:99px}
.cover-fill{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.cover-watermark{position:absolute;right:-2%;bottom:-6%;font-weight:900;font-size:clamp(3rem,9vw,7rem);letter-spacing:-.04em;color:hsla(0,0%,100%,.06);white-space:nowrap;pointer-events:none}
.lr-shade{position:absolute;inset:0;background:linear-gradient(to top,hsl(var(--bg)) 2%,hsl(var(--bg)/.55) 38%,transparent 72%);z-index:1}

/* Latest Releases slider */
.lr-slider{}
.lr-slide{position:absolute;inset:0;opacity:0;transform:scale(1.04);transition:opacity .7s ease,transform .9s ease;pointer-events:none}
.lr-slide.on{opacity:1;transform:scale(1);pointer-events:auto}
.lr-tag{position:absolute;top:14px;right:16px;z-index:6;background:hsl(var(--destructive));color:#fff;font-size:.65rem;font-weight:800;letter-spacing:.1em;padding:.3rem .6rem;border-radius:.3rem;box-shadow:0 0 14px hsl(var(--destructive)/.6)}
.lr-meta{position:absolute;left:0;bottom:0;z-index:3;padding:1.6rem}
.lr-title{font-size:clamp(1.6rem,3.4vw,2.6rem);margin:.5rem 0 .6rem;line-height:1.02}
.lr-price{display:flex;align-items:baseline;gap:.7rem;margin-bottom:1rem}
.price.big2{font-size:1.9rem;font-weight:800}
.glow-cta{box-shadow:0 1px 0 hsla(0,0%,100%,.4) inset,0 0 0 1px hsl(var(--primary)/.5),0 0 28px hsl(var(--primary)/.55),0 10px 22px -8px hsl(var(--secondary)/.7)}
.glow-cta:hover{box-shadow:0 1px 0 hsla(0,0%,100%,.5) inset,0 0 0 1px hsl(var(--primary)/.7),0 0 44px hsl(var(--secondary)/.7),0 14px 30px -8px hsl(var(--primary)/.8)}
.lr-dots{position:absolute;right:16px;bottom:18px;z-index:6;display:flex;gap:.5rem}
.lr-dot{width:8px;height:8px;border-radius:99px;background:hsl(var(--muted-fg)/.5);transition:all .3s}
.lr-dot.on{width:26px;background:hsl(var(--primary));box-shadow:0 0 10px hsl(var(--primary))}

/* Upcoming / Pre-Book */
.pb-slide{position:absolute;inset:0;opacity:0;transition:opacity .6s ease;pointer-events:none}
.pb-slide.on{opacity:1;pointer-events:auto}
.pb-meta{position:absolute;left:0;bottom:0;z-index:3;padding:1.6rem;width:100%}
.pb-soon{display:inline-flex;align-items:center;gap:.35rem;color:hsl(var(--secondary));font-size:.7rem;font-weight:800;letter-spacing:.12em;background:hsl(var(--secondary)/.12);border:1px solid hsl(var(--secondary)/.4);padding:.3rem .6rem;border-radius:99px}
.pb-title{font-size:clamp(1.3rem,2.6vw,1.9rem);margin:.7rem 0 .5rem;line-height:1.05}
.pb-date{display:flex;align-items:center;gap:.4rem;color:hsl(var(--muted-fg));font-size:.9rem;margin-bottom:1rem}
.btn.pre-book{width:100%;background:linear-gradient(90deg,hsl(var(--secondary)),hsl(var(--accent)));color:#04050f;font-weight:800;letter-spacing:.02em;text-transform:uppercase;box-shadow:0 1px 0 hsla(0,0%,100%,.5) inset,0 0 30px hsl(var(--secondary)/.6),0 12px 26px -8px hsl(var(--accent)/.7)}
.btn.pre-book:hover{box-shadow:0 1px 0 hsla(0,0%,100%,.6) inset,0 0 48px hsl(var(--secondary)/.8),0 16px 32px -8px hsl(var(--accent)/.9);transform:translateY(-1px)}
.btn.pre-book:active{transform:translateY(4px)}
.pb-nav{position:absolute;top:12px;right:14px;z-index:6;display:flex;gap:.4rem}
.pb-arrow{width:34px;height:34px;display:grid;place-items:center;border-radius:.5rem;background:hsl(var(--bg)/.6);backdrop-filter:blur(8px);border:1px solid hsl(var(--line)/.25);color:hsl(var(--fg));transition:all .2s}
.pb-arrow:hover{background:hsl(var(--secondary)/.25);border-color:hsl(var(--secondary)/.5)}

/* ============ REVIEWS MARQUEE ============ */
.reviews{padding:3rem 0 1rem;overflow:hidden}
.rev-head{text-align:center;margin-bottom:1.8rem}
.marquee-mask{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.marquee{display:flex;gap:1.25rem;width:max-content;padding:.5rem 0;animation:marq 38s linear infinite;animation-play-state:paused}
.marquee.go{animation-play-state:running}
.marquee:hover{animation-play-state:paused}
@keyframes marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.review{flex:0 0 320px;background:rgba(255,255,255,.05);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid hsl(var(--line)/.28);border-radius:1rem;padding:1.3rem;box-shadow:0 0 0 1px hsl(var(--secondary)/.12),0 16px 40px -22px hsl(var(--secondary)/.6),inset 0 1px 0 hsla(0,0%,100%,.08)}
.stars{display:flex;gap:.15rem;color:#ffd24a;margin-bottom:.7rem}
.stars svg{fill:#ffd24a;filter:drop-shadow(0 0 5px rgba(255,200,60,.7))}
.rev-text{font-size:.95rem;line-height:1.55;margin:0 0 1rem;color:hsl(var(--fg))}
.rev-user{display:flex;align-items:center;gap:.55rem}
.rev-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.8rem;color:#fff;background:linear-gradient(135deg,hsl(var(--primary)),hsl(var(--secondary)))}
.rev-name{font-weight:600;font-size:.88rem}
.rev-verified{margin-left:auto;display:inline-flex;align-items:center;gap:.2rem;font-size:.68rem;color:hsl(var(--accent));border:1px solid hsl(var(--accent)/.4);padding:.15rem .4rem;border-radius:99px}
@media(prefers-reduced-motion:reduce){.marquee{animation:none}}


/* ============ SUPPORT FAB (bottom-left) ============ */
#support{position:fixed;bottom:30px;left:30px;z-index:100}
.fab{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;position:relative;overflow:hidden;cursor:pointer;color:#fff;background:hsl(var(--bg)/.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid hsl(var(--line)/.28);transition:transform .25s ease,box-shadow .45s ease;box-shadow:0 8px 24px -8px rgba(0,0,0,.7)}
.fab:hover{transform:scale(1.1)}
.fab.wa{box-shadow:0 0 18px rgba(37,211,102,.65),0 0 36px rgba(37,211,102,.35),0 8px 24px -6px rgba(37,211,102,.5),inset 0 1px 0 hsla(0,0%,100%,.15)}
.fab.dc{box-shadow:0 0 18px rgba(88,101,242,.65),0 0 36px rgba(88,101,242,.35),0 8px 24px -6px rgba(88,101,242,.5),inset 0 1px 0 hsla(0,0%,100%,.15)}
.fab .ic{position:absolute;width:30px;height:30px;transition:opacity .4s ease,transform .4s ease}
.fab .ic.ic-on{opacity:1;transform:scale(1) rotate(0)}
.fab .ic.ic-off{opacity:0;transform:scale(.55) rotate(-25deg)}
.fab.wa .wa-ic{color:#25D366}.fab.dc .dc-ic{color:#5865F2}
@media(max-width:520px){#support{bottom:20px;left:20px}.fab{width:54px;height:54px}}


.hsplit{grid-template-columns:1.4fr 1fr 1fr!important}
@media(max-width:1100px){.hsplit{grid-template-columns:1fr 1fr!important}.bundles-panel{grid-column:1/-1;min-height:260px}}
@media(max-width:680px){.hsplit{grid-template-columns:1fr!important}.bundles-panel{min-height:320px}}
/* ============ EXCLUSIVE BUNDLES (hero panel + page) ============ */
.bundles-panel{cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;background:radial-gradient(120% 90% at 80% 0%,hsl(280 60% 20%/.6),hsl(var(--bg)) 72%)}
.bundles-panel:hover{border-color:hsl(var(--secondary)/.5)}
.bp-art{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;padding:3.4rem 1rem 1rem;opacity:.92;z-index:1}
.bp-chip{font-size:.7rem;font-weight:800;letter-spacing:.03em;color:#fff;padding:.45rem .7rem;border-radius:.5rem;box-shadow:0 8px 20px -8px rgba(0,0,0,.7),inset 0 1px 0 hsla(0,0%,100%,.18)}
.bp-meta{position:relative;z-index:2;padding:1.4rem;background:linear-gradient(to top,hsl(var(--bg)) 22%,hsl(var(--bg)/.6) 55%,transparent)}
.bp-title{font-size:1.4rem;margin:0}

.bundles-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.4rem}
@media(max-width:1000px){.bundles-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.bundles-grid{grid-template-columns:1fr}}
.bundle-card{border-radius:1rem;overflow:hidden;display:flex;flex-direction:column;border:1px solid hsl(var(--line)/.25);box-shadow:0 0 0 1px hsl(var(--secondary)/.12),0 22px 54px -26px hsl(var(--secondary)/.55);transition:transform .25s,box-shadow .3s}
.bundle-card:hover{transform:translateY(-5px);box-shadow:0 0 0 1px hsl(var(--secondary)/.3),0 30px 70px -28px hsl(var(--secondary)/.8)}
.bc-top{position:relative;padding:1.3rem;min-height:118px;display:flex;flex-direction:column;justify-content:flex-end}
.bc-tag{position:absolute;top:12px;left:14px;font-size:.6rem;font-weight:800;letter-spacing:.1em;background:rgba(0,0,0,.5);backdrop-filter:blur(4px);color:#fff;padding:.28rem .6rem;border-radius:99px}
.bc-count{position:absolute;top:12px;right:14px;font-size:.6rem;font-weight:800;background:#fff;color:#000;padding:.28rem .6rem;border-radius:99px}
.bc-name{font-size:1.25rem;font-weight:800;line-height:1.06;text-shadow:0 2px 14px rgba(0,0,0,.7);margin:0}
.bc-body{padding:1.2rem;display:flex;flex-direction:column;gap:1rem;flex:1;background:rgba(255,255,255,.04);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.bc-groups{display:flex;flex-direction:column;gap:.75rem;max-height:240px;overflow:auto;padding-right:.3rem}
.bc-glabel{display:block;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:hsl(var(--accent));margin-bottom:.4rem}
.bc-chips{display:flex;flex-wrap:wrap;gap:.3rem}
.bc-chip{font-size:.72rem;background:hsl(var(--line)/.14);border:1px solid hsl(var(--line)/.22);padding:.2rem .5rem;border-radius:.4rem;color:hsl(var(--fg))}
.bc-cta{margin-top:auto}

/* ============ FIND-A-GAME CTA ============ */
.findcta-wrap{padding:2rem 16px 4rem}
.findcta{position:relative;overflow:hidden;text-align:center;border-radius:1.25rem;padding:clamp(2rem,5vw,3.4rem) 1.5rem;background:rgba(255,255,255,.05);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid hsl(var(--line)/.25);box-shadow:0 0 0 1px hsl(var(--secondary)/.15),0 30px 70px -30px hsl(var(--secondary)/.6)}
.fc-glow{position:absolute;inset:0;background:radial-gradient(60% 90% at 50% 0%,hsl(var(--secondary)/.25),transparent 70%);pointer-events:none}
.findcta h2{font-size:clamp(1.5rem,3.4vw,2.4rem);margin:0 0 .6rem;position:relative}
.findcta p{max-width:560px;margin:0 auto 1.6rem;position:relative}
.fc-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;position:relative}
.btn.fc-wa{background:linear-gradient(90deg,#1faa52,#25D366);color:#fff;box-shadow:0 0 22px rgba(37,211,102,.55),0 10px 24px -8px rgba(37,211,102,.6),inset 0 1px 0 hsla(0,0%,100%,.3)}
.btn.fc-wa:hover{box-shadow:0 0 42px rgba(37,211,102,.85),0 14px 30px -8px rgba(37,211,102,.85)}
.btn.fc-dc{background:linear-gradient(90deg,#4752c4,#5865F2);color:#fff;box-shadow:0 0 22px rgba(88,101,242,.55),0 10px 24px -8px rgba(88,101,242,.6),inset 0 1px 0 hsla(0,0%,100%,.3)}
.btn.fc-dc:hover{box-shadow:0 0 42px rgba(88,101,242,.85),0 14px 30px -8px rgba(88,101,242,.85)}

/* ============ UPCOMING / PRE-BOOK PAGE ============ */
.panel-label-btn{cursor:pointer;border:1px solid hsl(var(--line)/.2)!important}
.panel-label-btn:hover{color:hsl(var(--secondary));border-color:hsl(var(--secondary)/.5)!important}
.pb-viewall{position:absolute;left:16px;bottom:18px;z-index:6;display:inline-flex;align-items:center;gap:.35rem;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:hsl(var(--secondary));background:hsl(var(--secondary)/.12);border:1px solid hsl(var(--secondary)/.4);padding:.4rem .7rem;border-radius:99px;transition:all .2s}
.pb-viewall:hover{background:hsl(var(--secondary)/.25);box-shadow:0 0 18px hsl(var(--secondary)/.5)}

.up-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.4rem;margin-bottom:4rem}
@media(max-width:1024px){.up-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:760px){.up-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:460px){.up-grid{grid-template-columns:1fr}}
.up-card{border-radius:1rem;overflow:hidden;display:flex;flex-direction:column;border:1px solid hsl(var(--line)/.25);box-shadow:0 0 0 1px hsl(var(--secondary)/.12),0 22px 54px -26px hsl(var(--secondary)/.55);transition:transform .28s,box-shadow .3s}
.up-card:hover{transform:translateY(-6px);box-shadow:0 0 0 1px hsl(var(--secondary)/.35),0 32px 70px -28px hsl(var(--secondary)/.8)}
.up-art{position:relative;aspect-ratio:16/10;overflow:hidden}
.up-soon{position:absolute;top:10px;right:10px;z-index:3;display:inline-flex;align-items:center;gap:.3rem;font-size:.66rem;font-weight:800;letter-spacing:.04em;color:#fff;background:hsl(var(--secondary)/.85);padding:.28rem .55rem;border-radius:99px;box-shadow:0 0 16px hsl(var(--secondary)/.6)}
.up-body{padding:1.1rem;display:flex;flex-direction:column;gap:.6rem;flex:1;background:rgba(255,255,255,.04);backdrop-filter:blur(10px)}
.up-title{font-size:1.1rem;font-weight:800;line-height:1.1;margin:.1rem 0}
.up-cta{margin-top:auto}

.up-faq-wrap{max-width:820px;margin:0 auto 2rem}
.up-faqs{display:flex;flex-direction:column;gap:1rem}
.up-faq{border-radius:1rem;overflow:hidden;background:rgba(255,255,255,.03);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid hsl(var(--line)/.22);box-shadow:0 0 0 1px hsl(var(--secondary)/.1),0 18px 44px -26px hsl(var(--secondary)/.5);transition:border-color .3s,box-shadow .3s}
.up-faq.open{border-color:hsl(var(--secondary)/.4);box-shadow:0 0 0 1px hsl(var(--secondary)/.3),0 0 40px -10px hsl(var(--secondary)/.5)}
.up-faq-q{width:100%;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.3rem 1.4rem;text-align:left;font-weight:700;font-size:1.05rem}
.up-faq-ic{flex-shrink:0;transition:transform .35s cubic-bezier(.2,.8,.2,1);color:hsl(var(--secondary))}
.up-faq.open .up-faq-ic{transform:rotate(135deg)}
.up-faq-a{max-height:0;opacity:0;overflow:hidden;transition:max-height .4s cubic-bezier(.2,.8,.2,1),opacity .35s ease,padding .4s ease;padding:0 1.4rem}
.up-faq.open .up-faq-a{max-height:520px;opacity:1;padding:0 1.4rem 1.3rem}
.up-faq-inner p{margin:0 0 .8rem;color:hsl(var(--muted));line-height:1.65}.up-faq-inner p:last-child{margin-bottom:0}

.btn.view-upcoming{background:transparent;border:1px solid hsl(var(--secondary));color:hsl(var(--fg));box-shadow:0 0 14px hsl(var(--secondary)/.35),inset 0 1px 0 hsla(0,0%,100%,.06)}
.btn.view-upcoming:hover{background:hsl(var(--secondary)/.14);box-shadow:0 0 28px hsl(var(--secondary)/.6),0 0 50px hsl(var(--secondary)/.3);transform:translateY(-1px)}
.btn.view-upcoming:active{transform:translateY(3px)}

/* ============ RAWG COVER ART ============ */
/* The cover-fill div is position:relative with a cosmic gradient background.
   rawg-img overlays it absolutely — gradient shows through until image loads. */
.cover-fill{ position:relative; overflow:hidden }
img.rawg-img{
  position:absolute; inset:0;
  width:100%; height:100%;
  object-fit:cover;
  object-position:top center;   /* shows character/logo at top of landscape art */
  opacity:0;
  transition:opacity .55s ease;
  display:block;
  z-index:2;
}
img.rawg-img.loaded{ opacity:1 }

/* slight brightness lift + contrast on real covers so they pop on dark bg */
img.rawg-img.loaded{ filter:brightness(1.05) contrast(1.04) saturate(1.08) }

/* hero panels: taller crop shows more of the art */
.lr-slide .rawg-img,
.pb-slide .rawg-img{ object-position:center center }

/* upcoming page cards: portrait-ish ratio, keep top visible */
.up-art .rawg-img{ object-position:top center }

/* bundle page cards: landscape header */
.bc-top .rawg-img{ object-position:center 30% }

/* loading shimmer on the cover-fill while image is on its way */
.cover-fill::after{
  content:"";
  position:absolute; inset:0; z-index:1; pointer-events:none;
  background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.06) 50%,transparent 100%);
  background-size:200% 100%;
  animation:shimmer 1.6s ease infinite;
  opacity:0;
  transition:opacity .3s;
}
/* show shimmer while image is pending (no rawg-img.loaded yet) */
.cover-fill:not(:has(img.rawg-img.loaded))::after{ opacity:1 }
@keyframes shimmer{ from{background-position:-200% 0} to{background-position:200% 0} }

/* fallback: if no image, gradient + watermark remain visible */
.cover-fill.no-art img.rawg-img{ display:none }
@media (prefers-reduced-motion:reduce){ img.rawg-img{ transition:none } }

`;

const GENRE_META = {
  "Action": { hue: 350 }, "Action-Adventure": { hue: 30 }, "Adventure": { hue: 140 },
  "RPG": { hue: 25 }, "Open World": { hue: 210 }, "Horror": { hue: 0 }, "Action-Horror": { hue: 8 },
  "Racing": { hue: 190 }, "Strategy": { hue: 275 }, "Fighting": { hue: 320 }, "Puzzle": { hue: 170 }, "Online": { hue: 245 }, "Shooter": { hue: 150 },
};
const hueOf = (g) => (GENRE_META[g] ? GENRE_META[g].hue : 217);
const priced = (g) => g.price * (1 - (g.discount || 0) / 100);
const money = (n) => "$" + n.toFixed(2);

/* RAWG hook (inline — matches src/lib/rawg.js logic, no import needed in self-contained build) */
const _rawgCache2=new Map(),_rawgFailed2=new Set();
const _RAWG_KEY = import.meta.env?.VITE_RAWG_KEY || "";
async function _rawgFetch(title,q){const key=_RAWG_KEY;if(!q||!key)return null;if(_rawgCache2.has(q))return _rawgCache2.get(q);if(_rawgFailed2.has(q))return null;try{const r=await fetch(`https://api.rawg.io/api/games?search=${encodeURIComponent(q)}&key=${key}&page_size=5`);if(!r.ok)throw new Error(r.status);const d=await r.json();const h=(d.results||[]).find(x=>x.background_image);const u=h?.background_image||null;u?_rawgCache2.set(q,u):_rawgFailed2.add(q);return u;}catch(e){_rawgFailed2.add(q);return null;}}
function useRawgCover(title,q){const[url,setUrl]=useState(()=>_rawgCache2.get(q||title)||null);useEffect(()=>{let c=false;_rawgFetch(title,q||title).then(u=>{if(!c)setUrl(u);});return()=>{c=true;};},[title,q]);return url;}


/* 3D tilt hook (subtle/premium) */
function useTilt(max = 6) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateY(-6px) translateZ(10px)`;
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    el.classList.add("tilting");
  };
  const onLeave = () => { const el = ref.current; if (el) { el.style.transform = ""; el.classList.remove("tilting"); } };
  return { ref, onMouseMove: onMove, onMouseLeave: onLeave };
}


/* ---------------- contexts ---------------- */
const ToastCtx = createContext(null); const useToast = () => useContext(ToastCtx);
function ToastHost({ children }) {
  const [items, setItems] = useState([]);
  const push = (msg) => { const id = Math.random().toString(36).slice(2); setItems((p) => [...p, { id, msg }]); setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), 2600); };
  return (<ToastCtx.Provider value={push}>{children}
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {items.map((t) => <div key={t.id} className="glass pop rounded-lg px-4 py-3 text-sm flex items-center gap-2 min-w-[220px]" style={{ borderColor: "hsl(var(--primary)/.45)" }}><CheckCircle2 size={16} className="text-primary" />{t.msg}</div>)}
    </div></ToastCtx.Provider>);
}
const StoreCtx = createContext(null); const useStore = () => useContext(StoreCtx);
function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const addToCart = (g) => setCartItems((p) => { const e = p.find((i) => i.id === g.id); return e ? p.map((i) => i.id === g.id ? { ...i, quantity: i.quantity + 1 } : i) : [...p, { ...g, quantity: 1 }]; });
  const removeFromCart = (id) => setCartItems((p) => p.filter((i) => i.id !== id));
  const updateQty = (id, q) => { if (q < 1) return; setCartItems((p) => p.map((i) => i.id === id ? { ...i, quantity: q } : i)); };
  const clearCart = () => setCartItems([]);
  const toggleWish = (g) => setWishlist((p) => p.find((i) => i.id === g.id) ? p.filter((i) => i.id !== g.id) : [...p, g]);
  const inWish = (id) => wishlist.some((i) => i.id === id);
  const placeOrder = (o) => setOrders((p) => [o, ...p]);
  const cartTotal = cartItems.reduce((t, i) => t + priced(i) * i.quantity, 0);
  const cartCount = cartItems.reduce((a, i) => a + i.quantity, 0);
  return <StoreCtx.Provider value={{ cartItems, wishlist, orders, addToCart, removeFromCart, updateQty, clearCart, toggleWish, inWish, placeOrder, cartTotal, cartCount }}>{children}</StoreCtx.Provider>;
}

/* ---------------- primitives ---------------- */
function Btn({ children, variant = "grad", size = "md", className = "", ...p }) {
  const sz = size === "lg" ? "h-12 px-7 text-base" : size === "sm" ? "h-9 px-3 text-sm" : "h-10 px-5 text-sm";
  const v = variant === "outline" ? "btn-outline" : variant === "ghost" ? "btn-ghost" : "btn-grad";
  return <button className={`btn ${v} ${sz} ${className}`} {...p}>{children}</button>;
}
function Cover({ game, ratio = "video" }) {
  const imgUrl = useRawgCover(game.title, game.rawg_q || game.title);
  const h = hueOf(game.genre);
  const cls = ratio === "video" ? "aspect-video" : "aspect-[3/4]";
  return (
    <div className={`relative w-full ${cls} overflow-hidden`} style={{ background: `linear-gradient(140deg, hsl(${h} 60% 9%), hsl(${(h + 35) % 360} 65% 16%) 52%, hsl(${h} 90% 42%))` }}>
      <div className="cover-orb" style={{ width: "55%", paddingBottom: "55%", right: "-8%", top: "-10%", background: `radial-gradient(circle, hsl(${h} 95% 62%), transparent 70%)` }} />
      <div className="cover-orb" style={{ width: "40%", paddingBottom: "40%", left: "-10%", bottom: 0, animationDelay: "1.6s", background: `radial-gradient(circle, hsl(${(h + 60) % 360} 90% 58%), transparent 70%)` }} />
      <div className="absolute inset-0" style={{ opacity: .12, backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
      <div className="absolute inset-0 flex items-end p-4"><span className="font-display font-bold leading-tight" style={{ fontSize: "clamp(.95rem,2.3vw,1.5rem)", textShadow: "0 2px 14px rgba(0,0,0,.7)" }}>{game.title}</span></div>
      {imgUrl && (
        <img
          src={imgUrl}
          alt={game.title}
          className="rawg-img loaded"
          style={{
            position:"absolute", inset:0, width:"100%", height:"100%",
            objectFit:"cover", objectPosition:"top center",
            zIndex:3, display:"block"
          }}
        />
      )}
    </div>
  );
}

/* ---------------- game card ---------------- */
function GameCard({ game, onNav }) {
  const { addToCart, toggleWish, inWish } = useStore(); const toast = useToast();
  const dp = priced(game); const wished = inWish(game.id); const tilt = useTilt(6);
  return (
    <div {...tilt} className="group bg-card-60 glass rounded-xl overflow-hidden border border-c card-hover flex flex-col h-full relative">
      <span className="glare3d" />
      <button onClick={() => onNav({ page: "product", id: game.id })} className="relative block text-left">
        <Cover game={game} ratio="video" />
        <div className="card-sheen z-10" />
        {game.discount > 0 && <span className="absolute top-2 right-2 bg-destructive text-white text-xs font-bold px-2 py-1 rounded z-20" style={{ boxShadow: "0 0 10px hsl(var(--destructive)/.6)" }}>-{game.discount}%</span>}
        <span className="absolute bottom-2 left-2 glass text-xs px-2 py-1 rounded text-muted z-20">{game.genre}</span>
        <span onClick={(e) => { e.stopPropagation(); toggleWish(game); toast(wished ? "Removed from wishlist" : "Saved to wishlist"); }}
          className="absolute top-2 left-2 z-20 w-8 h-8 grid place-items-center rounded-full glass hover:scale-110 transition-transform" aria-label="Wishlist">
          <Heart size={15} className={wished ? "text-destructive" : "text-fg"} style={{ fill: wished ? "currentColor" : "none" }} />
        </span>
      </button>
      <div className="p-4 flex flex-col flex-grow">
        <button onClick={() => onNav({ page: "product", id: game.id })} className="text-left">
          <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">{game.title}</h3>
        </button>
        <p className="text-sm text-muted line-clamp-2 mb-4 flex-grow">{game.description}</p>
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-c">
          <div>{game.discount > 0
            ? <div className="flex flex-col"><span className="text-xs text-muted line-through">{money(game.price)}</span><span className="font-bold text-primary">{money(dp)}</span></div>
            : <span className="font-bold text-primary">{money(game.price)}</span>}</div>
          <Btn size="sm" onClick={() => { addToCart(game); toast(`${game.title} added`); }}><ShoppingCart size={15} className="mr-2" />Buy</Btn>
        </div>
      </div>
    </div>
  );
}

/* ---------------- genre menu ---------------- */
const GENRES = [
  { name: "Online", icon: Wifi, featured: true }, { name: "Action", icon: Swords }, { name: "Horror", icon: Ghost },
  { name: "Adventure", icon: Map }, { name: "RPG", icon: Flame }, { name: "Open World", icon: Globe },
  { name: "Strategy", icon: Brain }, { name: "Sandbox", icon: Box }, { name: "Puzzle", icon: Puzzle },
  { name: "Sports", icon: Trophy }, { name: "Simulation", icon: MonitorPlay }, { name: "Fighting", icon: HandMetal },
  { name: "Shooter", icon: Crosshair }, { name: "Indie", icon: Gamepad }, { name: "Casual", icon: Coffee }, { name: "Multiplayer", icon: Users },
];
function GenreMenu({ onNav }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="sticky top-16 z-30 flex justify-center pointer-events-none">
        <button onClick={() => setOpen(!open)} className="pointer-events-auto glass border-t-0 rounded-b-2xl px-6 py-2 flex items-center gap-2 text-sm font-medium text-muted hover:text-fg transition-colors">
          <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .3s" }} /> Genres
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 glass" onClick={() => setOpen(false)}>
          <div className="bg-card border-b border-c rounded-b-3xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="max-w-6xl mx-auto px-4 py-8">
              <div className="flex items-center justify-between mb-8"><h2 className="font-display text-3xl font-bold">Explore Genres</h2><button onClick={() => setOpen(false)} className="p-2 rounded-full hover:bg-primary-10"><X size={24} /></button></div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {GENRES.map((g, i) => { const I = g.icon; return (
                  <button key={g.name} onClick={() => { setOpen(false); onNav(g.name === "Online" ? { page: "online" } : { page: "genre", genre: g.name }); }}
                    className="pop relative flex flex-col items-center justify-center p-6 rounded-2xl border border-c bg-card-40 hover:border-primary-60 card-hover" style={{ animationDelay: `${i * 28}ms` }}>
                    {g.featured && <span className="absolute top-3 right-3 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-secondary" /></span>}
                    <div className="p-4 rounded-xl mb-4 bg-primary-10"><I size={28} className="text-primary" /></div>
                    <span className="font-semibold text-sm text-center">{g.name}</span>
                  </button>); })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------- header / footer ---------------- */
function Header({ onNav, route }) {
  const { cartCount, wishlist } = useStore(); const [m, setM] = useState(false);
  const links = [["Home", { page: "home" }], ["Shop", { page: "shop" }], ["Online Games", { page: "online" }, true], ["Bundles", { page: "bundles" }], ["Upcoming", { page: "upcoming" }], ["How It Works", { page: "how" }], ["FAQs", { page: "faqs" }], ["Contact", { page: "contact" }]];
  return (
    <header className="sticky top-0 z-40 w-full border-b border-c glass">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <button onClick={() => onNav({ page: "home" })} className="font-display text-2xl font-extrabold text-primary neon-text tracking-tight">ORBIXPLAYS</button>
        <nav className="hidden lg:flex items-center gap-6">
          {links.map(([n, r, live]) => (
            <button key={n} onClick={() => onNav(r)} className={`relative text-sm font-medium flex items-center gap-1.5 transition-colors ${route.page === r.page ? (live ? "text-secondary" : "text-primary neon-text") : "text-muted hover:text-primary"}`}>
              {live && <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-secondary" /></span>}{n}
            </button>))}
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={() => onNav({ page: "shop" })} className="hidden sm:flex text-muted hover:text-primary" aria-label="Search"><Search size={20} /></button>
          <button onClick={() => onNav({ page: "wishlist" })} className="relative text-muted hover:text-primary" aria-label="Wishlist"><Heart size={20} />{wishlist.length > 0 && <span className="absolute -top-2 -right-2 bg-secondary text-white text-[10px] font-bold w-4 h-4 rounded-full grid place-items-center">{wishlist.length}</span>}</button>
          <button onClick={() => onNav({ page: "cart" })} className="relative text-muted hover:text-primary" aria-label="Cart"><ShoppingCart size={20} />{cartCount > 0 && <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full grid place-items-center">{cartCount}</span>}</button>
          <Btn variant="outline" size="sm" className="hidden sm:flex" onClick={() => onNav({ page: "login" })}><User size={16} className="mr-2" />Login</Btn>
          <button className="lg:hidden" onClick={() => setM(!m)} aria-label="Menu"><Menu size={20} /></button>
        </div>
      </div>
      {m && <div className="lg:hidden bg-card border-t border-c px-4 py-4 flex flex-col gap-3">
        {links.map(([n, r, live]) => <button key={n} onClick={() => { onNav(r); setM(false); }} className={`text-left text-lg font-medium flex items-center gap-2 ${live ? "text-secondary" : "hover:text-primary"}`}>{live && <span className="w-2 h-2 rounded-full bg-secondary" />}{n}</button>)}
        <div className="border-t border-c my-2" /><button onClick={() => { onNav({ page: "login" }); setM(false); }} className="text-left text-lg font-medium hover:text-primary">Login / Register</button>
      </div>}
    </header>
  );
}
function Footer({ onNav }) {
  return (
    <footer className="border-t border-c bg-card-60 glass mt-20">
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div><h3 className="font-display text-xl font-bold text-primary neon-text mb-4">ORBIXPLAYS</h3><p className="text-muted text-sm leading-relaxed">Premium PC games at unbeatable prices. Instant delivery, offline activation, and 24/7 support for all your gaming needs.</p></div>
        <div><h4 className="font-semibold mb-4">Quick Links</h4><ul className="space-y-2 text-sm text-muted">
          <li><button onClick={() => onNav({ page: "shop" })} className="hover:text-primary">Shop Games</button></li>
          <li><button onClick={() => onNav({ page: "how" })} className="hover:text-primary">How It Works</button></li>
          <li><button onClick={() => onNav({ page: "faqs" })} className="hover:text-primary">FAQs</button></li></ul></div>
        <div><h4 className="font-semibold mb-4">Legal</h4><ul className="space-y-2 text-sm text-muted"><li className="hover:text-primary cursor-pointer">Terms of Service</li><li className="hover:text-primary cursor-pointer">Privacy Policy</li><li className="hover:text-primary cursor-pointer">Refund Policy</li></ul></div>
        <div><h4 className="font-semibold mb-4">Connect</h4><div className="flex gap-4 mb-4"><a href="#" className="text-muted hover:text-primary"><Facebook size={20} /></a><a href="#" className="text-muted hover:text-primary"><Twitter size={20} /></a><a href="#" className="text-muted hover:text-primary"><Instagram size={20} /></a></div><p className="text-sm text-muted flex items-center gap-2"><Mail size={16} /> support@orbixplays.com</p></div>
      </div>
      <div className="border-t border-c py-6 text-center text-sm text-muted">&copy; {new Date().getFullYear()} OrbixPlays. All rights reserved.</div>
    </footer>
  );
}

/* ---------------- rows / home ---------------- */
function Row({ title, icon: I, games, onNav, viewGenre }) {
  if (!games.length) return null;
  return (
    <section className="py-10 max-w-6xl mx-auto px-4">
      <div className="flex items-center justify-between mb-8 border-b border-c pb-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-3"><I size={28} className="text-primary" />{title}</h2>
        {viewGenre && <button onClick={() => onNav({ page: "genre", genre: viewGenre })} className="text-primary hover:underline hidden sm:block font-medium">View All</button>}
      </div>
      <div className="grid-3d grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {games.map((g, i) => <div key={g.id} className="pop" style={{ animationDelay: `${(i % 8) * 50}ms` }}><GameCard game={g} onNav={onNav} /></div>)}
      </div>
    </section>
  );
}
function HeroArt({ game }) {
  const h = hueOf(game.genre);
  return (
    <div className="cover-fill" style={{ background: `linear-gradient(140deg,hsl(${h} 60% 9%),hsl(${(h+35)%360} 65% 16%) 52%,hsl(${h} 90% 42%))` }}>
      <span className="cover-orb" style={{ width:"48%", paddingBottom:"48%", right:"-6%", top:"-8%", background:`radial-gradient(circle,hsl(${h} 95% 62%),transparent 70%)` }} />
      <span className="cover-orb" style={{ width:"36%", paddingBottom:"36%", left:"-8%", bottom:0, animationDelay:"1.4s", background:`radial-gradient(circle,hsl(${(h+60)%360} 90% 58%),transparent 70%)` }} />
      <span style={{ position:"absolute", inset:0, opacity:.12, backgroundImage:"linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)", backgroundSize:"24px 24px" }} />
      <span className="cover-watermark">{game.title}</span>
      {imgUrl && <img src={imgUrl} className={`rawg-img loaded`} alt={game.title} />}
    </div>
  );
}
const REVIEWS = [
  ["Aarav M.","Key arrived in under a minute. Activated on Steam first try. Unreal value."],
  ["NovaByte","Bought 3 games here now — every single one genuine. My go-to store."],
  ["Priya K.","The pre-book got me the game a day early with a discount. Loved it."],
  ["zephyr_07","Support replied at 2am and fixed my activation. 10/10 service."],
  ["Dheeraj","Prices are unreal compared to retail. Cosmic UI is gorgeous too."],
  ["MidnightFrag","Smoothest checkout I've used. Instant delivery is no joke."],
  ["Sana R.","Was skeptical about the price — totally legit. Playing already."],
  ["GG_Ravi","Snagged an RPG for under ten bucks. Cannot recommend enough."],
];
function ReviewCard({ name, text }) {
  return (
    <div className="review">
      <div className="stars">{[0,1,2,3,4].map(i => <Star key={i} size={15} />)}</div>
      <p className="rev-text">"{text}"</p>
      <div className="rev-user"><span className="rev-av">{name[0]}</span><span className="rev-name">{name}</span><span className="rev-verified"><CheckCircle2 size={12} /> Verified</span></div>
    </div>
  );
}

function FindCTA() {
  return (
    <section className="findcta-wrap" style={{ maxWidth: "1120px", margin: "0 auto" }}>
      <div className="findcta glass">
        <div className="fc-glow" />
        <h2 className="neon">Can't find the game you're looking for?</h2>
        <p className="muted">Contact us on WhatsApp or Discord and provide the name — we might have what you're looking for!</p>
        <div className="fc-btns">
          <a className="btn fc-wa lg" href="https://wa.me/message/KUAI62SS2AITH1" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} className="mr-2" /> WhatsApp</a>
          <a className="btn fc-dc lg" href="https://discord.gg/B3KzmBMfud" target="_blank" rel="noopener noreferrer"><Users size={18} className="mr-2" /> Discord</a>
        </div>
      </div>
    </section>
  );
}

function HomePage({ onNav }) {
  const { addToCart } = useStore(); const toast = useToast();
  const cd = GAMES.find(g => g.id === "crimson-desert");
  const latest = [cd, ...GAMES.filter(g => g.status !== "upcoming" && g.id !== "crimson-desert")].filter(Boolean).slice(0, 6);
  const upcoming = GAMES.filter(g => g.status === "upcoming" && g.target);
  const by = a => GAMES.filter(g => a.includes(g.genre));
  const [lr, setLr] = useState(0); const [pb, setPb] = useState(0); const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const t = setInterval(() => setLr(p => (p + 1) % latest.length), 4500); return () => clearInterval(t); }, [paused, latest.length]);
  const revRef = useRef(null); const [go, setGo] = useState(false);
  useEffect(() => { const el = revRef.current; if (!el) return; const o = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setGo(true); o.disconnect(); } }, { threshold: 0.1 }); o.observe(el); return () => o.disconnect(); }, []);
  const cur = latest[lr], up = upcoming[pb];
  return (
    <div className="min-h-screen">
      <section className="hsplit" style={{ maxWidth: "1120px", margin: "0 auto" }}>
        <div className="panel lr-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="panel-label"><Flame size={15} className="text-primary" /> Latest Releases</div>
          {latest.map((g, i) => (
            <div key={g.id} className={`lr-slide ${i === lr ? "on" : ""}`}>
              <HeroArt game={g} /><div className="lr-shade" />
              <span className="lr-tag">NEW RELEASE</span>
              <div className="lr-meta">
                <span className="pill">{g.genre}</span>
                <h2 className="neon lr-title">{g.title}</h2>
                <div className="lr-price">{g.discount > 0 && <span className="strike">{money(g.price)}</span>}<span className="price big2">{money(priced(g))}</span></div>
                <button className="btn grad lg glow-cta" onClick={() => { addToCart(g); toast(`${g.title} added`); }}><ShoppingCart size={18} className="mr-2" />Buy Now</button>
              </div>
            </div>
          ))}
          <div className="lr-dots">{latest.map((_, i) => <button key={i} className={`lr-dot ${i === lr ? "on" : ""}`} onClick={() => setLr(i)} aria-label={`Slide ${i+1}`} />)}</div>
        </div>
        <div className="panel pb-panel">
          <button className="panel-label panel-label-btn" onClick={() => onNav({ page: "upcoming" })}><Clock size={15} className="text-secondary" /> Upcoming · Pre-Book <ArrowRight size={13} /></button>
          {upcoming.map((g, i) => (
            <div key={g.id} className={`pb-slide ${i === pb ? "on" : ""}`}>
              <div className="rawg-art" data-rawg={g.rawg || ""}><HeroArt game={g} /></div><div className="lr-shade" />
              <div className="pb-meta">
                <span className="pb-soon"><Clock size={13} /> COMING SOON</span>
                <h3 className="pb-title">{g.title}</h3>
                <div className="pb-date"><Calendar size={14} /> <span>Expected {g.target || "TBA"}</span></div>
                <button className="btn view-upcoming lg" onClick={() => onNav({ page: "upcoming" })}><ArrowRight size={16} className="mr-2" />View All Upcoming</button>
              </div>
            </div>
          ))}
          <div className="pb-nav">
            <button className="pb-arrow" onClick={() => setPb(p => (p - 1 + upcoming.length) % upcoming.length)} aria-label="Previous"><ChevronLeft size={16} /></button>
            <button className="pb-arrow" onClick={() => setPb(p => (p + 1) % upcoming.length)} aria-label="Next"><ArrowRight size={16} /></button>
          </div>
        </div>
        <BundlesPanel onNav={onNav} />
      </section>

      <section className="reviews">
        <div className="rev-head" style={{ maxWidth:"1120px", margin:"0 auto" }}><span className="pill"><Star size={13} className="mr-1" /> 4.9 / 5 from 12,000+ gamers</span><h2 className="neon" style={{ fontSize:"2.4rem", margin:".6rem 0 0" }}>What Players Say</h2></div>
        <div className="marquee-mask"><div ref={revRef} className={`marquee ${go ? "go" : ""}`}>{[...REVIEWS, ...REVIEWS].map((r, i) => <ReviewCard key={i} name={r[0]} text={r[1]} />)}</div></div>
      </section>

      <Row title="Online & Multiplayer" icon={Wifi} games={by(["Online"]).slice(0, 8)} onNav={onNav} viewGenre={null} />
      <Row title="Action & Adventure" icon={Swords} games={by(["Action", "Action-Adventure"]).slice(0, 8)} onNav={onNav} viewGenre="Action" />
      <Row title="RPG & Open World" icon={Flame} games={by(["RPG", "Open World"]).slice(0, 8)} onNav={onNav} viewGenre="RPG" />
      <Row title="Survival Horror Specials" icon={Ghost} games={by(["Horror", "Racing", "Action-Horror"]).slice(0, 8)} onNav={onNav} viewGenre="Horror" />
      <Row title="FPS & Tactical" icon={Zap} games={by(["Shooter"]).slice(0, 8)} onNav={onNav} viewGenre="Shooter" />
      <Row title="Newly Released" icon={Calendar} games={GAMES.slice(0, 8)} onNav={onNav} />
      <FindCTA />
    </div>
  );
}
function Grid({ games, onNav, k }) {
  return <div key={k} className="grid-3d grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">{games.map((g, i) => <div key={g.id} className="pop" style={{ animationDelay: `${(i % 12) * 38}ms` }}><GameCard game={g} onNav={onNav} /></div>)}</div>;
}
function ShopPage({ onNav, initialGenre }) {
  const [q, setQ] = useState(""); const [genre, setGenre] = useState(initialGenre || "all"); const [sort, setSort] = useState("popular");
  const opts = ["all", "Action", "Adventure", "Action-Adventure", "Open World", "RPG", "Strategy", "Horror", "Action-Horror", "Racing", "Shooter", "Online", "Puzzle", "Fighting"];
  const res = useMemo(() => { let r = GAMES.filter((g) => (genre === "all" || g.genre === genre) && (q.trim() === "" || g.title.toLowerCase().includes(q.toLowerCase()))); if (sort === "low") r = [...r].sort((a, b) => priced(a) - priced(b)); else if (sort === "high") r = [...r].sort((a, b) => priced(b) - priced(a)); else if (sort === "save") r = [...r].sort((a, b) => b.discount - a.discount); return r; }, [q, genre, sort]);
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <h1 className="font-display text-4xl font-bold mb-8 neon-text">Store</h1>
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow"><Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search games..." className="w-full bg-card-60 glass border border-c rounded-md h-12 text-lg outline-none ph" style={{ paddingLeft: "2.5rem", paddingRight: "1rem" }} /></div>
        <div className="flex items-center gap-2 bg-card-60 glass border border-c rounded-md h-12 px-3 md:w-56"><Filter size={16} /><select value={genre} onChange={(e) => setGenre(e.target.value)} className="bg-transparent w-full h-full outline-none">{opts.map((o) => <option key={o} value={o} style={{ background: "#0a0c1f" }}>{o === "all" ? "All Genres" : o}</option>)}</select></div>
        <div className="flex items-center gap-2 bg-card-60 glass border border-c rounded-md h-12 px-3 md:w-48"><select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent w-full h-full outline-none"><option value="popular" style={{ background: "#0a0c1f" }}>Popular</option><option value="low" style={{ background: "#0a0c1f" }}>Price: Low</option><option value="high" style={{ background: "#0a0c1f" }}>Price: High</option><option value="save" style={{ background: "#0a0c1f" }}>Biggest Save</option></select></div>
      </div>
      <p className="text-muted text-sm mb-6">{res.length} games</p>
      {res.length ? <Grid games={res} onNav={onNav} k={genre + q + sort} /> : <div className="text-center py-32 bg-card-40 rounded-2xl border border-c"><h3 className="text-2xl font-semibold text-muted">No games found</h3></div>}
    </div>
  );
}
function GenrePage({ onNav, genre }) { const res = GAMES.filter((g) => g.genre === genre || g.genre.includes(genre)); return <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen"><h1 className="font-display text-4xl font-bold mb-8 neon-text">{genre} Games</h1>{res.length ? <Grid games={res} onNav={onNav} k={genre} /> : <p className="text-muted text-center py-24">No {genre} games found.</p>}</div>; }
function OnlinePage({ onNav }) { const res = GAMES.filter((g) => g.genre === "Online"); return <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen"><span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-secondary text-xs font-bold tracking-widest uppercase mb-4 bg-primary-10 border border-primary-40"><span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />Live Multiplayer</span><h1 className="font-display text-4xl font-bold mb-8 flex items-center gap-3"><Wifi size={32} className="text-secondary" />Online Games</h1><Grid games={res} onNav={onNav} k="online" /></div>; }
function WishlistPage({ onNav }) { const { wishlist } = useStore(); return <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen"><h1 className="font-display text-4xl font-bold mb-8 neon-text flex items-center gap-3"><Heart size={30} className="text-destructive" />Wishlist</h1>{wishlist.length ? <Grid games={wishlist} onNav={onNav} k="wish" /> : <div className="text-center py-32"><Heart size={48} className="mx-auto text-muted mb-4" /><p className="text-muted mb-6">Nothing saved yet.</p><Btn onClick={() => onNav({ page: "shop" })}>Browse Games</Btn></div>}</div>; }

/* ---------------- product ---------------- */
function ProductPage({ onNav, id }) {
  const { addToCart, toggleWish, inWish } = useStore(); const toast = useToast();
  const game = GAMES.find((g) => g.id === id);
  if (!game) return <div className="max-w-6xl mx-auto px-4 py-32 text-center"><h1 className="text-3xl font-bold">Game not found</h1></div>;
  const dp = priced(game); const wished = inWish(game.id);
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <button onClick={() => onNav({ page: "shop" })} className="text-muted hover:text-primary text-sm mb-6 flex items-center gap-1"><ChevronLeft size={16} />Back to store</button>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="relative rounded-2xl overflow-hidden border border-primary-40 h-fit" style={{ boxShadow: "0 0 40px hsl(var(--secondary)/.25)" }}>
          <Cover game={game} ratio="video" />
          {game.discount > 0 && <span className="absolute top-4 right-4 bg-destructive text-white text-lg font-bold px-4 py-2 rounded" style={{ boxShadow: "0 0 15px hsl(var(--destructive)/.6)" }}>-{game.discount}%</span>}
          <button onClick={() => { toggleWish(game); toast(wished ? "Removed from wishlist" : "Saved to wishlist"); }} className="absolute top-4 left-4 w-10 h-10 grid place-items-center rounded-full glass hover:scale-110 transition-transform" aria-label="Wishlist"><Heart size={18} className={wished ? "text-destructive" : "text-fg"} style={{ fill: wished ? "currentColor" : "none" }} /></button>
        </div>
        <div className="flex flex-col">
          <span className="mb-3 inline-block px-3 py-1 rounded-full bg-primary-10 border border-primary-40 text-primary font-bold tracking-wider uppercase text-sm w-fit">{game.genre}</span>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 neon-text leading-tight">{game.title}</h1>
          <div className="flex items-end gap-4 mb-8 bg-card-40 glass p-6 rounded-xl border border-c w-fit">
            {game.discount > 0 ? <><span className="font-display text-5xl font-bold text-primary">{money(dp)}</span><span className="text-2xl text-muted line-through mb-1">{money(game.price)}</span></> : <span className="font-display text-5xl font-bold text-primary">{money(game.price)}</span>}
          </div>
          <p className="text-muted text-lg leading-relaxed mb-10">{game.description} Purchase now for instant offline access with our secure activation method.</p>
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Btn size="lg" className="flex-1 text-lg" onClick={() => { addToCart(game); toast("Added to cart"); }}><ShoppingCart size={22} className="mr-3" />Add to Cart</Btn>
            <Btn size="lg" variant="outline" className="flex-1 text-lg" onClick={() => { addToCart(game); onNav({ page: "cart" }); }}><Zap size={20} className="mr-2" />Buy Now</Btn>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-c pt-8">
            {[[ShieldCheck, "Secure Offline Play"], [Download, "Instant Delivery"], [MonitorPlay, "Full Game Access"]].map(([I, t]) => <div key={t} className="flex flex-col items-center text-center gap-3 p-4 rounded-xl bg-card-40 border border-c"><I size={30} className="text-primary" /><span className="font-medium text-sm">{t}</span></div>)}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-20">
        <div className="bg-card-60 glass p-8 rounded-2xl border border-c"><h3 className="font-display text-2xl font-bold mb-6 text-primary flex items-center gap-2"><MonitorPlay size={24} />System Requirements</h3><div className="text-muted leading-relaxed whitespace-pre-wrap">{"OS: Windows 10/11 (64-bit)\nMemory: 8 GB RAM\nGraphics: NVIDIA GTX 1060 / AMD RX 580\nDirectX: Version 12\nStorage: 50 GB available space"}</div></div>
        <div className="bg-card-60 glass p-8 rounded-2xl border border-c"><h3 className="font-display text-2xl font-bold mb-6 text-secondary flex items-center gap-2"><ShieldCheck size={24} />Activation Instructions</h3><div className="text-muted leading-relaxed whitespace-pre-wrap">{"1. Download the official client (Steam/Epic).\n2. Log in with the credentials sent to your email.\n3. Install the game fully.\n4. Switch the client to Offline Mode.\n5. Launch and enjoy!"}</div></div>
      </div>
    </div>
  );
}

/* ---------------- cart + checkout ---------------- */
function CartPage({ onNav }) {
  const { cartItems, removeFromCart, updateQty, cartTotal, clearCart } = useStore();
  if (!cartItems.length) return <div className="max-w-6xl mx-auto px-4 py-32 text-center min-h-screen"><ShoppingCart size={56} className="mx-auto text-muted mb-6" /><h1 className="font-display text-3xl font-bold mb-3">Your cart is empty</h1><p className="text-muted mb-8">Find your next adventure in the store.</p><Btn size="lg" onClick={() => onNav({ page: "shop" })}>Browse Games</Btn></div>;
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <h1 className="font-display text-4xl font-bold mb-8 neon-text">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((i) => <div key={i.id} className="flex gap-4 bg-card-60 glass border border-c rounded-xl p-4">
            <div className="w-32 shrink-0 rounded-lg overflow-hidden"><Cover game={i} ratio="video" /></div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between gap-2"><h3 className="font-bold text-lg line-clamp-1">{i.title}</h3><button onClick={() => removeFromCart(i.id)} className="text-muted hover:text-destructive"><Trash2 size={18} /></button></div>
              <span className="text-xs text-muted">{i.genre}</span>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center border border-c rounded-md"><button onClick={() => updateQty(i.id, i.quantity - 1)} className="px-3 py-1.5 hover:bg-primary-10"><Minus size={14} /></button><span className="px-3">{i.quantity}</span><button onClick={() => updateQty(i.id, i.quantity + 1)} className="px-3 py-1.5 hover:bg-primary-10"><Plus size={14} /></button></div>
                <span className="font-bold text-primary">{money(priced(i) * i.quantity)}</span>
              </div>
            </div>
          </div>)}
        </div>
        <div className="bg-card-60 glass border border-c rounded-xl p-6 h-fit">
          <h3 className="font-display font-bold text-xl mb-4">Order Summary</h3>
          <div className="flex justify-between text-muted mb-2"><span>Subtotal</span><span>{money(cartTotal)}</span></div>
          <div className="flex justify-between text-muted mb-4"><span>Delivery</span><span className="text-primary">Instant · Free</span></div>
          <div className="flex justify-between font-bold text-xl border-t border-c pt-4 mb-6"><span>Total</span><span className="text-primary">{money(cartTotal)}</span></div>
          <Btn size="lg" className="w-full" onClick={() => onNav({ page: "checkout" })}>Proceed to Checkout <ArrowRight size={18} className="ml-2" /></Btn>
          <button onClick={clearCart} className="w-full text-sm text-muted hover:text-destructive mt-3">Clear cart</button>
        </div>
      </div>
    </div>
  );
}
function CheckoutPage({ onNav }) {
  const { cartItems, cartTotal, clearCart, placeOrder } = useStore(); const toast = useToast();
  const [info, setInfo] = useState({ name: "", email: "", country: "India" });
  const [method, setMethod] = useState("razorpay");
  const [processing, setProcessing] = useState(false);
  if (!cartItems.length && !processing) return <div className="max-w-3xl mx-auto px-4 py-32 text-center min-h-screen"><h1 className="font-display text-3xl font-bold mb-4">Nothing to check out</h1><Btn onClick={() => onNav({ page: "shop" })}>Browse Games</Btn></div>;

  /* ===================================================================
     PAYMENT INTEGRATION POINT
     Replace this stub with a real Razorpay / PayPal flow.
     SECURITY: the order MUST be created and verified on a server that
     holds your SECRET key. Never put a secret key in this file.
     Razorpay: create order on your server -> open Razorpay checkout here
       with the returned order_id -> verify the signature on your server.
     PayPal:  render PayPal Buttons (SDK) -> capture order on your server.
     This stub just simulates success so the UI flow is fully clickable.
     =================================================================== */
  const startPayment = async () => {
    if (!info.name || !info.email) { toast("Please fill in your name and email"); return; }
    setProcessing(true);
    try {
      // const res = await fetch("/api/create-order", { method:"POST", body: JSON.stringify({ items: cartItems, method }) });
      // const { orderId } = await res.json();  // then launch Razorpay/PayPal with orderId
      await new Promise((r) => setTimeout(r, 1600)); // simulated processing
      const order = { id: "OX" + Date.now().toString().slice(-8), items: cartItems, total: cartTotal, method, info, date: new Date().toISOString() };
      placeOrder(order); clearCart();
      onNav({ page: "confirmed", order });
    } catch (e) { toast("Payment failed — try again"); setProcessing(false); }
  };

  if (processing) return <div className="max-w-3xl mx-auto px-4 py-40 text-center min-h-screen"><div className="spin w-12 h-12 rounded-full mx-auto mb-6" style={{ border: "3px solid hsl(var(--primary)/.25)", borderTopColor: "hsl(var(--primary))" }} /><h1 className="font-display text-2xl font-bold">Processing your order…</h1><p className="text-muted mt-2">Securing your keys.</p></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 min-h-screen">
      <button onClick={() => onNav({ page: "cart" })} className="text-muted hover:text-primary text-sm mb-6 flex items-center gap-1"><ChevronLeft size={16} />Back to cart</button>
      <h1 className="font-display text-4xl font-bold mb-8 neon-text">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card-60 glass border border-c rounded-xl p-6">
            <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2"><User size={18} className="text-primary" />Your Details</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} placeholder="Full name" className="bg-card border border-c rounded-md h-11 px-3 outline-none ph" />
              <input value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} placeholder="Email (keys sent here)" className="bg-card border border-c rounded-md h-11 px-3 outline-none ph" />
              <input value={info.country} onChange={(e) => setInfo({ ...info, country: e.target.value })} placeholder="Country" className="bg-card border border-c rounded-md h-11 px-3 outline-none ph sm:col-span-2" />
            </div>
          </div>
          <div className="bg-card-60 glass border border-c rounded-xl p-6">
            <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2"><CreditCard size={18} className="text-primary" />Payment Method</h3>
            {[["razorpay", "Razorpay", "Cards · UPI · NetBanking · Wallets"], ["paypal", "PayPal", "Pay with your PayPal balance or card"]].map(([id, label, sub]) => (
              <button key={id} onClick={() => setMethod(id)} className={`w-full text-left flex items-center gap-3 p-4 rounded-lg border mb-3 transition-all ${method === id ? "border-primary-60 bg-primary-10" : "border-c hover:border-primary-40"}`}>
                <span className={`w-5 h-5 rounded-full border grid place-items-center ${method === id ? "border-primary" : "border-c"}`}>{method === id && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}</span>
                <div><div className="font-semibold">{label}</div><div className="text-xs text-muted">{sub}</div></div>
              </button>
            ))}
            <p className="text-xs text-muted mt-2 flex items-center gap-1"><ShieldCheck size={13} className="text-primary" />Payments are processed securely. (Demo: connect your gateway in the code.)</p>
          </div>
        </div>
        <div className="bg-card-60 glass border border-c rounded-xl p-6 h-fit">
          <h3 className="font-display font-bold text-xl mb-4">Summary</h3>
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto no-scrollbar">{cartItems.map((i) => <div key={i.id} className="flex justify-between text-sm"><span className="text-muted line-clamp-1 pr-2">{i.title} ×{i.quantity}</span><span>{money(priced(i) * i.quantity)}</span></div>)}</div>
          <div className="flex justify-between font-bold text-xl border-t border-c pt-4 mb-6"><span>Total</span><span className="text-primary">{money(cartTotal)}</span></div>
          <Btn size="lg" className="w-full" onClick={startPayment}><Lock size={16} className="mr-2" />Pay {money(cartTotal)}</Btn>
        </div>
      </div>
    </div>
  );
}
function ConfirmedPage({ onNav, order }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center min-h-screen">
      <div className="w-20 h-20 rounded-full mx-auto mb-6 grid place-items-center" style={{ background: "hsl(var(--primary)/.15)", boxShadow: "0 0 40px hsl(var(--primary)/.4)" }}><CheckCircle2 size={44} className="text-primary" /></div>
      <h1 className="font-display text-4xl font-bold mb-3 neon-text">Order Confirmed!</h1>
      <p className="text-muted mb-2">Thank you{order?.info?.name ? `, ${order.info.name}` : ""}. Your keys are on the way.</p>
      {order && <p className="text-sm text-muted mb-8">Order <span className="text-primary font-mono">{order.id}</span> · {money(order.total)} · {order.method}</p>}
      <div className="flex gap-4 justify-center"><Btn onClick={() => onNav({ page: "home" })}>Back to Home</Btn><Btn variant="outline" onClick={() => onNav({ page: "shop" })}>Keep Shopping</Btn></div>
    </div>
  );
}

/* ---------------- info pages ---------------- */
function HowItWorksPage() {
  const steps = [["Browse & Buy", "Pick from 200+ premium titles at unbeatable prices and check out securely.", Gamepad2], ["Instant Delivery", "Your credentials and setup guide land in your inbox within minutes.", Download], ["Activate Offline", "Log in on the official client, install, then switch to Offline Mode.", ShieldCheck], ["Play & Enjoy", "Launch the game and dive in. 24/7 support has your back.", MonitorPlay]];
  return <div className="max-w-6xl mx-auto px-4 py-16 min-h-screen"><h1 className="font-display text-4xl md:text-5xl font-bold mb-4 neon-text text-center">How It Works</h1><p className="text-muted text-center max-w-2xl mx-auto mb-14">Getting your game running takes four simple steps.</p><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">{steps.map(([t, d, I], i) => <div key={t} className="bg-card-60 glass border border-c rounded-2xl p-6 relative pop card-hover" style={{ animationDelay: `${i * 80}ms` }}><div className="font-display absolute -top-3 right-3 text-6xl font-extrabold text-primary opacity-10">{i + 1}</div><div className="p-3 rounded-xl bg-primary-10 w-fit mb-5"><I size={28} className="text-primary" /></div><h3 className="font-bold text-xl mb-2">{t}</h3><p className="text-muted text-sm leading-relaxed">{d}</p></div>)}</div></div>;
}
function FAQsPage() {
  const faqs = [["Are these genuine games?", "Yes. Every title is delivered with legitimate credentials and a full setup guide for offline activation."], ["How fast is delivery?", "Most orders are fulfilled within minutes. You'll receive an email with everything you need."], ["Do games work offline?", "Yes — our activation method lets you play in the client's Offline Mode after a one-time setup."], ["What if I have an issue?", "Our 24/7 support team will help you activate or resolve any problem, or arrange a replacement."], ["Which platforms are supported?", "Most titles run through the official Steam or Epic clients on Windows 10/11."]];
  const [open, setOpen] = useState(0);
  return <div className="max-w-3xl mx-auto px-4 py-16 min-h-screen"><h1 className="font-display text-4xl md:text-5xl font-bold mb-12 neon-text text-center">FAQs</h1><div className="space-y-3">{faqs.map(([q, a], i) => <div key={i} className="bg-card-60 glass border border-c rounded-xl overflow-hidden"><button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between p-5 text-left font-semibold"><span>{q}</span><ChevronDown size={20} className="shrink-0" style={{ transform: open === i ? "rotate(180deg)" : "none", transition: "transform .3s" }} /></button><div style={{ maxHeight: open === i ? 200 : 0, overflow: "hidden", transition: "max-height .3s ease" }}><p className="px-5 pb-5 text-muted leading-relaxed">{a}</p></div></div>)}</div></div>;
}
function ContactPage() {
  const toast = useToast(); const [f, setF] = useState({ name: "", email: "", message: "" });
  return <div className="max-w-3xl mx-auto px-4 py-16 min-h-screen"><h1 className="font-display text-4xl md:text-5xl font-bold mb-4 neon-text text-center">Contact Us</h1><p className="text-muted text-center mb-12">Questions before you buy? We usually reply within a few hours.</p><div className="bg-card-60 glass border border-c rounded-2xl p-8 space-y-4"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your name" className="w-full bg-card border border-c rounded-md h-12 px-4 outline-none ph" /><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="Email address" className="w-full bg-card border border-c rounded-md h-12 px-4 outline-none ph" /><textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="How can we help?" rows={5} className="w-full bg-card border border-c rounded-md p-4 outline-none ph resize-none" /><Btn size="lg" className="w-full" onClick={() => { setF({ name: "", email: "", message: "" }); toast("Message sent — we'll be in touch!"); }}><Mail size={18} className="mr-2" />Send Message</Btn></div></div>;
}
function LoginPage({ onNav }) {
  const toast = useToast();
  return <div className="max-w-md mx-auto px-4 py-24 min-h-screen"><div className="bg-card-60 glass border border-c rounded-2xl p-8"><h1 className="font-display text-3xl font-bold mb-2 neon-text text-center">Welcome back</h1><p className="text-muted text-center mb-8 text-sm">Sign in to track orders and your library.</p><input placeholder="Email address" className="w-full bg-card border border-c rounded-md h-12 px-4 outline-none ph mb-3" /><input type="password" placeholder="Password" className="w-full bg-card border border-c rounded-md h-12 px-4 outline-none ph mb-5" /><Btn size="lg" className="w-full" onClick={() => { toast("Auth is wired to your backend in the code"); onNav({ page: "home" }); }}>Login</Btn><p className="text-center text-sm text-muted mt-4">No account? <span className="text-primary cursor-pointer">Register</span></p></div></div>;
}

/* ---------------- chat widget ----------------
   UI is live now with a scripted recommender. To use Claude:
   create a server endpoint /api/chat that holds your ANTHROPIC_API_KEY
   and calls the Messages API, then flip USE_BACKEND to true below.
   Never embed the API key in this front-end file. */
const USE_BACKEND = false;
function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ r: "a", t: "Hey! I'm Orbix. Ask me for a pick — try 'a scary game' or 'something cheap'." }]);
  const [val, setVal] = useState(""); const [busy, setBusy] = useState(false); const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);
  const scripted = (q) => {
    const s = q.toLowerCase(); let p = [];
    if (/(scary|horror|fear)/.test(s)) p = GAMES.filter((g) => g.genre.includes("Horror"));
    else if (/(race|racing|car)/.test(s)) p = GAMES.filter((g) => g.genre === "Racing");
    else if (/(rpg|role|open world)/.test(s)) p = GAMES.filter((g) => g.genre === "RPG" || g.genre === "Open World");
    else if (/(online|multiplayer|co-?op)/.test(s)) p = GAMES.filter((g) => g.genre === "Online");
    else if (/(cheap|under|budget|low)/.test(s)) p = [...GAMES].sort((a, b) => priced(a) - priced(b));
    else p = GAMES.filter((g) => g.title.toLowerCase().includes(s));
    if (!p.length) p = GAMES;
    return "Here are a few picks: " + p.slice(0, 3).map((g) => `${g.title} (${money(priced(g))})`).join(", ") + ". Want more like these?";
  };
  const send = async () => {
    const q = val.trim(); if (!q || busy) return;
    setMsgs((m) => [...m, { r: "u", t: q }]); setVal(""); setBusy(true);
    try {
      if (USE_BACKEND) {
        const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q }) });
        const data = await res.json();
        setMsgs((m) => [...m, { r: "a", t: data.reply }]);
      } else {
        await new Promise((r) => setTimeout(r, 300));
        setMsgs((m) => [...m, { r: "a", t: scripted(q) }]);
      }
    } catch (e) { setMsgs((m) => [...m, { r: "a", t: scripted(q) }]); }
    setBusy(false);
  };
  return (
    <>
      <button onClick={() => setOpen(!open)} className="btn btn-grad fixed bottom-5 right-5 z-[90] w-14 h-14 rounded-full grid place-items-center" aria-label="Chat">{open ? <X size={24} /> : <MessageCircle size={24} />}</button>
      {open && (
        <div className="fixed bottom-24 right-5 z-[90] w-[92vw] max-w-sm h-[28rem] glass rounded-2xl flex flex-col overflow-hidden pop" style={{ borderColor: "hsl(var(--primary)/.35)" }}>
          <div className="p-4 border-b border-c flex items-center gap-2"><Sparkles size={18} className="text-primary" /><span className="font-display font-bold">Orbix Assistant</span></div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
            {msgs.map((m, i) => <div key={i} className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${m.r === "u" ? "ml-auto bg-primary-20" : "bg-card"}`}>{m.t}</div>)}
            {busy && <div className="bg-card max-w-[60%] px-3 py-2 rounded-2xl text-sm text-muted">…</div>}
            <div ref={endRef} />
          </div>
          <div className="p-3 border-t border-c flex gap-2"><input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask Orbix..." className="flex-1 bg-card border border-c rounded-md h-10 px-3 outline-none text-sm ph" /><button onClick={send} className="btn btn-grad w-10 h-10 rounded-md grid place-items-center"><Send size={16} /></button></div>
        </div>
      )}
    </>
  );
}


/* ---- support FAB: WhatsApp <-> Discord auto-swap (pause on hover) ---- */
const FAB_STATES = [
  { cls: "wa", url: "https://wa.me/message/KUAI62SS2AITH1", label: "Chat on WhatsApp" },
  { cls: "dc", url: "https://discord.gg/B3KzmBMfud", label: "Join our Discord" },
];
function SupportFAB() {
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const t = setInterval(() => setI(p => (p + 1) % FAB_STATES.length), 4000); return () => clearInterval(t); }, [paused]);
  const s = FAB_STATES[i];
  return (
    <div id="support">
      <a className={`fab ${s.cls}`} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <svg className={`ic wa-ic ${s.cls === "wa" ? "ic-on" : "ic-off"}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.1-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
        <svg className={`ic dc-ic ${s.cls === "dc" ? "ic-on" : "ic-off"}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" /></svg>
      </a>
    </div>
  );
}


function BundlesPanel({ onNav }) {
  return (
    <div className="panel bundles-panel" onClick={() => onNav({ page: "bundles" })} style={{ cursor: "pointer" }}>
      <div className="panel-label"><Box size={15} className="text-accent" /> Exclusive Bundles</div>
      <div className="bp-art">{BUNDLES.slice(0, 4).map(b => (
        <span key={b.id} className="bp-chip" style={{ background: `linear-gradient(135deg,hsl(${b.hue} 70% 16%),hsl(${(b.hue+30)%360} 80% 40%))` }}>{b.name.replace("ORBIX ", "").replace(" BUNDLE", "")}</span>
      ))}</div>
      <div className="bp-meta">
        <h3 className="bp-title neon">{BUNDLES.length} Multi-Game Packs</h3>
        <p className="muted" style={{ margin: ".3rem 0 1rem", fontSize: ".85rem" }}>From a starter pack to the 100-title vault — one buy, instant keys for the whole collection.</p>
        <button className="btn pre-book lg" style={{ width: "100%" }} onClick={(e) => { e.stopPropagation(); onNav({ page: "bundles" }); }}><Box size={16} className="mr-2" /> View All Bundles</button>
      </div>
    </div>
  );
}
function BundleCard({ b }) {
  const toast = useToast();
  return (
    <div className="bundle-card">
      <div className="bc-top" style={{ background: `linear-gradient(135deg,hsl(${b.hue} 60% 12%),hsl(${(b.hue+35)%360} 72% 34%))` }}>
        <span className="bc-tag">{b.tag}</span><span className="bc-count">{b.count}+ games</span>
        <h3 className="bc-name">{b.name}</h3>
      </div>
      <div className="bc-body">
        <p className="muted" style={{ margin: 0, fontSize: ".85rem" }}>{b.blurb}</p>
        <div className="bc-groups">{b.groups.map(([label, items], i) => (
          <div key={i} className="bc-group"><span className="bc-glabel">{label}</span><div className="bc-chips">{items.map((it, j) => <span key={j} className="bc-chip">{it}</span>)}</div></div>
        ))}</div>
        <button className="btn grad bc-cta" style={{ width: "100%" }} onClick={() => toast(`${b.name} added — checkout to unlock all ${b.count}+ titles!`)}><ShoppingCart size={16} className="mr-2" /> Get This Bundle</button>
      </div>
    </div>
  );
}
function BundlesPage({ onNav }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <button onClick={() => onNav({ page: "home" })} className="text-muted hover:text-primary text-sm mb-6 flex items-center gap-1"><ChevronLeft size={16} /> Back home</button>
      <span className="pill"><Box size={13} className="mr-1" /> {BUNDLES.length} curated packs</span>
      <h1 className="neon" style={{ fontSize: "2.4rem", margin: ".5rem 0 .8rem" }}>Exclusive Bundles</h1>
      <p className="muted" style={{ maxWidth: "640px", margin: "0 0 2rem" }}>Multi-game mega-packs at a fraction of buying each title solo. One purchase, instant keys for the entire collection.</p>
      <div className="bundles-grid">{BUNDLES.map(b => <BundleCard key={b.id} b={b} />)}</div>
    </div>
  );
}


function UpcomingCard({ g }) {
  const toast = useToast();
  return (
    <div className="up-card glass">
      <div className="up-art rawg-art" data-rawg={g.rawg || ""}><HeroArt game={g} /><div className="lr-shade" />
        <span className="up-soon"><Clock size={12} /> {g.target || "TBA"}</span>
      </div>
      <div className="up-body">
        <span className="pill">{g.genre}</span>
        <h3 className="up-title">{g.title}</h3>
        <p className="muted clamp2" style={{ fontSize: ".85rem" }}>{g.description}</p>
        <button className="btn pre-book up-cta" style={{ width: "100%" }} onClick={() => toast(`Pre-booked ${g.title} — you'll be first in line!`)}><Zap size={16} className="mr-2" />Pre-Book Now</button>
      </div>
    </div>
  );
}
const UP_FAQS = [
  ["Why should I pre-book my games on ORBIXPLAYS?",
   (<>
     <p><strong className="text-primary">Instant Early Access.</strong> Pre-booking guarantees you get the game at the earliest possible release window, bypassing standard fulfilment queues so your key is ready the moment it unlocks.</p>
     <p><strong className="text-primary">Guaranteed Day-One delivery.</strong> Pre-booked orders are prioritised in our fulfilment queue, so your key is dispatched the instant the title goes live at launch — no waiting behind same-day buyers.</p>
     <p><strong className="text-primary">Locked-in pre-order pricing.</strong> The price you pre-book at is the price you pay, even if the title launches higher. Plus 24/7 support on launch day to get you activated fast.</p>
   </>)],
  ["When do I get the login credentials?",
   (<p>It depends on how early you pre-booked. Your specific activation slot, along with the precise day and date, will be provided to you after your pre-book is confirmed.</p>)],
  ["What if the release date changes?",
   (<p>You will get your game as soon as the title is officially released, depending entirely on your assigned activation slot.</p>)],
];
function UpcomingFAQ() {
  const [open, setOpen] = useState({ 0: true });
  return (
    <div className="up-faq-wrap">
      <h2 className="neon" style={{ fontSize: "1.9rem", margin: "0 0 1.2rem" }}>Pre-Book FAQ</h2>
      <div className="up-faqs">
        {UP_FAQS.map(([q, a], i) => (
          <div key={i} className={`up-faq glass ${open[i] ? "open" : ""}`}>
            <button className="up-faq-q" onClick={() => setOpen(o => ({ ...o, [i]: !o[i] }))}><span>{q}</span><Plus size={20} className="up-faq-ic" /></button>
            <div className="up-faq-a"><div className="up-faq-inner">{a}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
function UpcomingPage({ onNav }) {
  const ups = GAMES.filter(g => g.status === "upcoming" && g.target);
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <button onClick={() => onNav({ page: "home" })} className="text-muted hover:text-primary text-sm mb-6 flex items-center gap-1"><ChevronLeft size={16} /> Back home</button>
      <span className="pill sec-pill"><span style={{ width: 8, height: 8, borderRadius: "50%", background: "hsl(var(--secondary))", display: "inline-block", marginRight: 6 }} />Pre-Book Open</span>
      <h1 className="neon" style={{ fontSize: "2.4rem", margin: ".5rem 0 .6rem" }}>Upcoming Titles</h1>
      <p className="muted" style={{ maxWidth: "640px", margin: "0 0 2rem" }}>The biggest PC AAA drops on the horizon. Lock yours in now for guaranteed Day-One delivery at today's price.</p>
      <div className="up-grid">{ups.map(g => <UpcomingCard key={g.id} g={g} />)}</div>
      <UpcomingFAQ />
    </div>
  );
}

/* ---------------- root ---------------- */
export default function OrbixPlays() {
  const [route, setRoute] = useState({ page: "home" });
  const onNav = (r) => { setRoute(r); window.scrollTo({ top: 0 }); };
  let page;
  switch (route.page) {
    case "shop": page = <ShopPage onNav={onNav} />; break;
    case "online": page = <OnlinePage onNav={onNav} />; break;
    case "bundles": page = <BundlesPage onNav={onNav} />; break;
    case "upcoming": page = <UpcomingPage onNav={onNav} />; break;
    case "product": page = <ProductPage onNav={onNav} id={route.id} />; break;
    case "genre": page = <GenrePage onNav={onNav} genre={route.genre} />; break;
    case "wishlist": page = <WishlistPage onNav={onNav} />; break;
    case "cart": page = <CartPage onNav={onNav} />; break;
    case "checkout": page = <CheckoutPage onNav={onNav} />; break;
    case "confirmed": page = <ConfirmedPage onNav={onNav} order={route.order} />; break;
    case "how": page = <HowItWorksPage />; break;
    case "faqs": page = <FAQsPage />; break;
    case "contact": page = <ContactPage />; break;
    case "login": page = <LoginPage onNav={onNav} />; break;
    default: page = <HomePage onNav={onNav} />;
  }
  return (
    <div className="orbix min-h-screen flex flex-col">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <div className="cosmic" aria-hidden><div className="cosmic-grid" /><div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" /></div>
      <ToastHost><StoreProvider>
        <Header onNav={onNav} route={route} />
        <main className="flex-grow">{page}</main>
        <Footer onNav={onNav} />
        <ChatWidget />
        <SupportFAB />
      </StoreProvider></ToastHost>
    </div>
  );
}
