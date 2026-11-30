import React from 'react';
import { loadPageCopy } from '../../i18n/page-copy.js';
import '../Section.css';
import './ResearchAudit.css';

export const RESEARCH_AUDIT_PATH = '/research/audit';
// the report itself, hosted on this site (react/public/audits/, mirrored into
// astro/public by sync-public); English in every language
export const CURE53_AUDIT_PDF = '/audits/cure53-urn-01-2026-11.pdf';
// the release's date, for the page's head (Article datePublished)
export const AUDIT_PUBLISHED = '2026-11-29';

// Cure53's words, verbatim from the report, in every language. The group
// lists them in allowEnglish (i18n/pages/research-audit/group.js).
const CURE53_QUOTES = [
    '"The underlying cryptographic primitives, key sizes, and random number generation are astutely configured. Furthermore, custom constructions meet their documented design goals, while side-channel testing across cryptographic implementations did not yield any timing flaws."',
    '"Algorithm selection and intended construction behavior are evidently understood by the in-house team."',
];

const pageCopy = await loadPageCopy('research-audit');

/** A translated string with nodes spliced in for its {placeholders}. */
function splice(text, nodes) {
    const out = [];
    let last = 0;
    for (const m of text.matchAll(/\{([A-Za-z]\w*)\}/g)) {
        if (!(m[1] in nodes)) continue;
        if (m.index > last) out.push(text.slice(last, m.index));
        out.push(<React.Fragment key={out.length}>{nodes[m[1]]}</React.Fragment>);
        last = m.index + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
}

/**
 * ResearchAuditPage — /research/audit: the owner's release on Cure53's
 * security audit of URnetwork's cryptography and protocols (URN-01, November
 * 2026), and the link to the full report. The release text only: no findings
 * table and no summary of the report. Cure53's two quotes stay in English in
 * every language, each followed by a translation labelled as one.
 *
 * Renders only what goes inside <main class="section-page">: the SPA's
 * SectionPage (App.jsx) and the Astro route
 * (astro/src/components/routes/ResearchAuditRoute.astro) both wrap it in the
 * shared Disclaimer / Nav / Footer shell. Static: no island. Its words are the
 * copy unit i18n/pages/research-audit, in the page's language (`lang`).
 */
export default function ResearchAuditPage({ lang = 'en' }) {
    const t = pageCopy(lang);
    const english = lang !== 'en' ? { lang: 'en', dir: 'ltr' } : {};
    const quote = (i, translation) => (
        <blockquote className="ra-quote">
            <p {...english}>{CURE53_QUOTES[i]}</p>
            {lang !== 'en' && (
                <p className="ra-translation">
                    <span className="ra-translation-label">{t.translationLabel}:</span> {translation}
                </p>
            )}
        </blockquote>
    );
    const pdfUrl = `https://ur.xyz${CURE53_AUDIT_PDF}`;
    return (
        <div className="ra-page">
            <section id="audit" className="section ra-release" aria-labelledby="ra-title">
                <div className="section-inner">
                    <header className="section-header">
                        <span className="section-eyebrow">{t.eyebrow}</span>
                        <h1 className="section-title ra-title" id="ra-title">{t.heading}</h1>
                        <div className="section-rule" aria-hidden="true" />
                    </header>
                    <article className="section-body ra-body">
                        <p className="ra-kicker">{t.release}</p>
                        <p className="ra-subtitle">{t.subtitle}</p>
                        <p><strong>{t.dateline}</strong> — {t.intro}</p>
                        <p>{t.scope}</p>
                        <p>{t.highlight}</p>
                        {quote(0, t.quote1Translation)}
                        <p>{t.concluding}</p>
                        {quote(1, t.quote2Translation)}
                        <p>{t.findings}</p>
                        <blockquote className="ra-quote">
                            <p>{t.colwellQuote}</p>
                            <p className="ra-attribution">{t.colwellAttribution}</p>
                        </blockquote>
                        <p className="ra-report">
                            {splice(t.report, {
                                link: <a href={CURE53_AUDIT_PDF} hrefLang="en" type="application/pdf" dir="ltr">{pdfUrl}</a>,
                            })}
                        </p>
                        <h2 className="ra-h2">{t.aboutHeading}</h2>
                        <p>{splice(t.aboutBody, { site: <a href="https://ur.io" dir="ltr">https://ur.io</a> })}</p>
                        <h2 className="ra-h2">{t.mediaHeading}</h2>
                        <p className="ra-contact" dir="ltr">
                            URnetwork
                            <br />
                            <a href="mailto:support@ur.io">support@ur.io</a>
                            <br />
                            <a href="https://ur.io">https://ur.io</a>
                        </p>
                    </article>
                </div>
            </section>
        </div>
    );
}
