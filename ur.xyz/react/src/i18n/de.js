// Deutsch — spiegelt die kanonische Quelle en.js Schlüssel für Schlüssel.
// Wird dort ein Schlüssel hinzugefügt, muss er auch hier ergänzt werden.
export default {
    nav: {
        whitepaper: 'Litepaper',
        operators:  'Betreiber',
        miners:     'Miner',
        validators: 'Validatoren',
        research:   'Forschung',
        price:      'Nutzungskosten',
        docs:       'Dokumentation',
        roadmap:    'Roadmap',
        network:    'Netzwerk',
        tagline:    'Besitze deine Privatsphäre. Besitze das Netzwerk.',
        languageMenu: 'Sprache',
        menu:         'Menü',
        closeMenu:    'Menü schließen',
        primaryNav:   'Hauptnavigation',
        mobileNav:    'Mobile Navigation',
        siteMenu:     'Website-Menü',
        browseDocs:   'Dokumentation',
        search:       'Suche',
        ctaAria:    'Nutzungskosten — der aktuelle Netzwerkpreis',
        denomAria:  'Preiswährung',
        // the pages of the page groups (react/src/i18n/pages/), linked from the nav
        // and the footer in a language once their group is localized
        about:       'Über uns',
        build:       'Entwickeln',
        investors:   'Investoren',
        dashboard:   'Dashboard',
        liveDashboard: 'Live-Dashboard',
        ctf:         'Capture the Flag'
    },

    footer: {
        github:     'GitHub',
        contact:    'Kontakt',
        license:    'MPLv2',
        disclaimer: 'Diese Website ist ein quelloffenes Utility-Protokoll, getragen von einer Gemeinschaft von Teilnehmern, und wird getrennt vom Netzbetreiber betrieben, der den Zugang zum Netzwerk verkauft.',
        languagesAria: 'Sprachen',
        terms:      'Nutzungsbedingungen',
        privacy:    'Datenschutz',
        vdp:        'VDP',
        protocol:   'Protokoll',
        legal:      'Rechtliches',
        learn:      'Entdecken',
        resources:  'Ressourcen',
        connect:    'Kontakt',
        bittensorDiscord: 'Bittensor Discord',
        brandKit:   'Brand Kit',
        launchVideo: 'Launch-Video',
        socialAria:     'Community- und Social-Media-Links',
        socialX:        'URnetwork auf X',
        socialTelegram: 'UR-Subnet auf Telegram',
        socialDiscord:  'URnetwork-Discord',
        socialGithub:   'UR-Subnet auf GitHub',
        productsAria:   'URnetwork-Produkte auf ur.io',
        // the page groups' pages, as the footer names them (see nav)
        buildOnUr:     'Auf UR entwickeln',
        reserve:       'Reserve',
        mainnet:       'Mainnet',
        investorCentre:  'Investorenbereich'
    },

    disclaimer: {
        protocol: 'UR ist ein Open-Source-Protokoll für Netzwerkinfrastruktur und wird von seiner Community gepflegt.',
        products: 'URnetwork-Produkte (z. B. VPN) findest du unter ur.io',
        before: 'UR ist ein Open-Source-Protokoll für Netzwerkinfrastruktur und wird von seiner Community gepflegt. URnetwork-Produkte (z. B. VPN) findest du unter'
    },

    launchVideo: {
        aria:  'UR Launch-Video',
        close: 'Video schließen',
        sound: 'Für Ton tippen',
        play:  'Video abspielen',
        fullscreen: 'Vollbild',
        exitFullscreen: 'Vollbild beenden'
    },

    // the guides a role page lists under its explanation (RoleGuide.jsx)
    roleGuides: {
        title: 'Die Anleitungen',
        miner: 'Einen Miner betreiben',
        rewards: 'Für das Mining bezahlt werden',
        validator: 'Einen Validator betreiben',
        operator: 'Netzbetreiber werden',
        litepaper: 'Das Litepaper'
    },
    homepage: {
        intro: 'UR (SN25) ist ein quelloffenes, auf Bittensor aufgebautes Datenschutznetzwerk. Das Subnet belohnt Menschen, die dazu beitragen. Betreiber führen Server aus und hinterlegen Alpha für den Datenverkehr, den sie bedienen. Miner transportieren verschlüsselten Datenverkehr und erhalten Emissionen. Validatoren vermessen das Netzwerk erneut, prüfen die Genauigkeit und erhalten Emissionen.',
        diagramAria: 'So funktioniert das UR-Netzwerk',
        rolesEyebrow: 'Am Netzwerk teilnehmen',
        rolesTitle: 'Drei Rollen. Ein vermessenes Netzwerk.',
        roles: {
            operators: { name: 'Betreiber', body: 'Betreiber führen die Datenschutzserver und den Verifizierungsendpunkt aus. Sie hinterlegen Einlagen für den bereits bedienten Datenverkehr, signieren jeden vermessenen Pfad mit und bestätigen die Auszahlungsliste, die Belohnungen unter ihren Minern aufteilt. Einlagen fließen in eine Reserve; Betreiber verwahren niemals fremde Mittel.', explore: 'Betreiber entdecken' },
            miners: { name: 'Miner', body: 'Miner transportieren den Datenverkehr. Sie betreiben Nodes, die verschlüsselten Datenverkehr für einen oder mehrere Betreiber routen, und werden aus den Subnet-Emissionen für den transportierten Datenverkehr bezahlt und, in den Top-Flotten, für die routbaren IPs, die sie verfügbar halten.', bodyLink: 'So minst du SN25', explore: 'Miner entdecken' },
            validators: { name: 'Validatoren', body: 'Validatoren vermessen das Netzwerk erneut. Sie führen das Routing-Verifizierungsprotokoll aus und bewerten jeden Betreiber-Pool nach Nachfrage und gemessener Qualität. Für genaue Bewertungen erhalten sie Subnet-Emissionen.', explore: 'Validatoren entdecken' }
        },
        whitepaperCta: 'Weitere Details stehen im Litepaper',
        metaTitle: 'UR (SN25): Dezentrales Datenschutznetzwerk auf Bittensor',
        metaDescription: 'UR ist ein offenes, dezentrales Datenschutznetz auf Bittensor SN25: Miner tragen verschlüsselten Verkehr, Validatoren messen ihn, Betreiber bringen Nachfrage.'
    },

    diagram: {
        subnet: 'Subnet',
        aria:   'Das UR-Netzwerk — {subnet}, {operators}, {miners} und {validators}; hervorgehoben: {active}',
        goTo:   'Zu {label} wechseln'
    },

    // Statistik-Labels werden unverändert gerendert (kein CSS text-transform),
    // damit das α-Zeichen und die Einheit GiB ihre Schreibweise behalten —
    // bitte in finaler Form schreiben.
    stats: {
        protocolLedger:  'Subnet-Ledger',
        refresh:         'Statistiken aktualisieren',
        epoch:           'EPOCHE',
        epochEnds:       'Endet ≈ {date} UTC',
        dataPerEpoch:    'GESAMTDATEN / EPOCHE (GiB)',
        usersPerEpoch:   'GESAMTNUTZER / EPOCHE',
        demandDepositsPerEpoch: 'NACHFRAGE-EINLAGEN / EPOCHE (α)',
        dataPerBlock:    'GESAMTDATEN / BLOCK (GiB)',
        usersPerBlock:   'GESAMTNUTZER / BLOCK',
        demandDeposits:  'NACHFRAGE-EINLAGEN / BLOCK (α)',
        totalNetworks:   'NETZWERKE GESAMT'
    },

    sim: {
        epochTitle: 'EPOCHE {n}',
        prevEpoch: 'VORHERIGE EPOCHE',
        prevBlock: 'VORHERIGER BLOCK',
        epochProgressAria: 'Fortschritt der aktuellen Epoche',
        epochEndsAt: 'Endet ≈ {date} UTC. Noch {d}T {h}h {m}min {s}s bis zum Epochenende',
        heroAria: 'Netzwerksimulation',
        ops:      'BETREIBER',
        protocol: 'PROTOKOLL'
    },

    price: {
        eyebrow: 'Nutzungskosten',
        title:   'Der veröffentlichte Preis des Netzwerks.',
        intro:   'Betreiber finanzieren das Netzwerk über Nachfrage-Einlagen — α, das pro Block (7 Tage) für die bedienten Daten und Nutzer hinterlegt wird. Die Tabelle unten ist der veröffentlichte Tarif: Ein Betreiber zahlt die beste Stufe, deren Staked-α-Schwelle er erreicht; Stufe 0 gilt für alle — mit oder ohne gestaktes α.',
        colTier:    'Stufe',
        colStake:   'Staked-α-Schwelle',
        colGib:     'α / GiB',
        colUser:    'α / Nutzer',
        colGibUsd:  'USD / GiB',
        colUserUsd: 'USD / Nutzer',
        tierEveryone: 'Alle',
        usdNote:  'USD-Äquivalente nutzen den Live-α-Preis von SN{sn} aus dem öffentlichen CoinGecko-Feed (GeckoTerminal).',
        usdNoteOperators: 'USD-Äquivalente nutzen den mittleren α-Preis, den die Netzbetreiber melden.',
        alphaNow: '1 α = {usd}',
        usdUnavailable: 'Live-α-Preis nicht verfügbar — USD-Äquivalente ausgeblendet.',
        subscribe: 'Preisänderungen abonnieren (RSS)',
        rawFile:   'Rohe Preistabelle (price.yml)',
        initialPeriod: 'Anfangsphase: Der veröffentlichte Tarif beträgt 0 α. Solange das Netzwerk gehärtet wird, werden keine Nachfrage-Einlagen von Betreibern erhoben; jedem Betreiber-Pool wird die gleiche Nachfrage zugerechnet, sodass allein die gemessene Qualität den Pool-Kanal steuert.',
        signedNote: 'Vom Subnet-Eigentümer signiert: Diese Tarife gelten ab Epoche {epoch}, mit einer Einlagen-Obergrenze von {cap} α pro Betreiber und Epoche. {before}',
        signedEarlier: 'Frühere signierte Preise, die neuesten zuerst:',
        colFromEpoch: 'Ab Epoche',
        colCap: 'Obergrenze pro Epoche',
        signedBefore:          'Für Epochen vor Epoche {epoch} gilt der bisherige Tarif.',
        signedBeforeInitial:   'Bis zum Beginn von Epoche {epoch} gilt weiterhin der Tarif der Anfangsphase von 0 α.',
        sourcingTitle:         'Beschaffungszusage',
        sourcingPays:          'Ab der ersten bepreisten Epoche bezahlt Netzbetreiber 1 jede seiner Nachfrage-Einlagen von SN25 mit Alpha, das er mit seinen Einnahmen am offenen Markt gekauft hat. Alpha, das er auf anderem Weg erhalten hat, setzt er nicht ein.',
        sourcingRoute:         'Jeder Kauf erfolgt On-Chain. USDC wird auf Solana über Jupiter gegen TAO getauscht, über LayerZero nach Bittensor übertragen und von der Einlagen-Wallet in SN25-Alpha gestakt:',
        sourcingUsdcWallet:    'USDC-Wallet (Solana):',
        sourcingDepositWallet: 'Einlagen-Wallet (Bittensor):',
        sourcingCheck:         'Das kann jeder prüfen: Ab der ersten bepreisten Epoche übersteigt das Alpha, das die Einlagen-Wallet hinterlegt hat, nie das Alpha, das sie auf diesem Weg gekauft hat.',
        sourcingCopy:          'Kopieren',
        sourcingCopied:        'Kopiert',
        sourcingCopiedStatus:  'In die Zwischenablage kopiert',
        sourcingView:          'Auf {explorer} ansehen'
    },

    roadmap: {
        eyebrow: 'Roadmap',
        title:   'Wohin sich das Netzwerk entwickelt.',
        intro:   'Drei Phasen, jede baut auf der vorigen auf: das Ingress-Netzwerk öffnen, UR zum Substrat machen, auf dem Unternehmen bauen, und das Eingangstor zum Internet neu errichten. Die Zeiträume sind Zielmarken, gemessen ab heute — eine Richtung, kein Versprechen.',
        phaseLabel: 'Phase',
        phases: [
            {
                no: '01',
                date: '1–2 Monate',
                flag: 'Startet in Kürze',
                title: 'Zugang zum Ingress-Netzwerk',
                body: 'Miner werden zugleich Egress und Ingress. Jeder Miner erkennt seine Umgebung automatisch und konfiguriert sich so, dass er alles tut, was er kann — er trägt Ingress-Verkehr ebenso wie Egress-Verkehr. Das Ingress-Netzwerk greift das N-Schicht-Verschlüsselungsdesign der Extender wieder auf, ergänzt um neue clientseitige Logik, die iterativ Extender entdeckt, die sich zeitgesteuert freischalten — so rotieren laufend frische Einstiegspunkte in Reichweite.'
            },
            {
                no: '02',
                date: '3–4 Monate',
                title: 'Enterprise-Rollen & Autorisierung',
                body: 'Rollenbasierter Zugriff, integriert mit OAuth und Workload Identity Federation. RBAC ist direkt ins Netzwerk eingebaut, sodass Geschäftsnetzwerke unmittelbar auf dem Protokoll aufgebaut werden können — diese Schicht treibt die Entwickler- und VPN-Anwendungsfälle von VPN.dev an. Der Reiz für diese Unternehmen: ein Netzwerk, das überall auf der Welt zugänglich und performant bleibt — damit Teilnehmer dezentraler Projekte von überall aus mitwirken können.'
            },
            {
                no: '03',
                date: '8–12 Monate',
                title: 'Eine neue Internet-Startseite — WW.dev',
                body: 'Ein neues Eingangstor zum Internet. Wir konzentrieren uns auf Indexierung — Push wie Pull —, einen agentenbasierten Suchindex und kleine, dichte lokale Modelle. Menschen können eine neue private Startseite festlegen; Agenten können einen offenen Suchindex nutzen, der ihnen privaten Echtzeitzugriff auf Informationen gibt — abgerechnet über Privacy Pass und x402.'
            }
        ]
    },

    legal: {
        eyebrow: 'Rechtliches',
        terms: {
            title: 'Nutzungsbedingungen',
            body:  'Die Nutzungsbedingungen für ur.xyz, die Informationsseite zum UR-Protokoll, gehostet von UR Foundation.'
        },
        privacy: {
            title: 'Datenschutzerklärung',
            body:  'Wie UR Foundation Informationen über Besucher von ur.xyz erhebt, verwendet und schützt, einschließlich Wallet-Adressen, und wie Sie Ihre Datenschutzrechte ausüben.'
        },
        vdp: {
            title: 'Richtlinie zur Offenlegung von Schwachstellen',
            body:  'So melden Sie Sicherheitslücken in Assets von UR Foundation — und der Safe Harbor für Forschung in gutem Glauben.'
        }
    },

operators: {
        eyebrow: 'Betreiber',
        title:   'Die Betreiber, die das Netzwerk betreiben.',
        intro:   'Netzbetreiber betreiben die Datenschutzserver und den Verifizierungsendpunkt. Ein Betreiber zahlt als umsatzgedecktes Signal echter Nachfrage in das Subnet ein, führt das Routing-Verifizierungsprotokoll aus, das jeden gemessenen Pfad mitsigniert, und legt die Auszahlungsliste fest, die seine Belohnungen auf die ihm zugeordneten Miner aufteilt. Betreiber melden die Nutzung, nach der sich die Belohnungen richten, verwahren aber niemals fremde Gelder.',
        cta: 'Netzbetreiber werden',
        metaTitle: 'UR-Netzbetreiber: Datenschutzserver auf SN25 | UR',
        metaDescription: 'Netzbetreiber betreiben UR-Datenschutzserver und /verify, hinterlegen Alpha als umsatzgedecktes Nachfragesignal und melden die Nutzung ihrer Miner.',
        guide: {
            title: 'Was betreibt ein Netzbetreiber?',
            items: [
                {
                    title: 'Was betreibst du?',
                    body: 'Eine Betreiber-Programmdatei, die die API- und Connect-Dienste bereitstellt, mit denen sich Nutzer und Miner verbinden, den /verify-Endpunkt, den Validatoren durchlaufen, und die Epochen-Pipeline, die die Belohnungen deiner Miner abrechnet. PostgreSQL, Redis, Artefaktspeicher und öffentlicher TLS-Ingress stützen sie.'
                },
                {
                    title: 'Was brauchst du?',
                    body: 'Einen Linux-Host und deine eigene Domain, PostgreSQL, Redis und lokalen dauerhaften Artefaktspeicher, die Betreiberschlüssel und Signierer, Egress-Proben und einen öffentlichen Statistik-Feed (stats.json), damit dich das Betreiberverzeichnis listen kann.',
                    link: {
                        label: 'Wie Miner dem Pool eines Betreibers beitreten',
                        href: '/miners'
                    }
                },
                {
                    title: 'Woher kommt das Geld?',
                    body: 'Ein Betreiber bringt eigene Nutzer und Produkte mit und hinterlegt Alpha als umsatzgedecktes Signal echter Nachfrage; solange der veröffentlichte Satz 0 ist, ist keine Einzahlung fällig. In jeder Epoche legt er die Auszahlungsliste fest, die seinen Pool auf seine Miner aufteilt, und die Miner rufen direkt aus dem Settlement-Vault ab: Der Betreiber hält nie das Alpha anderer. Die Apps von ur.io sind die Produkte eines Betreibers.',
                    link: {
                        label: 'Die Apps von ur.io ansehen',
                        href: 'https://ur.io/products'
                    }
                },
                {
                    title: 'Wie fängst du an?',
                    body: 'In der Startphase wird die Zulassung von Betreibern vom Subnet-Eigentümer kontrolliert. Der erste Schritt ist also ein Gespräch mit ihm; er registriert deine Identitäten und gibt dir deine Betreiber-ID. Die Betreiber-Anleitung führt dann durch den Build, die Konfiguration und die erste Epoche.'
                }
            ]
        },
        roles: [
            { tag: '01', title: 'Die Server betreiben',    body: 'Betreiber betreiben die Datenschutzserver und den /verify-Endpunkt, der jeden gemessenen Pfad mitsigniert — die Koordinationsschicht zwischen Nutzern und den Minern, die den Verkehr tragen.' },
            { tag: '02', title: 'Echte Nachfrage signalisieren',  body: 'Betreibern wird Alpha in Höhe ihrer tatsächlichen Nutzung berechnet. Jede Einzahlung fließt in eine Reserve und bezahlt die geprüfte Nutzung, die Validatoren gewichten, wenn sie die Pools bewerten.' },
            { tag: '03', title: 'Die Auszahlungen festlegen',  body: 'In jedem Abrechnungszeitraum legt ein Betreiber eine Merkle-Auszahlungsliste fest, die seinen Pool auf seine Miner aufteilt; ab Settlement v2 folgt die Aufteilung allein der verifizierten Nutzung und zahlt erst aus, nachdem der Validator sie freigegeben hat. Er nimmt niemals etwas in Verwahrung — jeder Miner beansprucht seinen Anteil direkt vom Vertrag.' },
            { tag: '04', title: 'Erste Schritte',         body: 'Registriere einen Netzbetreiber-Schlüssel und betreibe den /verify-Server, um zu beginnen; solange der veröffentlichte Satz 0 ist, ist keine Einzahlung fällig. Die Zulassung von Betreibern erfolgt während der Startphase durch den Eigentümer.', href: '/docs/operator', linkLabel: 'Betreiber-Leitfaden' }
        ],
        directoryTitle: 'Netzbetreiber',
        directoryNote:  'Sortiert nach Netzwerken gesamt. Die Statistiken werden live aus dem öffentlichen Feed jedes Betreibers gelesen; die Icons führen zur App des Betreibers im jeweiligen Store.',
        dashboard: 'Dashboard',
        colOperator: 'BETREIBER',
        colStores:   'APP LADEN'
    },

    miners: {
        eyebrow: 'So minst du Bittensor SN25',
        breadcrumb: 'Miner',
        title:   'Die Miner, die IP-Subnetze in das verschlüsselte Internet verwandeln.',
        intro:   'Miner konkurrieren darum, möglichst viele IPv4-/29- und IPv6-/48-Subnetze im Netzwerk verfügbar zu machen — jedes davon jederzeit routbar für Ingress- oder Egress-Verkehr. Mit anderen Worten: Miner verwandeln das öffentliche Internet in ein anonymes privates Netzwerk, das jeder nutzen kann. Jeder Miner trägt sowohl Ingress- als auch Egress-Verkehr, betreibt ein standardmäßig sicheres Sicherheitsmodell, leitet nur verschlüsselten Verkehr weiter und wird aus der Subnet-Emission für den transportierten Verkehr und die routbare Kapazität bezahlt, die er beisteuert. Die Flotten mit der größten Abdeckung an verschiedenen, routbaren Subnetzen werden zu Top-Level-Minern befördert und verdienen mehr — alles im User-Space, auf Hardware, die du bereits besitzt.',
        both:    'Ein Miner ist zugleich Extender und Provider: Jeder Miner übernimmt die Ingress- und die Egress-Rolle gleichzeitig. Er konfiguriert sich automatisch für das System, auf dem er läuft.',
        goal:    'Das Ziel ist ein duales Schattennetz: Zu jedem öffentlichen IPv4- und IPv6-Subnetz gibt es auch ein privates, anonymes Gegenstück. UR baut dieses private anonyme Netz.',
        globeAlt: 'Ein Globus aus Minern: Provider als Punkte, Extender als Ringe, jeder in der Farbe seines Landes.',
        globeLabels: { provider: 'Provider', extender: 'Extender', miner: 'Miner' },
        simCaption: 'Miner konkurrieren um die meisten einzigartigen IPs, die zuverlässig im Netzwerk verfügbar sind. Top-Miner werden in einen eigenen UID-Slot befördert.',
        cta: 'Miner werden',
        metaTitle: 'Mining auf Bittensor SN25: UR-Miner werden | UR',
        metaDescription: 'So minst du Bittensor SN25 als UR-Miner: was du betreibst, die Hardware, Installation für Linux, macOS und Windows, wie Belohnungen entstehen, Fehlerhilfe.',
        guide: {
            title: 'Wie fängst du mit dem Mining auf SN25 an?',
            compared: { label: 'Im Vergleich mit', links: [{ label: 'Mysterium', href: '/docs/compare/mysterium' }, { label: 'Grass', href: '/docs/compare/grass' }, { label: 'Sentinel', href: '/docs/compare/sentinel' }, { label: 'Orchid', href: '/docs/compare/orchid' }, { label: 'alle Netzwerke zum Teilen von Bandbreite', href: '/docs/compare' }] },
            items: [
                {
                    title: 'Was betreibst du?',
                    body: 'Du betreibst das Miner-Programm provider auf einem Computer, der online bleibt. Jeder Miner ist zugleich Provider, ein Ausgang für Verkehr, und Extender, ein Zugangspunkt, und er richtet sich selbst für sein System ein. Die meisten Miner treten dem Pool eines Netzbetreibers bei, eine eigene Bittensor-Registrierung brauchst du also nicht. Auf einem Telefon oder Computer kann stattdessen eine URnetwork-App im Hintergrund minen, mit URnetwork als Betreiber.',
                    link: {
                        label: 'Eine URnetwork-App holen',
                        href: 'https://ur.io/install'
                    }
                },
                {
                    title: 'Welche Hardware brauchst du?',
                    body: 'Einen Computer, der online bleibt: Ein Heim-PC, ein Server oder ein Raspberry Pi 2 oder neuer funktionieren. Jedes Release enthält den Miner für Linux auf 64- und 32-Bit-Intel, -AMD und -ARM (kein Pi Zero oder Pi 1), für macOS auf Apple Silicon und Intel (der Installer braucht macOS 12 oder neuer) und für Windows auf 64-Bit-Intel oder -AMD und auf ARM64. Jeder Miner braucht eine stabile öffentliche Internetadresse. Sein Extender braucht eingehenden TCP-Port 443; UDP-Ports 443 und 4053 werden empfohlen.',
                    link: {
                        label: 'Die Build-Releases ansehen',
                        href: 'https://github.com/urnetwork/build/releases'
                    }
                },
                {
                    title: 'Woher kommen die Belohnungen?',
                    body: 'Aus der Miner-Emission des Subnets, nicht aus einem festen Preis pro Byte. Im Pool eines Betreibers richtet sich der Anteil eines Geräts nach dem Verkehr, den es abgeschlossen hat, und danach, wie zuverlässig die Validatoren es gemessen haben; bezahlter und kostenloser Verkehr gleicher Größe bringt dieselbe Gutschrift. Momentum, der jetzt ausgezahlte Anteil der Miner-Emission, beträgt 10%; der Rest geht an die Network Capacity Reserve. Was tatsächlich ausgezahlt wird, zeigen die veröffentlichte Richtlinie und die Auszahlungsdateien deines Betreibers.',
                    link: {
                        label: 'Wie Belohnungen gezählt werden',
                        href: '/docs/miner/rewards#how-rewards-are-counted'
                    }
                },
                {
                    title: 'Wie fängst du an?',
                    body: 'Lege ein Konto bei einem Netzbetreiber an (der Miner nutzt bringyour.com, wenn du keinen anderen wählst) und hol dir einen Auth-Code. Installiere den Miner (der Installer für dein System betreibt ihn im Hintergrund und hält ihn aktuell), führe provider setup aus, das ihn anmeldet und den Bittensor-Coldkey festlegt, an den deine Belohnungen gehen, und prüfe ihn mit provider status.',
                    link: {
                        label: 'Installationsschritte für Linux, macOS und Windows',
                        href: '/docs/miner/install'
                    }
                },
                {
                    title: 'Was, wenn etwas schiefgeht?',
                    body: 'Frag zuerst den Miner: provider status und provider doctor melden, was er sieht. Die Seite zur Fehlerbehebung listet die häufigen Meldungen, von Anmeldefehlern und einem Miner, der immer wieder abgewiesen wird, bis zu einem Extender, der TCP-Port 443 nicht binden kann, und einem Claim-Nachweis, der noch nicht bereit ist, jeweils mit dem, was zu tun ist.',
                    link: {
                        label: 'Fehlerbehebung für Miner',
                        href: '/docs/miner/troubleshooting'
                    }
                },
                {
                    title: 'Wie wird ein Miner gemessen?',
                    body: 'Validatoren durchlaufen Miner-Ketten und bewahren für jeden abgeschlossenen Hop einen signierten Nachweis, sodass ein Miner nach Verkehr bewertet wird, den er wirklich getragen hat. Routing und Matching des Netzwerks ändern sich nur, wenn eine Änderung das gemessene Rauschen ihres Messinstruments übertrifft, und jeder Versuch, auch jeder verworfene, wird veröffentlicht.',
                    link: {
                        label: 'Die Forschungsmethodik lesen',
                        href: '/research/methodology'
                    }
                }
            ]
        },
        roles: [
            { tag: '01', title: 'Egress',              body: 'Als Egress ist ein Miner eine Exit-IP des gemeinsamen Netzwerks. Er lehnt Verkehr ab, der gängigen Regulierungsrichtlinien wie CFAA und DMCA widerspricht, blockiert bekannte bösartige IPs und leitet nur verschlüsselten Verkehr weiter — was sowohl Miner als auch Nutzer schützt.' },
            { tag: '02', title: 'Ingress',             body: 'Als Ingress (Extender) schafft ein Miner Einstiegspunkte, die die Erreichbarkeit weltweit verbessern — mittels N-Schicht-TLS, SNI-Spoofing und vertrauenswürdiger Weiterleitung. Eine rotierende Teilmenge wird in jedem Zyklus exponiert, und Clients versuchen automatisch erneut die Einstiegspunkte, die zuvor funktioniert haben.' },
            { tag: '03', title: 'Gemessen und zugeordnet',body: 'Unabhängige Validatoren durchlaufen Ketten von Minern, um Echtzeit-Transit nachzuweisen und Lebendigkeit sowie Qualität zu messen. Miner werden nach dieser Messung und nach Geschwindigkeit eingestuft, und jeder Betreiber betreibt seine eigene Zuordnung zwischen Nutzern und Minern.' },
            { tag: '04', title: 'Aus der Emission verdienen',  body: 'Miner werden aus der Emission des Subnets bezahlt. Innerhalb des Pools eines Betreibers beanspruchst du deinen Anteil per Nachweis direkt vom Vertrag (mit Settlement v2 holt ein einziger Claim alles ab, was sich für deine Auszahlungs-Wallet angesammelt hat, und nichts davon verfällt) — eine niedrigschwellige Grundbelohnung, ohne Slot zu gewinnen und ohne etwas zu verbrennen.', href: '/docs/miner', linkLabel: 'Miner-Leitfaden' },
            { tag: '05', title: 'Um die Spitze konkurrieren',  body: 'Miner konkurrieren um Reichweite. Das Netzwerk stuft Flotten danach ein, wie viele verschiedene, routbare Exit-IPs sie tatsächlich bedienen — nicht nach Verkehrsvolumen — und die rund 200 mit der breitesten Abdeckung werden zu Top-Level-Minern befördert: ein eigener On-Chain-Slot, nativ bezahlt, mit höherem Verdienst. Gemeinsam genutzte IPs werden auf die Flotten aufgeteilt, die sie beanspruchen, sodass einzigartige Abdeckung entscheidet — vergrößere deine Breite an verschiedenen IPs, um aufzusteigen, und wenn deine Reichweite nachlässt, fällst du in den Pool zurück.' }
        ]
    },

    validators: {
        eyebrow: 'Validatoren',
        title:   'Die Validatoren, die das Netzwerk vermessen.',
        intro:   'Validatoren sind unabhängig. Jeder setzt sein eigenes UR ein und führt das Routing-Verifizierungsprotokoll aus — dabei durchläuft er fortlaufend vom Betreiber zugewiesene Ketten von Minern, um Echtzeit-Transit nachzuweisen und zu messen, welche Miner die schwächsten Glieder sind. Diese Messung ist das zentrale Signal, für das das Netzwerk zahlt, und Validatoren verdienen native Dividenden dafür, sie genau zu erzeugen.',
        simCaption: 'Validatoren testen die verfügbare IP-Fläche und stufen Miner nach Zuverlässigkeit ein.',
        cta: 'Validator werden',
        metaTitle: 'UR-SN25-Validatoren: Netzwerk messen, verdienen | UR',
        metaDescription: 'UR-Validatoren setzen eigenes UR ein, durchlaufen zugewiesene Miner-Ketten, belegen Echtzeit-Transit und verdienen Bittensor-Dividenden für genaue Wertung.',
        guide: {
            title: 'Wie betreibst du einen Validator auf SN25?',
            items: [
                {
                    title: 'Was betreibst du?',
                    body: 'Einen validator-Prozess auf Bittensor SN25 (netuid 25). Er durchläuft /verify-Trails durch die Miner jedes Betreibers, bewahrt die signierten Nachweise auf und reicht die daraus folgenden Miner-Gewichte über das native Commit-Reveal von Bittensor ein.',
                    link: {
                        label: 'Was die Miner betreiben, die er misst',
                        href: '/miners'
                    }
                },
                {
                    title: 'Was brauchst du?',
                    body: 'Einen Linux-Host mit dauerhaftem Speicher und ständigem Zugang zur API jedes konfigurierten Betreibers, einen Bittensor-Coldkey mit Mitteln für Registrierung, Staking und Gebühren, einen registrierten SN25-Hotkey mit genug Stake für eine Validator-Berechtigung und eine freigegebene Produktionskonfiguration aus dem Bootstrap-Prozess des Deployments.'
                },
                {
                    title: 'Woher kommen die Belohnungen?',
                    body: 'Validatoren verdienen native Bittensor-Dividenden für genaue, konsensgerechte Bewertung. Sie sind getrennt von den Miner-Belohnungen, die aus dem Settlement-Vault von UR abgerufen werden, und es gibt keinen Befehl validator claim.'
                },
                {
                    title: 'Wie fängst du an?',
                    body: 'Lade den Validator von der Build-Release-Seite herunter (Binärdateien für Linux und macOS) oder baue ihn aus dem Quellcode, erstelle seine Dienstschlüssel, registriere und stake auf SN25, authentifiziere dich bei jedem Betreiber, stelle dann die Konfiguration bereit und starte ihn. Die Validator-Anleitung geht jeden Schritt durch.'
                }
            ]
        },
        scoring: {
            title: 'Was ist an der Bewertung von SN25 anders?',
            items: [
                {
                    title: 'Transitnachweis statt Selbstauskunft',
                    body: 'Ein Validator durchläuft von Betreibern zugewiesene Miner-Ketten und bewahrt für jeden abgeschlossenen Hop einen signierten, selbstbeweisenden Datensatz auf. Eine Bewertung beruht also auf Verkehr, der wirklich getragen wurde, und jeder kann den Nachweis prüfen.'
                },
                {
                    title: 'Pools nach Nachfrage und Qualität, Flotten nach Breite',
                    body: 'In jedem Zyklus bewertet ein Validator den Pool jedes Betreibers nach Nachfrage und gemessener Qualität und reiht die Top-Flotten danach, wie viele verschiedene, routbare Exit-IPs sie bedienen, nicht nach Verkehrsmenge. Solange der veröffentlichte Satz 0 ist, erhält jeder Pool die gleiche Nachfrage, sodass allein die gemessene Qualität den Pool-Kanal steuert.'
                },
                {
                    title: 'Kopieren bringt nichts',
                    body: 'Bewertungen werden per Commit-Reveal eingereicht, das die Bewertungen jedes Validators verbirgt, bis sie veraltet sind; ein Validator muss also echte Trails laufen. Der Yuma-Konsens von Bittensor macht aus den unabhängigen Bewertungen die Miner-Emission.'
                },
                {
                    title: 'Gemessene Änderungen, veröffentlichte Ergebnisse',
                    body: 'Routing und Matching des Netzwerks werden nach einer Disziplin verbessert: Eine Änderung zählt nur, wenn sie das gemessene Rauschen ihres Instruments schlägt, und jeder Versuch wird veröffentlicht, auch die verworfenen.',
                    link: {
                        label: 'Die Forschungsmethodik lesen',
                        href: '/research/methodology'
                    }
                }
            ]
        },
        roles: [
            { tag: '01', title: 'Die Routen durchlaufen',        body: 'Validatoren durchlaufen vom Betreiber zugewiesene Ketten von Minern und sammeln eine signierte, selbstbeweisende Aufzeichnung jedes abgeschlossenen Hops — kryptografischer Beweis von Echtzeit-Transit, den jeder überprüfen kann.' },
            { tag: '02', title: 'Das Netzwerk bewerten',      body: 'In jedem Zyklus bewertet ein Validator den Pool jedes Betreibers nach Nachfrage und gemessener Qualität und stuft die Top-Flotten nach routbarer IP-Breite ein — alles unter Commit-Reveal. Bittensors Yuma Consensus verwandelt diese unabhängigen Bewertungen in Miner-Emission.' },
            { tag: '03', title: 'Native Dividenden verdienen',  body: 'Validatoren verdienen Bittensor-native Dividenden für genaue, konsenskonforme Bewertung — ihre einzige Belohnung. Kein Betreiber besitzt einen Validator, und die Menge ist erlaubnisfrei.', href: '/docs/validator', linkLabel: 'Validator-Leitfaden' },
            { tag: '04', title: 'Von Grund auf unabhängig',  body: 'Da Commit-Reveal die Bewertungen jedes Validators verbirgt, bis sie veraltet sind, bringt Kopieren nichts — ein Validator muss die Routen wirklich selbst durchlaufen. Die Messung bleibt ehrlich, und keine einzelne Partei kontrolliert sie.' }
        ]
    },

    research: {
        eyebrow: 'Forschung',
        title:   'Offene Algorithmen, offene Daten.',
        metaTitle: 'Forschung: Offene Algorithmen, Daten und Audits | UR',
        metaDescription: 'Offene UR-Forschung: Routing-, Zuordnungs-, Übertragungs- und Belohnungsalgorithmen mit Quellcode und anonymen Daten, der Apex-SN1-Wettbewerb und Audits.',
        minersLink: 'Einen UR-Miner auf SN25 betreiben: was er braucht und wie er bezahlt wird',
        intro:   'Das Protokoll ist ein dezentral-natives Multi-IP-, Multi-Transport-System, das auf Millionen von Minern pro Netzbetreiber skalieren soll. Jeder Algorithmenbereich unten ist mit seinem Quellcode und, wo zutreffend, mit anonymisierten Datensätzen für unabhängige Analyse veröffentlicht.',
        // the card for the security audit release (/research/audit), first under the intro
        auditCard: {
            tag: 'Sicherheitsaudit',
            date: '29. November 2026',
            title: 'URnetwork schließt erstes unabhängiges Sicherheitsaudit mit Cure53 ab, bestätigt seine kryptografischen Grundlagen und behebt alle Befunde',
            body: 'Das White-Box-Review durch vier Auditoren bestätigt die Kernkryptografie von URnetwork ohne Timing-Schwachstellen über Seitenkanäle; alle neun festgestellten Protokoll- und Netzwerkprobleme wurden behoben und von Cure53 erneut verifiziert.',
            cta: 'Die Mitteilung lesen',
            ctaEnglish: 'Die Mitteilung lesen (auf Englisch)'
        },
        // the card for the research report (an English page, so the link says so)
        report: {
            tag: 'Bericht',
            date: '24. August bis 24. Oktober 2026',
            title: 'Forschungsbericht August–Oktober 2026',
            body: 'Die Forschung soll allen die beste Verschlüsselung und die beste Geschwindigkeit für den Alltag bieten, die dein Internet besser machen. Der Bericht zeigt auf einer Zeitleiste 39 gemessene Änderungen auf diesem Weg, wie weit jede Art von Verbesserung gekommen ist und wie die Forschung durchgeführt wurde.',
            // the page in this language once it is translated, else the English page, which says so
            cta: 'Bericht lesen',
            ctaEnglish: 'Bericht lesen (auf Englisch)'
        },
        methodology: {
            tag: 'Methodik',
            topic: 'Drei Forschungsschleifen',
            title: 'Selbstverbessernde Forschungsschleifen',
            body: 'Wie das Labor, der offene Wettbewerb und die freiwilligen Feldknoten jeweils das Netzwerk verbessern und zugleich die Messung der nächsten Runde. Alle drei folgen einer Disziplin: eine eingefrorene Baseline, gemessenes Rauschen und jeder Versuch im Protokoll.',
            cta: 'Methodik lesen',
            ctaEnglish: 'Methodik lesen (auf Englisch)',
            loops: [
                { name: 'Labor', detail: 'PERFVAR · bei jeder Änderung' },
                { name: 'Wettbewerb', detail: 'Apex SN1 · wöchentlich' },
                { name: 'Feld', detail: 'Friends · vierteljährlich' }
            ]
        },
        areaLabels: {
            approach: 'Aktueller Ansatz',
            implementation: 'Implementierung',
            directions: 'Forschungsrichtungen'
        },
        papers: [
            { tag: 'URTRANSPORT1', title: 'Leistung',
              body: 'Multi-Hop-Routing über TCP-Transporte mit Fokus auf globale Erreichbarkeit. UDP- und Peer-to-Peer-Stream-Upgrades werden unterstützt, die Integration von WebRTC, XRay und WireGuard ist geplant.',
              approach: 'Der Transport ist zuerst auf Erreichbarkeit ausgelegt, damit jeder Mensch auf der Welt eine Verbindung aufbauen kann. Multi-Hop-Routing läuft über TCP-Transporte durch einen zentralen Hop. UDP-Transporte wie H3 und DNS sind implementiert, aber deaktiviert: Im realen Betrieb blieben sie in diesem Aufbau hinter dem TCP-Pfad zurück. Ein Multi-Miner-Hop mit Peer-to-Peer-Stream-Upgrade ist ebenfalls implementiert und derzeit deaktiviert. Transportauswahl und der Pfad für Stream-Upgrades liegen in transport.go und transfer_stream_manager.go.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/transport.go', label: 'transport.go' },
                  { href: 'https://github.com/urnetwork/connect/blob/main/transfer_stream_manager.go', label: 'transfer_stream_manager.go' }
              ],
              directions: 'Etablierte Protokolle wie WebRTC, XRay und WireGuard als Stream-Upgrades auf dem Multi-Miner-Hop integrieren und UDP-Transporte dort wieder aktivieren, wo Messungen einen Nutzen zeigen. Der Zuordnungsalgorithmus könnte zudem Hops mit öffentlicher IP und Port von Hops ohne unterscheiden, um Geschwindigkeit und Verbindungsqualität gegeneinander abzuwägen. Jede dieser Änderungen lässt sich auf einem experimentellen Netzbetreiber erproben, bevor sie zum Standard wird.' },
            { tag: 'UREXTENDER1', title: 'Erreichbarkeit',
              body: 'N-Schicht-TLS-Verschlüsselung (N≥2), bei der jede äußere Schicht ein selbstsigniertes Zertifikat mit SNI-Spoofing zu einer Zwischen-IP verwendet und an einen weiteren Hop oder eine Ende-zu-Ende-TLS-Verbindung weiterleitet. Jeder kann einen Extender auf jeder Domain hosten.',
              approach: 'Der Kern-Netzwerkstack unterstützt N-Schicht-TLS-Verschlüsselung mit N von mindestens zwei. Jede äußere Schicht kann ein selbstsigniertes Zertifikat für einen gewählten Hostnamen verwenden, um eine Zwischen-IP zu erreichen, die den Verkehr an einen weiteren Hop oder an eine Ende-zu-Ende-TLS-Verbindung mit der Domain des Netzbetreibers weiterleitet — die Verbindung sieht so wie gewöhnlicher Verkehr zu diesem Hostnamen aus. Jeder kann einen Extender auf einer Domain hosten, die er kontrolliert. Die Nutzer eines Extenders teilen sich ein gemeinsames Rate-Limit, das im Einzelfall angepasst werden kann.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/net_extender.go', label: 'net_extender.go' }
              ],
              directions: 'Extender können in eine Protokoll-Grant-Liste aufgenommen werden, die einen Anteil der Anreize auf die teilnehmenden Extender verteilt; die Details zur Aufnahme werden veröffentlicht, sobald die Liste öffnet. Jeder Miner übernimmt die Extender-Rolle bereits neben dem Egress. Offen ist, wie sich die Reichweite eines Extenders dort messen lässt, wo sie am meisten zählt, ohne seine Nutzer preiszugeben, und wie die äußeren Schichten Hostnamen und Zertifikate rotieren sollten, wenn sich Blockaden anpassen.' },
            { tag: 'UR-FP2', title: 'Client-Miner-Zuordnung',
              body: 'Sampling-Algorithmus, der eine 10×-Zufallsstichprobe potenzieller Miner lädt und proportional zu Zuverlässigkeit × Client-Bewertung mischt. Sybil-Resistenz wird durch die Bedingung garantiert, dass die Summe der Zuverlässigkeit pro IP-Subnetz höchstens 1 beträgt.',
              approach: 'Das Zuordnungssystem lädt eine Zufallsstichprobe möglicher Miner aus dem Speicher — etwa das Zehnfache der benötigten Zahl — und mischt sie proportional zu Zuverlässigkeit × Client-Bewertung, um die Finalisten zu bestimmen. Sein Schutz gegen Miner-Aliasing (Sybil-Angriffe) ist eine Obergrenze pro IP-Subnetz: Die Zuverlässigkeitswerte aller Miner eines Subnetzes summieren sich auf höchstens 1, sodass das Aufteilen einer Verbindung in viele Identitäten ihren Anteil an Zuordnungen nicht erhöht. Der Einstiegspunkt ist FindProviders2.',
              links: [
                  { href: 'https://github.com/urnetwork/server/blob/main/model/network_client_location_model.go', label: 'network_client_location_model.go' }
              ],
              directions: 'Bei der Zuordnung Hops mit öffentlicher IP und Port von Hops ohne unterscheiden, um Geschwindigkeit und Verbindungsqualität explizit gegeneinander abzuwägen statt nur über die Zuverlässigkeit. Die Gewichte für Zuverlässigkeit und Client-Bewertung sowie die Stichprobengröße sind die natürlichen Stellgrößen, die ein experimenteller Betreiber gegen die unten beschriebenen anonymisierten Block-Exporte variieren kann — bei fester Obergrenze pro Subnetz als Sybil-Schranke.' },
            { tag: 'UR-MULTI', title: 'Multi-Client',
              body: 'Heuristischer Sweep-Algorithmus, der ein Fenster von Minern verwaltet. Sperrt den Verkehr in die beste verfügbare Stufe basierend auf Übertragungsschwellen statt Protokollanalyse.',
              approach: 'Ein heuristischer Sweep verwaltet ein Fenster von Minern und sperrt den Verkehr in die Miner der höchsten verfügbaren Stufe. Entschieden wird anhand von Übertragungsschwellen — wie viel ein Miner tatsächlich übertragen hat — und nicht durch Inspektion des Protokolls im Tunnel, sodass der Router den Anwendungsverkehr nie ansehen muss. Das Fenster erlaubt einem Client, mehrere Miner gleichzeitig im Spiel zu halten und den Verkehr zwischen ihnen zu verschieben, wenn sich ihre gemessene Übertragung ändert.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/ip_remote_multi_client.go', label: 'ip_remote_multi_client.go' }
              ],
              directions: 'Die Schwellen und Stufengrenzen sind heute von Hand gesetzt. Offene Fragen für einen experimentellen Betreiber: ob sie stattdessen aus gemessenen Übertragungsverteilungen abgeleitet werden sollten, und ob das Fenster auch die Lebendigkeits- und Latenzstatistiken pro Miner einbeziehen sollte, die Validatoren jetzt erzeugen (siehe Routing-Verifizierung), damit ein Client ein schwaches Glied meidet, bevor er es mit eigenem Verkehr bezahlt hat.' },
            { tag: 'UR-TRANSFER', title: 'Übertragung',
              body: 'Zuverlässiges Zustellungsfenster, optimiert für Umgebungen mit hoher Latenz. Protokoll-Neuübertragungen sind deaktiviert, da das Fenster zuverlässige Zustellung gewährleistet. Verteilt den Verkehr über Transporte nach Leistungsranking.',
              approach: 'Ein zuverlässiges Übertragungsfenster ist auf Umgebungen mit hoher Latenz abgestimmt. Da das Fenster selbst zuverlässige Zustellung gewährleistet, sind Protokoll-Neuübertragungen in die Übertragungsschicht deaktiviert: Ein durch den Tunnel geführter TCP-Stream wird nicht noch einmal obendrauf neu übertragen. Der Verkehr wird nach Leistungsranking und Verfügbarkeit auf die verfügbaren Transporte verteilt, sodass ein langsamer oder ausfallender Transport Anteil verliert, statt den Stream zum Stillstand zu bringen.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/transfer.go', label: 'transfer.go' }
              ],
              directions: 'Offene Fragen: wie sich das Fenster über die Bandbreite realer Latenzen statt für ein festes Profil selbst dimensionieren sollte, wie Transporte neu gereiht werden sollten, wenn sich ihre Leistung mitten im Stream ändert, und wie die Übertragungsschicht mit den für den Transport geplanten Stream-Upgrades (siehe Leistung) zusammenspielen sollte, wenn ein Hop Peer-to-Peer ist und der nächste nicht.' },
            { tag: 'UR-IP', title: 'IP-Egress',
              body: 'IP-Stack-Implementierung mit minimalem Speicherverbrauch. Setzt zuverlässige Peer-Kommunikation über die Übertragungsschicht voraus, daher werden Neuübertragungen entsprechend optimiert.',
              approach: 'Der IP-Stack ist auf minimalen Speicherverbrauch ausgelegt, damit ein Miner auch auf einem Telefon oder einem kleinen Gerät als Egress dienen kann. Er setzt zuverlässige Kommunikation mit der Gegenseite über die Übertragungsschicht voraus, wodurch seine eigene Neuübertragungslogik wegoptimiert statt dupliziert werden kann. Die Sicherheitsschicht (siehe Sicherheit) sitzt im selben Pfad, sodass jedes Paket geprüft wird, bevor es den Miner verlässt.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/ip.go', label: 'ip.go' }
              ],
              directions: 'Offene Fragen: wie weit der Speicherbedarf auf den kleinsten Geräten noch sinken kann, und wie der Egress-Stack seine Garantien behält, wenn die Zuverlässigkeitsannahmen der Übertragungsschicht für die für den Transport geplanten Peer-to-Peer-Stream-Upgrades gelockert werden. Wie beim Transport werden Änderungen auf einem experimentellen Betreiber erprobt, bevor sie zum Standard werden.' },
            { tag: 'UR-PSUB2', title: 'Belohnungszuteilung',
              body: 'Unabhängige Validatoren bewerten jeden Betreiber-Pool nach Nachfrage und gemessener Qualität; Bittensors Yuma Consensus verwandelt diese Bewertungen in Emission. Innerhalb eines Pools teilt Settlement v2 jeden Zyklus allein nach verifizierter Nutzung auf kumulative Konten auf, die nie verfallen: Der Betreiber legt eine Merkle-Wurzel fest, der Validator prüft sie, und jeder Miner beansprucht seinen Anteil direkt vom Abrechnungsvertrag.',
              approach: 'Belohnungen sind die Emission des UR-Subnets auf SN25. Die Miner jedes Betreibers bilden einen Pool mit einer Miner-UID. In jedem Tempo bewerten unabhängige Validatoren jeden Pool nach implizierter Nutzung × gemessener Qualität (die geprüfte Nutzung des Betreibers, bewertet zum Satz der Conviction-Stufe null und so gekürzt wie seine gedeckelte Einlage, mal der Miner-Qualität des Pools aus den eigenen Trails des Validators, begrenzt auf [0,75; 1]) unter Commit-Reveal, und Yuma Consensus verwandelt den Median in Emission. Vor Settlement v2 stuft der Betreiber seine Miner nach Nutzung × Zuverlässigkeit ein, legt in jeder Epoche eine Merkle-Auszahlungswurzel fest, und jeder Miner beansprucht seinen Anteil direkt vom Abrechnungsvertrag, bevor er verfällt. Ab der Umstellungsepoche von Settlement v2 folgt der Anteil jeder Epoche allein der verifizierten Nutzung und sammelt sich auf einem Konto pro Auszahlungs-Wallet an, das nie verfällt; eine Wurzel zahlt erst aus, nachdem der Validator sie freigegeben hat und ein Einspruchsfenster von 14.400 Blöcken verstrichen ist, und ein einziger Claim holt alles Angesammelte ab. Die Top-Flotten nach routbarer IP-Breite halten eigene UIDs und werden nativ bezahlt. Provider erhalten den Momentum-Anteil der Miner-Zuteilung, zum Start 10 %, den θ zwischen den Top-Flotten und den Pools aufteilt; die Network Capacity Reserve erhält den Rest. Solange der veröffentlichte Preis 0 ist, werden keine Einlagen eingesammelt und jeder Pool trägt dieselbe implizierte Nachfrage, sodass allein die gemessene Qualität den Pool-Kanal steuert.',
              links: [
                  { href: 'https://github.com/urnetwork/server/blob/main/model/account_payment_model_plan.go', label: 'account_payment_model_plan.go' },
                  { href: 'https://github.com/urfoundation/sn/blob/main/WHITEPAPER.md', label: 'WHITEPAPER.md §7–§10' },
                  { href: 'https://github.com/urfoundation/sn/tree/main/validator', label: 'sn/validator' }
              ],
              directions: 'θ ist ein veröffentlichter Governance-Parameter: tail-lastig starten (θ ≈ 0,3), die realisierte Vergütung pro Stufe messen und θ ausweiten, wenn die Menge der Top-Miner und der Qualitätskonsens unabhängiger Validatoren reifen — unter der Bedingung, dass der am schlechtesten bezahlte Top-Level-Miner weiterhin mindestens so viel verdient wie der bestbezahlte Pool-Miner. Der Ausschlag, den die Qualität auf das Pool-Gewicht hat, ist beim Bootstrap begrenzt und wird hochgefahren. Eine Aufwandsprämie für Validatoren ist entworfen, aber geparkt und wird nur gebaut, wenn das laufende Netzwerk zeigt, dass unabhängige Abdeckung sie braucht. Die Dezentralisierung der Validatorenmenge über die Eigentümermehrheit hinaus ist ein bewusster späterer Governance-Schritt.' },
            { tag: 'UR-CONTRACT', title: 'Berechtigung',
              body: 'Die Übertragung zwischen Parteien erfordert einen verschlüsselten Vertrag mit Treuhandguthaben und einem Berechtigungssatz. Beide Seiten müssen mit bestätigten Byte-Zählern abschließen; Meinungsverschiedenheiten lösen einen erzwungenen Lösungsprozess aus.',
              approach: 'Die Übertragung zwischen einem Initiator und einem Companion erfordert einen Vertrag, der mit dem geheimen Schlüssel des Ziel-Clients verschlüsselt ist. Der Vertrag hält ein festes Übertragungsguthaben in Treuhand und legt die Berechtigungen zwischen beiden Parteien fest. Der Companion kann gepaarte Verträge für den Rückverkehr anlegen, und Multi-Hop-Pfade senden Stream-Open- und Stream-Close-Ereignisse an die Zwischenstationen. Nach der Nutzung schließen beide Parteien den Vertrag mit einem bestätigten Byte-Zähler ab. Schließt eine Seite nicht ab oder weichen die Summen voneinander ab, entscheidet die Vertragsauflösung über das Ergebnis; meldet eine Seite Missbrauch, wird künftige Übertragung zwischen diesen Parteien blockiert.',
              links: [
                  { href: 'https://github.com/urnetwork/server/blob/main/model/subscription_model.go', label: 'subscription_model.go' }
              ],
              directions: 'Die auf abgeschlossenen Verträgen abgerechneten Bytes sind zugleich die Nutzung jedes Miners im Auszahlungsledger seines Pools, sodass die Genauigkeit der abgeschlossenen Byte-Zähler in die Belohnungen einfließt. Offene Fragen: wie eine Abweichung zwischen zwei Abschlusszählern ohne eine vertrauenswürdige dritte Summe beigelegt werden kann, wie gepaarte Rückverträge für asymmetrischen Verkehr dimensioniert sein sollten und wie eine Missbrauchsmeldung zu gewichten ist, wenn die Zähler beider Parteien schon früher voneinander abwichen.' },
            { tag: 'UR-SEC1', title: 'Sicherheit',
              body: 'Port-Sperrliste und IP-Sperrliste zum Schutz des Miner-Netzwerks. Führt keine Protokollinspektion durch — Miner leiten nur verschlüsselten Verkehr weiter.',
              approach: 'Die Sicherheitsschicht verwendet Port- und IP-Sperrlisten. Sie inspiziert keine Anwendungsprotokolle: Miner leiten nur verschlüsselten Verkehr weiter, es gibt also nichts zu inspizieren, und die Sperrlisten sind es, die einen Miner Verkehr ablehnen lassen, der gängigen Regulierungsrichtlinien wie CFAA und DMCA widerspricht, und bekannte bösartige Ziele verwerfen lassen. Die Listen gelten auf dem Miner, sodass der Verkehr eines Nutzers an jedem Exit auf dieselben Regeln trifft.',
              links: [
                  { href: 'https://github.com/urnetwork/connect/blob/main/ip_security.go', label: 'ip_security.go' }
              ],
              directions: 'Offene Fragen: wie Sperrlisten über eine Flotte verteilt und aktualisiert werden sollten, ohne eine zentrale Stelle, die den Verkehr sehen kann; ob die Sicherheitsschicht die Reputation je Ziel aus anonymisierten Egress-Daten lernen sollte statt aus statischen Listen; und was ein Miner seinen eigenen Listen hinzufügen dürfen sollte, ohne das Verhalten des Netzwerks über die Exits hinweg zu spalten.' },
            { tag: 'UR-VERIFY1', title: 'Routing-Verifizierung',
              body: 'Validatoren durchlaufen vom Server zugewiesene Ketten von Minern und belegen den Live-Egress aus jedem Hop mit vier Ed25519-Signaturen. Statistiken zu Abschluss und Latenz pro Schritt finden das schwächste Glied und werden zum Qualitätssignal, das die Pool-Emission steuert.',
              approach: 'Ein Validator startet einen Trail über einen Miner seiner Wahl und ruft /verify auf; der Server leitet den Hop aus der Quell-IP der Anfrage ab, nie aus einer Behauptung. Jeder nächste Hop wird gleichverteilt zufällig ohne Zurücklegen gezogen und erst offengelegt, wenn der aktuelle Hop bestätigt ist, sodass sich ein Pfad nicht vorausberechnen lässt. Vier Ed25519-Signaturen binden den Trail: SEED und EXTEND vom Validator, ASSIGN und FINAL vom Server, der auch jede Hop-Zeit stempelt. Ein Fehlschlag wird dem einen Hop zugeschrieben, der nie erreicht wurde, die Latenz wird pro Schritt bei der Bestätigung erfasst, der vom Validator gewählte Seed-Hop wird ausgeschlossen, und jeder Miner wird, sobald er genug Exposition hat, über ein Wilson-Score-Intervall für den Abschluss und Latenzperzentile berichtet.',
              links: [
                  { href: 'https://github.com/urnetwork/server/blob/main/controller/verify_controller.go', label: 'verify_controller.go' },
                  { href: 'https://github.com/urfoundation/sn/tree/main/validator', label: 'sn/validator' },
                  { href: 'https://github.com/urfoundation/sn/blob/main/VALIDATOR.md', label: 'VALIDATOR.md' }
              ],
              directions: 'Ein abgeschlossener Trail beweist sequenziellen Live-Transit zu einem bekannten Ziel, nicht die ehrliche Weiterleitung von Nutzerverkehr, und Selbstbegünstigung pro Hop ist nur statistisch beschränkt — durch eine unabhängige Validatorenpopulation. Der Weg zu auszahlungstauglicher Messung: Proof-of-Routing durch Attestierung der Nachbarn, Zielvielfalt, damit ein Miner den einen gemessenen Pfad nicht optimieren kann, Sybil-Resistenz der Validatoren über Stake und ein hierarchisches Hazard-Modell für die Zuschreibung. Bis dahin sind die Statistiken Lebendigkeits- und Latenzüberwachung sowie vorläufige Bewertung.' }
        ],
        competition: {
            title: 'Sim-Latenz-Algo-Wettbewerb',
            eyebrow: 'Unterstützt von Apex (SN1)',
            body: 'Optimiere das UR-Protokoll. Einreichungen werden gegen einen Branch {code} bewertet, und der Gewinner wird zur nächsten Baseline und erhält SN1α. Sechs Runden zu je einer Woche. Los geht’s!',
            codeLabel: 'des Codes',
            cta: 'Am Wettbewerb teilnehmen',
            statusUpcoming: 'Start in',
            statusLive: 'Jetzt live',
            statusEnded: 'Beendet',
            units: { days: 'Tage', hours: 'Stunden', minutes: 'Minuten', seconds: 'Sekunden' },
            startDate: 'Donnerstag, 29. Oktober · 00:00 Uhr UTC',
            startedDate: 'Gestartet am Donnerstag, 29. Oktober · 00:00 Uhr UTC',
            imageAlt: 'Zwei Knoten, verbunden über Routen durch eine Barriere: der Apex-Sim-Latenz-Wettbewerb',
            results: {
                progressLabel: 'Fortschritt des Wettbewerbs',
                progress: '{done} von {total} Epochen abgeschlossen',
                title: 'Nettoverbesserung seit dem Start',
                comparison: 'Epochen 1 bis {epoch}: die Änderung jedes Gewinners, verkettet ab der Start-Baseline',
                asOf: 'Stand: {date}',
                lower: '{value} % niedriger',
                higher: '{value} % höher',
                metrics: {
                    p95CompletionS: { name: 'p95-Abschlusszeit vollständiger Anfragen', range: 'von {before} s auf {after} s' },
                    medianThroughputMbps: { name: 'Median des Übertragungsdurchsatzes', range: 'von {before} auf {after} Mbit/s' }
                },
                caveat: 'Dies sind Ergebnisse der Benchmark-Auswertung, keine Verbesserungen im ausgerollten Produkt. Jede Epoche wird an ihrer eigenen Baseline gemessen; die Nettoänderung multipliziert diese Änderungen.',
                ttfb: 'Die Zeit bis zum ersten Byte hat sich nicht verbessert.',
                notTtfb: 'Die Abschlusszeit ist nicht die Zeit bis zum ersten Byte.',
                through: 'bis Epoche {epoch}',
                link: 'Ergebnisse der Epoche {epoch} (JSON)'
            }
        },
        anonymization: {
            title: 'Anonymisierung',
            body: 'Der Auszahlungsblock des Netzwerks beträgt 7 Tage, und die Exporte der Ein- und Ausgaben jedes Algorithmus werden pro Block anonymisiert. Jede Client-ID und jeder IP-Subnetz-Hash wird durch einen einfachen ganzzahligen Zähler ersetzt, sodass eine Identität innerhalb eines Blocks konsistent ist, aber nichts über Blöcke hinweg und nichts zu einer Produktions-ID zurück trägt. Stadt-Metadaten sind nicht enthalten. Die Block-Exporte sind zur Veröffentlichung vorbereitet, aber noch nicht veröffentlicht; diese Seite wird sie verlinken, sobald sie es sind.'
        },
        researchers: {
            title: 'Für Forschende und Entwickler',
            body: 'UR möchte, dass Nutzer sich über föderierte Netzbetreiber für experimentelle Algorithmen entscheiden können. Ein neuer Betreiber tritt demselben Anreizsystem bei, das heute die Miner bezahlt, und ein Miner kann so viele Betreiber bedienen, wie er will. Die App wird jedem Nutzer die Option bieten, eine alternative Betreiber-Domain einzugeben. Zugangsdetails für experimentelle Betreiber werden veröffentlicht, sobald das Programm öffnet, und diese Seite verfolgt den aktuellen Standardalgorithmus und die experimentellen Richtungen. Für Sicherheitsforschung folge der {vdp}.',
            vdpLabel: 'Richtlinie zur Offenlegung von Schwachstellen'
        },
        audits: {
            title: 'Audits',
            intro: 'Peer-Audits des Protokolls und seiner Implementierungen.',
            tag: 'Peer-Audit',
            items: [
                { id: 'cure53-2026', name: 'Verschlüsselungsaudit 2026', firm: 'Cure53',
                  status: 'Abgeschlossen im November 2026',
                  scope: 'Umfang: Design der Verschlüsselung und Korrektheit der Implementierung.' },
                { id: 'masa-l2-2025', name: 'MASA L2 2025', firm: 'Leviathan Security Group',
                  status: 'Abgeschlossen im Mai 2025' }
            ]
        },
        publications: {
            title: 'Paper',
            comingSoon: 'arXiv — demnächst',
            items: [
                { title: 'Whole Internet Encryption for the whole world' }
            ]
        }
    }
};
