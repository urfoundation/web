// /mainnet in German: the translation of en.js beside it (the notices, the box at the top and the epochs, from
// data/mainnet.js). Same keys as en.js; after changing a translation, run
// `node tests/i18n-staleness.mjs --unit mainnet/data --accept de <key> ...` from react/.
export default {
    notices: {
        'notice-epoch-10-zero-price': {
            title: 'SN25-Settlement-Update, 14. Dezember: Der verpasste Root von Epoche 9 ließ den Provider-Pool in Epoche 10 ohne Gewicht. Für Epoche 10 gilt jetzt als Überbrückung ein Preis von null, und der Verlust wird ausgeglichen.',
            paragraphs: [
                'Die Nachfrage-Einlage jeder Epoche wird anhand der Nutzungsaufstellung der vorigen Epoche bepreist, und Epoche 9 hat keine, weil ihr Root sein Fenster verpasst hat (die Mitteilung vom 11. Dezember). Deshalb konnte die Einlage für Epoche 10 nicht bepreist werden, und nach der veröffentlichten Regel gaben die Validatoren dem Provider-Pool ab dem Beginn von Epoche 10 kein Gewicht, ab Block 9.700.828 am 11. Dezember um 18:35 UTC. Unser Einlageschritt versuchte es immer wieder, ohne einen Alarm auszulösen, deshalb haben wir das erst am 14. Dezember bemerkt. Der Fehler liegt bei uns.',
                'Wir haben die Ursache des verpassten Roots behoben, eine übermäßig strenge Prüfung in unserem Settlement-Builder, die eine widerrufene Flottenbindung ausgelöst hatte, und die Korrektur ist live. Ein verpasster Root kann nicht nachträglich festgeschrieben werden, aber die Finanzierung von Epoche 9 ist sicher: Sie liegt im Tresor von Settlement v2, und der Root von Epoche 10, fällig am 18. Dezember zwischen etwa 18:37 und 22:37 UTC, zahlt die Epochen 9 und 10 zusammen aus.',
                'Die Überbrückung: Am 14. Dezember hat der Subnet-Eigentümer mit dem MainnetSigner-Schlüssel 0x16C372dbBb24cd8473345ab13971E40814C8658F einen Eintrag mit Preis null für Epoche 10 signiert, und er ging um 21:55 UTC unter ur.xyz/price.yml live. Die Validatoren lesen das Preisblatt innerhalb von etwa 5 Minuten neu, und das Gewicht des Pools kehrt zurück, sobald ihre neuen Gewichte on-chain landen, etwa 1 bis 2,5 Stunden nachdem der Eintrag live ging, für den Rest von Epoche 10. Epoche 8 hatte dieselbe Überbrückung. Der Preis von Epoche 11, die Sätze von Epoche 9 mit einer Obergrenze von 3.000 α, wird veröffentlicht, sobald der Root von Epoche 10 am 18. Dezember festgeschrieben ist; bis dahin beginnt Epoche 11 mit einem Preis von null.',
                'Wie für die Epochen 7 und 8 entschädigt der Netzbetreiber die Provider für Epoche 10 aus eigenen Mitteln, in Alpha: mit einem Betrag in Höhe der verpassten Nachfrage-Einlage, 3.000 α (die Obergrenze), und mit einem Betrag in Höhe des geschätzten Emissionsanteils des Provider-Pools, solange er kein Gewicht hatte, vom Beginn von Epoche 10, bis sein Gewicht zurückkehrte. Außerdem steht noch der verlorene Anteil von Epoche 8 aus, 717,29 α, den die Mitteilung vom 1. Dezember zugesagt hat. Wir planen, beides in das Settlement von Epoche 10 am 18. Dezember aufzunehmen, und veröffentlichen die genauen Beträge hier.',
                'Epoche 11 beginnt am 18. Dezember gegen 18:37 UTC. Sobald ihr Preis veröffentlicht ist, erfolgt die Nachfrage-Einlage des Netzbetreibers für sie aus Alpha, das er bereits hält. Miner müssen nichts tun.',
                'Bevor Epoche 11 beginnt, führen wir Alarme ein für jeden Epochenschritt, der sich verspätet, fehlschlägt oder verpasst wird, und für eine Epoche, zu der 30 Minuten nach ihrem Beginn nichts aufgezeichnet ist. Außerdem wird der Einlageschritt den Ausfall aufzeichnen und Alarm auslösen, wenn er nicht laufen kann, statt es stillschweigend erneut zu versuchen.',
            ],
            link: 'Zum Meilenstein',
        },
        'notice-epoch-9-root-missed': {
            title: 'SN25-Settlement-Update, 11. Dezember: Der Settlement-Root von Epoche 9 wurde nicht innerhalb seines Fensters festgeschrieben, das um 22:36 UTC endete.',
            paragraphs: [
                'Epoche 9 ist vollständig finanziert, und ihre Auszahlungen erfolgen mit dem Root von Epoche 10, etwa 7 Tage später als üblich. Es geht nichts verloren, und Miner müssen nichts tun. Ursache war eine übermäßig strenge Konsistenzprüfung in unserem Settlement-Builder, ausgelöst durch eine routinemäßige Rotation von Flottenmitgliedern. Die Korrektur erscheint lange vor dem Fenster von Epoche 10.',
            ],
            link: 'Zum Meilenstein',
        },
        'notice-epoch-8-late-binding-release': {
            title: 'Ein im Zeitfenster von Epoche 8 gebundenes Gerät behielt seinen Pool-Anteil, bis das Release des Validators in Block 9.617.575 live ging. Die Auszahlung von Epoche 8 wendet das an.',
            paragraphs: [
                'Das Release des SN25-Validators, das das Zeitfenster für späte Bindungen von Epoche 8 enthält, ging am 30. November um 05:02 UTC in Block 9.617.575 live, dem ersten Block zum oder nach dem Zeitpunkt seines Starts. Es kam später als geplant, und die Verzögerung lag bei uns. Der Validator bewertet die Arbeit, die er misst, sobald sein Release live ist. Deshalb zählte ein im Zeitfenster gebundenes Gerät erst ab diesem Block zum Score seiner Flotte.',
                'Die Mitteilung vom 27. November sagte, dass ein im Zeitfenster gebundenes Gerät den Provider-Pool für die ganze Epoche 8 verlässt. Mit dem verspäteten Release hätte es bis dahin also weder im Pool noch über den Score seiner Flotte etwas verdient. Stattdessen behielt es seinen Pool-Anteil in Epoche 8 für den Verkehr seiner Verträge, die vor Block 9.617.575 abgeschlossen wurden, und ab diesem Block zählt seine Arbeit zum Score seiner Flotte und bringt keinen Pool-Anteil. Alle anderen Geräte und alle anderen Epochen bleiben unverändert.',
                'Die Auszahlung von Epoche 8 wurde nach dieser Regel erstellt und geprüft. Ihr Root, am 4. Dezember um 18:39 UTC festgeschrieben ({root}), wurde um 18:44 UTC in Block 9.650.471 vom Validator genehmigt ({approved}) und am 6. Dezember um 18:40 UTC in Block 9.664.853 finalisiert ({finalized}). Die Claims für die Epochen 7 und 8 sind offen, und du musst nichts tun.',
            ],
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-epochs-7-9-payouts': {
            title: 'Der Root von Epoche 8 zahlt die Epochen 7 und 8 aus, mit der Entschädigung. Die Claims öffnen um den 6. Dezember, und die Nachfrage-Einlage für Epoche 9 ist eingegangen.',
            paragraphs: [
                'Epoche 8 endete in Block 9.650.428 am 4. Dezember um 18:35 UTC, und ihre Finanzierung, 750,65 α, war um 18:41 UTC bereits im Tresor von Settlement v2. Der Pool von Epoche 8 enthält außerdem die 15.406,57 α, die ihm die am 3. Dezember ausgeführte Änderung zugewiesen hat ({assigned}): die Nachfrage-Einlagen für die Epochen 7 und 8, je 3.000 α, die der Netzbetreiber am 30. November aus eigenen Mitteln geleistet hat; den entgangenen Pool-Anteil von Epoche 7, 1.292,29 α; die zurückgewonnenen 4.132,72 α von Epoche 3; die übertragenen 3.482,26 α von Epoche 1; und den Rest des Überschusses im Tresor, 499,31 α. Jeder Betrag ist auf ein Hundertstel Alpha gerundet.',
                'Der Netzbetreiber hat das Alpha für die Einlagen mit USDC auf Solana gekauft und auf Bittensor gestakt: für die Einlage von Epoche 7 in {swap7} und {stake7}, Block 9.621.670, und für die von Epoche 8 in {swap8} und {stake8}, Block 9.622.349. Beide Einlagen, 6.000 α, gingen in {transfer}, Block 9.622.438, an den Tresor und in {escrow}, Block 9.622.458, in die Treuhand des Tresors. Der entgangene Anteil von Epoche 7 folgte am 2. Dezember: {swapShare} und {stakeShare}, Block 9.630.745, dann {transferShare}, Block 9.630.755, und {escrowShare}, Block 9.630.768.',
                'Der Root von Epoche 8 wurde am 4. Dezember um 18:39 UTC innerhalb seines Fensters festgeschrieben, in Block 9.650.447 ({root}). Er zahlt die Epochen 7 und 8 zusammen aus, insgesamt 16.332,88 α, da der eigene Root von Epoche 7 sein Fenster verpasst hat: Die eigene Finanzierung von Epoche 7, 175,65 α, geht nach der Nutzung von Epoche 7, und die zurückgewonnene Finanzierung von Epoche 3 nach der von Epoche 3; der Rest geht nach der gemessenen Nutzung jedes Providers in Epoche 8. Die Claims für die Epochen 7 und 8 öffnen, wenn der Root nach seiner Anfechtungsfrist von 14.400 Blöcken finalisiert ist, ab Block 9.664.847, um den 6. Dezember um 18:39 UTC. Guthaben in Settlement v2 verfallen nie.',
                'Die Claims sind für die Epochen bis einschließlich Epoche 6 offen: 4.290,79 α finalisiert, davon 4.253,20 α eingelöst und 37,58 α noch einlösbar.',
                'Epoche 9 begann in Block 9.650.428 am 4. Dezember um 18:35 UTC, zum veröffentlichten Preis für Epoche 9, und endet in Block 9.700.828, voraussichtlich am 11. Dezember um 18:35 UTC. Die Nachfrage-Einlage des Netzbetreibers für Epoche 9 ging um 18:43 UTC ein, in Block 9.650.468 ({deposit9}): 3.000 α, die Obergrenze, da die Nutzung von Epoche 8 sie mit 7.526,55 α bepreist hat. Der Betreiber hat sie mit 1.767,35 USDC gekauft, für 3.018,97 α.',
            ],
            table: {
                caption: 'Die Nachfrage-Einlage, die Finanzierung und der Status jeder Epoche, mit den Transaktionen, die sie belegen, Stand 5. Dezember 2026.',
                columns: { epoch: 'Epoche', deposit: 'Nachfrage-Einlage', funding: 'Finanzierung', status: 'Status' },
                rows: [
                    { deposit: 'Aus eigenen Mitteln des Betreibers, im Pool von Epoche 8', funding: 'Beim Abschluss aufgenommen', status: 'Wird mit dem Root von Epoche 8 ausgezahlt, festgeschrieben am 4. Dezember. Die Claims öffnen um den 6. Dezember, 18:39 UTC' },
                    { deposit: 'Aus eigenen Mitteln des Betreibers, im Pool von Epoche 8', funding: 'Beim Abschluss aufgenommen, neben den am 3. Dezember zugewiesenen 15.406,57 α', status: 'Root am 4. Dezember festgeschrieben. Die Claims öffnen um den 6. Dezember, 18:39 UTC' },
                    { deposit: 'Die Obergrenze: Die Nutzung von Epoche 8 hat sie mit 7.526,55 α bepreist', funding: 'Wird beim Abschluss aufgenommen', status: 'Läuft. Endet voraussichtlich am 11. Dezember, 18:35 UTC' },
                ],
            },
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-epoch-7-root-epoch-8-zero-price': {
            title: 'Der Root von Epoche 7 hat sein Fenster verpasst. Epoche 7 wird mit dem Root von Epoche 8 ausgezahlt, und für Epoche 8 gilt als Überbrückung ein Preis von null.',
            paragraphs: [
                'Der Auszahlungs-Root von Epoche 7 wurde nicht innerhalb seines Fensters festgeschrieben, der Blöcke 9.600.028 bis 9.601.228, am 27. November von 18:33 bis 22:33 UTC. Der Serverschritt des Netzbetreibers, der den Ledger einer Epoche erstellt, hat sein Zeitlimit zweimal überschritten. Der Fehler liegt bei uns. Eine Korrektur ist in Arbeit und soll fertig sein, bevor sich am 4. Dezember das Root-Fenster von Epoche 8 öffnet.',
                'Die Epochen 5 und 6 sind nicht betroffen. Ihre Roots wurden in Block 9.513.759 am 15. November und in Block 9.564.411 am 22. November festgeschrieben und finalisiert, und sie können eingelöst werden.',
                'Die Finanzierung von Epoche 7, 175,65 α, aufgenommen beim Abschluss der Epoche in Block 9.600.031, bleibt im v2-Tresor. Settlement v2 zahlt eine verpasste Epoche aus ihrer eigenen Nutzung im nächsten Root aus, daher wird Epoche 7 mit dem Root von Epoche 8 ausgezahlt. Epoche 8 endet mit Block 9.650.428, erwartet am 4. Dezember um 18:33:24 UTC. Ihre Claims öffnen, sobald der Validator diesen Root genehmigt hat und die Anfechtungsfrist von 14.400 Blöcken verstrichen ist.',
                'Für Epoche 8 gilt als Überbrückung ein Preis von null. Die Einlage jeder Epoche wird anhand der Nutzungsaufstellung der vorigen Epoche bepreist, und Epoche 7 kann ohne einen Root in ihrem Fenster keine haben. Nach der veröffentlichten Regel hätte der Provider-Pool dann in der ganzen Epoche 8 kein Gewicht gehabt, wegen eines Fehlers, der nicht bei den Providern liegt. Ein signierter Eintrag mit Preis null nur für Epoche 8, veröffentlicht unter ur.xyz/price.yml, gibt dem Pool sein Gewicht für den Rest von Epoche 8 zurück, etwa 1 bis 2,5 Stunden nachdem der Eintrag live ging. Das ist eine Ausnahme von der üblichen Praxis, einen Preis mindestens eine Epoche vor seinem Inkrafttreten zu veröffentlichen.',
                'Der Preis gilt ab Epoche 9 wieder, mit denselben Sätzen und derselben Obergrenze wie ab Epoche 7, in einem zweiten signierten Eintrag, und die Nachfrage-Einlagen des Betreibers werden ab Epoche 9 wieder aufgenommen.',
                'Die Nachfrage-Einlage des Betreibers für Epoche 7, die erste bepreiste Epoche, ist nicht eingegangen, daher hatte der Provider-Pool den größten Teil von Epoche 7 kein Gewicht. Deshalb ist die Finanzierung von Epoche 7 gering.',
                'Der Netzbetreiber entschädigt die Provider für die Epochen 7 und 8 aus eigenen Mitteln, in Alpha: mit einem Betrag in Höhe der beiden verpassten Nachfrage-Einlagen, 3.000 α für jede Epoche (die Obergrenze), und mit einem Betrag in Höhe des geschätzten Emissionsanteils des Provider-Pools, solange er kein Gewicht hatte. Für Epoche 7 sind das 1.292,29 α: die Aufnahme von Epoche 6, 1.467,95 α, abzüglich der 175,65 α, die Epoche 7 aufgenommen hat. Für Epoche 8 ist es die Aufnahme von Epoche 6 pro Block, für jeden Block vom Beginn von Epoche 8, bis das Gewicht zurückkehrte. Die Einlagebeträge und der Anteil von Epoche 7 werden entweder der Finanzierung von Epoche 8 hinzugefügt und mit dem Root von Epoche 8 ausgezahlt, aufgeteilt nach der gemessenen Nutzung jedes Providers in Epoche 8, oder, falls das nicht rechtzeitig möglich ist, direkt an die Auszahlungs-Wallet jedes Providers gezahlt, aufgeteilt nach seiner gemessenen Nutzung in der Epoche, für die der jeweilige Teil bestimmt ist. Der Anteil von Epoche 8 steht fest, sobald der Block bekannt ist, in dem das Gewicht zurückkehrte, und wird direkt oder mit einer späteren Auszahlung gezahlt. Diese Mitteilung wird angeben, wie jeder Teil gezahlt wurde, sobald er gezahlt ist.',
                'Korrektur: Der Extender-Pool (WHITEPAPER.md §8.6) startet mit Epoche 9, nicht mit Epoche 8, wie frühere Mitteilungen sagten. Capture the Flag startet weder mit Epoche 8 noch mit Epoche 9: Seine erste Epoche wird angekündigt, sobald sein Pool on-chain registriert ist.',
                'Keine aufgenommene Finanzierung verfällt: Guthaben in Settlement v2 verfallen nie, und eine verpasste Epoche wird in einem späteren Root ausgezahlt.',
                'Update, 2. Dezember: Der Netzbetreiber hat 7.292,39 α aus eigenen Mitteln in den v2-Tresor übertragen: die beiden verpassten Nachfrage-Einlagen, je 3.000 α, den Anteil von Epoche 7, 1.292,29 α, und 0,1 α für Rundungen. Eine Änderung über den öffentlichen 72-Stunden-Timelock, ausführbar ab dem 3. Dezember um 21:13 UTC, fügt die Einlagen und den Anteil von Epoche 7 der Finanzierung von Epoche 8 hinzu, und der Root von Epoche 8 zahlt sie dann nach der gemessenen Nutzung jedes Providers in Epoche 8 aus. Der Anteil von Epoche 8 steht noch nicht fest.',
                'Update, 3. Dezember: Die Änderung wurde um 22:07 UTC ausgeführt (Transaktion 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Die beiden verpassten Einlagen, je 3.000 α, und der Anteil von Epoche 7, 1.292,29 α, sind jetzt Teil der Finanzierung von Epoche 8. Der Root von Epoche 8 zahlt sie nach der gemessenen Nutzung jedes Providers in Epoche 8 aus. Der Anteil von Epoche 8 steht noch nicht fest.',
            ],
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-epoch-8-late-binding': {
            title: 'Top-200-Bindungen, die bis zum 29. November landen, zählen für Epoche 8.',
            paragraphs: [
                'Das Laufzeit-Autoritätsdokument für Flotten für die Laufzeit 497 wurde am 27. November gegen 20:40 UTC veröffentlicht, nachdem Epoche 8 bei Block 9.600.028 begonnen hatte. Deshalb konnte keine Flotte rechtzeitig für Epoche 8 binden. Die Verzögerung lag bei uns.',
                'Einmalig und nur für Epoche 8 zählt eine Bindung, die ab Epoche 9 signiert ist und in einem Block von 9.600.028 bis 9.615.060 landet, auch für Epoche 8, ab dem Block, in dem sie landet. Block 9.615.061 wird am 29. November gegen 20:40 UTC erwartet, nicht früher. Eine Bindung, die in diesem Block oder später landet, wartet auf Epoche 9, wie es die normale Regel vorsieht.',
                'Ein im Zeitfenster gebundenes Gerät zählt ab dem Block, in dem seine Bindung landet, zum Score seiner Flotte. Wie jedes gebundene Gerät verlässt es den Provider-Pool für die ganze Epoche 8. Wäge das also ab, bevor du ein Gerät bindest, das im Pool gut verdient. Bindungen von vor Epoche 8 und alle anderen Epochen bleiben unverändert.',
                'Die Ausnahme gilt mit den Releases des SN25-Validators und des Servers des Netzbetreibers, die sie enthalten, und Arbeit, die der Validator davor gemessen hat, behält ihren Score. Um das Zeitfenster zu nutzen, binde vor Block 9.615.061 mit --valid_from_epoch 9.',
                'Update, 7. Dezember: Das Release des Validators, das das Zeitfenster enthält, ging am 30. November um 05:02 UTC in Block 9.617.575 live, später als geplant. Ein im Zeitfenster gebundenes Gerät behielt deshalb seinen Pool-Anteil in Epoche 8 für seine Arbeit vor diesem Block, und ab diesem Block zählt seine Arbeit zum Score seiner Flotte. Die Auszahlung von Epoche 8 wendet das an, und die Mitteilung vom 7. Dezember nennt die Einzelheiten.',
            ],
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-proxy-slots-count-again': {
            title: 'Proxy-Slots zählen wieder wie jeder andere Provider.',
            paragraphs: [
                'Ab dem Server-Release des Netzbetreibers vom 21. November 2026 zählt ein Proxy-Slot wie jeder andere Provider an der Adresse seines Proxys: Seine Trail-Hops erfassen sein /29 oder /48, er ist ein Kandidat für Capture the Flag, und seine Extender-Einträge gelten als aktiv.',
                'Du musst nichts tun. Du kannst einen Proxy-Slot wie jedes andere Gerät binden. Hops, die ein Proxy-Slot zwischen dem 19. November und diesem Release bestätigt hat, haben kein Präfix erfasst und behalten, was sie erfasst haben.',
            ],
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-extender-webrtc-relay-share': {
            title: 'Extender, die nur über WebRTC erreichbar sind, verdienen ihren Anteil nur an Verträgen, die sie weiterleiten. Geräte mit derselben Adresse werden nicht über sie weitergeleitet.',
            paragraphs: [
                'Ab dem ersten Server-Release des Netzbetreibers nach dem 16. November zählt ein Extender, der nur über WebRTC erreichbar ist, nur dann als Hop eines Vertrags und verdient seinen Anteil an dessen Nutzung, wenn das Gerät des Vertrags auch eine Verbindung zur Plattform hält, die nicht über diesen Extender führt. Das folgt der Regel des Subnet-Eigentümers vom 11. November: Nur Verträge, die tatsächlich über einen Extender weitergeleitet werden, bringen ihm seinen Anteil ein.',
                'Mit WebRTC kann ein Host hinter einem Heimrouter oder Carrier-Grade-NAT Verkehr weiterleiten. Ein Gerät erreicht einen solchen Extender nur, indem es ihn über seine eigene Verbindung zur Plattform signalisiert. Daher hält jedes Gerät, dessen Verkehr er weiterleitet, eine Verbindung, die nicht über ihn führt. Ein Gerät hinter demselben Router oder NAT hält keine solche Verbindung: Es verbindet sich direkt von der Adresse aus mit der Plattform, die es mit dem Extender teilt.',
                'Ein solches Gerät macht den Extender deshalb nicht länger zu einem Hop, und seinem Provider wird die gesamte Nutzung des Vertrags angerechnet, während zuvor dem Extender ein Teil davon angerechnet wurde, meist die Hälfte. Am 16. November war ein solcher Extender ein Hop in jedem Vertrag von 84 Geräten aus zwei anderen Netzwerken hinter seiner Adresse, von denen keines irgendwo sonst eine Verbindung hielt. Ein Gerät, dessen Verkehr der Extender weiterleitet, behält ihn wie bisher als einen der Hops seiner Verträge.',
                'Extender, die über TCP, QUIC oder DNS erreichbar sind, werden wie bisher beurteilt. Vor dem Release erstellte Verträge behalten ihre Hops.',
                'SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt, und die Provider-Subvention des Netzbetreibers folgt denselben Hops. Für Verkehr seit dem Stichtag am 6. Oktober zählt diese Subvention nur zu den wöchentlichen Punkten, die er vergibt. Du musst nichts tun.',
            ],
            link: 'Die vollständige Mitteilung lesen',
        },
        'notice-top200-binding-open': {
            title: 'Die Top-200-Flottenbindung auf SN25 ist geöffnet. Ein Netzwerk in den Top 200 kann sich seinen Platz sichern.',
            paragraphs: [
                'Head-Miner können sich jetzt einen Platz in den Top 200 von SN25 sichern, seinen 200 Top-Level-Plätzen. Die Top-200-Seite auf ur.io und die aktuellen Apps sagen nicht mehr, dass das noch nicht möglich ist: Sie fordern ein Netzwerk, das voraussichtlich in den Top 200 rangiert, auf, sich seinen Platz zu sichern. Das ist freiwillig, und für einen Provider, der sich keinen Platz sichert, ändert sich nichts.',
                'Dafür gibt es drei Schritte. Registriere einen Hotkey auf SN25: Die Registrierung verbrennt TAO von deinem Coldkey, und der Burn wird nicht erstattet. Veröffentliche das Manifest der Flotte von diesem Hotkey aus: Sobald das Commitment final ist, spiegelt das Commitment-Orakel des Netzbetreibers es von selbst in den Koordinator auf Chain 964. Binde dann jedes Gerät an die Flotte, für bis zu 12 Epochen, beginnend nach der aktuellen Epoche. Die Top-200-Seite, die Apps und die Kommandozeilen-Anleitung führen durch jeden Schritt, und kein Schritt fragt nach einer Wiederherstellungsphrase.',
                'Der SN25-Validator gewichtet die ausgewählten Flotten der Top 200 im Verhältnis zum Score jeder Flotte, nicht zu ihrem Rang, und ein Platz zahlt nur, solange der Validator seine Gewichte steuert. Eine Flotte wird anhand der Geräte bewertet, die der Validator misst, und höchstens 7 Geräte jeder Flotte kommen vor anderen Providern in die gemessene Kohorte. Binde also höchstens 7, es sei denn, die übrigen werden bereits gemessen. Ab Epoche 8 zählt die Kohorte ein Gerät nur noch bis zwei Epochen nach seiner letzten Messung, und von jedem Netzwerk in den Top 400, das sich keinen Platz gesichert hat, wird ein Gerät gemessen. Belohnungen werden in Alpha ausgezahlt, dessen Wert sich ändert und fallen kann.',
                'Ein gebundenes Gerät verlässt den Provider-Pool: Solange seine Bindung an einer der beiden Grenzen einer Epoche aktiv ist, erhält es für diese Epoche keinen Pool-Anteil, unabhängig davon, ob seine Flotte verdient. Eine UID ohne Emission kann ersetzt werden, sobald ihre Immunität endet, etwa 3 Tage nach der Registrierung, und eine Bindung beginnt frühestens mit der nächsten Epoche. Registriere dich also in den 3 Tagen vor der Epoche, in der deine Bindung beginnt.',
                'Ein Commitment, das älter als 100.800 Blöcke (14 Tage) ist, kann keine neuen Geräte binden, und Commitments im älteren Format werden nicht gespiegelt. Eine Flotte, die in diesem Format oder vor mehr als 14 Tagen veröffentlicht hat, veröffentlicht also erneut. Schreibvorgänge über die Kommandozeile brauchen das Provider-Release mit dem Befehl fleet storage und das geprüfte Laufzeit-Autoritätsdokument für Flotten für die aktuelle Laufzeit der Chain, 491, das im sn-Repo mit seinem SHA-256 veröffentlicht ist, und eine neue Laufzeit der Chain braucht ein neues Dokument.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        'notice-providers-without-udp-or-ipv6': {
            title: 'Provider ohne UDP oder IPv6 werden künftig für den Verkehr angeboten, den sie transportieren. SN25-Belohnungen werden wie bisher gezählt.',
            paragraphs: [
                'Die Qualitätsmessung des Netzbetreibers lädt Testseiten über jeden Provider, per HTTPS (TCP), per HTTP/3 (QUIC, das über UDP läuft), wo eine Seite es anbietet, und per IPv6, wo die Verbindungen eines Providers es belegen. Eine Prüfung besteht nur, wenn jeder Ladevorgang besteht. Ein Provider, der kein UDP transportiert oder dessen IPv6 fehlschlägt, besteht seine Prüfungen also nicht, und Clients wird er selten oder gar nicht angeboten, selbst für den Verkehr, den er transportiert. Am 12. November bestanden etwa 20.700 Provider ihre Prüfungen nur wegen ihrer HTTP/3-Ladevorgänge nicht.',
                'Eine Änderung, die diese Provider für den Verkehr anbietet, den sie transportieren, wird mit dem nächsten Server-Release des Netzbetreibers und den nächsten App-Releases ausgerollt. Mit beiden wird Clients ein Provider, dessen Prüfungen nur über HTTP/3 (UDP) fehlgeschlagen sind, für TCP-Verkehr angeboten, und einer, dessen Prüfungen nur über IPv6 fehlgeschlagen sind, für IPv4-Verkehr. Clients senden nie UDP an einen Provider, der es nicht transportiert. Jede App hält einige dieser Provider neben ihren üblichen, und sie nehmen am Wettlauf um jede TCP-Verbindung teil, die sie transportieren können. Die Apps greifen außerdem auf sie zurück, wo ein Standort zu wenige Provider hat, die UDP transportieren.',
                'Nur fehlgeschlagene Prüfungen zählen gegen einen Provider: Einer ohne fehlgeschlagene Prüfung über UDP oder IPv6 wird wie bisher für beides angeboten, und einer, der UDP oder IPv6 zurückgewinnt, wird innerhalb von 8 Stunden wieder dafür angeboten. Die gehosteten Proxys des Netzbetreibers erhalten dieselbe Änderung mit ihrem nächsten Release, und Apps von vor diesen Releases behalten die bisherige Auswahl.',
                'SN25-Bewertung, Gewichte und Auszahlungen lesen keine der Prüfungen der Qualitätsmessung, und nichts davon ändert sich: Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt. Ein Provider, der für den Verkehr angeboten wird, den er transportiert, bedient mehr davon und verdient so allein durch diesen Verkehr mehr.',
                'Mit denselben Releases zeigt der Status eines Providers in den Apps, wie viele seiner Prüfungen nur über HTTP/3 (UDP) oder nur über IPv6 fehlgeschlagen sind und wofür er angeboten wird. Du musst nichts tun. Ein Provider, der kein UDP transportiert, kann es wieder transportieren, wenn er auf das neueste Release aktualisiert wird, da einige ältere Builds kein UDP weiterleiten, und wenn sein Netzwerk UDP nicht blockiert.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        'notice-extender-pool': {
            title: 'Der Extender-Pool startet mit Epoche 9. Bytes, die innerhalb eines Netzwerks bedient werden, zählen für Extender, nicht für Provider.',
            paragraphs: [
                'Update, 3. Dezember: Der Extender-Pool startet mit Epoche 9, bei Block 9.650.428, erwartet am 4. Dezember um 18:33 UTC, und nicht mit Epoche 8. Wo diese Mitteilung Epoche 8 als Start nennt, gilt Epoche 9.',
                'Ab Epoche 8, die mit Block 9.600.028 am 27. November gegen 18:25 UTC beginnt, zählt der Teil der Nutzung jedes Vertrags, den kein Provider verdient, stattdessen für Extender, wie es der Subnet-Eigentümer am 10. November freigegeben hat. Einem Provider, Zwischenknoten oder Extender im Netzwerk des Geräts, das einen Vertrag eröffnet hat, wird sein Anteil an diesem Vertrag nicht mehr angerechnet, im kostenlosen wie im bezahlten Tarif: Der Anteil geht an den Extender-Pool, und die anderen Hops des Vertrags behalten ihre Anteile. Der Anteil, den ein vom Netzbetreiber registrierter Plattform-Endpunkt hält, etwa einer der Edge-Knoten von sidecar, geht ebenfalls dorthin; sidecar ist noch nicht erschienen, deshalb stammen die Bytes des Pools bis dahin allein aus Verkehr innerhalb desselben Netzwerks. Gutschriften für Verkehr innerhalb desselben Netzwerks, die vor Epoche 8 erworben wurden, bleiben erhalten.',
                'Es zählen nur Verträge, die ein Datenguthaben finanziert hat, im kostenlosen wie im bezahlten Tarif, und nie der eigene Mess- und Testverkehr des Netzbetreibers, der weiterhin die Provider bezahlt, die ihn transportieren. In jeder Epoche wird die Hälfte der Bytes des Pools gleichmäßig auf jeden /29-Adressblock (IPv4) oder /48-Adressblock (IPv6) verteilt, der einen berechtigten Extender enthält, dann gleichmäßig auf die Extender darin. Die andere Hälfte geht an die berechtigten Extender im Verhältnis zu den Bytes, die jeder in der Epoche weitergeleitet hat, wie der Subnet-Eigentümer am 16. November entschieden hat; hat keiner Verkehr weitergeleitet, wird alles nach Blöcken verteilt. Die Bytes werden neben den Provider-Zeilen bis zur berechtigten Provider-Nutzung der Epoche gewichtet, sodass Extender höchstens die Hälfte eines Pools erhalten. Ohne berechtigten Extender werden die Bytes verworfen. Ein Extender, über den ein Vertrag läuft, behält seinen eigenen Anteil daran als einer der n Hops des Vertrags, es sei denn, er befindet sich im Netzwerk des Geräts, das den Vertrag eröffnet hat.',
                'Ein Extender zählt, wenn er am Ende der Epoche im aktiven Pool ist, mit mindestens einer Adresse, die die Fünf-Minuten-Prüfung des Netzbetreibers besteht; wenn er eine Auszahlungs-Wallet hat und nicht an die Flotte eines Top-Level-Miners gebunden ist; und wenn er sich nicht in einem der eigenen Netzwerke des Netzbetreibers befindet. Einträge, die einen Provider-Client, eine IPv4-Adresse oder ein IPv6-/64 teilen, zählen nur einmal.',
                'Ab Epoche 8 nennt der Ledger-Header jeder Epoche die Bytes des Pools, die Bestandsliste der Extender des Netzbetreibers, nach einem mit Schlüssel gebildeten Hash des /29- oder /48-Präfixes und nie nach Adresse, die Bytes, die jeder weitergeleitet hat, und ihre Anteile, und die Nutzungsaufstellung der Epoche, Version 2, ergänzt die beiden Teile des Pools, sein Gewicht nach der Deckelung sowie die Verträge und zahlenden Netzwerke dahinter. Die Epochen 6 und 7 laufen zuerst im Schattenbetrieb: Nach jeder veröffentlicht der Betreiber einen unsignierten Bericht darüber, was der Pool ausgezahlt hätte, auf dem die Prüfungen des Validators laufen und aus dem nie etwas ausgezahlt wird.',
                'Der Subnet-Eigentümer wird den Amendment-Eintrag, der den Pool startet, während Epoche 7 signieren, neben dem von Capture the Flag, und er tritt in Kraft, sobald er vor dem Start von Epoche 8 unter ur.xyz/amendments.yml veröffentlicht ist. Belohnungen werden in Alpha ausgezahlt, dessen Wert sich ändert und fallen kann. Der Anteil eines Extenders wird auf die Auszahlungs-Wallet ausgezahlt, die er bereits nutzt, und mit seinem Pool-Konto im selben Einlöse-Ablauf eingelöst. Du musst nichts tun.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        'notice-extender-relay-share': {
            title: 'Extender erhalten ihren Anteil nur bei Verträgen, die sie weiterleiten können. Providern auf der Adresse eines Extenders wird ihre Nutzung voll angerechnet.',
            paragraphs: [
                'Ab dem Server-Release des Netzbetreibers vom 12. November ist ein Extender nur dann einer der Hops eines Vertrags und erhält seinen Anteil an dessen Nutzung, wenn er den Vertrag weitergeleitet haben kann. Das ist die Regel, die der Subnet-Eigentümer am 11. November festgelegt hat: Ein Vertrag, der über einen Extender kommt, zählt den Extender als einen seiner n Hops, denen jeweils 1/n der Nutzung angerechnet wird.',
                'Der Netzbetreiber zählt eine Verbindung als weitergeleitet, wenn sie von der Adresse eines Extenders kommt. Drei Arten von Verbindungen kommen von dieser Adresse, ohne weitergeleitet zu sein, und machen den Extender nicht mehr zu einem Hop: die eigene Verbindung des Extender-Hosts, andere Geräte aus dem eigenen Netzwerk des Extenders, die seine Adresse teilen, und Provider anderer Netzwerke, die seine Adresse teilen, während sie öffentlich als Provider aktiv sind, da sich ein öffentlicher Provider immer direkt mit der Plattform verbindet.',
                'Einem Provider eines anderen Netzwerks auf der Adresse eines Extenders wird also die gesamte Nutzung seiner Verträge angerechnet, während bisher dem Netzwerk des Extenders ein Anteil davon angerechnet wurde, meist die Hälfte. Ebenso einem Provider, der ein Gerät bedient, das sich von der Adresse eines Extenders aus dem eigenen Netzwerk des Geräts verbindet, während bisher dem eigenen Netzwerk des Geräts ein Anteil angerechnet wurde. Innerhalb eines Netzwerks wird den Providern einer Flotte auf der Adresse ihres eigenen Extenders die Nutzung angerechnet, die sie bedienen, und die Summe des Netzwerks bleibt unverändert. Die eigenen Verträge eines Extender-Hosts bleiben unverändert.',
                'Eine Art der Weiterleitung zählt jetzt, die bisher nicht zählte: eine Verbindung von einer anderen Adresse aus dem IPv6-/64 eines Extenders. Hosts senden üblicherweise von einer temporären Adresse ihres /64 statt von der, mit der sie aktiviert wurden, sodass Weiterleitungen eines Extenders von einer solchen Adresse ihm nichts einbrachten. Bei diesen Verträgen ist der Extender jetzt einer der Hops, neben dem Provider.',
                'SN25-Pool-Belohnungen werden weiterhin nach abgeschlossener Nutzung aufgeteilt, und die Provider-Subvention des Netzbetreibers, die für Verkehr seit dem Stichtag 6. Oktober nur für die wöchentlichen Punkte zählt, die er vergibt, folgt denselben Hops. Verträge, die vor dem Release erstellt wurden, behalten ihre Hops. Du musst nichts tun.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        'notice-capture-the-flag': {
            title: 'Capture the Flag: zehn Slots in jedem Land, neben dem Provider-Pool. Sein Start ist verschoben.',
            paragraphs: [
                'Update, 3. Dezember: Anders als in früheren Mitteilungen angegeben, startet Capture the Flag nicht mit Epoche 8, und auch nicht mit Epoche 9. Seine erste Epoche wird angekündigt, sobald sein Pool on-chain registriert ist. Die unten genannten Termine gelten nicht mehr.',
                'Ab Epoche 8, die mit Block 9.600.028 am 27. November gegen 18:25 UTC beginnt, erhält jeder Netzbetreiber neben seinem Provider-Pool einen zweiten SN25-Pool: Capture the Flag. Der Provider-Pool zahlt für Nutzung, Capture the Flag für die Präsenz in einem Land. Jedes der 249 Länder nach ISO 3166-1 hat pro Epoche (eine Woche) zehn Slots, fünf für Provider und fünf für Extender, und jeder Slot ist gleich viel wert: die neue Finanzierung des Pools für die Epoche, geteilt durch 2.490.',
                'Ein Provider oder Extender nimmt an der Zufallsauswahl seines Landes teil, wenn er mindestens die Hälfte der Epoche lang online war, dabei die Prüfungen seines Netzbetreibers bestand und sich in diesem Land befand, und an ihrem Ende aktiv ist. Jeder Betreiber schreibt seine Teilnehmerliste on-chain fest, und eine danach veröffentlichte drand-Runde wählt bis zu fünf Gewinner pro Land und Rolle zufällig aus. Miner in demselben /29-Adressblock (IPv4) oder /48-Adressblock (IPv6) zählen zusammen als ein Teilnehmer. Bei fünf Teilnehmern oder weniger gewinnt jeder einen Slot; bei mehr beträgt die Chance jedes Teilnehmers 5 geteilt durch die Zahl der Teilnehmer.',
                'Ein Slot ohne Gewinner wird in den Topf seines Landes für diese Rolle übertragen. Jeder Gewinner erhält seinen eigenen Slot und ein Fünftel dieses Topfes, sodass ein Miner, der allein in einem Land ist, für jede Epoche, die er bleibt, ein Fünftel des Verbliebenen erhält.',
                'Ab Epoche 8 erhält der Provider-Pool 9/10 des Anteils der Provider an der Emission statt des gesamten Anteils. In Epoche 4 betrug dieser Anteil 1.195,84 α; in diesem Maßstab erhielte der Provider-Pool 1.076,26 α und Capture the Flag 119,58 α. Sobald Top-Level-Flotten gewichtet werden, erhält der Provider-Pool 4/10. Diese Zahlen beziehen sich auf den Maßstab von Epoche 4 und sind keine Prognose. Belohnungen werden in Alpha ausgezahlt, dessen Wert sich ändert und fallen kann, und was ein Miner erhält, hängt von seiner Verfügbarkeit ab, davon, wie viele andere in seinem Land die Bedingungen erfüllen, und von der Emission des Netzwerks.',
                'Gewinner erhalten ihre Auszahlung auf die Auszahlungs-Wallet, die der Provider-Pool bereits nutzt, du musst also nichts Neues signieren. Die Claims von Capture the Flag für Epoche 8 öffnen um den 7. Dezember, zusammen mit den Pool-Claims dieser Epoche, im selben Einlöse-Ablauf. Der Pool wird vor dem Start von Epoche 8 über den 72-Stunden-Timelock registriert, und die Meilensteine unten nennen jeden Schritt. Du musst nichts tun.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        'notice-pro-grant-cycle': {
            title: 'Pro-Daten wechseln auf den eigenen Zyklus jedes Netzwerks. SN25-Belohnungen werden wie bisher gezählt.',
            paragraphs: [
                'Mit dem Server-Release des Netzbetreibers vom 11. November erhält ein Pro-Netzwerk sein volles monatliches Datenvolumen in seinem eigenen Monatszyklus, gezählt ab dem Tag, an dem sein Abonnement begann oder zuletzt verlängert wurde, statt am 1. des Monats. Die Zuteilung jedes Zyklus trägt den Anteil dieses Zyklus an den Einnahmen des Abonnements, und eine Zahlung fügt kein separates Guthaben von 600 GiB mehr hinzu.',
                'SN25-Pool-Belohnungen werden wie bisher gezählt. Der Pool jedes Betreibers wird nach abgeschlossener Nutzung aufgeteilt, und Abonnementzahlungen fließen nicht in ihn ein.',
                'Was sich ändert, sind die Abonnementeinnahmen, die die Provider-Subvention des Netzbetreibers zählt; für Verkehr seit dem Stichtag 6. Oktober zahlt sie kein USDC aus und zählt nur für die wöchentlichen Punkte, die der Netzbetreiber vergibt. Die Subvention zählt Einnahmen über die Guthaben, die abgerechneten Verkehr finanzieren. Bisher konnten die Einnahmen eines bezahlten Zeitraums doppelt zählen, voll über sein Guthaben von 600 GiB und noch einmal als Anteil über die monatliche Zuteilung, und ein lange laufendes Abonnement über Google Play zählte nur mit einem Anteil, verteilt über die Monate seit seinem Beginn. Ab dem Release zählen die Einnahmen jedes Zeitraums einmal, über seine Zyklus-Zuteilungen.',
                'Die Subvention zählt also weniger, wo Einnahmen doppelt zählten, etwa im ersten Monat eines neuen Abonnements, und mehr bei lange laufenden Abonnements über Google Play. Ihr Timing folgt dem eigenen Zyklus jedes Netzwerks statt dem 1. des Monats. Eine Zahlung, die während eines laufenden Zyklus gutgeschrieben wird, etwa für ein zweites Abonnement, fügt ihre Einnahmen den folgenden Zyklen hinzu, und der Teil, der sich mit dem laufenden Zyklus überschneidet, wird nicht gezählt.',
                'Nichts, was vor dem Release zugeteilt wurde, ändert sich. Ein Pro-Netzwerk, das die Zuteilung vom 1. November hat, erhält seine erste Zyklus-Zuteilung am 1. Dezember um 00:00 UTC, wenn der Monat dieser Zuteilung endet. Kunden zahlen dasselbe, und du musst nichts tun.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
        notice: {
            title: 'Auszahlung für Epoche 3 verzögert. Die Mittel sind sicher.',
            paragraphs: [
                'Der Auszahlungs-Root von Epoche 3 wurde am 30. Oktober nicht innerhalb seines Fensters festgeschrieben, weil ein Serverschritt im Mainnet-Maßstab eine Zeitüberschreitung hatte. Dieser Schritt ist inzwischen korrigiert. Epoche 1 hatte keine auszahlbare Arbeit, daher wurde ihre Finanzierung nach der Missed-Commit-Regel des Protokolls übertragen.',
                'Die Finanzierung beider Epochen liegt sicher im v1-Abrechnungstresor: 3.482,26 α für Epoche 1 und 4.132,72 α für Epoche 3. Übertragene Finanzierung verfällt nicht.',
                'Am Ende von Epoche 4 (um den 6. November, 18:25 UTC) bringt ein Recovery-Root diese Mittel in den v2-Tresor. Sie werden mit Epoche 5 ausgezahlt, wobei die Mittel von Epoche 3 an die Provider gehen, die die Arbeit von Epoche 3 geleistet haben. Claims werden ab etwa dem 15. November erwartet. Epoche 4 ist nicht betroffen, und du musst nichts tun.',
                'Update, 6. November: Der Recovery-Root wurde in Block 9.449.041 festgeschrieben, und die Mittel erreichen den v2-Tresor nach seiner 48-stündigen Anfechtungsfrist, um den 8. November. Änderungen am v2-Abrechnungsvertrag unterliegen jetzt einer Wartezeit von 72 Stunden in einem öffentlichen Timelock, daher wird die Aufnahme der Mittel in Epoche 5 bis zum 10. November eingeplant. Der Zeitplan oben bleibt unverändert.',
                'Update, 11. November: Die zurückgewonnenen Mittel erreichten den v2-Tresor am 8. November um 18:30 UTC. Ihre Aufnahme in die Auszahlung von Epoche 5 wurde nicht bis zum 10. November, 18:25 UTC, eingeplant, und Änderungen am v2-Abrechnungsvertrag warten 72 Stunden, daher werden sie nicht mit Epoche 5 ausgezahlt. Sie bleiben im v2-Tresor, bis sie der Auszahlung einer späteren Epoche hinzugefügt werden, und diese Mitteilung wird aktualisiert, sobald das eingeplant ist. Die reguläre Auszahlung von Epoche 5 ist nicht betroffen.',
                'Update, 3. Dezember: Die zurückgewonnenen Mittel wurden der Finanzierung von Epoche 8 hinzugefügt (Transaktion 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Die 4.132,72 α von Epoche 3 gehen an die Provider, die die Arbeit von Epoche 3 geleistet haben, nach der eigenen Nutzung von Epoche 3, und die 3.482,26 α von Epoche 1 werden mit der Auszahlung von Epoche 8 gezahlt, nach der Nutzung von Epoche 8.',
            ],
            link: 'Vollständige Mitteilung lesen',
        },
    },

    actions: {
        headline: 'Das Mainnet ist live!',
        title: 'Was Miner tun müssen',
        steps: [
            {
                title: 'Installiere den neuen Miner.',
                detail: 'Seit dem 28. Oktober werden als modern verifizierte Provider in den Stufen „Qualität“ und „Geschwindigkeit“ zuerst ausgewählt, daher wird der alte Miner nachrangig behandelt.',
                link: 'Miner-Leitfaden: Installation',
            },
            {
                title: 'Registriere deine Bittensor-Wallet im neuen Miner.',
                detail: 'Deine Belohnungen sind mit der Wallet verknüpft, die du registrierst.',
                link: 'Miner-Leitfaden: Einrichtung',
            },
            {
                title: 'Settlement v2 zahlt ab Epoche 4 jede Epoche.',
                detail: 'Settlement v2 begann mit Epoche 4, ab etwa dem 30. Oktober, 18:25 UTC, daher gilt die Obergrenze der Version 1 von 1.500 bezahlten Minern pro Epoche nicht mehr. Seine ersten Claims öffneten am 8. November um 19:10 UTC. Die Finanzierung von Epoche 3 ist zurückgewonnen, wie die Mitteilung zu Epoche 3 oben erklärt.',
            },
        ],
        closing: 'Mit aktivem Settlement v2 ist das Subnet darauf ausgelegt, sich selbst zu betreiben und auf Millionen von Minern zu skalieren. Neue Miner können über {link1} ohne jede Bittensor-Erfahrung an Bittensor teilnehmen.',
        closingLinks: [
            'die Apps',
        ],
    },

    epochs: {
        0: 'Bootstrap, kein Auszahlungs-Root',
        1: 'Die erste Auszahlungsepoche',
        2: 'Version 1',
        3: 'Version 1: Der v2-Pool wurde nicht rechtzeitig registriert',
        4: 'Die erste Epoche mit Settlement v2',
        5: 'Der erste Abschluss und die ersten Claims mit Settlement v2',
        6: 'Ihre Nutzung bepreist die erste Nachfrage-Einlage',
        7: 'Die erste Epoche mit bepreisten Nachfrage-Einlagen',
        8: 'Preis null als Überbrückung; ihr Root zahlt auch Epoche 7 aus',
    },

    before: {
        title: 'Vor dem Start',
    },
};
