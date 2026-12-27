/* "Book a demo" modal with the Cal.com calendar embedded (dark theme, Laive gold).
   If the calendar can't load (ad-blocker, offline, strict network), visitors get a
   button that opens the booking page in a new tab instead. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { Logo } from '../components/Logo.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { BOOKING } from '../content/site.js';
import { useOverlay } from '../lib/hooks.js';
import { getTheme } from '../lib/theme.js';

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
    const theme = getTheme();
    try {
      const Cal = ensureCal();
      Cal('init', BOOKING.namespace, { origin: 'https://cal.com' });
      const ns = Cal.ns[BOOKING.namespace];
      ns('inline', {
        elementOrSelector: boxRef.current,
        calLink: BOOKING.calLink,
        config: { layout: 'month_view', theme, useSlotsViewOnSmallScreen: 'true' },
      });
      ns('ui', {
        theme,
        cssVarsPerTheme: { dark: { 'cal-brand': BOOKING.brand }, light: { 'cal-brand': BOOKING.brand } },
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
    <div className="cal">
      <div ref={boxRef} className="cal-box"></div>
      {status !== 'ready' && (
        <div className="cal-wait">
          <div className="gl cal-card">
            {status === 'loading' ? (
              <>
                <span className="cal-spin" aria-hidden="true"></span>
                <span className="cal-note">PREPARING SECURE CALENDAR…</span>
              </>
            ) : (
              <>
                <span className="cal-ic"><Icon name="arrow-up-right" size={26} /></span>
                <span>Open the live booking calendar to pick a time with the Laive AI team.</span>
                <a href={BOOKING.url} target="_blank" rel="noopener noreferrer" className="cal-open">Open booking page <Icon name="arrow-up-right" size={16} /></a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BookingModal({ open, onClose }) {
  const box = useRef(null);
  useOverlay(open, onClose);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => box.current?.querySelector('.icon-btn').focus(), 60);
    return () => clearTimeout(t);
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal-veil" ref={box} role="dialog" aria-modal="true" aria-label="Book a demo" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gl gl-gold modal-card">
        <div className="modal-top">
          <Logo height={34} />
          <div>
            <SectionLabel>Book a demo</SectionLabel>
            <h3>See your operation, AI-powered.</h3>
          </div>
          <IconButton icon="x" label="Close" onClick={onClose} />
        </div>
        <div className="modal-body"><CalInline /></div>
        <div className="modal-end">
          <span><i className="hex-dot live" aria-hidden="true"></i>SECURE SCHEDULING · CAL.COM</span>
          <a href={BOOKING.url} target="_blank" rel="noopener noreferrer">OPEN IN NEW TAB <Icon name="arrow-up-right" size={13} /></a>
        </div>
      </div>
    </div>
  );
}
