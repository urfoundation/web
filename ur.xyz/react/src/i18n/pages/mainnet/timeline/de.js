// /mainnet in German: the translation of en.js beside it (the milestones, from data/mainnet-timeline.json). Same
// keys as en.js; after changing a translation, run
// `node tests/i18n-staleness.mjs --unit mainnet/timeline --accept de <key> ...` from react/.
export default {
    events: {
        'extender-webrtc-relay-share': {
            title: 'Extender, die nur über WebRTC erreichbar sind, verdienen ihren Anteil nur an Verträgen, die sie weiterleiten',
            detail: 'Die Einführung erfolgt mit dem ersten Server-Release des Netzbetreibers nach dem 16. November: Ein Extender, der nur über WebRTC erreichbar ist, zählt nur dann als Hop eines Vertrags und verdient seinen Anteil an dessen Nutzung, wenn das Gerät des Vertrags auch eine Verbindung zur Plattform hält, die nicht über diesen Extender führt. Ein Gerät erreicht einen solchen Extender nur, indem es ihn über seine eigene Verbindung zur Plattform signalisiert. Daher hält jedes Gerät, dessen Verkehr er weiterleitet, eine solche Verbindung, während ein Gerät hinter demselben Router oder Carrier-Grade-NAT sich direkt von der mit dem Extender geteilten Adresse aus verbindet und keine solche Verbindung hält. Diese Geräte machen den Extender nicht länger zu einem Hop, sodass ihren Providern die gesamte Nutzung ihrer Verträge angerechnet wird, während zuvor dem Extender ein Teil davon angerechnet wurde. Am 16. November war ein solcher Extender ein Hop in jedem Vertrag von 84 Geräten aus zwei anderen Netzwerken hinter seiner Adresse. Extender, die über TCP, QUIC oder DNS erreichbar sind, werden wie bisher beurteilt, vor dem Release erstellte Verträge behalten ihre Hops, und SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt.',
            sources: ['Die vollständige Mitteilung im sn-Repo'],
        },
        'provider-earnings-move-to-sn25': {
            title: 'Provider-Einnahmen wechseln zu SN25',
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
            title: 'Abrechnung des Netzbetreibers eingeschaltet',
            detail: 'Die Server des Netzbetreibers schalten die SN25-Abrechnung im Mainnet ein.',
            sources: [],
        },
        'client-key-registration-live': {
            title: 'Signierte Registrierung von Client-Schlüsseln live',
            detail: 'Die ersten Provider registrieren ihre Client-Schlüssel mit einer Signatur für SN25.',
            sources: [],
        },
        'epoch-1-begins': {
            title: 'Epoche 1 beginnt: die erste Auszahlungsepoche',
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
            title: 'Bittensor-Runtime 478 im Mainnet',
            detail: 'Die Chain wird erneut aktualisiert, nach Runtime 477 am 12. Oktober. Die Verträge von Settlement v2 haben ihre Generalprobe auf Runtime 478 bestanden.',
            sources: [
                'Upgrade auf Runtime 478, Extrinsic 9276925-0010',
                'Upgrade auf Runtime 477 am 12. Oktober, Extrinsic 9267632-0020',
            ],
        },
        'settlement-v2-moved-to-epoch-3': {
            title: 'Start von Settlement v2 auf Epoche 3 verschoben',
            detail: 'Der Subnet-Eigentümer verschiebt den Start von Settlement v2 von Epoche 2 auf Epoche 3.',
            sources: [],
        },
        'settlement-v2-gas-policy': {
            title: 'Gas-Richtlinie für Settlement v2 eingerichtet',
            detail: 'Die Server des Netzbetreibers laden die Gas-Richtlinie für die Epochenabschlüsse von Settlement v2.',
            sources: [],
        },
        'settlement-v2-release-checks': {
            title: 'Release von Settlement v2 bis zum 16. Oktober nicht fertig',
            detail: 'Das Release von Settlement v2 hatte bis zum Morgen des 16. Oktober seine abschließenden Prüfungen nicht bestanden, daher konnten die danach geplanten Rollout-Termine nicht gehalten werden. Das Release wurde vom 22. bis 25. Oktober ausgerollt, zu spät für Epoche 3.',
            sources: [],
        },
        'epoch-1-closes': {
            title: 'Epoche 1 schließt mit Version 1',
            detail: 'Epoche 1 wurde in Block 9.297.631 abgeschlossen, innerhalb ihres Abschlussfensters von 120 Blöcken, und der Abrechnungstresor nahm ihre 3.482,26 α auf. Epoche 1 hatte keine auszahlbare Arbeit, daher wurde bis Block 9.298.828 kein Auszahlungs-Root festgeschrieben, und ihre Finanzierung wurde übertragen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Abschluss von Epoche 1, Block 9.297.631',
            ],
        },
        'first-v1-claims': {
            title: 'Epoche 1 ohne Auszahlungs-Root finalisiert',
            detail: 'Epoche 1 hatte keinen Auszahlungs-Root und daher keine Claims unter Version 1. Ihre 3.482,26 α wurden nach der Missed-Commit-Regel des Protokolls übertragen und sind mit der Finanzierung von Epoche 3 zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Epoche 1 finalisiert, Block 9.312.031',
            ],
        },
        'v2-pool-registration-window': {
            title: 'Settlement v2 für Epoche 3 nicht registriert',
            detail: 'Im Fenster, den Blöcken 9.333.628 bis 9.340.828, wurde kein v2-Pool registriert, daher bleibt Epoche 3 bei Version 1. Eine Registrierung kann keine Epoche aktivieren, die bereits begonnen hat.',
            sources: [],
        },
        'v2-validator-starts': {
            title: 'Validator von Settlement v2 startet, v2 aus',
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
            title: 'Validator übernimmt seine Einstellungen für Settlement v2',
            detail: 'Der Validator startete mit seinen Einstellungen für Settlement v2 neu, nachdem die v2-Verträge an jenem Morgen bereitgestellt worden waren.',
            sources: [],
        },
        'epoch-3-begins-on-v1': {
            title: 'Epoche 3 beginnt mit Version 1',
            detail: 'Epoche 3 beginnt mit Block 9.348.028 ohne registrierten v2-Pool, daher rechnet Version 1 sie ab. Epoche 2 wurde nicht in ihrem Abschlussfenster von 120 Blöcken abgeschlossen, daher wurde ihre Emission auf den Abschluss von Epoche 3 verschoben.',
            sources: [
                'Erster Block von Epoche 3, 9.348.028',
                'Emission von Epoche 2 verschoben, Block 9.348.551',
            ],
        },
        'operator-services-updated': {
            title: 'Dienste des Netzbetreibers aktualisiert, v2 aus',
            detail: 'Die Dienste des Netzbetreibers wechselten auf das Release von Settlement v2, mit noch ausgeschaltetem v2: der Dienst api am 23. Oktober, die übrigen am 24. Oktober.',
            sources: [],
        },
        'connect-service-updated': {
            title: 'Dienst connect aktualisiert, v2 aus',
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
            title: 'Netzbetreiber wechselt auf die v2-Verträge',
            detail: 'Die Server des Netzbetreibers auf allen sechs seiner Hosts wechselten noch vor der Registrierung des v2-Pools auf die Verträge von Settlement v2.',
            sources: [],
        },
        'last-v1-claims': {
            title: 'Epoche 2 ohne Auszahlungs-Root finalisiert',
            detail: 'Epoche 2 wurde nicht in ihrem Abschlussfenster abgeschlossen, daher blieb ihre Emission im Pool und wurde beim Abschluss von Epoche 3 aufgenommen: Die 4.132,72 α von Epoche 3 decken etwa zwei Wochen ab. Ohne Finanzierung und ohne Auszahlungs-Root hatte Epoche 2 keine Claims unter Version 1.',
            sources: [
                'Epoche 2 finalisiert, Block 9.362.431',
            ],
        },
        'settlement-v2-active': {
            title: 'Settlement v2 aktiv: Epoche 4 beginnt',
            detail: 'Ab Block 9.398.428 zahlt Settlement v2 Epoche 4 und jede Epoche danach. Epoche 3 wurde mit Version 1 ohne Auszahlungs-Root abgeschlossen; ihre Finanzierung ist zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Erster Block von Epoche 4, 9.398.428',
            ],
        },
        'last-v1-claims-epoch-3': {
            title: 'Epoche 3 ohne Auszahlungs-Root finalisiert',
            detail: 'Der Auszahlungs-Root von Epoche 3 wurde nicht in seinem Fenster festgeschrieben, daher hatte sie keine Claims unter Version 1. Ihre 4.132,72 α wurden zusammen mit den 3.482,26 α von Epoche 1 übertragen, und beide sind zurückgewonnen (siehe die Mitteilung zu Epoche 3 oben).',
            sources: [
                'Epoche 3 finalisiert, Block 9.412.831',
            ],
        },
        'settlement-v2-timelock': {
            title: 'Änderungen an Settlement v2 warten jetzt 72 Stunden',
            detail: 'Der Vertrag von Settlement v2, der die Auszahlungen ausführt, gehört jetzt einem Timelock. Jede Änderung daran, etwa ein Upgrade, ein neuer Kreis von Prüfern oder die Aufnahme zurückgewonnener Mittel in eine Epoche, wird on-chain angekündigt, wartet 72 Stunden und kann in dieser Zeit abgebrochen werden. Auszahlungs-Roots, Freigaben und Claims sind nicht betroffen.',
            sources: [
                'Timelock bereitgestellt',
                'Eigentum an den Timelock übertragen',
                'Timelock',
            ],
        },
        'first-v2-close-and-commit': {
            title: 'Erster Abschluss und erstes Festschreiben unter Settlement v2',
            detail: 'Epoche 4 endete mit Block 9.448.828. Ihr v2-Ledger-Root wurde in Block 9.449.034 festgeschrieben und vom Validator in Block 9.449.041 freigegeben.',
            sources: [
                'Erster v2-Ledger-Root',
                'Freigabe durch den Validator',
            ],
        },
        'epoch-3-recovery-root': {
            title: 'Recovery-Root schickt die Finanzierung der Epochen 1 und 3 in den v2-Tresor',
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
            title: 'Zurückgewonnene Mittel nicht für Epoche 5 eingeplant',
            detail: 'Die Recovery erreichte den v2-Tresor am 8. November um 18:30 UTC. Ihre Aufnahme in die Auszahlung von Epoche 5 hätte bis etwa zum 10. November, 18:25 UTC, über den 72-Stunden-Timelock eingeplant werden müssen, um vor dem Abschluss von Epoche 5 wirksam zu werden. Sie wurde nicht eingeplant, daher werden die zurückgewonnenen Mittel nicht mit Epoche 5 ausgezahlt (siehe die Mitteilung zu Epoche 3 oben). Der Eintrag der Recovery im v2-Abrechnungsvertrag wurde am 6. November eingeplant und kann seit dem 9. November, 21:19 UTC, wirksam werden.',
            sources: [
                'Recovery-Root finalisiert, Block 9.463.231',
                'Recovery in den v2-Tresor eingelöst, Block 9.463.236',
                'Recovery in die Treuhand des v2-Tresors übernommen, Block 9.463.240',
                'Eintrag der Recovery eingeplant',
            ],
        },
        'fp2-modern-provider-gate': {
            title: 'Beschränkung auf moderne Provider aufgegeben: Moderne Provider werden zuerst ausgewählt',
            detail: 'Die Beschränkung, die nur als modern verifizierte Provider zu „Qualität“ und „Geschwindigkeit“ zugelassen hätte, wurde nicht eingeschaltet: Am 28. Oktober ersetzte der Subnet-Eigentümer sie durch Priorität. Innerhalb jeder Stufe werden als modern verifizierte Provider zuerst ausgewählt, und andere Provider füllen den Rest auf, sodass diese ihre Zugehörigkeit zu „Qualität“ und „Geschwindigkeit“ behalten. Die Priorität erreichte die Dienste des Netzbetreibers am selben Abend, von 22:37 bis 23:20 UTC.',
            sources: [],
        },
        'intra-traffic-billing-planned': {
            title: 'Verkehr im selben Netzwerk und im Modus „Freunde und Familie“ geht jetzt vom Datenguthaben ab',
            detail: 'Verkehr zwischen Geräten eines Netzwerks und Verkehr zu einem Provider im Modus „Freunde und Familie“ gehen jetzt, wie anderer Verkehr, vom Datenguthaben des sendenden Netzwerks ab, im kostenlosen wie im bezahlten Tarif. Die Abrechnungsänderung, am 10. November vom Subnet-Eigentümer freigegeben, erreichte die Dienste des Netzbetreibers ab 05:43 UTC schrittweise, und alle bis 11:39 UTC. Provider im Modus „Freunde und Familie“ erhalten dafür wie bisher eine Gutschrift: Bezahlter und kostenloser Verkehr zählen gleich. Verträge, die vor der Änderung eröffnet wurden, werden nicht belastet.',
            sources: [
                'Das Amendment, WHITEPAPER.md §8.6.7',
            ],
        },
        'pro-grant-per-cycle': {
            title: 'Pro-Daten folgen dem eigenen Zyklus jedes Netzwerks, und die Provider-Subvention zählt ihre Einnahmen einmal',
            detail: 'Ab dem Server-Release des Netzbetreibers vom 11. November erhält ein Pro-Netzwerk sein volles monatliches Datenvolumen in seinem eigenen Monatszyklus, gezählt ab dem Tag, an dem sein Abonnement begann oder zuletzt verlängert wurde, und die Zuteilung jedes Zyklus trägt den Anteil dieses Zyklus an den Einnahmen des Abonnements. Die Provider-Subvention des Netzbetreibers zählt diese Einnahmen einmal, sobald der Verkehr, den die Zuteilung finanziert, abgerechnet wird. Bisher konnten die Einnahmen eines bezahlten Zeitraums doppelt zählen, voll über sein Guthaben von 600 GiB und noch einmal als Anteil über die monatliche Zuteilung am 1., und ein lange laufendes Abonnement über Google Play zählte nur mit einem Anteil, verteilt über die Monate seit seinem Beginn. SN25-Pool-Belohnungen werden wie bisher gezählt: Der Pool wird nach abgeschlossener Nutzung aufgeteilt, und Abonnementzahlungen fließen nicht ein. Für Verkehr seit dem Stichtag 6. Oktober zahlt die Provider-Subvention kein USDC aus und zählt nur für die wöchentlichen Punkte, die der Netzbetreiber vergibt. Ein Pro-Netzwerk, das die Zuteilung vom 1. November hat, erhält seine erste Zyklus-Zuteilung am 1. Dezember um 00:00 UTC, und nichts, was vor dem Release zugeteilt wurde, ändert sich. Kunden zahlen dasselbe.',
            sources: [
                'So werden Belohnungen gezählt, im Miner-Leitfaden',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'sn25-gamma-payments': {
            title: 'Gamma-Zahlungen auf SN25 verfügbar',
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
            title: 'Provider ohne UDP oder IPv6 werden künftig für den Verkehr angeboten, den sie transportieren',
            detail: 'Wird mit dem nächsten Server-Release des Netzbetreibers und den nächsten App-Releases ausgerollt: Clients wird ein Provider, dessen Prüfungen durch die Qualitätsmessung nur über HTTP/3 (UDP) fehlgeschlagen sind, für TCP-Verkehr angeboten, und einer, dessen Prüfungen nur über IPv6 fehlgeschlagen sind, für IPv4-Verkehr. Bis dahin besteht ein solcher Provider seine Prüfungen nicht, und Clients wird er selten oder gar nicht angeboten, selbst für den Verkehr, den er transportiert: Am 12. November bestanden etwa 20.700 Provider ihre Prüfungen nur wegen ihrer HTTP/3-Ladevorgänge nicht. Clients werden nie UDP an einen Provider senden, der es nicht transportiert. Jede App wird einige dieser Provider neben ihren üblichen halten, sie um die TCP-Verbindungen konkurrieren lassen, die sie transportieren können, und auf sie zurückgreifen, wo ein Standort zu wenige Provider hat, die UDP transportieren. Apps von vor diesen Releases behalten die bisherige Auswahl. SN25-Bewertung, Gewichte und Auszahlungen lesen keine der Prüfungen der Qualitätsmessung und ändern sich nicht: Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt, sodass diese Provider nur durch den Verkehr mehr verdienen, den sie transportieren werden.',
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
            title: 'Proxy-Slots zeigen keine Top-200-, Capture-the-Flag- oder Extender-Einheit',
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
        'capture-the-flag-presence-sampling': {
            title: 'Capture the Flag: Präsenzmessung spätestens zum Ende von Epoche 6',
            detail: 'Bevor Epoche 6 mit Block 9.549.628 endet, beginnen die Server des Netzbetreibers, jeden Provider und Extender jede Viertelstunde zu erfassen: ob er online ist und die Prüfungen des Betreibers besteht, und in welchem Land er ist. Epoche 7 läuft dann vollständig als Schattenepoche: Nach ihrem Ende erstellt der Betreiber seine Teilnehmerliste, die Zufallsauswahl und die Auszahlungen aus den echten Messungen, ohne sie festzuschreiben, und veröffentlicht einen unsignierten Bericht, auf dem die Prüfungen des Validators laufen. Capture the Flag startet nur dann mit Epoche 8, wenn die Messung beim Start von Epoche 8 läuft.',
            sources: [],
        },
        'demand-deposits-priced': {
            title: 'Signierter Preis geht live: Nachfrage-Einlagen ab Epoche 7',
            detail: 'Ab Block 9.549.628 zahlt jeder Netzbetreiber 0,010437 α pro GiB und 0,005218 α pro aktivem Nutzer von Epoche 6 ein, begrenzt auf 3.000 α pro Betreiber und Epoche, wie vom Subnet-Eigentümer in price.yml signiert (veröffentlicht am 3. November). Validatoren prüfen die Einlage jedes Betreibers für jede Epoche bei jedem Steuerungsdurchlauf anhand dieses Preises, mit dem Validator-Release, das vor Epoche 7 erscheint. Solange die Einlage eines Betreibers nicht dem entspricht, was die Nutzung seiner vorigen Epoche schuldet, erhält sein Pool kein Gewicht.',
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
        'capture-the-flag-pool-registration': {
            title: 'Pool für Capture the Flag über den 72-Stunden-Timelock registriert',
            detail: 'Bis etwa zum 22. November plant der Governance-Safe über den öffentlichen 72-Stunden-Timelock eine Operation ein: Sie aktualisiert STSettlement2 und registriert den Pool für Capture the Flag von Netzbetreiber 1, Pool 4.294.967.297, ab Epoche 8. Um den 25. November, zwei Tage vor Epoche 8, kann sie jeder ausführen, sobald ihre 72 Stunden vergangen sind. Der Pool belegt dann eine SN25-UID, früh genug, um Gewicht zu verdienen, bevor seine Immunität endet, unter einem Hotkey, der erst bei der Ausführung abgeleitet wird, sodass er während der 72-stündigen Wartezeit nicht öffentlich ist; eine fehlgeschlagene Ausführung läuft in einem späteren Block erneut, und wenn sie nicht vor dem Start von Epoche 8 laufen kann, startet Capture the Flag mit Epoche 9. Der Übertrags-Vertrag, der die Töpfe jeder Epoche in den Pool zurückführt, wird danach erstellt, und vault2, das die Mittel hält, ändert sich nicht. Um vor dem Start von Epoche 8 ausgeführt zu werden, muss die Operation bis etwa zum 24. November, 18:25 UTC, eingeplant sein.',
            sources: [
                'Timelock',
                'STSettlement2',
                'Operation eingeplant',
                'Operation ausgeführt: der Pool registriert',
                'Übertrags-Vertrag',
            ],
        },
        'extender-pool-epoch-8': {
            title: 'Extender-Pool für Verkehr innerhalb der Plattform und innerhalb eines Netzwerks, ab Epoche 8',
            detail: 'Ab Block 9.600.028, dem ersten von Epoche 8, zählt der Teil des Verkehrs jedes Vertrags, den kein Provider verdient, stattdessen für Extender. Das umfasst Verkehr zwischen einem Client und der Plattform seines Netzbetreibers sowie Verkehr zwischen Geräten eines Netzwerks: Einem Provider, Zwischenknoten oder Extender im Netzwerk des Geräts, das einen Vertrag eröffnet hat, wird sein Anteil an diesem Vertrag nicht mehr angerechnet, im kostenlosen wie im bezahlten Tarif, und der Anteil geht an den Extender-Pool, während die anderen Hops des Vertrags ihre Anteile behalten. Es zählt nur Verkehr, den ein Datenguthaben finanziert hat, nie der eigene Mess- und Testverkehr des Netzbetreibers, und Gutschriften für Verkehr innerhalb desselben Netzwerks, die vor Epoche 8 erworben wurden, bleiben erhalten. In jeder Epoche wird die Hälfte der Bytes des Pools gleichmäßig auf jeden /29-Adressblock (IPv4) oder /48-Adressblock (IPv6) verteilt, der einen berechtigten Extender enthält, dann gleichmäßig auf die Extender darin. Die andere Hälfte geht an die berechtigten Extender im Verhältnis zu den Bytes, die jeder in der Epoche weitergeleitet hat, wie der Subnet-Eigentümer am 16. November entschieden hat; hat keiner Verkehr weitergeleitet, wird alles nach Blöcken verteilt. Die Bytes werden neben den Provider-Zeilen bis zur berechtigten Provider-Nutzung der Epoche gewichtet, sodass Extender höchstens die Hälfte eines Pools erhalten. Ohne berechtigten Extender werden die Bytes verworfen. Ein Extender ist berechtigt, wenn er am Ende der Epoche aktiv ist und mindestens eine Adresse hat, die die Fünf-Minuten-Prüfung des Betreibers besteht, wenn er eine Auszahlungs-Wallet hat, nicht an die Flotte eines Top-Level-Miners gebunden ist und sich nicht in einem der eigenen Netzwerke des Betreibers befindet, und Einträge, die einen Provider-Client, eine IPv4-Adresse oder ein IPv6-/64 teilen, zählen nur einmal. Ein Extender, über den ein Vertrag läuft, behält seinen eigenen Anteil daran als einer der Hops des Vertrags, wie der Subnet-Eigentümer am 11. November entschieden hat. Ab Epoche 8 nennt der Ledger-Header jeder Epoche die Bytes des Pools, die Bestandsliste der Extender des Betreibers, nach einem mit Schlüssel gebildeten Hash des /29- oder /48-Präfixes und nie nach Adresse, die Bytes, die jeder weitergeleitet hat, und ihre Anteile, und die Nutzungsaufstellung der Epoche, Version 2, ergänzt die beiden Teile des Pools, sein Gewicht nach der Deckelung sowie die Verträge und zahlenden Netzwerke dahinter. Die Epochen 6 und 7 laufen zuerst im Schattenbetrieb: Nach jeder veröffentlicht der Betreiber einen unsignierten Bericht darüber, was der Pool ausgezahlt hätte, auf dem die Prüfungen des Validators laufen und aus dem nie etwas ausgezahlt wird. Am 10. November vom Subnet-Eigentümer freigegeben, tritt dies in Kraft, sobald der signierte Amendment-Eintrag vor dem Start von Epoche 8 veröffentlicht ist.',
            sources: [
                'Das Amendment, WHITEPAPER.md §8.6',
                'Signierter Amendment-Eintrag',
                'Die Amendment-Datei im sn-Repo',
                'Erster Block von Epoche 8, 9.600.028',
            ],
        },
        'capture-the-flag-epoch-8': {
            title: 'Capture the Flag ab Epoche 8: zehn Slots in jedem Land',
            detail: 'Ab Block 9.600.028, dem ersten von Epoche 8, hat jeder Netzbetreiber neben seinem Provider-Pool einen zweiten Pool, Capture the Flag, der für die Präsenz in einem Land zahlt. Jedes der 249 Länder nach ISO 3166-1 hat pro Epoche fünf Provider-Slots und fünf Extender-Slots, jeder so viel wert wie die neue Finanzierung des Pools für die Epoche, geteilt durch 2.490. Ein Provider oder Extender nimmt an der Zufallsauswahl seines Landes teil, wenn er mindestens die Hälfte der Epoche lang online war, dabei die Prüfungen seines Betreibers bestand und sich in diesem Land befand, und an ihrem Ende aktiv ist. Jeder Betreiber schreibt seine Teilnehmerliste on-chain fest, und eine danach veröffentlichte drand-Runde wählt bis zu fünf Gewinner pro Land und Rolle zufällig aus. Ein Slot ohne Gewinner wird in den Topf seines Landes übertragen, und jeder Gewinner erhält seinen eigenen Slot und ein Fünftel dieses Topfes. Der Provider-Pool erhält 9/10 des Anteils der Provider statt des gesamten Anteils, 1.076,26 α statt 1.195,84 α im Maßstab von Epoche 4, und 4/10, sobald Top-Level-Flotten gewichtet werden. Der Validator von UR, der die Stake-Mehrheit hält, gewichtet den Pool ab dem ersten Tempo von Epoche 8. Am 11. November vom Subnet-Eigentümer freigegeben, tritt dies in Kraft, sobald der signierte Amendment-Eintrag vor dem Start von Epoche 8 veröffentlicht ist.',
            sources: [
                'Das Design, CAPTURETHEFLAG.md',
                'Die vollständige Mitteilung im sn-Repo',
                'Signierter Amendment-Eintrag',
                'Erster Block von Epoche 8, 9.600.028',
            ],
        },
        'measured-cohort-rotates-epoch-8': {
            title: 'Die gemessene Kohorte rotiert ab Epoche 8',
            detail: 'Ab Block 9.600.028, dem ersten von Epoche 8, verwirft der Validator den Qualitäts-Score eines Providers, den er eine ganze Epoche lang kein einziges Mal gemessen hat, und der Netzbetreiber zählt ein Gerät in seiner gemessenen Kohorte nur noch bis zwei Epochen nach seiner letzten Messung. Frei werdende Plätze in der Kohorte gehen zuerst an Flotten, die sich ihren Platz gesichert haben, höchstens 7 Geräte je Flotte, dann an je ein Gerät jedes Netzwerks, das sich keinen Platz gesichert hat und in der Rangliste unter den Top 400 steht, sodass ein Netzwerk, das in den Top 200 rangiert, innerhalb von etwa zwei Stunden nach Beginn jeder Epoche messbar wird. Qualitäts-Scores gewichten nur Pools gegeneinander, die Auszahlung ändert sich also für niemanden.',
            sources: [
                'Das Design im sn-Repo',
            ],
        },
        'epoch-8-late-binding': {
            title: 'Top-200-Bindungen, die bis zum 29. November landen, zählen für Epoche 8',
            detail: 'Das Laufzeit-Autoritätsdokument für Flotten für die Laufzeit 497 wurde am 27. November gegen 20:40 UTC veröffentlicht, nachdem Epoche 8 bei Block 9.600.028 begonnen hatte, sodass keine Flotte rechtzeitig dafür binden konnte. Einmalig und nur für Epoche 8 zählt eine ab Epoche 9 signierte Bindung, die in den Blöcken 9.600.028 bis 9.615.060 landet, ab dem Block, in dem sie landet, für Epoche 8. Block 9.615.061 wird am 29. November um 20:40 UTC oder etwas später erwartet, nie früher, und eine Bindung, die darin oder später landet, wartet auf Epoche 9. Ein im Zeitfenster gebundenes Gerät zählt ab dann zum Score seiner Flotte und verlässt wie jedes gebundene Gerät den Provider-Pool von Epoche 8. Die Ausnahme gilt mit den Releases des Validators und des Servers, die sie enthalten.',
            sources: [
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'epoch-7-root-missed': {
            title: 'Der Root von Epoche 7 hat sein Fenster verpasst',
            detail: 'Epoche 7 wurde in Block 9.600.031 abgeschlossen und nahm 175,65 α auf, aber ihr Auszahlungs-Root wurde nicht bis Block 9.601.228, dem Ende ihres Fensters, festgeschrieben. Ihre Finanzierung bleibt im v2-Tresor und wird aus der eigenen Nutzung von Epoche 7 im Root von Epoche 8 ausgezahlt.',
            sources: [
                'Abschluss von Epoche 7',
            ],
        },
        'epoch-8-zero-price': {
            title: 'Preis null nur für Epoche 8; der Preis gilt ab Epoche 9 wieder',
            detail: 'Ein signierter Eintrag mit Preis null für Epoche 8 unter ur.xyz/price.yml, als Überbrückung: Ohne Nutzungsaufstellung für Epoche 7 konnte die Einlage für Epoche 8 nicht bepreist werden, und der Provider-Pool hätte in der ganzen Epoche 8 kein Gewicht gehabt. Das Gewicht des Pools kehrt etwa 1 bis 2,5 Stunden zurück, nachdem der Eintrag live geht. Ein zweiter signierter Eintrag stellt ab Epoche 9 den Preis von Epoche 7 wieder her, und die Nachfrage-Einlagen des Betreibers werden ab Epoche 9 wieder aufgenommen.',
            sources: [
                'Das signierte Preisblatt',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'compensation-in-v2-vault': {
            title: 'Die Entschädigung für die verpassten Einlagen und den Anteil von Epoche 7 liegt im v2-Tresor',
            detail: 'Der Netzbetreiber hat am 30. November und am 2. Dezember 7.292,39 α aus eigenen Mitteln in den v2-Tresor übertragen, in den Blöcken 9.622.438 bis 9.630.768: 3.000 α für jede der beiden verpassten Nachfrage-Einlagen, der Epochen 7 und 8, 1.292,29 α für den entgangenen Anteil des Provider-Pools in Epoche 7 und 0,1 α zum Ausgleich von Rundungen. Der entgangene Anteil von Epoche 8 ist noch nicht enthalten: Er steht fest, sobald der Block bekannt ist, in dem das Gewicht des Pools zurückkehrte.',
            sources: [
                'vault2',
                '6.000 α an den Tresor übertragen, Block 9.622.438',
                '6.000 α in die Treuhand des Tresors übernommen, Block 9.622.458',
                '1.292,39 α an den Tresor übertragen, Block 9.630.755',
                '1.292,39 α in die Treuhand des Tresors übernommen, Block 9.630.768',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'compensation-epoch-8-funding': {
            title: 'Die Entschädigung wird der Finanzierung von Epoche 8 hinzugefügt',
            detail: 'Der Governance-Safe hat diese Änderung am 30. November in Block 9.622.426 über den öffentlichen 72-Stunden-Timelock eingeplant. Sie kann ab dem 3. Dezember um 21:13 UTC ausgeführt werden, bevor Epoche 8 abgeschlossen wird, und fügt die verpassten Einlagen und den Anteil von Epoche 7 der Finanzierung von Epoche 8 hinzu. Der Root von Epoche 8 zahlt sie dann aus, aufgeteilt nach der gemessenen Nutzung jedes Providers in Epoche 8, und die Claims öffnen, sobald der Validator diesen Root genehmigt hat und die Anfechtungsfrist von 14.400 Blöcken verstrichen ist. Wird die Änderung nicht rechtzeitig ausgeführt, werden die Einlagen und der Anteil stattdessen direkt an die Auszahlungs-Wallet jedes Providers gezahlt.',
            sources: [
                'Über den Governance-Safe eingeplant, Block 9.622.426',
                'Timelock',
                'Änderung ausgeführt',
                'Die vollständige Mitteilung im sn-Repo',
            ],
        },
        'capture-the-flag-first-draw': {
            title: 'Zufallsauswahl und Root von Capture the Flag für Epoche 8',
            detail: 'Epoche 8 endet mit Block 9.650.428. Der Netzbetreiber schreibt seine Teilnehmerliste bis Block 9.651.028 fest, eine mindestens eine Minute später veröffentlichte drand-Runde wählt die Gewinner zufällig aus, und der Root von Capture the Flag wird zusammen mit dem des Provider-Pools bis Block 9.651.628 festgeschrieben. Ist die Zufallsauswahl bis dahin nicht fertig, schreibt der Betreiber für Epoche 8 keine Liste fest: Jeder Slot wird in den Topf seines Landes übertragen, und die ersten Gewinner werden in Epoche 9 zufällig ausgewählt.',
            sources: [
                'Teilnehmerliste von Epoche 8 festgeschrieben',
                'Root von Capture the Flag für Epoche 8',
            ],
        },
        'capture-the-flag-first-claims': {
            title: 'Erste Claims von Capture the Flag',
            detail: 'Die Claims von Capture the Flag für Epoche 8 öffnen, sobald der Validator ihren Root freigegeben hat und die Anfechtungsfrist von 14.400 Blöcken vergangen ist, etwa zur selben Zeit wie die Pool-Claims von Epoche 8. Das Validator-Release, das Roots von Capture the Flag prüft und freigibt, ist bis etwa zum 1. Dezember fällig, und die Freigabe bis zum Ende von Epoche 9, etwa am 11. Dezember, 18:25 UTC. Gewinner erhalten ihre Auszahlung auf die Auszahlungs-Wallet, die der Provider-Pool bereits nutzt, und lösen im selben Einlöse-Ablauf ein. Bis zu den App-Releases, die Capture the Flag beim Namen nennen, zeigt eine App ein Konto von Capture the Flag als „Pool 4294967297“ an und löst es wie jeden Pool ein.',
            sources: [
                'Erste Claims von Capture the Flag',
            ],
        },
    },
};
