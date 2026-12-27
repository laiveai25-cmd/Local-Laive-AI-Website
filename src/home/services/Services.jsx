/* Services, grouped by business result. A pinned section: the copy on the left changes
   as the stage on the right assembles itself (ServiceStage.jsx). The AI chapter stays on
   the same stage: its three rows light up as their scenes play on the layers (AiScenes.jsx).
   It plays as you scroll for everyone, on every device and screen; nothing waits for a button
   (the owner's choice, docs/DECISIONS.md). */
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon.jsx';
import { SectionLabel } from '../../components/SectionHead.jsx';
import { AI_SERVICE, SERVICES, SERVICES_INTRO, SERVICES_LABEL, SERVICES_MOVES } from '../../content/home.js';
import { BookButton } from '../../layout/BookLink.jsx';
import { SectionLink } from '../../layout/SectionLink.jsx';
import { useSettled } from '../../lib/hooks.js';
import { clamp01, useMeasure, useScrollFrame } from '../../lib/scroll.js';
import { MOTION } from '../../lib/settings.js';
import { useChapterSteps } from './chapter-steps.js';
import { JOBS, T } from './stage-map.js';

/* The picture is the heaviest thing on the page and sits below the first screen, so its code is a
   file of its own, fetched and drawn once the page has settled. */
const Drawing = lazy(() => import('./ServiceStage.jsx').catch(() => ({ default: () => null })));   // no connection: the words still work
function Stage({ ref }) {
  const settled = useSettled();
  return <div className="svc-stage">{settled && <Suspense><Drawing ref={ref} /></Suspense>}</div>;
}

const CHAPTERS = [...SERVICES, AI_SERVICE];
const STARTS = [T.sell, T.run, T.control, T.ai];
const ALL_JOBS = JOBS.length - 1;
const words = (text) => text.split(' ');

/** `job` lights one row while its scene plays; ALL_JOBS lights them all, no `job` leaves them plain. */
function ServiceList({ items, job = -1 }) {
  return (
    <ul className={'svc-list' + (job >= 0 ? ' svc-jobs' : '')}>
      {items.map(([icon, name, line], i) => (
        <li key={name} className={job === i || job === ALL_JOBS ? 'hot' : undefined} style={{ '--i': i }}>
          <span className="svc-li-ic" aria-hidden="true"><Icon name={icon} size={17} /></span>
          <span><b>{name}</b><span className="svc-li-line">{line}</span></span>
        </li>
      ))}
    </ul>
  );
}

/** The words of one chapter. Each part of it rises in turn when the chapter comes on (services.css).
    The introduction is the section's heading; the chapters sit under it. */
function Copy({ c, job }) {
  const Title = c === SERVICES_INTRO ? 'h2' : 'h3';
  return (
    <>
      <span className="svc-tag">{c.tag || c.name.toUpperCase()}</span>
      <Title className="svc-title" aria-label={c.title}>
        {words(c.title).map((w, i) => <span key={i} className="svc-w" aria-hidden="true" style={{ '--i': i }}>{w}{' '}</span>)}
      </Title>
      <p className="svc-lead" style={{ '--i': words(c.title).length }}>{c.lead}</p>
      {c.services && <ServiceList items={c.services} job={job} />}
      {c.cta && <div className="svc-cta"><BookButton variant="glass" iconRight={<Icon name="arrow-right" size={15} />}>{c.cta}</BookButton></div>}
    </>
  );
}

/** For visitors who want to move on: past the section, or back to the start. There while it is pinned. */
function Moves({ shown }) {
  return (
    <div className={'svc-moves' + (shown ? ' on' : '')} inert={!shown}>
      <div className="fs-wrap">
        <SectionLink to="#why" className="svc-skip" aria-label={SERVICES_MOVES.skipLong}>{SERVICES_MOVES.skip}<Icon name="arrow-down" size={14} /></SectionLink>
        <SectionLink to="#top" className="icon-btn svc-up" aria-label={SERVICES_MOVES.top} title={SERVICES_MOVES.top}><Icon name="arrow-up" size={17} /></SectionLink>
      </div>
    </div>
  );
}

export function Services() {
  const section = useRef(null), wrap = useRef(null), stage = useRef(null), bars = useRef([]);
  const m = useMeasure(wrap);
  const [ch, setCh] = useState(0);          // 0 = intro, 1–3 = results, 4 = the AI service
  const [job, setJob] = useState(-1);       // the AI row on show
  const [pinned, setPinned] = useState(false);
  useEffect(() => { /* phones rest the drawing while it is out of sight (services.css) */
    const io = new IntersectionObserver(([e]) => e.target.classList.toggle('svc-away', !e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  const span = () => Math.max(1, m.current.h - window.innerHeight);

  useChapterSteps(section, m, span);
  useScrollFrame((y, v, raw) => {
    setPinned(raw > m.current.top - 40 && raw < m.current.top + span() + 40);
    const u = clamp01((y - m.current.top) / span()) * T.end;
    stage.current?.draw(u);
    setCh(STARTS.filter((s) => u >= s - 4).length);
    setJob(JOBS.filter((s) => u >= s - 2).length - 1);
    STARTS.forEach((s, i) => {
      const done = clamp01((u - s) / ((STARTS[i + 1] ?? T.end) - s));
      if (bars.current[i]) bars.current[i].style.transform = `scaleX(${done.toFixed(3)})`;
    });
  });

  const jump = (i) => {
    const u = i === 3 ? T.answers + 26 : STARTS[i] + 62;      // where that chapter's picture is complete
    window.scrollTo({ top: Math.round(m.current.top + (span() * u) / T.end), behavior: MOTION ? 'smooth' : 'auto' });
  };

  return (
    <section ref={section} id="services" data-hud="Services" className="svc">
      {/* links to the old Products section still land here */}
      <span id="products" aria-hidden="true"></span>
      <Moves shown={pinned} />
      <div ref={wrap} className="svc-pin" style={{ '--len': T.end }}>
        <div className="svc-sticky">
          <div className="fs-wrap svc-top-row">
            <SectionLabel>{SERVICES_LABEL}</SectionLabel>
            <div className="svc-chapters">
              {CHAPTERS.map((c, i) => (
                <button key={c.key} type="button" className={'svc-ch' + (ch === i + 1 ? ' on' : '')} aria-current={ch === i + 1 ? 'step' : undefined} onClick={() => jump(i)}>
                  <span>{c.name}</span>
                  <i aria-hidden="true"><i ref={(el) => { bars.current[i] = el; }}></i></i>
                </button>
              ))}
            </div>
          </div>
          <div className="fs-wrap svc-grid">
            <div className="svc-copy">
              {[SERVICES_INTRO, ...CHAPTERS].map((c, i) => (
                <div key={c.key || 'intro'} className={'svc-block' + (c.services ? ' svc-has-list' : '') + (c === AI_SERVICE ? ' svc-ai' : '') + (i === ch ? ' on' : i < ch ? ' past' : '')} inert={i !== ch}>
                  <Copy c={c} job={c === AI_SERVICE ? job : undefined} />
                </div>
              ))}
            </div>
            <div className="svc-right">
              <Stage ref={stage} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
