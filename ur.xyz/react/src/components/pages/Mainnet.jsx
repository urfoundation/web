import React from 'react';
import Section from '../Section';
import { EXTERNAL, isExternal } from '../../lib/links';
import timeline from '../../data/mainnet-timeline.json';
import { mainnetActions, mainnetAfterEpochs, mainnetBeforeEpochs, mainnetEpochs, mainnetNotices } from '../../data/mainnet';
import { loadPageCopy } from '../../i18n/page-copy.js';
import { interpolate, plural } from '../../i18n/format.js';
import { groupPageHref } from '../../../../astro/src/lib/route-localization.js';
import {
    amountText,
    epochBlocks,
    epochDays,
    epochWhen,
    groupByEpoch,
    isApproximate,
    runs,
    shortHex,
    sourceLink,
    sourceRows,
    whenParts,
} from './mainnet/timeline';
import { localizeActions, localizeEpochs, localizeEvents, localizeNotices } from './mainnet/copy';
import { keepNoticeInView, noticeAt, noticeClicks } from './mainnet/notices';
import { summaryModel } from './mainnet/summary';
import MainnetSummary from './mainnet/MainnetSummary';
import '../RoadmapTrack.css';
import './Mainnet.css';

// The page's words in every language (i18n/pages/mainnet): its own, the data's
// (data/mainnet.js: the notices, the box, the epochs) and the milestones'.
const pageCopy = await loadPageCopy('mainnet');
const dataCopy = await loadPageCopy('mainnet/data');
const timelineCopy = await loadPageCopy('mainnet/timeline');

/**
 * MainnetPage — the /mainnet page body: the SN25 mainnet launch timeline.
 *
 * Renders only what goes inside <main class="section-page">: the SPA's
 * SectionPage (App.jsx) and the Astro pages (astro/src/pages/mainnet.astro
 * and its /<lang>/mainnet twins, through components/routes/MainnetRoute.astro)
 * provide the Disclaimer + Nav + Footer shell around it, so the renders share
 * one source. The milestones are data (data/mainnet-timeline.json), grouped by
 * the payout epochs of data/mainnet.js and drawn on the roadmap's vertical
 * track (RoadmapTrack.css). Every word is the page's copy in `lang`
 * (i18n/pages/mainnet, components/pages/mainnet/copy.js); the dates,
 * statuses, figures and links are the data's in every language, and the
 * notices are newest first in every language, as the data sorts them. Apart
 * from the summary's "now" and the notices' opening and closing, it needs no
 * browser: the Astro page renders it to static HTML, and its own script opens
 * and closes the notices (mainnet/notices.js).
 *
 * `updated` is the day the page's content last changed (the sitemap's
 * lastmod), which only the static build knows; the SPA leaves it out.
 *
 * Under the title, the launch at a glance (mainnet/MainnetSummary.jsx)
 * draws the epochs and the key milestones on one axis, with "now", which
 * needs the visitor's clock. The SPA renders it here; the static page,
 * which renders the rest without script, passes it in as `summary`, an
 * island that hydrates by itself, given its model in the page's language.
 */
export default function MainnetPage({ lang = 'en', updated = null, summary = null }) {
    const t = pageCopy(lang);
    const data = dataCopy(lang);
    const events = localizeEvents(timeline.events, timelineCopy(lang));
    const notices = localizeNotices(mainnetNotices, data, t);
    const epochs = localizeEpochs(mainnetEpochs, data);
    const groups = groupByEpoch(events, epochs, {
        before: { ...mainnetBeforeEpochs, ...data.before },
        after: { ...mainnetAfterEpochs, ...data.after },
        t,
    });
    const grouped = new Set(groups.map((group) => group.id));

    return (
        <div className="mainnet-page">
            {notices.map((notice) => <MainnetNotice key={notice.id} notice={notice} lang={lang} t={t} />)}
            <MinerActions actions={localizeActions(mainnetActions, data)} lang={lang} t={t} />

            <Section id="mainnet" eyebrow={t.intro.eyebrow} title={t.intro.title} headingLevel="h1">
                <div className="mainnet-lede">
                    <p>{t.intro.lede}</p>
                    <p className="mainnet-note">
                        {fill(t.intro.note, {
                            scheduled: <span className="roadmap-flag" data-status="scheduled">{t.labels.status.scheduled}</span>,
                            planned: <span className="roadmap-flag" data-status="planned">{t.labels.status.planned}</span>,
                        })}
                    </p>
                </div>
                {summary || <MainnetSummary model={summaryModel(events, mainnetEpochs, { t })} />}
            </Section>

            <Section id="settlement" eyebrow={t.settlement.eyebrow} title={t.settlement.title}>
                {t.settlement.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <ol className="mainnet-epochs" aria-label={t.settlement.epochsAria}>
                    {epochs.map((epoch) => {
                        const id = `epoch-${epoch.number}`;
                        const row = (
                            <>
                                <span className="mainnet-epoch-no">{runs(t.labels.epoch, { number: epoch.number })}</span>{' '}
                                <span className="mainnet-epoch-days"><When parts={whenParts(epochDays(epoch), { t })} /></span>{' '}
                                <span className="mainnet-epoch-by" data-settlement={epoch.settlement}>{t.labels.settlement[epoch.settlement]}</span>
                                {epoch.captureTheFlag && <>{' '}<FlagTag t={t} /></>}
                            </>
                        );
                        return (
                            <li key={epoch.number}>
                                {grouped.has(id) ? <a href={`#${id}`}>{row}</a> : <div>{row}</div>}
                            </li>
                        );
                    })}
                </ol>
            </Section>

            <Section id="milestones" eyebrow={t.milestones.eyebrow} title={t.milestones.title}>
                {groups.map((group) => <MilestoneGroup key={group.id} group={group} explorers={timeline.explorers} lang={lang} t={t} />)}
                <p className="mainnet-fine">
                    {t.milestones.fine}
                    {updated && <>{after(t.milestones.fine, fill(t.milestones.updated, { date: <time dateTime={updated}>{updated}</time> }))}</>}
                </p>
            </Section>
        </div>
    );
}

/**
 * A template's runs as React children (timeline.js runs): the words as text,
 * each element value in its place with a key.
 */
function fill(template, values) {
    return runs(template, values).map((part, index) => (React.isValidElement(part) ? React.cloneElement(part, { key: index }) : part));
}

/**
 * Runs that follow `sentence`: a space before their first word, as after an
 * English full stop, but none after a Chinese one (。), which takes no space.
 */
function after(sentence, parts) {
    if (/[。！？]$/u.test(sentence)) return parts;
    return typeof parts[0] === 'string' ? [` ${parts[0]}`, ...parts.slice(1)] : [' ', ...parts];
}

/**
 * One of the dated notices above the box at the top (data/mainnet.js
 * mainnetNotices, which lists them newest first), anchored at its id, with a
 * link to its full text or to its milestone. Its date is the day it was
 * posted, as the page's language writes it (copy.js noticeDate).
 *
 * Closed, it shows only its header: the dateline, the title and "Expand"
 * with a chevron (mainnet/notices.js). The header is the notice's button,
 * inside its h2, an h2 under the page's single h1 like the box's headline; a
 * tap anywhere on the card opens or closes it, and the address can point at
 * it (/mainnet#notice). The text stays in the HTML, closed with CSS, and the
 * static page, which runs no React here, opens and closes the same markup
 * with its own script (notices.js wireNotices). "Expand" and "Collapse" are
 * the eye's: a screen reader hears the button's state (aria-expanded). A
 * notice with a table (data/mainnet.js `table`) shows it after its
 * paragraphs, and a notice with `links` puts each in its paragraphs where
 * they name it ({stake7}), as a transaction's short hash (TxLink).
 */
function MainnetNotice({ notice, lang, t }) {
    const [open, setOpen] = React.useState(false);
    // the button states aria-expanded only once script runs: the static HTML, open without script, claims no state
    const [live, setLive] = React.useState(false);
    const section = React.useRef(null);
    React.useEffect(() => {
        setLive(true);
        const follow = () => {
            if (noticeAt(window.location.hash) === section.current) setOpen(true);
        };
        follow();
        window.addEventListener('hashchange', follow);
        return () => window.removeEventListener('hashchange', follow);
    }, []);
    // the card's clicks (notices.js noticeClicks), made once: they read the state through a ref
    const isOpen = React.useRef(open);
    isOpen.current = open;
    const toggle = React.useMemo(() => noticeClicks(() => {
        if (isOpen.current) keepNoticeInView(section.current);
        setOpen((was) => !was);
    }), []);
    const external = isExternal(notice.link.href) ? EXTERNAL : {};
    const titleId = `${notice.id}-heading`;
    const textId = `${notice.id}-text`;
    return (
        <section className="mainnet-notice" id={notice.id} aria-labelledby={titleId} data-open={open ? '' : undefined} ref={section}>
            {/* the card answers a tap; its button is the control for the keyboard and a screen reader */}
            <div className="mainnet-notice-box" role="note" onClick={toggle}>
                <h2 className="mainnet-notice-heading">
                    <button type="button" className="mainnet-notice-toggle" aria-expanded={live ? open : undefined} aria-controls={textId}>
                        <span className="mainnet-notice-date">{runs(t.noticeDate, { date: notice.dateText })}</span>
                        <span className="mainnet-notice-title" id={titleId}>{notice.title}</span>
                        <span className="mainnet-notice-more" aria-hidden="true" data-nosnippet="">
                            <span className="mainnet-notice-more-label" data-shows="closed">{t.noticeToggle.expand}</span>
                            <span className="mainnet-notice-more-label" data-shows="open">{t.noticeToggle.collapse}</span>
                            <svg className="mainnet-notice-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                                <path d="M2.5 4.25 6 7.75l3.5-3.5" />
                            </svg>
                        </span>
                    </button>
                </h2>
                <div className="mainnet-notice-panel" id={textId}>
                    <div className="mainnet-notice-clip">
                        <div className="mainnet-notice-text">
                            {notice.paragraphs.map((paragraph) => <p className="mainnet-notice-body" key={paragraph}>{notice.links ? fill(paragraph, noticeLinks(notice.links, t)) : paragraph}</p>)}
                            {notice.table && <NoticeTable id={`${notice.id}-table`} table={notice.table} lang={lang} t={t} />}
                            <a className="mainnet-notice-link" href={notice.link.href} {...external}>{notice.link.label} <span aria-hidden="true">{t.labels.arrow}</span></a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/**
 * A notice's table (data/mainnet.js `table`, copy.js localizeTable): its
 * caption, a heading per column, and a row per epoch, headed by the epoch's
 * name. A cell holds what the data gives it, in this order: an amount of
 * alpha (`alpha`, written as the page writes figures, timeline.js
 * amountText), a day (`date`, as the summary writes a day), words (`text`)
 * and the transactions that show it (`sources`, as a milestone's), each
 * linked to its explorer by its short hash; a cell the data leaves out is a
 * dash. On a narrow screen the table scrolls sideways in its frame, which
 * takes the keyboard's focus for that, and a tap on it leaves the notice
 * open (notices.js noticeClick).
 */
function NoticeTable({ id, table, lang, t }) {
    const captionId = `${id}-caption`;
    const columns = Object.keys(table.columns).filter((key) => key !== 'epoch');
    return (
        <div className="mainnet-notice-table" id={id} role="region" aria-labelledby={captionId} tabIndex={0}>
            <table>
                <caption id={captionId}>{table.caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">{table.columns.epoch}</th>
                        {columns.map((key) => <th scope="col" key={key}>{table.columns[key]}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {table.rows.map((row) => {
                        const name = runs(t.labels.epoch, { number: row.epoch }).join('');
                        return (
                            <tr key={row.epoch}>
                                <th scope="row">{name}</th>
                                {columns.map((key) => (
                                    <td key={key}><TableCell cell={row[key]} where={`${name} · ${table.columns[key]}`} lang={lang} t={t} /></td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/** One cell of a notice's table: its amount, day, words and transactions, or a dash. `where` names it for a screen reader. */
function TableCell({ cell, where, lang, t }) {
    const amount = cell?.alpha === undefined ? null : amountText(cell.alpha, lang);
    const day = cell?.date ? new Date(Date.parse(cell.date)) : null;
    const links = (cell?.sources || []).map((source) => ({ source, link: sourceLink(source, timeline.explorers, t) })).filter(({ link }) => link);
    if (!amount && !day && !cell?.text && links.length === 0) return <span className="mainnet-table-none">—</span>;
    return (
        <>
            {amount && <span className="mainnet-table-alpha">{amount}{'\u00a0'}α</span>}
            {day && (
                <span className="mainnet-table-day">
                    <time dateTime={cell.date}>{interpolate(t.dates.monthDay, { month: t.dates.months[day.getUTCMonth()], date: day.getUTCDate() })}</time>
                </span>
            )}
            {cell.text && <span className="mainnet-table-words">{cell.text}</span>}
            {links.length > 0 && (
                <span className="mainnet-table-sources">
                    {links.map(({ source }) => <TxLink key={`${source.kind}:${source.ref}`} source={source} where={where} t={t} />)}
                </span>
            )}
        </>
    );
}

/**
 * A transaction as a notice shows it, in its table or its text: its short
 * hash, in the code face, linked to its explorer (timeline.js sourceLink; a
 * Solana signature as a Bittensor hash). Its accessible name is the link's
 * words, then `where` (the table's cell), then the hash it shows, so two links
 * side by side are told apart. Nothing while the source has no usable ref.
 */
function TxLink({ source, where = '', t }) {
    const link = sourceLink(source, timeline.explorers, t);
    if (!link) return null;
    const external = isExternal(link.href) ? EXTERNAL : {};
    const short = shortHex(source.ref);
    return (
        <a className="mainnet-tx" href={link.href} {...external} aria-label={interpolate(t.labels.sourceAria, { action: link.text, label: where ? `${where} · ${short}` : short })}>
            <code translate="no">{short}</code>{external.target && <span aria-hidden="true"> ↗</span>}
        </a>
    );
}

/** A notice's `links` (data/mainnet.js), by name, as the TxLinks its paragraphs put in place of {name}. */
function noticeLinks(links, t) {
    return Object.fromEntries(Object.entries(links).map(([name, source]) => [name, <TxLink source={source} t={t} />]));
}

/**
 * A link of the page's data to a page of this site, in the page's language
 * once that page has translations (/docs/miner#1-install is
 * /de/docs/miner#1-install on /de/mainnet); any other link as it is.
 */
const localHref = (href, lang) => groupPageHref(href, lang) || href;

/**
 * The box at the top: mainnet is live, and what miners need to do now
 * (data/mainnet.js, copy.js localizeActions). It comes before the timeline's
 * own title, so its headline is an h2 under the page's single h1.
 */
function MinerActions({ actions, lang, t }) {
    const links = Object.fromEntries(actions.links.map((link, index) => [`link${index + 1}`, <a href={localHref(link.href, lang)}>{link.text}</a>]));
    return (
        <section className="mainnet-actions" id="actions" aria-labelledby="actions-heading">
            <div className="mainnet-actions-box">
                <h2 className="mainnet-actions-headline" id="actions-heading">{actions.headline}</h2>
                <h3 className="mainnet-actions-title">{actions.title}</h3>
                <ol className="mainnet-actions-steps">
                    {actions.steps.map((step, index) => (
                        <li key={step.title}>
                            <span className="mainnet-actions-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                            <div className="mainnet-actions-step">
                                <p><strong>{step.title}</strong> {step.detail}</p>
                                {step.link && <a className="mainnet-actions-link" href={localHref(step.link.href, lang)}>{step.link.label} <span aria-hidden="true">{t.labels.arrow}</span></a>}
                            </div>
                        </li>
                    ))}
                </ol>
                <p className="mainnet-actions-closing">{fill(actions.closing, links)}</p>
            </div>
        </section>
    );
}

/**
 * Capture the flag beside an epoch's settlement: an epoch in which it pays
 * beside the provider pool (data/mainnet.js `captureTheFlag`), in its row of
 * the epoch list and over its milestones, with a pennant. No epoch carries it
 * yet: its first epoch is to be announced, and the epoch then takes the flag.
 */
function FlagTag({ t }) {
    return (
        <span className="mainnet-epoch-flag">
            <svg className="mainnet-flag-icon" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                <path className="mainnet-flag-pole" d="M2.75 11.25V1" />
                <path className="mainnet-flag-cloth" d="M3.5 1.25h6.25L8.25 3.6l1.5 2.35H3.5z" />
            </svg>
            {t.labels.captureTheFlag}
        </span>
    );
}

/** A date's runs (timeline.js whenParts), the dated ones as <time>. */
function When({ parts }) {
    return parts.map((part, index) => (part.dateTime
        ? <time key={index} dateTime={part.dateTime}>{part.text}</time>
        : <React.Fragment key={index}>{part.text}</React.Fragment>));
}

/** One payout epoch (or the milestones before or after them) and its track. */
function MilestoneGroup({ group, explorers, lang, t }) {
    const { epoch } = group;
    const headingId = `${group.id}-heading`;
    const about = [group.summary, epoch && epochBlocks(epoch, { lang, t })].filter(Boolean).join(' · ');
    return (
        <section className="mainnet-group" id={group.id} aria-labelledby={headingId}>
            <header className="mainnet-group-head">
                <h3 id={headingId}>{group.title}</h3>
                {epoch && (
                    <p className="mainnet-group-when">
                        <When parts={whenParts(epochWhen(epoch), { approxStart: Boolean(epoch.start.projected), approxEnd: Boolean(epoch.end.projected), t })} />
                    </p>
                )}
                {(epoch || about) && (
                    <p className="mainnet-group-sub">
                        {epoch && <span className="mainnet-epoch-by" data-settlement={epoch.settlement}>{t.labels.settlement[epoch.settlement]}</span>}
                        {epoch?.captureTheFlag && <>{' '}<FlagTag t={t} /></>}
                        {epoch && about && ' '}
                        {about && <span className="mainnet-group-about">{about}</span>}
                    </p>
                )}
            </header>
            <ol className="roadmap mainnet-track">
                {group.events.map((event) => <Milestone key={event.id} event={event} explorers={explorers} lang={lang} t={t} />)}
            </ol>
        </section>
    );
}

/** One milestone: its date and status, what happens, and its sources. */
function Milestone({ event, explorers, lang, t }) {
    const { rows, folded } = sourceRows(event.sources, explorers, { t });
    return (
        <li className="roadmap-stop" id={event.id} data-status={event.status}>
            <span className="roadmap-node" aria-hidden="true" />
            <div className="roadmap-content">
                <div className="roadmap-meta">
                    <span className="roadmap-date"><When parts={whenParts(event.when, { approxStart: isApproximate(event, event.when), t })} /></span>{' '}
                    <span className="roadmap-flag" data-status={event.status}>{t.labels.status[event.status] || event.status}</span>
                </div>
                <h4 className="roadmap-title">{event.title}</h4>
                <p className="roadmap-body">{event.detail}</p>
                {rows.length > 0 && (
                    <ul className="mainnet-sources" aria-label={interpolate(t.labels.sourcesAria, { title: event.title })}>
                        {rows.map(({ source, link }) => <Source key={`${source.kind}:${source.ref}`} source={source} link={link} lang={lang} t={t} />)}
                    </ul>
                )}
                {/* a run of transactions (a deployment's) is listed, closed, under its contracts */}
                {folded.length > 0 && (
                    <details className="mainnet-sources-more">
                        <summary>{runs(plural(lang, folded.length, t.labels.transactions), { count: folded.length })}</summary>
                        <ul className="mainnet-sources" aria-label={interpolate(t.labels.transactionsAria, { title: event.title })}>
                            {folded.map(({ source, link }) => <Source key={`${source.kind}:${source.ref}`} source={source} link={link} lang={lang} t={t} />)}
                        </ul>
                    </details>
                )}
            </div>
        </li>
    );
}

/** A source with a ref: its label, a contract's address in the code face, and the link. */
function Source({ source, link, lang, t }) {
    const external = isExternal(link.href) ? EXTERNAL : {};
    const arrow = external.target ? <span aria-hidden="true"> ↗</span> : null;
    if (source.kind === 'doc') {
        return <li><a href={localHref(link.href, lang)} {...external}>{link.text}{arrow}</a></li>;
    }
    return (
        <li>
            <span className="mainnet-source-label">{source.label}</span>{' '}
            {link.value && <><code title={link.value} translate="no">{shortHex(link.value)}</code>{' '}</>}
            <a href={link.href} {...external} aria-label={interpolate(t.labels.sourceAria, { action: link.text, label: source.label })}>{link.text}{arrow}</a>
        </li>
    );
}
