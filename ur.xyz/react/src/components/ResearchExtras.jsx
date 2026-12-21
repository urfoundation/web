import React, { useEffect } from 'react';
import './ResearchExtras.css';
import { openResearchArea, researchAreaId } from './research-areas.js';
import { APEX_COMPETITION, competitionResultsText, sentenceGap } from './research-competition.js';
import ResearchLoops, { ResearchLoopsKey } from './ResearchLoops';
import { groupPageHref } from '../../../astro/src/lib/route-localization.js';

/**
 * Research page extras — the algo-competition card, the algorithm areas,
 * the anonymization and researchers notes, and the audits foot.
 *
 * Every component here is prop-driven (dict passed as `t`, or the
 * competition's own strings as `copy`), so the Astro build renders them per
 * language and the React SPA reuses them under its LanguageProvider. None of
 * them has state: the competition card, which counted down to the start and
 * then said it was live, now says only that the competition has ended, so it
 * is static HTML like the rest.
 * The areas are native <details> — their content is in the HTML and works
 * with no JS; the one behavior (a /research#<id> deep link opens its area)
 * is a mount effect here and an inline script on the static pages
 * (research-areas.js), so they hydrate nothing.
 */

export const MASA_2025_AUDIT_URL = '/audits/masa-l2-2025.pdf';
// the code the competition optimized, linked from the card's body
export const UR_CODE_URL = 'https://github.com/urnetwork';
// the published report of each audit, by the item id in research.audits
// Cure53's 2026 report, hosted on this site (pages/ResearchAudit.jsx)
export const CURE53_2026_AUDIT_URL = '/audits/cure53-urn-01-2026-11.pdf';
const AUDIT_REPORT_URLS = { 'cure53-2026': CURE53_2026_AUDIT_URL, 'masa-l2-2025': MASA_2025_AUDIT_URL };

// The competition's preview art (public/apex-sim-latency.*), remapped from
// its white ground to the site's #101010 and #F8F8F8 so it sits inside the
// card as drawn. A 900px webp serves phones; the jpg is the fallback. It is the
// first thing on the research page and its largest paint, so it loads eagerly
// and at high priority. The dictionary may word its alt text
// (research.competition.imageAlt); English is the fallback.
const APEX_HERO = {
    webp: '/apex-sim-latency.webp',
    webpSmall: '/apex-sim-latency-900.webp',
    jpg: '/apex-sim-latency.jpg',
    width: 1672,
    height: 941,
    alt: 'Two nodes joined by routes through a barrier: the Apex sim-latency competition',
};

const external = { target: '_blank', rel: 'noopener noreferrer' };

/**
 * The card's body: the dictionary sentence with its `{code}` placeholder
 * replaced by a link to the code (labelled by research.competition.codeLabel).
 * Without a label the string is shown as written.
 */
function competitionBody(body, codeLabel) {
    const text = String(body || '');
    if (!codeLabel || !text.includes('{code}')) return text;
    return text.split('{code}').flatMap((part, i) => (i === 0 ? [part] : [
        <a key={i} className="research-competition-code" href={UR_CODE_URL} {...external}>{codeLabel}</a>,
        part,
    ]));
}

// the dot between the start's day and its time never begins a line
const keepDot = (text) => String(text || '').replace(/ · /g, ' · ');

/**
 * The band under the card's art: the competition has ended (statusEnded),
 * large, and when it started (startedDate) under that. Nothing here follows
 * the clock: the competition is over whatever the date, so the band is the
 * same in the build, in the SPA and on any later day.
 */
function CompetitionBand({ c }) {
    return (
        <div className="research-competition-band">
            <span className="research-competition-band-status">{c.statusEnded}</span>
            <time className="research-competition-band-when" dateTime={APEX_COMPETITION.startsAt}>{keepDot(c.startedDate)}</time>
        </div>
    );
}

/**
 * The competition's published results, under the card's text: the net
 * improvement since the start in each dimension measured (every epoch's
 * change chained from the starting baseline), what those figures are not, and
 * the newest epoch's public result. They come from APEX_RESULTS
 * (research-competition.js) and change by edit, not with the clock. Figures
 * and the day are in the page's language.
 */
function CompetitionResults({ copy, lang }) {
    if (!copy) return null;
    const r = competitionResultsText(copy, lang);
    const caveat = r.net ? r.net.caveat : '';
    return (
        <div className="research-competition-results">
            {r.net && (
                <div className="research-competition-net">
                    <h3 className="research-competition-label">{r.net.title}</h3>
                    <p className="research-competition-net-meta">
                        {keepDot(`${r.net.comparison} · `)}
                        <time dateTime={r.net.asOfIso}>{r.net.asOf}</time>
                    </p>
                    <div className="research-competition-stats">
                        {r.net.metrics.map((m) => (
                            <div className="research-competition-stat" key={m.key} data-worse={m.improved ? undefined : ''}>
                                <b>{m.change}</b>
                                <span className="research-competition-stat-name">{m.name}</span>
                                <span className="research-competition-stat-range">{m.range}</span>
                                {m.through && <span className="research-competition-stat-range">{m.through}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {(caveat || r.link) && (
                <p className="research-competition-caveat">
                    {caveat}
                    {caveat && r.link ? sentenceGap(caveat) : ''}
                    {r.link && <a className="research-competition-code" href={r.link.href} {...external}>{r.link.label}</a>}
                </p>
            )}
        </div>
    );
}

/**
 * Gold competition card at the top of the research page: the art, the band
 * that says the competition has ended, the eyebrow, the title and the body,
 * then the competition's published results (CompetitionResults). The
 * competition is over, so the card neither links to it nor asks anyone to
 * join: its links are the code it optimized (in the body) and the newest
 * epoch's public result. It reads no clock, so it says the same on any day and
 * the Astro pages render it as static HTML. The title renders once the
 * dictionary has one (research.competition.title). `lang` is the page's
 * language, which the results' figures follow.
 */
export function ResearchCompetition({ t, copy, lang = 'en' }) {
    const c = copy || t.research.competition;
    return (
        <div className="research-competition">
            <div className="research-competition-hero">
                <picture>
                    <source
                        type="image/webp"
                        srcSet={`${APEX_HERO.webpSmall} 900w, ${APEX_HERO.webp} ${APEX_HERO.width}w`}
                        sizes="(max-width: 800px) 100vw, 800px"
                    />
                    <img
                        src={APEX_HERO.jpg}
                        width={APEX_HERO.width}
                        height={APEX_HERO.height}
                        alt={c.imageAlt || APEX_HERO.alt}
                        loading="eager"
                        fetchpriority="high"
                    />
                </picture>
            </div>
            <CompetitionBand c={c} />
            <div className="research-competition-row">
                <span className="research-competition-eyebrow">{c.eyebrow}</span>
                {c.title && <h2 className="research-competition-title">{c.title}</h2>}
                <p className="research-competition-body">{competitionBody(c.body, c.codeLabel)}</p>
            </div>
            <CompetitionResults copy={c.results} lang={lang} />
        </div>
    );
}

/**
 * A dictionary sentence with one `{placeholder}` replaced by a link, to the
 * page in `lang` when it has translations; shown as written when the label is
 * missing or the placeholder is absent.
 */
function withLink(text, placeholder, href, label, className, lang = 'en') {
    const s = String(text || '');
    if (!label || !s.includes(placeholder)) return s;
    return s.split(placeholder).flatMap((part, i) => (i === 0 ? [part] : [
        <a key={i} className={className} href={groupPageHref(href, lang) || href}>{label}</a>,
        part,
    ]));
}

/**
 * Where a research card leads in `lang`, and what its call to action says: the
 * page in the reader's language once its page group is translated, else the
 * English page, whose call to action says it is in English (`ctaEnglish`).
 */
function cardLink(path, lang, copy) {
    const translated = groupPageHref(path, lang);
    return translated ? { href: translated, cta: copy.cta } : { href: path, cta: copy.ctaEnglish };
}

// A card's "go" arrow points along the page language's reading direction, as
// the home page's (RoleBlocks.astro): ← right to left (lib/i18n.js LANGS).
const RTL = new Set(['ar']);
const goArrow = (lang) => (RTL.has(lang) ? '←' : '→');

/**
 * The research report's card, under the page's intro: the latest report, as a
 * link to its page in the reader's language (cardLink). The path is the
 * report's (router RESEARCH_REPORT_SLUGS).
 */
export const RESEARCH_REPORT_HREF = '/research/2026-q3-report';

export function ResearchReportCard({ t, lang = 'en' }) {
    const r = t.research.report;
    const link = cardLink(RESEARCH_REPORT_HREF, lang, r);
    return (
        <a className="research-report-card" href={link.href}>
            <span className="research-report-card-tag">{r.tag} · {r.date}</span>
            <h2 className="research-report-card-title">{r.title}</h2>
            <p className="research-report-card-body">{r.body}</p>
            <span className="research-report-card-cta">{link.cta} <span aria-hidden="true">{goArrow(lang)}</span></span>
        </a>
    );
}

/**
 * The security audit release's card, first under the page's intro: a link to
 * /research/audit in the reader's language (cardLink), in the report card's type.
 */
export const RESEARCH_AUDIT_HREF = '/research/audit';

export function ResearchAuditCard({ t, lang = 'en' }) {
    const a = t.research.auditCard;
    const link = cardLink(RESEARCH_AUDIT_HREF, lang, a);
    return (
        <a className="research-report-card research-audit-card" href={link.href}>
            <span className="research-report-card-tag">{a.tag} · {a.date}</span>
            <h2 className="research-report-card-title">{a.title}</h2>
            <p className="research-report-card-body">{a.body}</p>
            <span className="research-report-card-cta">{link.cta} <span aria-hidden="true">{goArrow(lang)}</span></span>
        </a>
    );
}

/**
 * The research methodology's card, under the report's: the three research
 * loops' rings as its hero (ResearchLoops.jsx, turning in CSS), then a link to
 * /research/methodology in the reader's language (cardLink), where the same
 * rings head the page. The rings and their key repeat what the text says, so they are hidden from
 * assistive technology here; the page labels its drawing.
 */
export const RESEARCH_METHODOLOGY_HREF = '/research/methodology';

// the dictionaries name the loops innermost first; each takes its ring's colour
const METHOD_LOOP_KEYS = ['lab', 'competition', 'field'];

export function ResearchMethodologyCard({ t, lang = 'en' }) {
    const m = t.research.methodology;
    const loops = m.loops.map((l, i) => ({ ...l, key: METHOD_LOOP_KEYS[i] }));
    const link = cardLink(RESEARCH_METHODOLOGY_HREF, lang, m);
    return (
        <a className="research-method-card" href={link.href}>
            <div className="research-method-card-hero">
                <ResearchLoops />
                <ResearchLoopsKey loops={loops} hidden />
            </div>
            <div className="research-method-card-text">
                <span className="research-report-card-tag">{m.tag} · {m.topic}</span>
                <h2 className="research-report-card-title">{m.title}</h2>
                <p className="research-report-card-body">{m.body}</p>
                <span className="research-report-card-cta">{link.cta} <span aria-hidden="true">{goArrow(lang)}</span></span>
            </div>
        </a>
    );
}

/**
 * The algorithm areas, one native <details> each. Closed: the tag, the title
 * and the one-line body (the former card). Open: the current approach, the
 * implementation links and the research directions. The summary carries the
 * area's h2 (a summary may hold heading content) and the subsections are h3s,
 * so the page outline stays h1 → h2 → h3. Each area is addressable by its
 * id; the effect opens the one a /research#<id> visit names (the static
 * pages run the same function from an inline script instead).
 */
export function ResearchAreas({ t }) {
    const labels = t.research.areaLabels;
    useEffect(() => {
        const open = () => openResearchArea(window.location.hash);
        open();
        window.addEventListener('hashchange', open);
        return () => window.removeEventListener('hashchange', open);
    }, []);
    return (
        <div className="research-areas">
            {t.research.papers.map(p => (
                <details className="research-area" id={researchAreaId(p.tag)} key={p.tag}>
                    <summary className="research-area-summary">
                        <span className="card-eyebrow research-area-tag">{p.tag}</span>
                        <h2 className="card-title research-area-title">{p.title}</h2>
                        <span className="card-body research-area-lead">{p.body}</span>
                    </summary>
                    <div className="research-area-body">
                        <h3 className="research-area-subtitle">{labels.approach}</h3>
                        <p>{p.approach}</p>
                        <h3 className="research-area-subtitle">{labels.implementation}</h3>
                        <ul className="research-area-links">
                            {p.links.map(l => (
                                <li key={l.href}>
                                    <a className="card-link" href={l.href} {...external}>{l.label}</a>
                                </li>
                            ))}
                        </ul>
                        <h3 className="research-area-subtitle">{labels.directions}</h3>
                        <p>{p.directions}</p>
                    </div>
                </details>
            ))}
        </div>
    );
}

/**
 * The page-level notes after the areas: how the block exports are
 * anonymized, and the program for researchers and builders (its `{vdp}`
 * placeholder renders as the link to the Vulnerability Disclosure Program, in
 * the page's language).
 */
export function ResearchNotes({ t, lang = 'en' }) {
    const { anonymization: a, researchers: r } = t.research;
    return (
        <>
            <div className="research-subsection" id="anonymization">
                <h2 className="research-subsection-title">{a.title}</h2>
                <p className="research-subsection-body">{a.body}</p>
            </div>
            <div className="research-subsection" id="researchers">
                <h2 className="research-subsection-title">{r.title}</h2>
                <p className="research-subsection-body">{withLink(r.body, '{vdp}', '/vdp', r.vdpLabel, 'research-subsection-link', lang)}</p>
            </div>
        </>
    );
}

/** Audits and papers at the bottom of the research page. */
export function ResearchFoot({ t }) {
    const a = t.research.audits;
    return (
        <div className="research-subsection">
            <h2 className="research-subsection-title">{a.title}</h2>
            <p className="research-subsection-note">{a.intro}</p>
            <ul className="research-audits">
                {a.items.map(item => {
                    const href = AUDIT_REPORT_URLS[item.id];
                    return (
                        <li
                            key={item.id}
                            className={'research-audit' + (item.pending ? ' research-audit--pending' : '')}
                        >
                            <span className="research-audit-tag">{item.tag || a.tag}</span>
                            {href ? (
                                <a
                                    className="research-audit-link"
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {item.name}
                                </a>
                            ) : (
                                <span className="research-audit-name">{item.name}</span>
                            )}
                            <span className="research-audit-firm">{item.firm}</span>
                            {item.status && <span className="research-audit-status">{item.status}</span>}
                            {item.scope && <span className="research-audit-detail">{item.scope}</span>}
                            {item.note && <span className="research-audit-detail">{item.note}</span>}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
