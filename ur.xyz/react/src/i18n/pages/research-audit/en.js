// The security audit page's English (/research/audit): the owner's release on
// Cure53's audit, verbatim. quote1Translation and quote2Translation are Cure53's
// words; the page shows them in English in every language, and these keys are
// the translations shown under them.
export default {
    name: "Security audit",
    eyebrow: "Research · Security audit",
    metaTitle: "Security Audit by Cure53 | UR",
    description: "Cure53's independent security audit of URnetwork's cryptography and protocols, November 2026, and the full report as a PDF.",
    release: "FOR IMMEDIATE RELEASE",
    heading: "URnetwork Completes First Independent Security Audit with Cure53, Verifying Cryptographic Foundations and Remediating All Findings",
    subtitle: "Four-auditor white-box review validates URnetwork’s core cryptography with zero side-channel timing flaws; all nine identified protocol and networking issues have been resolved and re-verified by Cure53.",
    dateline: "San Francisco, CA - November 29, 2026",
    intro: "Bring Your, Inc. (d.b.a. URnetwork), the member-powered privacy network, today announced the completion of its first independent security audit, conducted by Berlin-based security firm Cure53.",
    scope: "The intensive white-box penetration test and source code audit spanned 22 auditor-days across two weeks in November 2026. A team of four Cure53 specialists examined URnetwork’s core architecture, including its connect protocol, data plane, session encryption, and peer identity mechanisms.",
    highlight: "Cure53’s final report highlighted the strength of URnetwork’s cryptographic engineering and zeroed in on the soundness of its core security design:",
    quote1Translation: "\"The underlying cryptographic primitives, key sizes, and random number generation are astutely configured. Furthermore, custom constructions meet their documented design goals, while side-channel testing across cryptographic implementations did not yield any timing flaws.\"",
    concluding: "In its concluding assessment of the codebase, Cure53 further noted:",
    quote2Translation: "\"Algorithm selection and intended construction behavior are evidently understood by the in-house team.\"",
    findings: "Consistent with the goals of an adversarial white-box assessment, Cure53 identified nine exploitable vulnerabilities across higher-level connection management, egress filtering, and resource handling. Working closely with Cure53 through live reporting, the URnetwork engineering team resolved every finding, and Cure53 independently verified that all nine issues have been fixed and no longer exist. The latest published releases carry all fixes.",
    colwellQuote: "“We built URnetwork to deliver on the promise of everyday encryption for everyone. This audit is an important step for us to continue to show our transparency and strengthen our development process.”",
    colwellAttribution: "— Brien Colwell, Developer",
    report: "The full Cure53 audit report is available at {link}.",
    aboutHeading: "About URnetwork",
    aboutBody: "URnetwork is a privacy network powered by its members. Rather than routing traffic through centralized datacenter VPN servers, URnetwork routes user traffic through participating members' devices, providing decentralized privacy and resilience. Learn more at {site}.",
    mediaHeading: "Media Contact",
    translationLabel: "Translation",
};
