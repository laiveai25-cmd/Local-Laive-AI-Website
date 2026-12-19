/* "Book a demo" modal with the Cal.com calendar embedded (dark theme, Laive gold).
   If the calendar can't load (ad-blocker, offline, strict network), visitors get a
   button that opens the booking page in a new tab instead. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { Logo } from '../components/Logo.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { BOOKING } from '../content/site.js';
import { useOverlay } from '../lib/hooks.js';

/* Official Cal.com embed bootstrap — injects app.cal.com/embed/embed.js once. */
function ensureCal() {
  if (window.Cal && window.Cal.loaded) return window.Cal;
  (function (C, A, L) {
    let p = function (a, ar) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () {
      let cal = C.Cal; let ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; }
      if (ar[0] === L) {
        const api = function () { p(api, arguments); };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); }
        else { p(cal, ar); }
        return;
      }
      p(cal, ar);
    };
  })(window, 'https://app.cal.com/embed/embed.js', 'init');
  return window.Cal;
}

function CalInline() {
  const boxRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | slow
  useEffect(() => {
    let ready = false;
    const markReady = () => { if (!ready) { ready = true; setStatus('ready'); } };
    try {
      const Cal = ensureCal();
      Cal('init', BOOKING.namespace, { origin: 'https://cal.com' });
      const ns = Cal.ns[BOOKING.namespace];
      ns('inline', {
        elementOrSelector: boxRef.current,
        calLink: BOOKING.calLink,
        config: { layout: 'month_view', theme: 'dark', useSlotsViewOnSmallScreen: 'true' },
      });
      ns('ui', {
        theme: 'dark',
        cssVarsPerTheme: { dark: { 'cal-brand': BOOKING.brand } },
        hideEventTypeDetails: false,
        layout: 'month_view',
      });
      ns('on', { action: 'linkReady', callback: markReady });
    } catch (e) {
      setStatus('slow');
    }
    // Fallback readiness: if an iframe mounts, reveal it (in case linkReady is missed).
    const watch = setInterval(() => {
      if (boxRef.current && boxRef.current.querySelector('iframe')) { clearInterval(watch); markReady(); }
    }, 400);
    const slow = setTimeout(() => { if (!ready) setStatus('slow'); }, 7000);
    return () => { clearInterval(watch); clearTimeout(slow); };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: 'min(72vh, 620px)' }}>
      <div ref={boxRef} style={{ width: '100%', minHeight: 'min(72vh, 620px)', borderRadius: 16, overflow: 'hidden' }}></div>
      {status !== 'ready' && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20 }}>
          <div className="gl" style={{ borderRadius: 22, padding: '30px 34px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', maxWidth: 380 }}>
            {status === 'loading' ? (
              <>
                <span className="cal-spin" aria-hidden="true"></span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.18em', color: 'var(--text-muted)' }}>PREPARING SECURE CALENDAR…</span>
              </>
            ) : (
              <>
                <span style={{ width: 58, height: 64, display: 'grid', placeItems: 'center', clipPath: 'var(--hex-clip)', background: 'var(--grad-gold)', color: 'var(--text-on-gold)', boxShadow: 'var(--glow-gold)' }}>
                  <Icon name="arrow-up-right" size={26} />
                </span>
                <span style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text)' }}>Open the live booking calendar to pick a time with the Laive AI team.</span>
                <a href={BOOKING.url} target="_blank" rel="noopener noreferrer" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 10, padding: '13px 22px', borderRadius: 99,
                  background: 'var(--grad-gold)', color: 'var(--text-on-gold)', fontWeight: 600, fontSize: 14.5,
                  boxShadow: 'var(--glow-gold)',
                }}>Open booking page <Icon name="arrow-up-right" size={16} /></a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BookingModal({ open, onClose }) {
  const closeRef = useRef(null);
  useOverlay(open, onClose);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => { if (closeRef.current) closeRef.current.focus(); }, 60);
    return () => clearTimeout(t);
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal-veil" role="dialog" aria-modal="true" aria-label="Book a demo" style={{
      position: 'fixed', inset: 0, zIndex: 280, display: 'grid', placeItems: 'center', padding: 'clamp(12px, 3vw, 26px)',
      background: 'rgba(7,6,5,0.6)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gl gl-gold modal-card" style={{ width: 'min(940px, 100%)', display: 'flex', flexDirection: 'column', borderRadius: 28, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 15, padding: '18px clamp(18px, 3vw, 28px)', borderBottom: '1px solid var(--border)' }}>
          <span style={{ flex: '0 0 auto', display: 'inline-flex' }}><Logo kind="mark" size={34} /></span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
            <SectionLabel>Book a demo</SectionLabel>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 'clamp(17px, 2vw, 21px)', letterSpacing: '-0.01em', color: 'var(--text-strong)' }}>See your operation, AI-powered.</h3>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" style={{ marginLeft: 'auto', flex: '0 0 auto', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 99, width: 44, height: 44, display: 'grid', placeItems: 'center', color: 'var(--text)', cursor: 'pointer' }}>
            <Icon name="x" size={17} />
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 'clamp(10px, 2vw, 18px)' }}>
          <CalInline />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: '12px clamp(18px, 3vw, 28px)', borderTop: '1px solid var(--border-soft)', fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.14em', color: 'var(--text-subtle)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}><i className="demo-dot live" aria-hidden="true"></i>SECURE SCHEDULING · CAL.COM</span>
          <a href={BOOKING.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>OPEN IN NEW TAB <Icon name="arrow-up-right" size={13} /></a>
        </div>
      </div>
    </div>
  );
}
