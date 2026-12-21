// The two sentences of the disclaimer bar run on as one line of text: a space
// between them, none after a CJK full stop (zh).
function joinSentences(protocol, products) {
    if (!protocol) return products;
    return /[。！？]$/.test(protocol) ? `${protocol}${products}` : `${protocol} ${products}`;
}

export function getDisclaimerCopy(disclaimer = {}) {
    if (disclaimer.protocol && disclaimer.products) {
        return {
            protocol: disclaimer.protocol,
            products: disclaimer.products,
            text: joinSentences(disclaimer.protocol, disclaimer.products),
        };
    }

    const protocol = disclaimer.before ?? '';
    return {
        protocol,
        products: 'ur.io',
        text: protocol ? `${protocol} ur.io` : 'ur.io',
    };
}

// Where the whole bar links: ur.io, the network operator's site, in a new tab.
export const DISCLAIMER_HREF = 'https://ur.io';
