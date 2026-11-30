// The research-audit page group: /research/audit, the release on Cure53's
// security audit of URnetwork (URN-01, November 2026), with the report PDF.
// Its copy unit is this directory (react/src/i18n/README.md).
export default {
    paths: ['/research/audit'],
    localized: true,
    // Cure53's two quotes, kept in their original English on every language's
    // page (each followed by a translation, labelled as one)
    allowEnglish: [
        // the first quote, compared sentence by sentence
        '"The underlying cryptographic primitives, key sizes, and random number generation are astutely configured.',
        'Furthermore, custom constructions meet their documented design goals, while side-channel testing across cryptographic implementations did not yield any timing flaws."',
        '"Algorithm selection and intended construction behavior are evidently understood by the in-house team."',
    ],
};
