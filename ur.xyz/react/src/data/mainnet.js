/**
 * The SN25 mainnet launch timeline (/mainnet): the box at its top that tells
 * miners what to do, and the payout epochs the page groups its milestones by.
 * The milestones themselves, and the explorers their
 * sources link to, are data/mainnet-timeline.json; edit that file when a
 * milestone happens, moves, or gains a transaction. A milestone's status is
 * done, in_progress, scheduled (set for a fixed time, shown at that time) or
 * planned (a plan, its time shown as approximate, ≈). A key milestone
 * (`key: true`) is also marked on the summary timeline under the page's title
 * (components/pages/mainnet/summary.js), which draws these epochs as its bands.
 *
 * These are UR settlement epochs, not the chain's 72-minute tempo: epoch 0 was
 * a 7,200-block bootstrap, and each later epoch is 50,400 blocks (7 days at 12
 * seconds a block). Each boundary is the coordinator's epochStartBlock /
 * epochEndBlock, as recorded in the sn repo (mainnet/LAUNCH.md); its time is
 * that block's timestamp once the block exists, and until then a projection
 * from the block number (`projected`), which the page marks with ≈.
 * `settlement` is what pays the epoch: 'v1' (version 1) or 'v2' (settlement
 * v2, from epoch 4: epoch 3 began before the v2 pool was registered, so it
 * stayed on version 1, and its funding is recovered: see its notice below).
 * `captureTheFlag: true` marks an epoch in which capture the flag pays beside
 * the provider pool, and the page flags it in the epoch's row and over its
 * milestones. No epoch listed carries it: capture the flag starts with epoch
 * 13, after the last epoch listed (the notice of December 31, 2026, below).
 *
 * Plain data with no imports: the page, the SPA and the node test
 * (tests/mainnet-timeline.test.mjs) all read it. Its one rule is the order of
 * the notices at the top, newest first (newestFirst, below).
 */

export const mainnetEpochs = [
    {
        number: 0,
        settlement: 'v1',
        summary: 'Bootstrap, no payout root',
        start: { block: 9240028, time: '2026-10-08T18:08:12Z' },
        end: { block: 9247228, time: '2026-10-09T18:09:00Z' },
    },
    {
        number: 1,
        settlement: 'v1',
        summary: 'The first payout epoch',
        start: { block: 9247228, time: '2026-10-09T18:09:00Z' },
        end: { block: 9297628, time: '2026-10-16T18:09:00Z', projected: true },
    },
    {
        number: 2,
        settlement: 'v1',
        summary: 'Version 1',
        start: { block: 9297628, time: '2026-10-16T18:09:00Z', projected: true },
        end: { block: 9348028, time: '2026-10-23T18:09:00Z', projected: true },
    },
    {
        number: 3,
        settlement: 'v1',
        summary: 'Version 1: the v2 pool was not registered in time',
        start: { block: 9348028, time: '2026-10-23T18:09:00Z', projected: true },
        end: { block: 9398428, time: '2026-10-30T18:25:00Z', projected: true },
    },
    {
        number: 4,
        settlement: 'v2',
        summary: 'The first settlement v2 epoch',
        start: { block: 9398428, time: '2026-10-30T18:25:00Z', projected: true },
        end: { block: 9448828, time: '2026-11-06T18:25:00Z', projected: true },
    },
    {
        number: 5,
        settlement: 'v2',
        summary: 'The first settlement v2 close and claims',
        start: { block: 9448828, time: '2026-11-06T18:25:00Z', projected: true },
        end: { block: 9499228, time: '2026-11-13T18:25:00Z', projected: true },
    },
    {
        number: 6,
        settlement: 'v2',
        summary: 'Its usage prices the first demand deposit',
        start: { block: 9499228, time: '2026-11-13T18:25:00Z', projected: true },
        end: { block: 9549628, time: '2026-11-20T18:25:00Z', projected: true },
    },
    {
        number: 7,
        settlement: 'v2',
        summary: 'The first epoch with priced demand deposits',
        start: { block: 9549628, time: '2026-11-20T18:25:00Z', projected: true },
        end: { block: 9600028, time: '2026-11-27T18:33:24Z' },
    },
    {
        number: 8,
        settlement: 'v2',
        summary: 'Zero price as a bridge; its root also pays epoch 7',
        start: { block: 9600028, time: '2026-11-27T18:33:24Z' },
        end: { block: 9650428, time: '2026-12-04T18:35:24Z' },
    },
];

// the milestones before the first epoch listed above, and after the last
// (the page names that group after the last epoch's number). The epochs run to
// epoch 8: the extender pool, which starts with epoch 9, is listed after it.
// The first settlement v2 cycle, which once came after the last epoch, is
// epoch 5's.
export const mainnetBeforeEpochs = { title: 'Before launch' };
export const mainnetAfterEpochs = {};

export const SECONDS_PER_BLOCK = 12;

// The box at the top of the page: what miners need to do now. Its dates are
// the milestones' (tests/mainnet-timeline.test.mjs holds them together): the
// priority that replaced the modern provider gate on October 28; epoch 4, where
// settlement v2 started, at about 18:25 UTC on October 30; and the first v2
// claims, at 19:10 UTC on November 8. A link goes only to a page the site has:
// the miner guide's install and wallet sections, and the operators' apps on
// /operators.
export const mainnetActions = {
    headline: 'Mainnet is live!',
    title: 'What miners do',
    steps: [
        {
            title: 'Install the new miner.',
            detail: 'Since October 28, providers verified as modern are drawn first in Quality and Speed, so the old miner is deprioritized.',
            link: { label: 'Miner guide: Install', href: '/docs/miner#1-install' },
        },
        {
            title: 'Register your Bittensor wallet in the new miner.',
            detail: 'Your rewards are associated with the wallet you register.',
            link: { label: 'Miner guide: Run setup', href: '/docs/miner#2-run-setup' },
        },
        {
            title: 'Settlement v2 pays every epoch from epoch 4.',
            detail: "Settlement v2 started with epoch 4, from about October 30, 18:25 UTC, so version 1's limit of 1,500 paid miners an epoch no longer applies. Its first claims opened on November 8, at 19:10 UTC. Epoch 3's funding is recovered, as the epoch 3 notice at the top explains.",
        },
    ],
    // the closing paragraph, in runs; a run with an href is a link
    closing: [
        { text: 'With settlement v2 active, the subnet is set up to run itself and scale to millions of miners. New miners can participate in Bittensor from ' },
        { text: 'the apps', href: '/operators' },
        { text: ' with zero Bittensor experience.' },
    ],
};

// The dated notices above the box at the top, each in its own box, listed here
// in the order they were posted: a new notice goes at the end. The page shows
// mainnetNotices, the same notices newest first: sorted by `date`, the day each
// was posted ("November 11, 2026"), and within a day by the order they were
// posted, the later first. So it shows that capture the flag starts with epoch
// 13, of December 31, 2026, then that the provider's fleet commands work again
// on runtime 604, of December 30, then which sn validator build sets weights, of
// December 25, then that reliability within a shared subnet follows latency, of
// December 21, then that validators that run the sn
// validator should upgrade by December 22, before settlement amendment version
// 4 is signed from epoch 12, of December 15, then that epoch 9's missed root left the
// provider pool without weight in epoch 10, which is at zero price as a bridge
// and made up, of December 14, with its update of December 15 on the make-up,
// then that epoch 9's settlement root missed
// its window, of December 11, then that a device bound in the epoch 8 window
// kept its pool share until the validator release, of December 7, then that
// epoch 8's root pays epochs 7 and 8, with the compensation, that their
// claims open about December 6, and that
// epoch 9's demand deposit is in, of December 5, with a table of each epoch's
// demand deposit, funding and status, then
// that epoch 7's root missed its window,
// that it is paid with epoch 8's root, and that epoch 8 is at zero price as a
// bridge, of December 1, with its updates of December 2 and 3 on the
// compensation, then that Top 200 bindings that land by
// November 29 count for epoch 8, of November 27, then that proxy slots count
// like any other provider again, of November 21, then Top 200 fleet binding
// open on SN25, of
// November 17, then the share of extenders reached only over WebRTC, of
// November 16, then the providers without UDP or IPv6, offered for the traffic
// they carry as the next releases roll out, of November 13, then the extender
// pool, which starts with epoch 9, and the extenders' share on the contracts
// they can relay, both of November 12, then capture the flag, whose start was
// postponed, with its update of December 31, 2026 on the start, and Pro data
// on each network's own cycle, both of November 11, then
// epoch 3's delayed payout and its recovery, with the updates that followed,
// which the milestones and the box point to as "the epoch 3 notice at the
// top". Their dates are the
// epochs' and the milestones' (tests/mainnet-timeline.test.mjs holds them
// together). `id` is the anchor of the notice's box. `link` opens a notice's
// full text in the sn repo once that is on sn's main branch, and until then the
// notice's milestone on this page. A notice may also have a `table`, shown
// after its paragraphs (components/pages/Mainnet.jsx NoticeTable): its
// `caption`, its `columns`' headings by key, the first `epoch`, and its `rows`,
// one per epoch in order, each its `epoch` number and a cell per column, which
// may hold an amount of alpha as English writes it (`alpha`: '3,000',
// '750.65'), a day or time (`date`), words (`text`) and the transactions that
// show it (`sources`, each a milestone source's `kind` and `ref`); a column a
// row leaves out shows a dash. Its words are translated like the paragraphs;
// its amounts, days and transactions are the same in every language. A
// notice's `links` are transactions its paragraphs name by {name}: the page
// shows each there as its short hash, linked to its explorer, in every
// language (a translation keeps each {name}). A
// withdrawn notice comes off the top: the
// notice of November 19, that a proxy slot shows no head, capture the flag or
// extender unit, was withdrawn on November 21, and its milestone keeps the
// record, marked withdrawn.
const NOTICES = [
    {
        id: 'notice',
        date: 'October 31, 2026',
        title: 'Epoch 3 payout delayed. Funds are safe.',
        paragraphs: [
            "Epoch 3's payout root was not committed within its window on October 30, because a server step timed out at mainnet scale. That step is now fixed. Epoch 1 had no eligible work to pay out, so its funding carried forward under the protocol's missed-commit rule.",
            "Both epochs' funding is safe in the v1 settlement vault: 3,482.26 α for epoch 1 and 4,132.72 α for epoch 3. Carried funding does not expire.",
            "At the end of epoch 4 (around November 6, 18:25 UTC), a recovery root moves these funds to the v2 vault. They are paid out with epoch 5, with epoch 3's funds going to the providers who did epoch 3's work. Claims are expected from around November 15. Epoch 4 is unaffected, and there is nothing you need to do.",
            "Update, November 6: the recovery root was committed at block 9,449,041, and the funds reach the v2 vault after its 48-hour challenge period, around November 8. Changes to the v2 settlement contract now wait 72 hours behind a public timelock, so adding the funds to epoch 5 is scheduled by November 10. The schedule above is unchanged.",
            "Update, November 11: the recovered funds reached the v2 vault on November 8, at 18:30 UTC. Adding them to epoch 5's payout was not scheduled by November 10, 18:25 UTC, and changes to the v2 settlement contract wait 72 hours, so they are not paid with epoch 5. They stay in the v2 vault until they are added to a later epoch's payout, and this notice will be updated when that is scheduled. Epoch 5's regular payout is unaffected.",
            "Update, December 3: the recovered funds were added to epoch 8's funding (transaction 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Epoch 3's 4,132.72 α goes to the providers who did epoch 3's work, by epoch 3's own usage, and epoch 1's 3,482.26 α is paid with epoch 8's payout, by epoch 8's usage.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-10-31-epoch-3-payout-recovery.md' },
    },
    {
        id: 'notice-pro-grant-cycle',
        date: 'November 11, 2026',
        title: "Pro data moves to each network's own cycle. SN25 rewards are counted as before.",
        paragraphs: [
            "With the network operator's server release of November 11, a Pro network gets its full monthly data on its own monthly cycle, counted from the day its subscription started or last renewed, instead of on the 1st of the month. Each cycle's grant carries that cycle's share of the subscription's revenue, and a payment no longer adds a separate 600 GiB credit.",
            "SN25 pool rewards are counted as before. Each operator's pool is split by completed usage, and subscription payments are not an input to it.",
            "What changes is the subscription revenue counted by the network operator's provider subsidy, which for traffic since the October 6 cutoff pays no USDC and only counts toward the weekly points the network operator awards. The subsidy counts revenue through the balances that fund settled traffic. Before, a paid period's revenue could count twice, in full through its 600 GiB credit and again as a share through the monthly grant, and a long-running Google Play subscription counted only a share spread over the months since it began. From the release, each period's revenue counts once, through its cycle grants.",
            "So the subsidy counts less where revenue counted twice, as in a new subscription's first month, and more for long-running Google Play subscriptions. Its timing follows each network's own cycle rather than the 1st. A payment credited during a running cycle, such as a second subscription, adds its revenue to the cycles after it, and the part that overlaps the running cycle is not counted.",
            "Nothing granted before the release changes. A Pro network that holds the November 1 grant gets its first cycle grant on December 1 at 00:00 UTC, when that grant's month ends. Customers pay the same, and there is nothing you need to do.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-11-pro-data-per-cycle.md' },
    },
    {
        id: 'notice-capture-the-flag',
        date: 'November 11, 2026',
        title: 'Capture the flag: ten slots in every country, beside the provider pool. Its start is postponed.',
        paragraphs: [
            "Update, December 31: capture the flag starts with epoch 13, at block 9,852,028, about January 1 at 22:26 UTC (the notice of December 31). Its draw mixes the drand round with each operator's own secret, and each award is at most 5 α.",
            'Update, December 3: capture the flag does not start with epoch 8, as earlier notices said, or with epoch 9. Its first epoch will be announced once its pool is registered on chain. The dates below no longer hold.',
            "From epoch 8, which starts at block 9,600,028 around November 27, 18:25 UTC, each network operator gets a second SN25 pool beside its provider pool: capture the flag. The provider pool pays for usage, and capture the flag pays for being present in a country. Each of the 249 ISO 3166-1 countries has ten slots each epoch (one week), five for providers and five for extenders, and every slot is worth the same: the pool's new funding for the epoch divided by 2,490.",
            "A provider or extender enters its country's draw when it was online, passing its network operator's checks and in that country for at least half of the epoch, and is active at its end. Each operator commits its list of entries on chain, and a drand round published after it draws up to five winners per country and role. Miners in one /29 IPv4 or /48 IPv6 block share one entry. With five entries or fewer, each wins a slot; with more, each entry's chance is 5 in the number of entries.",
            "A slot with no winner carries forward into its country's pot for that role. Each winner takes its own slot and a fifth of that pot, so a miner alone in a country takes a fifth of what is left for each epoch it stays.",
            "From epoch 8 the provider pool gets 9/10 of the providers' share of emission instead of all of it. In epoch 4 that share was 1,195.84 α; at that scale the provider pool would get 1,076.26 α and capture the flag 119.58 α. Once top-level fleets are weighted, the provider pool gets 4/10. These figures are at epoch 4's scale, not a forecast. Rewards are paid in alpha, whose value changes and can fall, and what a miner receives depends on its uptime, on how many others are eligible in its country and on the network's emission.",
            "Winners are paid to the payout wallet the provider pool already uses, so there is nothing new to sign. Epoch 8's capture the flag claims open around December 7, with its pool claims, in the same claim flow. The pool is registered through the 72-hour timelock before epoch 8 starts, and the milestones below give each step. There is nothing you need to do.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-11-capture-the-flag.md' },
    },
    {
        id: 'notice-extender-relay-share',
        date: 'November 12, 2026',
        title: "Extenders earn their share only on contracts they can relay. Providers on an extender's address are credited in full.",
        paragraphs: [
            "From the network operator's server release of November 12, an extender is one of a contract's hops, and earns its share of the contract's usage, only when it can have relayed the contract. This is the rule the subnet owner set on November 11: a contract that comes through an extender counts the extender as one of its n hops, each credited 1/n of the usage.",
            "The network operator counts a connection as relayed when it comes from an extender's address. Three kinds of connection come from that address without being relayed, and they no longer make the extender a hop: the extender host's own connection, other devices of the extender's own network that share its address, and providers of other networks that share its address while providing publicly, since a public provider always connects to the platform directly.",
            "So a provider of another network on an extender's address is credited the whole of its contracts' usage, where the extender's network was credited a share of it, usually half. So is a provider serving a device that connects from an extender of the device's own network, where the device's own network was credited a share. Within one network, a fleet's providers on its own extender's address are credited the usage they serve, and the network's total is unchanged. An extender host's own contracts are unchanged.",
            "One kind of relay counts that did not: a connection from another address of an extender's IPv6 /64. Hosts commonly send from a temporary address of their /64 rather than the one they activated from, so an extender's relays from such an address earned it nothing. On those contracts the extender is now one of the hops, beside the provider.",
            "SN25 pool rewards are still split by completed usage, and the network operator's provider subsidy, which for traffic since the October 6 cutoff only counts toward the weekly points it awards, follows the same hops. Contracts created before the release keep their hops. There is nothing you need to do.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-12-extender-relay-share.md' },
    },
    {
        id: 'notice-extender-pool',
        date: 'November 12, 2026',
        title: 'The extender pool starts with epoch 9. Bytes served within one network count for extenders, not providers.',
        paragraphs: [
            'Update, December 3: the extender pool starts with epoch 9, at block 9,650,428, due on December 4 at 18:33 UTC, and not with epoch 8. Where this notice gives epoch 8 as the start, read epoch 9.',
            "From epoch 8, which starts at block 9,600,028 around November 27, 18:25 UTC, the part of each contract's usage that no provider earns counts for extenders instead, as the subnet owner approved on November 10. A provider, intermediary or extender on the network of the device that opened a contract is no longer credited its share of that contract, on the free plan or a paid one: the share goes to the extender pool, and the contract's other hops keep theirs. A share held by a platform endpoint the network operator registers, such as sidecar's edges, goes there too; sidecar has not shipped, so until it does, the pool's bytes come from same-network traffic alone. Same-network credit earned before epoch 8 is kept.",
            "Only contracts that a data balance funded count, on the free plan or a paid one, and never the network operator's own measurement and test traffic, which keeps paying the providers that carry it. Each epoch, half of the pool's bytes is spread evenly over each /29 IPv4 or /48 IPv6 block that holds an eligible extender, then evenly over the extenders in it, and the other half goes to the eligible extenders in proportion to the bytes each relayed in the epoch, as the subnet owner decided on November 16; with none that relayed, all of it goes by block. The bytes are weighted beside the provider rows up to the epoch's eligible provider usage, so extenders take at most half of a pool. With no eligible extender, the bytes are dropped. An extender that carries a contract keeps its own share of it, as one of the contract's n hops, unless it is on the network of the device that opened the contract.",
            "An extender counts when, at the end of the epoch, it is in the active pool, with at least one address that passes the network operator's five-minute challenge; it has a payout wallet and is not bound to a top-level miner's fleet; and it is not on one of the network operator's own networks. Records that share a provider client, an IPv4 address or an IPv6 /64 count once.",
            "From epoch 8, each epoch's ledger header lists the pool's bytes, the census of the network operator's extenders, by keyed /29 or /48 prefix hash and never by address, the bytes each relayed, and their shares, and the epoch's usage statement, version 2, adds the pool's two parts, its weight after the cap and the contracts and payer networks behind it. Epochs 6 and 7 run in shadow first: after each, the operator publishes an unsigned report of what the pool would have paid, which the validator's checks run on and which is never paid.",
            "The subnet owner signs the amendment entry that starts the pool during epoch 7, beside capture the flag's, and it takes effect once it is published at ur.xyz/amendments.yml before epoch 8 starts. Rewards are paid in alpha, whose value changes and can fall. An extender's share is paid to the payout wallet it already uses and claimed with its pool account, in the same claim flow. There is nothing you need to do.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-12-extender-pool.md' },
    },
    {
        id: 'notice-providers-without-udp-or-ipv6',
        date: 'November 13, 2026',
        title: 'Providers without UDP or IPv6 are offered for the traffic they carry. SN25 rewards are counted as before.',
        paragraphs: [
            "The network operator's quality probe loads test sites through every provider over HTTPS (TCP), over HTTP/3 (QUIC, which runs over UDP) where a site serves it, and over IPv6 where a provider's connections prove it. A check passes only when every load passes. So a provider that carries no UDP, or whose IPv6 fails, fails its checks, and clients are offered it rarely, if at all, even for the traffic it carries. On November 12, about 20,700 providers failed their checks only because of their HTTP/3 loads.",
            "A change that offers these providers for the traffic they carry is rolling out with the network operator's next server release and the next app releases. With both, clients are offered a provider whose checks failed only over HTTP/3 (UDP) for TCP traffic, and one whose checks failed only over IPv6 for IPv4 traffic. Clients never send UDP to a provider that does not carry it. Each app keeps a few of these providers beside its usual ones, and they join the race for every TCP connection they can carry. The apps also turn to them where a location has too few providers that carry UDP.",
            "Only failed checks count against a provider: one with no failed check over UDP or IPv6 is offered for both, as before, and one that regains UDP or IPv6 is offered for it again within 8 hours. The network operator's hosted proxies take the same change with their next release, and apps from before these releases keep the old selection.",
            "SN25 scoring, weights and payouts read none of the quality probe's checks, and none of it changes: pool rewards are still split by completed usage. A provider offered for the traffic it carries serves more of it, so it earns more through that traffic alone.",
            "With the same releases, a provider's status in the apps says how many of its checks failed only over HTTP/3 (UDP), or only over IPv6, and what it is offered for. There is nothing you need to do. A provider that carries no UDP can carry it again by updating to the latest release, since some older builds do not route UDP, and by checking that its network does not block UDP.",
            "Update, December 30: the change is live. Clients on the app releases of November 19 or later are offered these providers for the traffic they carry. Older apps keep the old selection.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-13-providers-without-udp-or-ipv6.md' },
    },
    {
        id: 'notice-extender-webrtc-relay-share',
        date: 'November 16, 2026',
        title: 'Extenders reached only over WebRTC earn their share only on contracts they relay. Devices that share their address are not relayed.',
        paragraphs: [
            "From the network operator's first server release after November 16, an extender that can be reached only over WebRTC is one of a contract's hops, and earns its share of the contract's usage, only when the contract's device also holds a connection to the platform that does not come through that extender. This follows the subnet owner's rule of November 11: only contracts actually relayed through an extender earn its share.",
            "WebRTC lets a host behind a home router or a carrier-grade NAT relay. A device reaches such an extender only by signaling it through the device's own connection to the platform, so every device it relays holds a connection that does not come through it. A device behind the same router or NAT as the extender holds none: it connects to the platform directly, from the address it shares with the extender.",
            "So such a device no longer makes the extender a hop, and its provider is credited the whole of the contract's usage, where the extender was credited a share of it, usually half. On November 16, one such extender was a hop on every contract of 84 devices of two other networks behind its address, none of which held a connection anywhere else. A device the extender relays keeps it as one of its contracts' hops, as before.",
            "Extenders that can be reached over TCP, QUIC or DNS are judged as before. Contracts created before the release keep their hops.",
            "SN25 pool rewards are still split by completed usage, and the network operator's provider subsidy, which for traffic since the October 6 cutoff only counts toward the weekly points it awards, follows the same hops. There is nothing you need to do.",
            "Update, December 30: the change has been live since the network operator's server release of November 17. Contracts created before that release keep their hops.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-16-webrtc-extender-relay-share.md' },
    },
    {
        id: 'notice-top200-binding-open',
        date: 'November 17, 2026',
        title: 'Top 200 fleet binding is open on SN25. A network in the head can claim its spot.',
        paragraphs: [
            "Top-level miners can now claim a spot in SN25's head, its 200 top-level seats. The Top 200 page on ur.io and the current apps no longer say that claiming isn't open: they prompt a network projected to rank inside the head to claim its spot. Claiming is optional, and nothing changes for a provider that doesn't claim.",
            "A claim has three steps. Register a hotkey on SN25: registering burns TAO from your coldkey, and the burn is not refunded. Publish the fleet's manifest from that hotkey: once the commitment is final, the network operator's commitment oracle mirrors it to the coordinator on chain 964 by itself. Then bind each device to the fleet, for up to 12 epochs, starting after the current epoch. The Top 200 page, the apps and the command-line guide walk through each step, and nothing in a claim asks for a recovery phrase.",
            "The SN25 validator weights the head's selected fleets in proportion to each fleet's score, not its rank, and a spot pays only while the validator steers its weights. A fleet is scored on the devices the validator measures, and at most 7 devices of each fleet draw ahead of other providers into the measured cohort, so bind at most 7 unless the others are already measured. From epoch 8 the cohort counts a device only until two epochs after it was last measured, and each unclaimed network ranked in the top 400 has one device measured. Rewards are paid in alpha, whose value changes and can fall.",
            "A bound device leaves the provider pool: while its binding is active at either boundary of an epoch, it earns no pool share for that epoch, whether or not its fleet earns. A UID with no emission can be replaced once its immunity ends, about 3 days after it registers, and a binding starts no earlier than the next epoch, so register in the 3 days before the epoch your binding starts.",
            "A commitment older than 100,800 blocks (14 days) can't bind new devices, and commitments in the older format are not mirrored, so a fleet that published in that format, or more than 14 days ago, publishes again. Command-line writes need the provider release with the fleet storage command and the reviewed fleet runtime authority document for the chain's current runtime, 491, published in the sn repo with its SHA-256, and a new chain runtime needs a new document.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-17-top200-binding-open.md' },
    },
    {
        id: 'notice-proxy-slots-count-again',
        date: 'November 21, 2026',
        title: 'Proxy slots count like any other provider again.',
        paragraphs: [
            "From the network operator's server release of November 21, 2026, a proxy slot counts at its proxy's address like any other provider: its trail hops record its /29 or /48, it is a capture the flag candidate, and its extender records count as active.",
            'Nothing to do. You can bind a proxy slot like any other device. Hops a proxy slot confirmed between November 19 and this release recorded no prefix and keep what they recorded.',
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-21-proxy-slots-count-again.md' },
    },
    {
        id: 'notice-epoch-8-late-binding',
        date: 'November 27, 2026',
        title: 'Top 200 bindings that land by November 29 count for epoch 8.',
        paragraphs: [
            'The fleet runtime authority document for runtime 497 was published on November 27 at about 20:40 UTC, after epoch 8 began at block 9,600,028, so no fleet could bind in time for epoch 8. The delay was on our side.',
            'Once, for epoch 8 only, a binding signed to start at epoch 9 that lands in any block from 9,600,028 through 9,615,060 counts for epoch 8 as well, from the block it lands in. Block 9,615,061 is due on November 29 at about 20:40 UTC, and no earlier. A binding that lands in it or later waits for epoch 9, as the normal rule says.',
            "A device bound in the window counts in its fleet's head score from the block it lands in. Like any bound device, it leaves the provider pool for all of epoch 8, so weigh that before binding a device that earns well in the pool. Bindings made before epoch 8, and every other epoch, are unchanged.",
            "It takes effect with the SN25 validator and the network operator's server releases that carry it, and work the validator measured before then keeps its score. To use the window, bind before block 9,615,061 with --valid_from_epoch 9.",
            "Update, December 7: the validator release that carries the window went live at block 9,617,575 on November 30 at 05:02 UTC, later than we planned. So a device bound in the window kept its epoch 8 pool share for its work before that block, and its fleet's head score counts from that block on. Epoch 8's payout applies it, and the notice of December 7 has the details.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-27-epoch-8-late-binding.md' },
    },
    {
        id: 'notice-epoch-7-root-epoch-8-zero-price',
        date: 'December 1, 2026',
        title: "Epoch 7's root missed its window. It is paid with epoch 8's root, and epoch 8 is at zero price as a bridge.",
        paragraphs: [
            "Epoch 7's payout root was not committed within its window, blocks 9,600,028 to 9,601,228, on November 27 from 18:33 to 22:33 UTC. The network operator's server step that builds an epoch's ledger ran past its time limit twice. The fault is ours. A fix is under way, due before epoch 8's root window opens on December 4.",
            "Epochs 5 and 6 are not affected. Their roots were committed and finalized at blocks 9,513,759 on November 15 and 9,564,411 on November 22, and they can be claimed.",
            "Epoch 7's funding, 175.65 α captured when the epoch closed at block 9,600,031, stays in the v2 vault. Settlement v2 pays a missed epoch from its own usage in the next root, so epoch 7 is paid with epoch 8's root. Epoch 8 ends at block 9,650,428, due on December 4 at 18:33:24 UTC. Its claims open once the validator has approved that root and the 14,400-block challenge period has passed.",
            "Epoch 8 is at zero price, as a bridge. Each epoch's deposit is priced from the previous epoch's usage statement, and epoch 7 can have none without a root in its window. Under the published rule the provider pool would then have had no weight for all of epoch 8, for a fault that is not the providers'. A signed zero-price entry for epoch 8 only, published at ur.xyz/price.yml, gives the pool its weight back for the rest of epoch 8, about 1 to 2.5 hours after the entry went live. It is an exception to the usual practice of publishing a price at least one epoch before it takes effect.",
            "The price returns from epoch 9, with the same rates and cap as from epoch 7, in a second signed entry, and the operator's demand deposits resume from epoch 9.",
            "The operator's demand deposit for epoch 7, the first priced epoch, did not land, so the provider pool had no weight for most of epoch 7. That is why epoch 7's funding is small.",
            "The network operator is compensating providers for epochs 7 and 8 from its own funds, in alpha: an amount equal to the two demand deposits that were missed, 3,000 α for each epoch (the cap), and an amount equal to the provider pool's estimated emission share while it had no weight. For epoch 7 that is 1,292.29 α: epoch 6's capture, 1,467.95 α, less the 175.65 α epoch 7 captured. For epoch 8 it is epoch 6's capture per block, for each block from the start of epoch 8 until the weight returned. The deposit amounts and epoch 7's share are either added to epoch 8's funding and paid with epoch 8's root, shared by each provider's measured usage in epoch 8, or, if that can't be done in time, paid directly to each provider's payout wallet, shared by its measured usage in the epoch each part is for. Epoch 8's share is fixed once the block where the weight returned is known, and is paid directly or with a later payout. This notice will say how each part was paid once it is paid.",
            "Correction: the extender pool (WHITEPAPER.md §8.6) starts with epoch 9, not epoch 8 as earlier notices said. Capture the flag does not start with epoch 8 or 9: its first epoch will be announced once its pool is registered on chain.",
            "No captured funding is forfeited: settlement v2 balances never expire, and a missed epoch is paid in a later root.",
            "Update, December 2: the network operator has moved 7,292.39 α of its own into the settlement v2 vault: the two missed demand deposits, 3,000 α each, epoch 7's share, 1,292.29 α, and 0.1 α for rounding. A change through the 72-hour public timelock, executable from December 3 at 21:13 UTC, adds the deposits and epoch 7's share to epoch 8's funding, and epoch 8's root then pays them by each provider's measured usage in epoch 8. Epoch 8's share is not fixed yet.",
            "Update, December 3: the change was carried out at 22:07 UTC (transaction 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). The two missed deposits, 3,000 α each, and epoch 7's share, 1,292.29 α, are now part of epoch 8's funding. Epoch 8's root pays them by each provider's measured usage in epoch 8. Epoch 8's share is not fixed yet.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-01-epoch-7-root-and-epoch-8-zero-price.md' },
    },
    {
        id: 'notice-epochs-7-9-payouts',
        date: 'December 5, 2026',
        title: "Epoch 8's root pays epochs 7 and 8, with the compensation. Claims open about December 6, and epoch 9's demand deposit is in.",
        paragraphs: [
            "Epoch 8 ended at block 9,650,428 on December 4 at 18:35 UTC, and its funding, 750.65 α, was in the settlement v2 vault by 18:41 UTC. Epoch 8's pool also holds the 15,406.57 α assigned to it by the change carried out on December 3 ({assigned}): the demand deposits for epochs 7 and 8, 3,000 α each, which the network operator made from its own funds on November 30; epoch 7's lost pool share, 1,292.29 α; epoch 3's recovered 4,132.72 α; epoch 1's carried 3,482.26 α; and the rest of the vault's surplus, 499.31 α. Each figure is rounded to the hundredth of an alpha.",
            "The network operator bought the alpha for the deposits with USDC on Solana and staked it on Bittensor: for epoch 7's deposit in {swap7} and {stake7}, block 9,621,670, and for epoch 8's in {swap8} and {stake8}, block 9,622,349. Both deposits, 6,000 α, moved into the payout vault in {transfer}, block 9,622,438, and into its escrow in {escrow}, block 9,622,458. Epoch 7's lost share followed on December 2: {swapShare} and {stakeShare}, block 9,630,745, then {transferShare}, block 9,630,755, and {escrowShare}, block 9,630,768.",
            "Epoch 8's root was committed within its window on December 4 at 18:39 UTC, at block 9,650,447 ({root}). It pays epochs 7 and 8 together, 16,332.88 α in all, since epoch 7's own root missed its window: epoch 7's own funding, 175.65 α, goes by epoch 7's usage, and epoch 3's recovered funding by epoch 3's; the rest goes by each provider's measured usage in epoch 8. Claims for epochs 7 and 8 open when the root finalizes after its 14,400-block challenge period, from block 9,664,847, about December 6 at 18:39 UTC. Settlement v2 balances never expire.",
            'Claims are open for the epochs through epoch 6: 4,290.79 α finalized, of which 4,253.20 α has been claimed and 37.58 α can still be claimed.',
            "Epoch 9 began at block 9,650,428 on December 4 at 18:35 UTC, at the published epoch 9 price, and closes at block 9,700,828, about December 11 at 18:35 UTC. The network operator's demand deposit for epoch 9 landed at 18:43 UTC, at block 9,650,468 ({deposit9}): 3,000 α, the cap, since epoch 8's usage priced it at 7,526.55 α. The operator bought it with 1,767.35 USDC, for 3,018.97 α.",
        ],
        // the transactions the paragraphs name: the purchases of the deposits' alpha (each a USDC swap on Solana and
        // a stake on Bittensor), their transfer into the payout vault and its escrow, the same for epoch 7's lost
        // share, the assignment of December 3, epoch 8's root and epoch 9's deposit
        links: {
            assigned: { kind: 'evm_tx', ref: '0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c' },
            swap7: { kind: 'solana_tx', ref: '4marez2LADu532FQ3b5D74crB5YS7DUPcgW98adrF6GA33tGu8pzzmZqJcxN34DC4FDzZoxGiV7yUWBNHVkZx6Df' },
            stake7: { kind: 'evm_tx', ref: '0x1a006a16b16c027a80e63b4ffda70ead4fcfaa407ad511fe62619f59c0c4e1ca' },
            swap8: { kind: 'solana_tx', ref: '2AAukK94AySrWk1VEKmcJAHFWbTkdnq9Z6f6GDbiSSTSAsPSLKvq6vyi4feduJUkgDzn9M2rBoVTovqEVszX2eCo' },
            stake8: { kind: 'evm_tx', ref: '0xf8127748008e9b3d2f0c648c91760c413a1921c0aad3f37f6b0cb14bc1dbb500' },
            transfer: { kind: 'evm_tx', ref: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22' },
            escrow: { kind: 'evm_tx', ref: '0x99b0733970476fa96afc8963a0f427774c5842e6d6740fb2c6f28f82a13029ca' },
            swapShare: { kind: 'solana_tx', ref: '5bXhkUYDNdgJQ7G8NstPGHSxhGnHaW3TDDGSVb9dFGytvwrefe2mxQCr9YLuxsvn2hVJxWZCqFnzdWMDqnLkMRtr' },
            stakeShare: { kind: 'evm_tx', ref: '0x18c667f306d79dbce4784c365fe1b2634fcff4689051105cfdea0a8f377dfe41' },
            transferShare: { kind: 'evm_tx', ref: '0x5089862801e619f8e1ab038da426bb5549197fda1c2618eff70c9e4464d97786' },
            escrowShare: { kind: 'evm_tx', ref: '0xd27dabf5b33171d70928b014ab6b2d2ddfa9c32e315362de78591f952ddbade2' },
            root: { kind: 'evm_tx', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' },
            deposit9: { kind: 'evm_tx', ref: '0xbf6e953dd450387b761ef95f24a58a243be04c7f39e2f8c7ff64db54c39fffdf' },
        },
        table: {
            caption: 'The demand deposit, the funding and the status of each epoch, with the transactions that show them, as of December 5, 2026.',
            columns: { epoch: 'Epoch', deposit: 'Demand deposit', funding: 'Funding', status: 'Status' },
            rows: [
                {
                    epoch: 7,
                    deposit: {
                        alpha: '3,000',
                        date: '2026-11-30',
                        text: "From the operator's own funds, in epoch 8's pool",
                        sources: [
                            { kind: 'solana_tx', ref: '4marez2LADu532FQ3b5D74crB5YS7DUPcgW98adrF6GA33tGu8pzzmZqJcxN34DC4FDzZoxGiV7yUWBNHVkZx6Df' },
                            { kind: 'evm_tx', ref: '0x1a006a16b16c027a80e63b4ffda70ead4fcfaa407ad511fe62619f59c0c4e1ca' },
                            { kind: 'evm_tx', ref: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22' },
                            { kind: 'evm_tx', ref: '0x99b0733970476fa96afc8963a0f427774c5842e6d6740fb2c6f28f82a13029ca' },
                        ],
                    },
                    funding: {
                        alpha: '175.65',
                        date: '2026-11-27',
                        text: 'Captured at its close',
                        sources: [{ kind: 'evm_tx', ref: '0xd05d720c28e16f8425ee951cef825ae9a82846feb38897ff992545c9479e9424' }],
                    },
                    status: {
                        text: "Paid with epoch 8's root, committed on December 4. Claims open about December 6, 18:39 UTC",
                        sources: [{ kind: 'evm_tx', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' }],
                    },
                },
                {
                    epoch: 8,
                    deposit: {
                        alpha: '3,000',
                        date: '2026-11-30',
                        text: "From the operator's own funds, in epoch 8's pool",
                        sources: [
                            { kind: 'solana_tx', ref: '2AAukK94AySrWk1VEKmcJAHFWbTkdnq9Z6f6GDbiSSTSAsPSLKvq6vyi4feduJUkgDzn9M2rBoVTovqEVszX2eCo' },
                            { kind: 'evm_tx', ref: '0xf8127748008e9b3d2f0c648c91760c413a1921c0aad3f37f6b0cb14bc1dbb500' },
                            { kind: 'evm_tx', ref: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22' },
                            { kind: 'evm_tx', ref: '0x99b0733970476fa96afc8963a0f427774c5842e6d6740fb2c6f28f82a13029ca' },
                        ],
                    },
                    funding: {
                        alpha: '750.65',
                        date: '2026-12-04',
                        text: 'Captured at its close, beside the 15,406.57 α assigned on December 3',
                        sources: [{ kind: 'evm_tx', ref: '0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c' }],
                    },
                    status: {
                        text: 'Root committed on December 4. Claims open about December 6, 18:39 UTC',
                        sources: [{ kind: 'evm_tx', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' }],
                    },
                },
                {
                    epoch: 9,
                    deposit: {
                        alpha: '3,000',
                        date: '2026-12-04',
                        text: "The cap: epoch 8's usage priced it at 7,526.55 α",
                        sources: [{ kind: 'evm_tx', ref: '0xbf6e953dd450387b761ef95f24a58a243be04c7f39e2f8c7ff64db54c39fffdf' }],
                    },
                    funding: { text: 'Captured when it closes' },
                    status: { text: 'Under way. Closes about December 11, 18:35 UTC' },
                },
            ],
        },
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-05-epochs-7-to-9-deposits-and-funding.md' },
    },
    {
        id: 'notice-epoch-8-late-binding-release',
        date: 'December 7, 2026',
        title: "A device bound in the epoch 8 window kept its pool share until the validator release went live, at block 9,617,575. Epoch 8's payout applies it.",
        paragraphs: [
            "The SN25 validator release that carries the epoch 8 late-binding window went live at block 9,617,575 on November 30 at 05:02 UTC, the first block at or after the moment it started. It was later than we planned, and the delay was on our side. The validator scores the work it measures once its release is live, so a device bound in the window counted toward its fleet's head score only from that block.",
            "The notice of November 27 said that a device bound in the window would leave the provider pool for all of epoch 8, so with the release late it would have earned in neither tier until then. Instead, it kept its epoch 8 pool share for the traffic of its contracts that closed before block 9,617,575, and from that block on its fleet's head score counts its work, which earns no pool share. Every other device and every other epoch is unchanged.",
            "Epoch 8's payout was built and checked with this rule. Its root, committed on December 4 at 18:39 UTC ({root}), was approved by the validator at 18:44 UTC, at block 9,650,471 ({approved}), and finalized on December 6 at 18:40 UTC, at block 9,664,853 ({finalized}). Claims for epochs 7 and 8 are open, and there is nothing you need to do.",
        ],
        // the transactions the paragraphs name: epoch 8's root, the validator's approval of it and its finalization
        links: {
            root: { kind: 'evm_tx', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' },
            approved: { kind: 'evm_tx', ref: '0x6ca55de803c4427f03fd75abf9bd7f9fb9bb1c1063d7d97db40d1cf5a185fa6d' },
            finalized: { kind: 'evm_tx', ref: '0x25bb1efd3a34620b4f28a422c5edcd9eecf1dcfab2fb3fa337b527f2f933f769' },
        },
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-07-epoch-8-late-binding-release.md' },
    },
    {
        // the owner's text as written (2026-12-12, "Post it as written"): its first sentence is the title, the rest
        // the paragraph. It has no full text in the sn repo, so it links its milestone
        id: 'notice-epoch-9-root-missed',
        date: 'December 11, 2026',
        title: 'SN25 settlement update, Dec 11: the epoch 9 settlement root was not committed within its window, which closed at 22:36 UTC.',
        paragraphs: [
            "Epoch 9 is fully funded, and its payouts will be made with the epoch 10 root, about 7 days later than usual. Nothing is lost, and miners don't need to do anything. The cause was an over-strict consistency check in our settlement builder, triggered by a routine fleet member rotation. The fix ships well before the epoch 10 window.",
        ],
        link: { label: 'See the milestone', href: '#epoch-9-root-missed' },
    },
    {
        // what epoch 9's missed root did to epoch 10 (no usage statement, so no price, so no pool weight from epoch
        // 10's first block, 9,700,828 at 18:35:48 UTC), the signed bridge (sn price.yml, entries 10 and 11), the
        // make-up for epoch 10 as for epochs 7 and 8, and what changes; then its update of December 15, last: the
        // make-up in the v2 vault and scheduled through the timelock, and the block where the pool's weight returned.
        // It has no full text in the sn repo, so it links its milestone
        id: 'notice-epoch-10-zero-price',
        date: 'December 14, 2026',
        title: "SN25 settlement update, Dec 14: epoch 9's missed root left the provider pool without weight in epoch 10. Epoch 10 is now at zero price as a bridge, and the loss will be made up.",
        paragraphs: [
            "Each epoch's demand deposit is priced from the previous epoch's usage statement, and epoch 9 has none, because its root missed its window (the notice of December 11). So epoch 10's deposit could not be priced, and under the published rule validators gave the provider pool no weight from the start of epoch 10, at block 9,700,828 on December 11 at 18:35 UTC. Our deposit step kept retrying without raising an alert, so we found this only on December 14. The fault is ours.",
            "We have fixed the cause of the missed root, an over-strict check in our settlement builder that a revoked fleet binding tripped, and the fix is live. A missed root cannot be committed late, but epoch 9's funding is safe: it is in the settlement v2 vault, and epoch 10's root, due on December 18 between about 18:37 and 22:37 UTC, pays epochs 9 and 10 together.",
            "The bridge: on December 14 the subnet owner signed a zero-price entry for epoch 10 with the MainnetSigner key, 0x16C372dbBb24cd8473345ab13971E40814C8658F, and it went live at ur.xyz/price.yml at 21:55 UTC. Validators read the sheet again within about 5 minutes, and the pool's weight returns once their new weights land on chain, about 1 to 2.5 hours after the entry went live, for the rest of epoch 10. Epoch 8 had the same bridge. Epoch 11's price, epoch 9's rates capped at 3,000 α, is published once epoch 10's root is committed on December 18, so epoch 11 starts at zero price until then.",
            "As for epochs 7 and 8, the network operator compensates providers for epoch 10 from its own funds, in alpha: an amount equal to the missed demand deposit, 3,000 α (the cap), and an amount equal to the provider pool's estimated emission share while it had no weight, from the start of epoch 10 until its weight returned. Epoch 8's lost share, 717.29 α, which the notice of December 1 promised, is also still owed. We plan to include both in epoch 10's settlement on December 18, and will post the exact amounts here.",
            "Epoch 11 starts about December 18 at 18:37 UTC. Once its price is published, the network operator's demand deposit for it is made from alpha it already holds. Miners don't need to do anything.",
            'Before epoch 11 starts, we are adding alerts for every epoch step that is late, fails or is missed, and for an epoch with nothing recorded 30 minutes after it starts. The deposit step will also record and alert when it cannot run, instead of retrying silently.',
            "Update, December 15: the make-up, 4,442.89 α, is scheduled to be added to epoch 10's funding. It is the missed demand deposit, 3,000 α; the provider pool's estimated emission share from the start of epoch 10, block 9,700,828, to block 9,725,019, 725.60 α; and epoch 8's lost share, 717.29 α. The network operator has moved it into the settlement v2 vault from its own funds, with 0.1 α to cover rounding, and the governance Safe has scheduled the change through the 72-hour public timelock. It can be executed from December 17 at 23:40 UTC, and will be executed before epoch 10 closes, about December 18 at 18:37 UTC. Epoch 10's root then pays it, shared by each provider's measured usage in epoch 10. Block 9,725,019 was a rounded-up estimate of when the pool's weight would return, so that the change could be scheduled before it did and providers would not be underpaid. The weight returned at block 9,724,053, on December 15 at 00:02 UTC, so the make-up pays epoch 10's providers 28.97 α more than the pool's estimated share up to that block. Each figure is rounded to the hundredth of an alpha.",
            "Update, December 19: the make-up, 4,442.89 α, was added to epoch 10's funding on December 18 at 10:50 UTC, at block 9,748,882, before epoch 10 closed. Epoch 10's root was committed within its window on December 18 at 19:08 UTC, at block 9,751,372. It pays epochs 9 and 10 together, 27,409.90 α in all, with the make-up, shared by each provider's measured usage, and claims open when it finalizes after its 14,400-block challenge period. Epoch 11's price, epoch 9's rates capped at 3,000 α, went live at ur.xyz/price.yml on December 19 at 07:58 UTC, rather than on December 18 as planned, and the network operator's demand deposit for epoch 11, 3,000 α, landed at block 9,755,232, paid from alpha it already held.",
        ],
        link: { label: 'See the milestone', href: '#epoch-10-zero-price' },
    },
    {
        // to operators of SN25 validators that run the sn validator (owner 2026-12-15, "Post on ur.xyz /mainnet now"):
        // settlement amendment version 4, the egress hash scheme (sn mainnet/SETTLEMENT-AMENDMENTS.md), planned from
        // epoch 12 (owner 2026-12-14, "Epoch 12, Fri 12-25"), moved to epoch 13 at the earliest by its update of
        // December 25, and postponed, with no new epoch yet, by its update of December 31, and the first build that
        // reads it, sn main at or after 1ab10c7b, tagged validator-v2026.12.15. The build to run is the one the notice
        // of December 25 names. It has no full text in the sn repo, so it links its milestone
        id: 'notice-validator-upgrade-v4',
        date: 'December 15, 2026',
        title: 'SN25 validator update, Dec 15: if you run the sn validator, please upgrade by Tuesday, December 22. We plan to sign settlement amendment version 4 from epoch 12.',
        paragraphs: [
            'This is for operators of SN25 validators that run the sn validator, from github.com/urfoundation/sn. The validator reads the signed settlement amendments at ur.xyz/amendments.yml.',
            "What changes: we plan to sign settlement amendment version 4, the egress hash scheme, from SN25 settlement epoch 12, which starts at block 9,801,628, about Friday, December 25 at 18:38 UTC. From that epoch, the network operator keys each settlement epoch's egress prefix hashes with 32 random bytes of that epoch's own, and deletes the key a day after the epoch. After that, no one, the network operator included, can test an address against that epoch's hashes. The policy's egress_hash_key_id stays mainnet-v1 and from then on names the scheme, and the network operator's GET /verify/stats adds egress_hash_scheme_id: mainnet-epoch-v1 from that epoch.",
            'What it changes for your validator: no score and no setting. Validators already compare egress hashes only within one native tempo and one settlement generation, and nothing reads the scheme id.',
            "What to do: run the build that our notice of December 25 names. On December 15 we asked for a build from sn's main branch at or after commit 1ab10c7b, tagged validator-v2026.12.15, by Tuesday, December 22. The release of November 28 does not read version 4. A build without version 4 refuses the whole amendments file once the file lists a version 4 line: it keeps the copy it already holds and logs a refusal at each refresh, every 10 minutes; it can't take any later amendment; and a validator with no stored copy, after a new install or a cleared state directory, can't audit settlement v2 until it upgrades.",
            'To check your build, run grep -n "V4 Version = 4" amendment/amendment.go in your sn checkout. It prints a line when the build reads version 4.',
            'The same build also reads settlement amendment version 5, the cap safe harbor, and has validator sign-in for attempt reads, client-key registration v2 and the census coldkey rule.',
            'We sign the version 4 line only once every validator that reads the amendments file can read it. Otherwise it starts from a later epoch.',
            'Update, December 25: version 4 now starts from epoch 13 at the earliest, around January 1.',
            'Update, December 31: version 4 does not start with epoch 13 either. We will announce its first epoch here before we sign it.',
        ],
        link: { label: 'See the milestone', href: '#egress-hash-scheme-epoch-12' },
    },
    {
        // the latency split of a shared subnet's reliability (server feat/subnet-latency-split-ab-1209, c742013fb;
        // owner 2026-12-21, "Merge all changes. I approve all changes."), which moves traffic and so completed usage
        // within shared subnets: posted before the first server release that carries it, planned for the night of
        // December 21 to 22, so its paragraphs say the change is planned, and the update says it is live. Half of the shared subnets
        // until the date written in the code, 2026-12-23 18:00Z, then every one. Its full text is in the sn repo
        id: 'notice-subnet-latency-split',
        date: 'December 21, 2026',
        title: "Reliability within a shared subnet follows latency. A device far behind the lowest latency on its subnet gets no share of it.",
        paragraphs: [
            "From the network operator's next server release, planned for the night of December 21 to 22 UTC, a subnet's reliability is shared between its devices by latency instead of evenly. A provider's reliability weights how often clients are offered it, and with that, the traffic it carries. It is counted in 60-second blocks, and each block of a subnet, the /29 of an IPv4 address or the /56 of an IPv6 address, is worth the same.",
            "The devices of a subnet are compared by one measurement: the median time each device's three newest successful network checks of the last hour took to open a connection to a website through it, or, where fewer than two devices have such a check, each device's connection latency to the platform. A device without that measurement is compared by the other one.",
            'A device at 1.5 times or more of the lowest latency it is compared against, counted as at least 10 ms, gets no share of the block, and neither does a device with no latency measurement while another device there has one. The others share the whole block, more of it the closer they are to the lowest latency, each up to half the throughput measured on its connection.',
            "Each subnet keeps exactly the reliability it has today, and a device alone on its subnet is not affected. Clients are still offered providers weighted by reliability, and SN25 pool rewards are still split by completed usage. So on a shared subnet, traffic, and with it completed usage and rewards, moves toward the devices with the lowest latency, and where devices of different networks share a subnet, earnings move between those networks.",
            'Until December 23 at 18:00 UTC, half of the shared subnets, chosen by a fixed hash of the subnet, use the new split and the other half keep the even one, for comparison. From then on every shared subnet uses it, with no further release. The network operator compares delivery, latency and device load between the two halves and can stop the change with a server release. There is nothing you need to do.',
            "Update, December 30: the change has been live since the network operator's server release of December 22. The comparison ended on December 23 at 18:00 UTC, and every shared subnet has used the new split since then.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-21-subnet-latency-split.md' },
    },
    {
        // to operators of SN25 validators that run the sn validator: the build that sets weights. The first commit on sn
        // main that admits Bittensor's runtime 602 (crv4/runtime_profile.go) is 310b437e, the release that carries it
        // v2026.12.22-1131888770; a build without it signs no weights (validator/production_runtime_hold.go). Runtime
        // 602's first block and time are read on chain. The longer root window needs 2b062a79, which 310b437e contains
        // The update of January 1 names the commit a build needs for runtime 608, e23a5e77, as the one of December 31
        // named 3eb0575b for 607: no release published so far admits a runtime after 602
        id: 'notice-validator-build-runtime-602',
        date: 'December 25, 2026',
        title: 'SN25 validator update, Dec 25, updated Jan 1: if you run the sn validator, please update it now to a build that contains commit e23a5e77.',
        paragraphs: [
            'This is for operators of SN25 validators that run the sn validator, from github.com/urfoundation/sn.',
            "Why now: Bittensor's runtime 602 has been in force since block 9,781,144, December 22 at 22:23 UTC. Builds of the sn validator from before commit 310b437e refuse runtime 602 and set no weights on it.",
            "From epoch 12 there is a second reason. It starts at block 9,801,628, around December 25 at 18:38 UTC, and from then the payout root window is 14,400 blocks instead of 1,200. The build tagged validator-v2026.12.15 and older ones don't accept that.",
            'What to do: run the sn release v2026.12.22-1131888770 or later, or a build from sn main at or after commit 310b437e. Both cover runtime 602, the longer window and settlement amendment versions 4 and 5. They replace the build we named on December 15, commit 1ab10c7b.',
            "Update, December 31: Bittensor now runs runtime 607. The release v2026.12.22-1131888770 and older builds don't admit it, so they set no weights. Run an sn build that contains commit 3eb0575b, from sn main or a later release.",
            "Update, January 1: Bittensor now runs runtime 608. The build we named on December 31, commit 3eb0575b, doesn't admit it, so it sets no weights. Run an sn build that contains commit e23a5e77, from sn main or a later release.",
        ],
        link: { label: 'See the commit', href: 'https://github.com/urfoundation/sn/commit/e23a5e779a1b15adea354ede205eaa831cdb6001' },
    },
    {
        // to miners who use the provider's fleet commands: the document that lets them run on runtime 604 (sn
        // mainnet/fleet-runtime-authority/runtime-604.json). True only once that file is on sn's main branch. The
        // releases it names were run with the document against a simulated node that answers as 604
        id: 'notice-fleet-document-runtime-604',
        date: 'December 30, 2026',
        title: 'Provider fleet commands work again on Bittensor runtime 604',
        paragraphs: [
            "Bittensor switched to runtime 604 on December 29 at 18:59 UTC (block 9,830,527). The provider's fleet commands check a document for exactly the runtime that runs, so they stopped with the one for 603. The document for 604 is public now: please download the new one, runtime-604.json, as the miner guide says. The provider releases from v2026.12.17 on accept it; you don't need to register or bind again.",
        ],
        link: { label: 'The miner guide', href: '/docs/miner/advanced' },
    },
    {
        // to miners who use the provider's fleet commands: the document that lets them run on runtime 607, and names 604 too (sn
        // mainnet/fleet-runtime-authority/catalog-604-607.json). True only once that file is on sn's main branch. The releases it
        // names were run with the document against a simulated node that answers as 604, as 606 and as 607
        id: 'notice-fleet-document-runtimes-604-607',
        date: 'December 31, 2026',
        title: 'Provider fleet commands work again on Bittensor runtime 607',
        paragraphs: [
            "Bittensor switched to runtime 607 on December 30 (block 9,834,222). The provider's fleet commands check a document that names exactly the runtime that runs, so they stopped with the one for 604. The new document, catalog-604-607.json, names both 604 and 607: please download it, as the miner guide says; it replaces runtime-604.json. The provider releases from v2026.12.17 on accept it; you don't need to register or bind again.",
        ],
        link: { label: 'The miner guide', href: '/docs/miner/advanced' },
    },
    {
        // capture the flag starts with epoch 13: its pool registered through the timelock, its carry created and the
        // subnet owner's version 3 entry signed (sn CAPTURETHEFLAG.md §11.2, CAPTURETHEFLAG-DRAW-MIX.md), so its draw
        // mixes the operator's secret with drand's round and each award is at most 5 α. Its transactions are its
        // milestones' sources (capture-the-flag-pool-registered)
        id: 'notice-capture-the-flag-starts',
        date: 'December 31, 2026',
        title: 'Capture the flag starts with epoch 13, about January 1 at 22:26 UTC: ten slots in every country each epoch, beside the provider pool.',
        paragraphs: [
            'Capture the flag starts with SN25 settlement epoch 13, which starts at block 9,852,028, about January 1, 2027 at 22:26 UTC. Its pool, pool 4,294,967,297, is registered on chain, the carry contract that keeps its pots with the pool is created, and the subnet owner has signed the settlement amendment entry, version 3, that starts capture the flag with epoch 13, published at ur.xyz/amendments.yml. The milestones below link each step on chain.',
            "Each network operator runs a capture the flag pool beside its provider pool. Each of the 249 ISO 3166-1 countries has ten slots each epoch (one week), five for providers and five for extenders, and every slot is worth the same: the pool's new funding for the epoch divided by 2,490. A provider or extender enters its country's draw when it was online, passing its network operator's checks and in that country for at least half of the epoch, and is active at its end. Miners in one /29 IPv4 or /48 IPv6 block share one entry.",
            "When the epoch ends, each operator commits its list of entries on chain, and with it a secret of its own. A drand round published after that commitment, mixed with that secret, then picks up to five winners per country and role; with five entries or fewer, each wins a slot. The operator publishes the secret with the epoch's payout root, so anyone can check every draw. A slot with no winner carries forward into its country's pot for that role, and each winner takes its own slot and a fifth of that pot, at most 5 α per award; a client that wins as provider and as extender has two awards. What the cap holds back stays in the pot.",
            "From epoch 13, capture the flag gets 1/10 of the providers' share of SN25 emission, the provider pools 4/10 and the top-level miners 5/10. Through epoch 12, the provider pools get 7/10 and the top-level miners 3/10, so the provider pools' part becomes smaller and the top-level miners' part larger. The providers' share itself is 10% of SN25's miner emission. A rise to 15% is planned for the first half of January: UR's validator would then weight 15% for the providers, and the Network Capacity Reserve's part would fall from 90% to 85%. Each validator sets its own weights. Providers would be paid the full 15% only once the other validators weight it too; while some still weight 10%, it would be less. For the same share of the usage, a provider in the pool gets about 43% less alpha from epoch 13 than through epoch 12 (4/10 instead of 7/10 of the providers' share). With a providers' share of 15%, it would be about 14% less (6% instead of 7% of the miner emission). Both hold as long as the emission stays the same and top-level miners are weighted. While no top-level miner is weighted, the provider pools also get the top-level miners' share. At epoch 4's scale, and with all validators weighting it, capture the flag gets about 119.58 α an epoch, and a slot is worth about 0.048 α; for a whole epoch at 15%, that would be about 179.38 α and 0.072 α. These figures are not a forecast. Rewards are paid in alpha, whose value changes and can fall, and what a miner receives depends on its uptime, on how many others are eligible in its country and on the network's emission.",
            "Winners are paid to the payout wallet the provider pool already uses, so there is nothing new to sign. Epoch 13 ends about January 8 at 22:26 UTC. Its draw follows, and its capture the flag claims open with its pool claims, in the same claim flow, once the validator has approved its root and the 14,400-block challenge period has passed: between about January 10 and January 12, depending on when the root is committed. Claims never expire. URnetwork does not touch and is not responsible for any user funds. ur.xyz/ctf shows every country's slots and counts down to the start. A validator needs an sn build that contains commit e23a5e77, from sn main or a later release. It admits Bittensor's runtime 608 and weights the capture the flag pool by default. The release v2026.12.22-1131888770 doesn't admit any runtime after 602. For the planned 15%, it will need a newer release, which this page will name, and a treasury approval of its own signed for 15%. Miners do not need to do anything.",
        ],
        link: { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-31-capture-the-flag-starts-epoch-13.md' },
    },
    {
        // to miners who use the provider's fleet commands: the document that lets them run on runtime 608, and names 604 and 607 too
        // (sn mainnet/fleet-runtime-authority/catalog-604-607-608.json). True only once that file is on sn's main branch. The releases
        // it names were run with the document against a simulated node that answers as 604, as 606, as 607 and as 608
        id: 'notice-fleet-document-runtimes-604-607-608',
        date: 'January 1, 2027',
        title: 'Provider fleet commands work again on Bittensor runtime 608',
        paragraphs: [
            "Bittensor switched to runtime 608 on December 31 (block 9,844,527). The provider's fleet commands check a document that names exactly the runtime that runs, so they stopped with the one for 604 and 607. The new document, catalog-604-607-608.json, names 604, 607 and 608: please download it, as the miner guide says; it replaces catalog-604-607.json. The provider releases from v2026.12.17 on accept it; you don't need to register or bind again.",
        ],
        link: { label: 'The miner guide', href: '/docs/miner/advanced' },
    },
];

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * The day a notice was posted, from its `date` ("November 11, 2026"), as the
 * UTC milliseconds of that day's start, or NaN when its date is not a real day
 * written that way.
 */
export function noticeDay(notice) {
    const match = /^([A-Z][a-z]+) ([1-9]\d?), (\d{4})$/.exec(String(notice?.date ?? ''));
    const month = match ? MONTH_NAMES.indexOf(match[1]) : -1;
    if (month < 0) return NaN;
    const [year, day] = [Number(match[3]), Number(match[2])];
    const ms = Date.UTC(year, month, day);
    return new Date(ms).getUTCDate() === day ? ms : NaN;
}

/**
 * Notices listed in the order they were posted, newest first: by the day each
 * was posted, and within a day the later-listed first. A notice whose date
 * cannot be read stops the build rather than taking a place by accident.
 */
export function newestFirst(notices) {
    const order = notices.map((notice, index) => ({ notice, index, day: noticeDay(notice) }));
    for (const { notice, day } of order) {
        if (Number.isNaN(day)) throw new Error(`mainnet notice ${notice.id}: date "${notice.date}" is not a day such as "November 11, 2026"`);
    }
    return order.sort((a, b) => b.day - a.day || b.index - a.index).map(({ notice }) => notice);
}

export const mainnetNotices = newestFirst(NOTICES);
