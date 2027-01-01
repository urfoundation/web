// /mainnet in German: the translation of en.js beside it (the milestones, from data/mainnet-timeline.json). Same
// keys as en.js; after changing a translation, run
// `node tests/i18n-staleness.mjs --unit mainnet/timeline --accept de <key> ...` from react/.
export default {
    events: {
        'capture-the-flag-pool-registered': {
            title: 'Pool von Capture the Flag registriert',
            detail: 'Über den 72-Stunden-Timelock des Governance-Safe wird der v2-Abrechnungsvertrag aktualisiert und der Pool von Capture the Flag des Netzbetreibers, Pool 4.294.967.297, ab Epoche 13 registriert. Danach wird der Carry-Vertrag erstellt, der die Töpfe beim Pool hält, und der Subnet-Eigentümer signiert den Amendment-Eintrag Version 3, der Capture the Flag mit Epoche 13 startet: Seine Zufallsauswahl mischt die drand-Runde mit dem eigenen Geheimwert des Betreibers, und jede Belohnung beträgt höchstens 5 α.',
            sources: [
                'Upgrade und Registrierung über den Timelock',
                'Carry-Vertrag',
                'Carry-Vertrag erstellt',
                'Signierter Amendment-Eintrag',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'providers-drawn-by-measured-speed': {
            title: 'Schnellere Provider häufiger ausgewählt',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 1. Januar werden Clients Provider nach ihrer gemessenen Geschwindigkeit angeboten. Mindestens einmal am Tag lädt die Netzwerkprüfung über jeden Provider eine kleine Datei herunter. Ein Provider, der 2 MB/s (16 Mbit/s) erreicht oder so schnell ist, wie es seine Entfernung zulässt, behält sein volles Auswahlgewicht. Ein langsamerer wird im Verhältnis seltener angeboten, bis hinunter auf ein Zehntel seines Gewichts, und wird daher meist weniger Verkehr transportieren und weniger verdienen. Ein Provider ohne Messung zählt bis zu seiner ersten zur Hälfte. Kein Provider wird wegen seiner Geschwindigkeit von der Liste genommen. Der Provider-Status zeigt das daraus resultierende Auswahlgewicht.',
            sources: [],
        },
        'capture-the-flag-starts': {
            title: 'Capture the Flag startet',
            detail: 'Capture the Flag startet mit Epoche 13, in Block 9.852.028. Jeder Netzbetreiber hat in jeder Epoche in jedem der 249 Länder nach ISO 3166-1 fünf Provider-Slots und fünf Extender-Slots. Epoche 13 endet etwa am 8. Januar um 22:26 UTC. Ihre Zufallsauswahl folgt danach, und ihre Claims öffnen mit den Pool-Claims der Epoche.',
            sources: [
                'Capture the Flag auf ur.xyz',
                'Das Design, CAPTURETHEFLAG.md',
                'Erster Block von Epoche 13, 9.852.028',
            ],
        },
        'extender-webrtc-relay-share': {
            title: 'Extender, die nur über WebRTC erreichbar sind, verdienen ihren Anteil nur an Verträgen, die sie weiterleiten',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 17. November zählt ein Extender, der nur über WebRTC erreichbar ist, nur dann als Hop eines Vertrags und verdient seinen Anteil an dessen Nutzung, wenn das Gerät des Vertrags auch eine Verbindung zur Plattform hält, die nicht über diesen Extender führt. Ein Gerät erreicht einen solchen Extender nur, indem es ihn über seine eigene Verbindung zur Plattform signalisiert. Daher hält jedes Gerät, dessen Verkehr er weiterleitet, eine solche Verbindung, während ein Gerät hinter demselben Router oder Carrier-Grade-NAT sich direkt von der mit dem Extender geteilten Adresse aus verbindet und keine solche Verbindung hält. Diese Geräte machen den Extender nicht länger zu einem Hop, sodass ihren Providern die gesamte Nutzung ihrer Verträge angerechnet wird, während zuvor dem Extender ein Teil davon angerechnet wurde. Am 16. November war ein solcher Extender ein Hop in jedem Vertrag von 84 Geräten aus zwei anderen Netzwerken hinter seiner Adresse. Extender, die über TCP, QUIC oder DNS erreichbar sind, werden wie bisher beurteilt, vor dem Release erstellte Verträge behalten ihre Hops, und SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt.',
            sources: ['Die vollständige Mitteilung im sn-Repo'],
        },
        'provider-earnings-move-to-sn25': {
            title: 'Provider-Einnahmen auf SN25',
            detail: 'Einnahmen aus Verträgen, die nach diesem Stichtag abgerechnet werden, werden über SN25 ausgezahlt. Die bisherigen Auszahlungen in USDC decken nur frühere Einnahmen ab.',
            sources: [],
        },
        'v1-contracts-deployed': {
            title: 'Verträge der Version 1 bereitgestellt',
            detail: 'Acht Bereitstellungsschritte auf der EVM von Bittensor, in den Blöcken 9.239.983 bis 9.240.067. Der Koordinator, um 18:08 UTC erstellt, startet Epoche 0.',
            sources: [
                'Koordinator',
                'Koordinator-Implementierung',
                'Abrechnungstresor',
                'Reserve-Senke',
                'Validator-Nachweise',
                'Reserve-Senke erstellt, Block 9.239.983',
                'Abrechnungstresor erstellt, Block 9.239.994',
                'Koordinator-Implementierung erstellt, Block 9.240.004',
                'Treuhand registriert, Block 9.240.015',
                'Koordinator erstellt, Epoche 0 beginnt, Block 9.240.028',
                'Reserve-Senke mit dem Koordinator verknüpft, Block 9.240.039',
                'Tresor mit dem Koordinator verknüpft, Block 9.240.049',
                'Validator-Nachweise erstellt, Block 9.240.067',
            ],
        },
        'network-operator-registered': {
            title: 'Netzbetreiber 1 registriert',
            detail: 'Der Governance-Safe registriert den UR-Betreiber, Netzbetreiber 1, und seinen Pool, SN25 UID 169.',
            sources: [
                'Registrierung über den Governance-Safe, Block 9.240.168',
                'Governance-Safe',
                'Governance-Safe erstellt, Block 9.229.341',
            ],
        },
        'v1-validator-activated': {
            title: 'Validator der Version 1 aktiviert',
            detail: 'Der einzige Validator von SN25, UID 1, veröffentlicht seine Aktivierung für Epoche 1 on-chain.',
            sources: [
                'Aktivierung, Block 9.240.402',
            ],
        },
        'weekly-epochs-scheduled': {
            title: 'Wöchentliche Epochen festgelegt',
            detail: 'Der Governance-Safe legt ab Epoche 1 Epochen von 7 Tagen mit 50.400 Blöcken fest.',
            sources: [
                'Epochenplan über den Governance-Safe, Block 9.240.407',
                'Governance-Safe',
            ],
        },
        'operator-settlement-enabled': {
            title: 'Betreiberabrechnung eingeschaltet',
            detail: 'Die Server des Netzbetreibers schalten die SN25-Abrechnung im Mainnet ein.',
            sources: [],
        },
        'client-key-registration-live': {
            title: 'Signierte Registrierung von Client-Schlüsseln live',
            detail: 'Die ersten Provider registrieren ihre Client-Schlüssel mit einer Signatur für SN25.',
            sources: [],
        },
        'epoch-1-begins': {
            title: 'Epoche 1 beginnt',
            detail: 'Die erste wöchentliche Auszahlungsepoche, für die der Validator der Version 1 aktiviert wurde, beginnt mit Block 9.247.228.',
            sources: [
                'Erster Block von Epoche 1, 9.247.228',
            ],
        },
        'last-usdc-payout-batch': {
            title: 'Letzte Runde der USDC-Auszahlungen',
            detail: 'Die letzte Runde der bisherigen Auszahlungen in USDC an Provider.',
            sources: [],
        },
        'bittensor-runtime-478': {
            title: 'Bittensor-Runtime 478',
            detail: 'Die Chain wird erneut aktualisiert, nach Runtime 477 am 12. Oktober. Die Verträge von Settlement v2 haben ihre Generalprobe auf Runtime 478 bestanden.',
            sources: [
                'Upgrade auf Runtime 478, Extrinsic 9276925-0010',
                'Upgrade auf Runtime 477 am 12. Oktober, Extrinsic 9267632-0020',
            ],
        },
        'settlement-v2-moved-to-epoch-3': {
            title: 'Settlement v2 verschoben',
            detail: 'Der Subnet-Eigentümer verschiebt den Start von Settlement v2 von Epoche 2 auf Epoche 3.',
            sources: [],
        },
        'settlement-v2-gas-policy': {
            title: 'Gas-Richtlinie für Settlement v2',
            detail: 'Die Server des Netzbetreibers laden die Gas-Richtlinie für die Epochenabschlüsse von Settlement v2.',
            sources: [],
        },
        'settlement-v2-release-checks': {
            title: 'Settlement v2 nicht fertig',
            detail: 'Das Release von Settlement v2 hatte bis zum Morgen des 16. Oktober seine abschließenden Prüfungen nicht bestanden, daher konnten die danach geplanten Rollout-Termine nicht gehalten werden. Das Release wurde vom 22. bis 25. Oktober ausgerollt, zu spät für Epoche 3.',
            sources: [],
        },
        'epoch-1-closes': {
            title: 'Epoche 1 schließt',
            detail: 'Epoche 1 wurde in Block 9.297.631 abgeschlossen, innerhalb ihres Abschlussfensters von 120 Blöcken, und der Abrechnungstresor nahm ihre 3.482,26 α auf. Epoche 1 hatte keine auszahlbare Arbeit, daher wurde bis Block 9.298.828 kein Auszahlungs-Root festgeschrieben, und ihre Finanzierung wurde übertragen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Abschluss von Epoche 1, Block 9.297.631',
            ],
        },
        'first-v1-claims': {
            title: 'Epoche 1 ohne Root',
            detail: 'Epoche 1 hatte keinen Auszahlungs-Root und daher keine Claims unter Version 1. Ihre 3.482,26 α wurden nach der Missed-Commit-Regel des Protokolls übertragen und sind mit der Finanzierung von Epoche 3 zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Epoche 1 finalisiert, Block 9.312.031',
            ],
        },
        'v2-pool-registration-window': {
            title: 'Settlement v2 nicht registriert',
            detail: 'Im Fenster, den Blöcken 9.333.628 bis 9.340.828, wurde kein v2-Pool registriert, daher bleibt Epoche 3 bei Version 1. Eine Registrierung kann keine Epoche aktivieren, die bereits begonnen hat.',
            sources: [],
        },
        'v2-validator-starts': {
            title: 'Validator von Settlement v2 startet',
            detail: 'Der Validator startete sein Release von Settlement v2 mit unveränderten Einstellungen.',
            sources: [],
        },
        'v2-contracts-deployed': {
            title: 'Verträge von Settlement v2 bereitgestellt',
            detail: 'Sechs Bereitstellungsschritte auf der EVM von Bittensor, in den Blöcken 9.344.278 bis 9.344.859, brachten vault2, das die Mittel hält, STSettlement2 und einen Claim-Batcher neben den unveränderten Verträgen der Version 1 on-chain. Ihre Bereitstellung aktiviert Settlement v2 nicht: Der v2-Pool muss außerdem registriert werden.',
            sources: [
                'vault2',
                'STSettlement2',
                'Erste Implementierung von STSettlement2',
                'Claim-Batcher',
                'vault2 erstellt, Block 9.344.278',
                'Treuhand registriert, Block 9.344.278',
                'Implementierung von STSettlement2 erstellt, Block 9.344.354',
                'STSettlement2 erstellt, Block 9.344.841',
                'vault2 mit STSettlement2 verknüpft, Block 9.344.851',
                'Claim-Batcher erstellt, Block 9.344.859',
            ],
        },
        'validator-adopts-v2-settings': {
            title: 'Validator übernimmt v2-Einstellungen',
            detail: 'Der Validator startete mit seinen Einstellungen für Settlement v2 neu, nachdem die v2-Verträge an jenem Morgen bereitgestellt worden waren.',
            sources: [],
        },
        'epoch-3-begins-on-v1': {
            title: 'Epoche 3 beginnt',
            detail: 'Epoche 3 beginnt mit Block 9.348.028 ohne registrierten v2-Pool, daher rechnet Version 1 sie ab. Epoche 2 wurde nicht in ihrem Abschlussfenster von 120 Blöcken abgeschlossen, daher wurde ihre Emission auf den Abschluss von Epoche 3 verschoben.',
            sources: [
                'Erster Block von Epoche 3, 9.348.028',
                'Emission von Epoche 2 verschoben, Block 9.348.551',
            ],
        },
        'operator-services-updated': {
            title: 'Betreiberdienste aktualisiert',
            detail: 'Die Dienste des Netzbetreibers wechselten auf das Release von Settlement v2, mit noch ausgeschaltetem v2: der Dienst api am 23. Oktober, die übrigen am 24. Oktober.',
            sources: [],
        },
        'connect-service-updated': {
            title: 'Dienst connect aktualisiert',
            detail: 'Der Dienst connect des Netzbetreibers wechselte zusammen mit seinen anderen Diensten auf das Release von Settlement v2.',
            sources: [],
        },
        'v2-pool-registered': {
            title: 'Pool von Settlement v2 registriert',
            detail: 'Der Governance-Safe registrierte den Pool von Netzbetreiber 1 am 29. Oktober um 03:11 UTC im v2-Tresor, bevor Epoche 4 begann, mit Epoche 4 als seiner ersten v2-Epoche. Das war die Aktivierung von Settlement v2.',
            sources: [
                'Registrierung über den Governance-Safe, Block 9.386.659',
            ],
        },
        'operator-switches-to-v2-contracts': {
            title: 'Betreiber übernimmt v2-Verträge',
            detail: 'Die Server des Netzbetreibers auf allen sechs seiner Hosts wechselten noch vor der Registrierung des v2-Pools auf die Verträge von Settlement v2.',
            sources: [],
        },
        'last-v1-claims': {
            title: 'Epoche 2 ohne Root',
            detail: 'Epoche 2 wurde nicht in ihrem Abschlussfenster abgeschlossen, daher blieb ihre Emission im Pool und wurde beim Abschluss von Epoche 3 aufgenommen: Die 4.132,72 α von Epoche 3 decken etwa zwei Wochen ab. Ohne Finanzierung und ohne Auszahlungs-Root hatte Epoche 2 keine Claims unter Version 1.',
            sources: [
                'Epoche 2 finalisiert, Block 9.362.431',
            ],
        },
        'settlement-v2-active': {
            title: 'Settlement v2 aktiv',
            detail: 'Ab Block 9.398.428 zahlt Settlement v2 Epoche 4 und jede Epoche danach. Epoche 3 wurde mit Version 1 ohne Auszahlungs-Root abgeschlossen; ihre Finanzierung ist zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Erster Block von Epoche 4, 9.398.428',
            ],
        },
        'last-v1-claims-epoch-3': {
            title: 'Epoche 3 ohne Root',
            detail: 'Der Auszahlungs-Root von Epoche 3 wurde nicht in seinem Fenster festgeschrieben, daher hatte sie keine Claims unter Version 1. Ihre 4.132,72 α wurden zusammen mit den 3.482,26 α von Epoche 1 übertragen, und beide sind zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Epoche 3 finalisiert, Block 9.412.831',
            ],
        },
        'settlement-v2-timelock': {
            title: '72 Stunden Wartezeit für Settlement v2',
            detail: 'Der Vertrag von Settlement v2, der die Auszahlungen ausführt, gehört jetzt einem Timelock. Jede Änderung daran, etwa ein Upgrade, ein neuer Kreis von Prüfern oder die Aufnahme zurückgewonnener Mittel in eine Epoche, wird on-chain angekündigt, wartet 72 Stunden und kann in dieser Zeit abgebrochen werden. Auszahlungs-Roots, Freigaben und Claims sind nicht betroffen.',
            sources: [
                'Timelock bereitgestellt',
                'Eigentum an den Timelock übertragen',
                'Timelock',
            ],
        },
        'first-v2-close-and-commit': {
            title: 'Erster v2-Abschluss',
            detail: 'Epoche 4 endete mit Block 9.448.828. Ihr v2-Ledger-Root wurde in Block 9.449.034 festgeschrieben und vom Validator in Block 9.449.041 freigegeben.',
            sources: [
                'Erster v2-Ledger-Root',
                'Freigabe durch den Validator',
            ],
        },
        'epoch-3-recovery-root': {
            title: 'Recovery-Root finanziert den Tresor',
            detail: 'Ein einziger Root der Version 1 zahlt den gesamten Übertrag, 3.482,26 α aus Epoche 1 und 4.132,72 α aus Epoche 3, an den v2-Tresor. Er kann nach seiner 48-stündigen Anfechtungsfrist in den Tresor eingelöst werden, ab etwa dem 8. November, 18:25 UTC.',
            sources: [
                'Recovery-Root',
            ],
        },
        'first-v2-claim': {
            title: 'Erste Claims unter Settlement v2',
            detail: 'Der Root von Epoche 4, der erste v2-Root, wurde in Block 9.463.438 finalisiert, 14.404 Blöcke nach seinem Festschreiben, und die ersten Claims folgten in Block 9.463.447.',
            sources: [
                'Erster v2-Root finalisiert, Block 9.463.438',
                'Erste v2-Claims, Block 9.463.447',
            ],
        },
        'epoch-3-recovery-scheduled': {
            title: 'Zurückgewonnene Mittel nicht eingeplant',
            detail: 'Die Recovery erreichte den v2-Tresor am 8. November um 18:30 UTC. Ihre Aufnahme in die Auszahlung von Epoche 5 hätte bis etwa zum 10. November, 18:25 UTC, über den 72-Stunden-Timelock eingeplant werden müssen, um vor dem Abschluss von Epoche 5 wirksam zu werden. Sie wurde nicht eingeplant, daher werden die zurückgewonnenen Mittel nicht mit Epoche 5 ausgezahlt (siehe die Mitteilung zu Epoche 3 oben). Der Eintrag der Recovery im v2-Abrechnungsvertrag wurde am 6. November eingeplant und kann seit dem 9. November, 21:19 UTC, wirksam werden.',
            sources: [
                'Recovery-Root finalisiert, Block 9.463.231',
                'Recovery in den v2-Tresor eingelöst, Block 9.463.236',
                'Recovery in die Treuhand des v2-Tresors übernommen, Block 9.463.240',
                'Eintrag der Recovery eingeplant',
            ],
        },
        'fp2-modern-provider-gate': {
            title: 'Beschränkung auf moderne Provider aufgegeben',
            detail: 'Die Beschränkung, die nur als modern verifizierte Provider zu „Qualität“ und „Geschwindigkeit“ zugelassen hätte, wurde nicht eingeschaltet: Am 28. Oktober ersetzte der Subnet-Eigentümer sie durch Priorität. Innerhalb jeder Stufe werden als modern verifizierte Provider zuerst ausgewählt, und andere Provider füllen den Rest auf, sodass diese ihre Zugehörigkeit zu „Qualität“ und „Geschwindigkeit“ behalten. Die Priorität erreichte die Dienste des Netzbetreibers am selben Abend, von 22:37 bis 23:20 UTC.',
            sources: [],
        },
        'intra-traffic-billing-planned': {
            title: 'Netzwerkinterner Verkehr nutzt das Guthaben',
            detail: 'Verkehr zwischen Geräten eines Netzwerks und Verkehr zu einem Provider im Modus „Freunde und Familie“ gehen jetzt, wie anderer Verkehr, vom Datenguthaben des sendenden Netzwerks ab, im kostenlosen wie im bezahlten Tarif. Die Abrechnungsänderung, am 10. November vom Subnet-Eigentümer freigegeben, erreichte die Dienste des Netzbetreibers ab 05:43 UTC schrittweise, und alle bis 11:39 UTC. Provider im Modus „Freunde und Familie“ erhalten dafür wie bisher eine Gutschrift: Bezahlter und kostenloser Verkehr zählen gleich. Verträge, die vor der Änderung eröffnet wurden, werden nicht belastet.',
            sources: [
                'Das Amendment, WHITEPAPER.md §8.6.7',
            ],
        },
        'pro-grant-per-cycle': {
            title: 'Pro-Daten nach Zyklus',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 11. November erhält ein Pro-Netzwerk sein volles monatliches Datenvolumen in seinem eigenen Monatszyklus, gezählt ab dem Tag, an dem sein Abonnement begann oder zuletzt verlängert wurde, und die Zuteilung jedes Zyklus trägt den Anteil dieses Zyklus an den Einnahmen des Abonnements. Die Provider-Subvention des Netzbetreibers zählt diese Einnahmen einmal, sobald der Verkehr, den die Zuteilung finanziert, abgerechnet wird. Bisher konnten die Einnahmen eines bezahlten Zeitraums doppelt zählen, voll über sein Guthaben von 600 GiB und noch einmal als Anteil über die monatliche Zuteilung am 1., und ein lange laufendes Abonnement über Google Play zählte nur mit einem Anteil, verteilt über die Monate seit seinem Beginn. SN25-Pool-Belohnungen werden wie bisher gezählt: Der Pool wird nach abgeschlossener Nutzung aufgeteilt, und Abonnementzahlungen fließen nicht ein. Für Verkehr seit dem Stichtag 6. Oktober zahlt die Provider-Subvention kein USDC aus und zählt nur für die wöchentlichen Punkte, die der Netzbetreiber vergibt. Ein Pro-Netzwerk, das die Zuteilung vom 1. November hat, erhält seine erste Zyklus-Zuteilung am 1. Dezember um 00:00 UTC, und nichts, was vor dem Release zugeteilt wurde, ändert sich. Kunden zahlen dasselbe.',
            sources: [
                'So werden Belohnungen gezählt, im Miner-Leitfaden',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'sn25-gamma-payments': {
            title: 'Gamma-Zahlungen verfügbar',
            detail: 'In Block 9.483.859 hat das Multisig des Subnet-Eigentümers in einem Aufruf den ersten Gamma-Dienst auf SN25 veröffentlicht und Gamma für SN25 eingeschaltet. Gamma, eine Funktion der Subtensor-Runtime, die am 9. November netzweit eingeschaltet wurde, ist das Guthaben eines Subnets zum Bezahlen von Diensten, bewertet in US-Dollar: Ein Käufer prägt SN25-Gamma, eines pro Dollar, indem er SN25-Alpha verbrennt, das mit TAO gekauft oder aus dem Stake genommen wird, und ein auf SN25 veröffentlichter Dienst gibt es für das aus, was der Käufer bestellt. Jede Prägung verbrennt SN25-Alpha. Gamma lässt sich weder übertragen noch zurücktauschen, und SN25-Gamma bezahlt nur Dienste auf SN25. Der erste ist der von URnetwork, ein Ort, an dem du damit bezahlen kannst: Pro-Tarife und Daten, per API. Am 11. November vom Subnet-Eigentümer freigegeben.',
            sources: [
                'Veröffentlicht und eingeschaltet vom Multisig des Subnet-Eigentümers, Extrinsic 9483859-0021',
                'Mit Gamma bezahlen, auf ur.io',
            ],
        },
        'extender-relay-share': {
            title: 'Extender erhalten ihren Anteil nur bei Verträgen, die sie weiterleiten können',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 12. November ist ein Extender nur dann einer der Hops eines Vertrags und erhält seinen Anteil an dessen Nutzung, wenn er den Vertrag weitergeleitet haben kann, wie der Subnet-Eigentümer am 11. November entschieden hat. Eine Verbindung zählt als weitergeleitet, wenn sie von der Adresse eines Extenders kommt, und drei Arten kommen von dieser Adresse, ohne weitergeleitet zu sein: die eigene Verbindung des Extender-Hosts, andere Geräte aus dem eigenen Netzwerk des Extenders, die seine Adresse teilen, und Provider anderer Netzwerke, die diese Adresse teilen, während sie öffentlich als Provider aktiv sind; solche Provider verbinden sich immer direkt mit der Plattform. Diese machen den Extender nicht mehr zu einem Hop, sodass ihren Providern die gesamte Nutzung ihrer Verträge angerechnet wird, während bisher einem Extender ein Anteil davon angerechnet wurde. Eine Verbindung von einer anderen Adresse aus dem IPv6-/64 eines Extenders, von der Hosts üblicherweise senden, zählt jetzt als von ihm weitergeleitet. Verträge, die vor dem Release erstellt wurden, behalten ihre Hops, und SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'usdc-payouts-end': {
            title: 'USDC-Auszahlungen an Provider enden',
            detail: 'Die bisherigen Auszahlungen in USDC an Provider sind beendet, und es werden keine weiteren Auszahlungen in USDC gesendet. Provider-Einnahmen werden über SN25 ausgezahlt.',
            sources: [],
        },
        'providers-without-udp-or-ipv6': {
            title: 'Provider ohne UDP oder IPv6 werden für den Verkehr angeboten, den sie transportieren',
            detail: 'Seit den App-Releases vom 19. November wird Clients ein Provider, dessen Prüfungen durch die Qualitätsmessung nur über HTTP/3 (UDP) fehlgeschlagen sind, für TCP-Verkehr angeboten, und einer, dessen Prüfungen nur über IPv6 fehlgeschlagen sind, für IPv4-Verkehr. Vorher bestand ein solcher Provider seine Prüfungen nicht, und Clients wurde er selten oder gar nicht angeboten, selbst für den Verkehr, den er transportiert. Clients senden nie UDP an einen Provider, der es nicht transportiert. Jede App hält einige dieser Provider neben ihren üblichen, lässt sie um die TCP-Verbindungen konkurrieren, die sie transportieren können, und greift auf sie zurück, wo ein Standort zu wenige Provider hat, die UDP transportieren. Apps von vor diesen Releases behalten die bisherige Auswahl. SN25-Bewertung, Gewichte und Auszahlungen lesen keine der Prüfungen der Qualitätsmessung und haben sich nicht geändert: Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt, sodass diese Provider nur durch den Verkehr mehr verdienen, den sie transportieren.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'top200-binding-open': {
            title: 'Die Top-200-Flottenbindung auf SN25 ist geöffnet',
            detail: 'Ein Netzwerk, das voraussichtlich in den Top 200 von SN25 rangiert, seinen 200 Top-Level-Plätzen, kann sich seinen Platz sichern: einen Hotkey auf SN25 registrieren, von ihm aus das Manifest der Flotte veröffentlichen, das das Commitment-Orakel des Netzbetreibers in den Koordinator auf Chain 964 spiegelt, und jedes Gerät für bis zu 12 Epochen binden, beginnend nach der aktuellen Epoche. Der Validator gewichtet die ausgewählten Flotten der Top 200 nach Score, nicht nach Rang, solange er seine Gewichte steuert, und ein gebundenes Gerät verlässt den Provider-Pool, solange seine Bindung aktiv ist. Für einen Provider, der sich keinen Platz sichert, ändert sich nichts.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'proxy-slots-no-unit': {
            title: 'Keine Einheiten für Proxy-Slots',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 19. November zählt ein Provider, dessen Plattformverbindungen angeben, über einen Proxy zu laufen, an keiner eigenen Adresse: Seine Trail-Hops erfassen kein Präfix, sodass er seiner Flotte keine Top-200-Breiteneinheit hinzufügt, er ist kein Kandidat für Capture the Flag, und seine Extender-Einträge gelten als nicht aktiv. Das darauf folgende Provider-Release leitet jede Verbindung eines Proxy-Slots über dessen Proxy und markiert jede davon. Direkte Hosts bleiben unverändert, binde also nur direkte Geräte. Am 21. November 2026 zurückgenommen.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-5-claims-with-recovery': {
            title: 'Claims für Epoche 5',
            detail: 'Epoche 5 endet mit Block 9.499.228, und die Claims folgen nach ihrer Anfechtungsfrist von 14.400 Blöcken. Die zurückgewonnene Finanzierung der Epochen 1 und 3 ist nicht Teil der Auszahlung von Epoche 5: Ihre Aufnahme wurde nicht rechtzeitig eingeplant (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Ledger-Root von Epoche 5',
            ],
        },
        'demand-deposits-priced': {
            title: 'Signierter Preis geht live',
            detail: 'Ab Epoche 7, die in Block 9.549.628 begann, gilt der signierte Preis: 0,010437 α pro GiB und 0,005218 α pro aktivem Nutzer der Epoche davor, begrenzt auf 3.000 α pro Betreiber und Epoche. Die Einlage des Netzbetreibers für Epoche 7 wurde am 30. November nachgeholt, und in Epoche 8 galt der Preis null. Die Einlage für Epoche 9 vom 4. Dezember war die erste bepreiste, die in ihrer eigenen Epoche erfolgte.',
            sources: [
                'price.yml',
                'Der signierte Preis im sn-Repo',
                'Erster Block von Epoche 7, 9.549.628',
                'Erste bepreiste Einlage',
            ],
        },
        'proxy-slots-count-again': {
            title: 'Proxy-Slots zählen wieder wie jeder andere Provider',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 21. November zählt ein Provider an der Adresse, unter der das Netzwerk ihn sieht, unabhängig davon, ob der Miner diese Adresse besitzt oder sie über einen Proxy ins Netzwerk einbringt. Die Trail-Hops eines Proxy-Slots erfassen wieder sein /29 oder /48, er ist ein Kandidat für Capture the Flag, und seine Extender-Einträge gelten als aktiv. Damit ist die Regel vom 19. November zurückgenommen. Clients und die Netzbetreiber wählen Provider nach Latenz und Geschwindigkeit, daher gewinnt ein direkter Provider weiterhin dort, wo er schneller ist.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'measured-cohort-rotates-epoch-8': {
            title: 'Gemessene Kohorte rotiert',
            detail: 'Ab Block 9.600.028, dem ersten von Epoche 8, verwirft der Validator den Qualitäts-Score eines Providers, den er eine ganze Epoche lang kein einziges Mal gemessen hat, und der Netzbetreiber zählt ein Gerät in seiner gemessenen Kohorte nur noch bis zwei Epochen nach seiner letzten Messung. Frei werdende Plätze in der Kohorte gehen zuerst an Flotten, die sich ihren Platz gesichert haben, höchstens 7 Geräte je Flotte, dann an je ein Gerät jedes Netzwerks, das sich keinen Platz gesichert hat und in der Rangliste unter den Top 400 steht, sodass ein Netzwerk, das in den Top 200 rangiert, innerhalb von etwa zwei Stunden nach Beginn jeder Epoche messbar wird. Qualitäts-Scores gewichten nur Pools gegeneinander, die Auszahlung ändert sich also für niemanden.',
            sources: [
                'Das Design im sn-Repo',
            ],
        },
        'epoch-8-late-binding': {
            title: 'Top-200-Bindungen, die bis zum 29. November landen, zählen für Epoche 8',
            detail: 'Das Laufzeit-Autoritätsdokument für Flotten für die Laufzeit 497 wurde am 27. November gegen 20:40 UTC veröffentlicht, nachdem Epoche 8 bei Block 9.600.028 begonnen hatte, sodass keine Flotte rechtzeitig dafür binden konnte. Einmalig und nur für Epoche 8 zählt eine ab Epoche 9 signierte Bindung, die in den Blöcken 9.600.028 bis 9.615.060 landet, ab dem Block, in dem sie landet, für Epoche 8. Block 9.615.061 wird am 29. November um 20:40 UTC oder etwas später erwartet, nie früher, und eine Bindung, die darin oder später landet, wartet auf Epoche 9. Das Release des Validators, das das Zeitfenster enthält, ging am 30. November in Block 9.617.575 live, später als geplant. Ein im Zeitfenster gebundenes Gerät behält deshalb seinen Pool-Anteil in Epoche 8 für seine Arbeit vor diesem Block, und ab diesem Block zählt es zum Score seiner Flotte. Die Auszahlung von Epoche 8 wendet das an.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
                'Die Mitteilung vom 7. Dezember im sn-Repo',
            ],
        },
        'epoch-7-root-missed': {
            title: 'Root von Epoche 7 verpasst',
            detail: 'Epoche 7 wurde in Block 9.600.031 abgeschlossen und nahm 175,65 α auf, aber ihr Auszahlungs-Root wurde nicht bis Block 9.601.228, dem Ende ihres Fensters, festgeschrieben. Ihre Finanzierung bleibt im v2-Tresor und wird aus der eigenen Nutzung von Epoche 7 im Root von Epoche 8 ausgezahlt.',
            sources: [
                'Abschluss von Epoche 7',
            ],
        },
        'epoch-8-late-binding-validator-release': {
            title: 'Validator-Release für späte Bindungen live',
            detail: 'Das Release des SN25-Validators, das das Zeitfenster für späte Bindungen von Epoche 8 enthält, ging in Block 9.617.575 live, dem ersten Block zum oder nach seinem Start, später als geplant. Ein im Zeitfenster gebundenes Gerät behält seinen Pool-Anteil in Epoche 8 für den Verkehr seiner Verträge, die vor diesem Block abgeschlossen wurden, und ab diesem Block zählt es zum Score seiner Flotte. Die Auszahlung von Epoche 8 wendet das an.',
            sources: [
                'Block 9.617.575',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-8-zero-price': {
            title: 'Preis null in Epoche 8',
            detail: 'Ein signierter Eintrag mit Preis null für Epoche 8 unter ur.xyz/price.yml, als Überbrückung: Ohne Nutzungsaufstellung für Epoche 7 konnte die Einlage für Epoche 8 nicht bepreist werden, und der Provider-Pool hätte in der ganzen Epoche 8 kein Gewicht gehabt. Das Gewicht des Pools kehrt etwa 1 bis 2,5 Stunden zurück, nachdem der Eintrag live geht. Ein zweiter signierter Eintrag stellt ab Epoche 9 den Preis von Epoche 7 wieder her, und die Nachfrage-Einlagen des Betreibers werden ab Epoche 9 wieder aufgenommen.',
            sources: [
                'Das signierte Preisblatt',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'capture-the-flag-epoch-8': {
            title: 'Capture the Flag verschoben',
            detail: 'Anders als in früheren Mitteilungen angegeben, startet Capture the Flag nicht mit Epoche 8, und auch nicht mit Epoche 9. Seine erste Epoche wird angekündigt, sobald sein Pool on-chain registriert ist.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
                'Das Design, CAPTURETHEFLAG.md',
            ],
        },
        'compensation-in-v2-vault': {
            title: 'Entschädigung im Tresor',
            detail: 'Der Netzbetreiber hat am 30. November und am 2. Dezember 7.292,39 α aus eigenen Mitteln in den v2-Tresor übertragen: 3.000 α für jede verpasste Nachfrage-Einlage, der Epochen 7 und 8, 1.292,29 α für den entgangenen Pool-Anteil von Epoche 7 und 0,1 α für Rundungen. Der entgangene Anteil von Epoche 8 steht noch nicht fest.',
            sources: [
                'vault2',
                '6.000 α an den Tresor übertragen, Block 9.622.438',
                '6.000 α in die Treuhand des Tresors übernommen, Block 9.622.458',
                '1.292,39 α an den Tresor übertragen, Block 9.630.755',
                '1.292,39 α in die Treuhand des Tresors übernommen, Block 9.630.768',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'dead-hop-bench': {
            title: 'Nicht reagierende Provider seltener ausgewählt',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 3. Dezember wird ein Provider, der in 24 Stunden von mindestens 20 Validierungs-Hops höchstens einen von zehn bestätigt, bei der Zufallsauswahl für die Trails der Validatoren ausgelassen, abgesehen von einem Hop alle 8 Stunden. Der erste Hop, den er bestätigt, bringt ihn mit neu beginnender Zählung in die Zufallsauswahl zurück. Hops, die während eines Ausfalls zufällig ausgewählt werden, zählen für niemanden, und höchstens die Hälfte der gemessenen Kohorte der Epoche wird gleichzeitig ausgelassen. Die Pool-Auszahlung richtet sich allein nach der verifizierten Nutzung und ändert sich nicht.',
            sources: [
                'Die Regel, VALIDATOR.md §5.1 im sn-Repo',
            ],
        },
        'compensation-epoch-8-funding': {
            title: 'Entschädigung für Epoche 8',
            detail: 'Der Governance-Safe hat diese Änderung am 30. November über den öffentlichen 72-Stunden-Timelock eingeplant. Sie wurde am 3. Dezember um 22:07 UTC ausgeführt, bevor Epoche 8 abgeschlossen wird. Der Root von Epoche 8 zahlt dann die verpassten Einlagen und den Anteil von Epoche 7 aus, aufgeteilt nach der gemessenen Nutzung jedes Providers in Epoche 8.',
            sources: [
                'Über den Governance-Safe eingeplant, Block 9.622.426',
                'Timelock',
                'Änderung ausgeführt, Block 9.644.288',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-8-closed': {
            title: 'Epoche 8 abgeschlossen und finanziert',
            detail: 'Epoche 8 endete in Block 9.650.428 um 18:35 UTC, und ihre Finanzierung, 750,65 α, war um 18:41 UTC bereits im Tresor von Settlement v2. Ihr Pool enthält außerdem die am 3. Dezember zugewiesenen 15.406,57 α: die Nachfrage-Einlagen für die Epochen 7 und 8, je 3.000 α, den entgangenen Pool-Anteil von Epoche 7, die zurückgewonnene und die übertragene Finanzierung der Epochen 3 und 1 und den Rest des Überschusses im Tresor.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'extender-pool-epoch-8': {
            title: 'Extender-Pool startet',
            detail: 'Ab Block 9.650.428, dem ersten von Epoche 9, und nicht ab Epoche 8, wie zuerst angekündigt, zählt der Teil des Verkehrs jedes Vertrags, den kein Provider verdient, stattdessen für Extender. Das umfasst Verkehr zwischen einem Client und der Plattform seines Netzbetreibers sowie Verkehr zwischen Geräten eines Netzwerks: Einem Provider, Zwischenknoten oder Extender im Netzwerk des Geräts, das einen Vertrag eröffnet hat, wird sein Anteil an diesem Vertrag nicht mehr angerechnet, im kostenlosen wie im bezahlten Tarif, und der Anteil geht an den Extender-Pool, während die anderen Hops des Vertrags ihre Anteile behalten. Es zählt nur Verkehr, den ein Datenguthaben finanziert hat, nie der eigene Mess- und Testverkehr des Netzbetreibers, und Gutschriften für Verkehr innerhalb desselben Netzwerks, die vor Epoche 9 erworben wurden, bleiben erhalten. In jeder Epoche wird die Hälfte der Bytes des Pools gleichmäßig auf jeden /29-Adressblock (IPv4) oder /48-Adressblock (IPv6) verteilt, der einen berechtigten Extender enthält, dann gleichmäßig auf die Extender darin. Die andere Hälfte geht an die berechtigten Extender im Verhältnis zu den Bytes, die jeder in der Epoche weitergeleitet hat, wie der Subnet-Eigentümer am 16. November entschieden hat; hat keiner Verkehr weitergeleitet, wird alles nach Blöcken verteilt. Die Bytes werden neben den Provider-Zeilen bis zur berechtigten Provider-Nutzung der Epoche gewichtet, sodass Extender höchstens die Hälfte eines Pools erhalten. Ohne berechtigten Extender werden die Bytes verworfen. Ein Extender ist berechtigt, wenn er am Ende der Epoche aktiv ist und mindestens eine Adresse hat, die die Fünf-Minuten-Prüfung des Betreibers besteht, wenn er eine Auszahlungs-Wallet hat, nicht an die Flotte eines Top-Level-Miners gebunden ist und sich nicht in einem der eigenen Netzwerke des Betreibers befindet, und Einträge, die einen Provider-Client, eine IPv4-Adresse oder ein IPv6-/64 teilen, zählen nur einmal. Ein Extender, über den ein Vertrag läuft, behält seinen eigenen Anteil daran als einer der Hops des Vertrags, wie der Subnet-Eigentümer am 11. November entschieden hat. Ab Epoche 9 nennt der Ledger-Header jeder Epoche die Bytes des Pools, die Bestandsliste der Extender des Betreibers, nach einem mit Schlüssel gebildeten Hash des /29- oder /48-Präfixes und nie nach Adresse, die Bytes, die jeder weitergeleitet hat, und ihre Anteile, und die Nutzungsaufstellung der Epoche, Version 2, ergänzt die beiden Teile des Pools, sein Gewicht nach der Deckelung sowie die Verträge und zahlenden Netzwerke dahinter. Vom Subnet-Eigentümer am 10. November freigegeben. Sein signierter Amendment-Eintrag lässt den Pool mit Epoche 9 starten.',
            sources: [
                'Das Amendment, WHITEPAPER.md §8.6',
                'Signierter Amendment-Eintrag',
                'Die Amendment-Datei im sn-Repo',
                'Erster Block von Epoche 9, 9.650.428',
            ],
        },
        'epoch-8-root': {
            title: 'Root von Epoche 8 festgeschrieben',
            detail: 'Der Root von Epoche 8 wurde innerhalb seines Fensters festgeschrieben, in Block 9.650.447. Er zahlt die Epochen 7 und 8 zusammen aus, 16.332,88 α, Epoche 7 aus ihrer eigenen Nutzung, da der Root von Epoche 7 sein Fenster verpasst hat. Die Claims öffnen, wenn er nach seiner Anfechtungsfrist von 14.400 Blöcken finalisiert ist.',
            sources: [
                'Root festgeschrieben, Block 9.650.447',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-9-demand-deposit': {
            title: 'Nachfrage-Einlage für Epoche 9',
            detail: 'Die Nachfrage-Einlage des Netzbetreibers für Epoche 9 ging in Block 9.650.468 ein: 3.000 α, die Obergrenze, da die Nutzung von Epoche 8 sie nach dem veröffentlichten Preis für Epoche 9 mit 7.526,55 α bepreist hat. Der Betreiber hat sie mit 1.767,35 USDC gekauft, für 3.018,97 α.',
            sources: [
                'Einlage, Block 9.650.468',
                'Das signierte Preisblatt',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-8-claims': {
            title: 'Claims für die Epochen 7 und 8',
            detail: 'Die Claims für die Epochen 7 und 8 sind offen, seit der Root von Epoche 8 nach seiner Anfechtungsfrist von 14.400 Blöcken in Block 9.664.853 finalisiert wurde.',
            sources: [
                'Root finalisiert, Block 9.664.853',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'modern-provider-gate': {
            title: 'Beschränkung auf moderne Provider',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 9. Dezember werden Clients nur noch moderne Provider angeboten: Provider mit einem aktuellen Build, der Post-Quanten-Verschlüsselung unterstützt, wie die Netzwerkprüfung bestätigt. Provider mit älteren Builds erhalten keinen neuen Verkehr, bis sie aktualisiert werden und die Prüfung bestehen; ihr Provider-Status zeigt bereits, dass sie nicht modern sind. Am 9. Dezember waren etwa 97 % der Provider, die Clients angeboten wurden, bereits modern.',
            sources: [],
        },
        'epoch-9-root-missed': {
            title: 'Root von Epoche 9 verpasst',
            detail: 'Epoche 9 ist vollständig finanziert, und ihre Auszahlungen erfolgen mit dem Root von Epoche 10, etwa 7 Tage später als üblich. Es geht nichts verloren, und Miner müssen nichts tun.',
            sources: [],
        },
        'epoch-10-zero-price': {
            title: 'Preis null in Epoche 10',
            detail: 'Ein signierter Eintrag mit Preis null für Epoche 10 unter ur.xyz/price.yml, als Überbrückung: Ohne Nutzungsaufstellung für Epoche 9, deren Root sein Fenster verpasst hat, konnte die Einlage für Epoche 10 nicht bepreist werden, und der Provider-Pool hatte ab dem Beginn von Epoche 10 kein Gewicht. Das Gewicht des Pools kehrt etwa 1 bis 2,5 Stunden zurück, nachdem der Eintrag live ging. Der Preis von Epoche 11, die Sätze von Epoche 9, wird veröffentlicht, sobald der Root von Epoche 10 am 18. Dezember festgeschrieben ist; bis dahin beginnt Epoche 11 mit einem Preis von null. Der Netzbetreiber gleicht die verpasste Einlage und den verlorenen Emissionsanteil des Pools aus.',
            sources: [
                'Das signierte Preisblatt',
                'Der signierte Preis im sn-Repo',
            ],
        },
        'epoch-10-makeup-scheduled': {
            title: 'Ausgleich für Epoche 10 eingeplant',
            detail: 'Der Netzbetreiber hat 4.442,99 α aus eigenen Mitteln in den Tresor von Settlement v2 übertragen: den Ausgleich, 4.442,89 α, und 0,1 α für Rundungen. Der Ausgleich besteht aus der verpassten Nachfrage-Einlage von Epoche 10, 3.000 α, dem geschätzten Emissionsanteil des Provider-Pools vom Beginn von Epoche 10, Block 9.700.828, bis Block 9.725.019, 725,60 α, und dem verlorenen Anteil von Epoche 8, 717,29 α. Der Governance-Safe hat die Änderung, die ihn der Finanzierung von Epoche 10 hinzufügt, über den öffentlichen 72-Stunden-Timelock eingeplant.',
            sources: [
                'vault2',
                'Über den Governance-Safe eingeplant, Block 9.723.944',
                '4.442,99 α an den Tresor übertragen, Block 9.723.976',
                '4.442,99 α in die Treuhand des Tresors übernommen, Block 9.723.981',
            ],
        },
        'validator-release-v4': {
            title: 'Validator liest Version 4',
            detail: 'Am 15. Dezember wechselte unser Validator auf das SN25-Validator-Release mit dem Tag validator-v2026.12.15, Commit 1ab10c7b auf dem main-Branch von sn, das die Settlement-Amendments der Versionen 4 und 5 liest. Welchen Build du jetzt brauchst, steht in unserer Mitteilung vom 25. Dezember.',
            sources: [
                'Der Commit auf sn main',
            ],
        },
        'epoch-10-makeup-funding': {
            title: 'Ausgleich in der Finanzierung von Epoche 10',
            detail: 'Die Änderung, die der Governance-Safe am 14. Dezember über den öffentlichen 72-Stunden-Timelock eingeplant hat, wurde am 18. Dezember um 10:50 UTC in Block 9.748.882 ausgeführt, bevor Epoche 10 endete. Sie fügte den Ausgleich, 4.442,89 α, der Finanzierung von Epoche 10 hinzu, und der Root von Epoche 10 zahlt ihn nach der gemessenen Nutzung jedes Providers in Epoche 10 aus. Das Gewicht des Pools kehrte in Block 9.724.053 zurück, vor Block 9.725.019, daher zahlt der Ausgleich den Providern von Epoche 10 28,97 α mehr als den geschätzten Anteil des Pools bis zu diesem Block. Die ID der Timelock-Operation lautet 0xb95a821ff0a7cc2aace2b0405bf2fb17f2a37787e170a3550ee85ccebe2b5d73.',
            sources: [
                'Über den Governance-Safe eingeplant, Block 9.723.944',
                'Timelock',
                'Änderung ausgeführt, Block 9.748.882',
            ],
        },
        'epoch-10-root': {
            title: 'Root von Epoche 10 festgeschrieben',
            detail: 'Epoche 10 wurde in Block 9.751.231 abgeschlossen, und ihr Root wurde innerhalb seines Fensters festgeschrieben, in Block 9.751.372. Er zahlt die Epochen 9 und 10 zusammen aus, insgesamt 27.409,90 α, mit dem Ausgleich für Epoche 10, da der Root von Epoche 9 sein Fenster verpasst hat. Die Claims öffnen, wenn er nach seiner Anfechtungsfrist von 14.400 Blöcken finalisiert ist.',
            sources: [
                'Root festgeschrieben, Block 9.751.372',
                'Epoche 10 abgeschlossen, Block 9.751.231',
            ],
        },
        'epoch-11-price': {
            title: 'Preis von Epoche 11',
            detail: 'Der signierte Eintrag ab Epoche 11 unter ur.xyz/price.yml, veröffentlicht, sobald der Root von Epoche 10 festgeschrieben und seine Nutzungsaufstellung erfasst war: die Sätze von Epoche 9, 0,010437 α pro GiB und 0,005218 α pro aktivem Nutzer von Epoche 10, begrenzt auf 3.000 α pro Betreiber und Epoche. Bis dahin galt für Epoche 11 der Preis null aus dem Eintrag für Epoche 10.',
            sources: [
                'Das signierte Preisblatt',
                'Der signierte Preis im sn-Repo',
            ],
        },
        'epoch-11-demand-deposit': {
            title: 'Nachfrage-Einlage für Epoche 11',
            detail: 'Die Nachfrage-Einlage des Netzbetreibers für Epoche 11 ging in Block 9.755.232 ein: 3.000 α, die Obergrenze, da die Nutzung von Epoche 10 sie nach dem veröffentlichten Preis für Epoche 11 mit 12.215,72 α bepreist hat. Sie wurde aus Alpha bezahlt, das der Betreiber bereits hielt.',
            sources: [
                'Einlage, Block 9.755.232',
                'Das signierte Preisblatt',
            ],
        },
        'subnet-latency-split': {
            title: 'Zuverlässigkeit innerhalb eines geteilten Subnetzes folgt der Latenz',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 22. Dezember gilt: Wenn mehrere Geräte aus einem Subnetz anbieten (dem /29 einer IPv4-Adresse, dem /56 einer IPv6-Adresse), wird die Zuverlässigkeit des Subnetzes, die bestimmt, wie oft seine Geräte Clients angeboten werden, nach Latenz statt gleichmäßig unter ihnen aufgeteilt. Ein Gerät mit dem 1,5-Fachen oder mehr der niedrigsten Latenz des Subnetzes erhält keinen Anteil daran, ebenso wenig ein Gerät ohne Latenzmessung, solange ein anderes Gerät dort eine hat. Jedes Subnetz behält insgesamt dieselbe Zuverlässigkeit, und ein Gerät, das allein in seinem Subnetz ist, ist nicht betroffen. Bis zum 23. Dezember um 18:00 UTC verwendete die Hälfte der geteilten Subnetze, ausgewählt über einen festen Hash des Subnetzes, die neue Aufteilung, und die andere Hälfte behielt zum Vergleich die gleichmäßige; seitdem verwendet sie jedes geteilte Subnetz. Clients werden Provider weiterhin nach Zuverlässigkeit gewichtet angeboten, und SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'validator-outage-2026-12-21': {
            title: 'Validator-Ausfall: 17 Auszahlungen ohne die Flotten der Top 200',
            detail: 'Unser SN25-Validator hat vom 21. Dezember, 18:05 UTC, bis zum 22. Dezember, 16:50 UTC, keine eigenen Gewichte gesetzt. Zuerst stoppte ihn ein Softwarefehler auf unserer Seite; dann erforderte Bittensors Runtime 601, die am 21. Dezember um 22:12 UTC in Kraft trat, ein neues Validator-Release. In dieser Zeit galten seine Ersatzgewichte. Sie decken den Provider-Pool und die beiden ur-reserve-UIDs ab, nicht aber die Flotten der Top 200. Deshalb verdienten die Flotten in 17 Auszahlungen nichts, vom 21. Dezember, 21:38 UTC, bis zum 22. Dezember, 16:50 UTC: insgesamt 75,07 α. Diesen Anteil erhielt der Provider-Pool, und der Root von Epoche 11 zahlt ihn aus. Seit dem 22. Dezember, 18:02 UTC, werden die Flotten wieder bezahlt, in der ersten Auszahlung etwa 14% weniger als üblich. Die Nachfrage-Einlage für Epoche 11 war bereits eingegangen, keine Flotte hat ihre UID verloren, und Miner müssen nichts tun.',
            sources: [
                'Ersatzgewichte gesetzt, Block 9.773.112',
                'Runtime 601 in Kraft, Block 9.773.892',
                'Erste Auszahlung wieder mit den Flotten, Block 9.779.842',
            ],
        },
        'payout-root-window-epoch-12': {
            title: 'Längeres Fenster für den Auszahlungs-Root',
            detail: 'Ab Epoche 12 hat der Netzbetreiber 14.400 Blöcke, etwa 2 Tage, um den Auszahlungs-Root einer Epoche festzuschreiben, statt 1.200 Blöcke, etwa 4 Stunden. Das Fenster öffnet, wenn die Epoche endet, das erste längere ist also das von Epoche 12, ab etwa dem 1. Januar. Für den Root von Epoche 11 gelten weiterhin 1.200 Blöcke. Die Claims öffnen, sobald ein Root genehmigt und seine Anfechtungsfrist von 14.400 Blöcken abgelaufen ist, sie öffnen also nur dann später, wenn ein Root spät kommt. Der Subnetz-Eigentümer hat das am 23. Dezember eingeplant. Dieselbe Transaktion erhöht die Obergrenze für alle Einlagen zusammen von 156.000 auf 315.000 α. Ein Validator braucht das sn-Release v2026.12.22-1131888770 oder ein neueres oder einen Build von sn main ab Commit 310b437e.',
            sources: [
                'Über den Governance-Safe eingeplant, Block 9.787.561',
                'Das Fenster für den Auszahlungs-Root im sn-Repo',
                'Das sn-Release v2026.12.22-1131888770',
                'Commit 310b437e auf sn main',
                'Erster Block von Epoche 12, 9.801.628',
            ],
        },
        'cap-safe-harbor-epoch-12': {
            title: 'Safe Harbor für die Einlage',
            detail: 'Der Subnetz-Eigentümer hat am 24. Dezember das Settlement-Amendment Version 5 signiert, die Safe-Harbor-Regel für die Obergrenze. Es gilt ab Epoche 12, die in Block 9.801.628 beginnt. Die Einlage des Netzbetreibers für eine Epoche wird nach der Nutzung der Epoche davor bepreist, und die ist erst verifiziert, wenn der Root dieser Epoche festgeschrieben ist. Ab Epoche 12 gilt eine Einlage in genau der Höhe der Obergrenze der Epoche als regelkonform, solange dieser Root nicht festgeschrieben ist, und sie bleibt es, wenn die Nutzung verifiziert ist. Bis dahin leiten Validatoren das Gewicht des Provider-Pools aus der letzten verifizierten Nutzung ab, höchstens 8 Epochen zurück. So kann die Einlage beim Beginn der Epoche hinausgehen, und ein später oder verpasster Root allein lässt den Pool nicht mehr ohne Gewicht. Der Pool wird allein nach verifizierter Nutzung ausgezahlt, das ändert sich nicht. Ein Validator braucht das sn-Release v2026.12.22-1131888770 oder ein neueres oder einen Build von sn main ab Commit 310b437e.',
            sources: [
                'Die Amendment-Datei',
                'Amendment Version 5 im sn-Repo',
                'Das sn-Release v2026.12.22-1131888770',
                'Commit 310b437e auf sn main',
                'Erster Block von Epoche 12, 9.801.628',
            ],
        },
        'egress-hash-scheme-epoch-12': {
            title: 'Egress-Schlüssel pro Epoche verschoben',
            detail: 'Wir planen nicht mehr, das Settlement-Amendment Version 4, das Egress-Hash-Schema, ab Epoche 13 zu signieren: Die Änderung ist auf unserer Seite noch nicht bereit. Wir geben seine erste Epoche hier bekannt, bevor wir es signieren. Ab dieser Epoche bildet der Netzbetreiber die Egress-Präfix-Hashes jeder Settlement-Epoche mit einem zufälligen Schlüssel, der nur dieser Epoche gehört, und löscht den Schlüssel einen Tag nach der Epoche, sodass niemand eine Adresse gegen die Hashes einer früheren Epoche prüfen kann. Es ändert keinen Settlement-Wert und weder den Score noch die Einstellungen eines Validators.',
            sources: [
                'Die Amendment-Datei',
                'Amendment Version 4 im sn-Repo',
            ],
        },
    },
};
