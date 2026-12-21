---
description: Starte das Mining auf UR in wenigen Schritten. Was ein Miner tut, was du brauchst, ein Schnellstart und wo du jeden Teil des Miner-Leitfadens findest.
---

# Einen Miner betreiben

> **Wenn `provider setup` oder `provider service install` den Hintergrunddienst deines Miners eingerichtet hat, aktualisiere ihn einmal von Hand.** Seit Release 2026.10.22 haben sich diese Miner nicht selbst aktualisiert, weder unter Linux noch unter macOS oder Windows. Das Update-Programm des Miners akzeptierte Versionen in der Form `2026.10.27-1083160450`, Releases sind aber als `2026.10.27+1083160450` gestempelt, sodass sich jedes Release für einen Entwicklungs-Build hielt:
>
> - `provider status` meldet „development build, never updates itself“.
> - `provider update` und die automatischen Updates brechen mit „this is a development build … which never replaces itself with a release“ ab.
> - Die 10-Minuten-Prüfung, die eine neue Version zurückrollt, wenn sie nicht wieder verbunden hochkommt, lief nie.
>
> Die Korrektur steckt im ersten Release nach dem 11. November 2026, und dein Miner kann es nicht selbst installieren. Sobald dieses Release erschienen ist, lade es herunter und entpacke es wie unter [Manueller Download](/docs/miner/install#manual-download), und statt es zu installieren, führe sein Update aus: `./linux/amd64/provider update` mit deinem Ordner aus der Tabelle (mit `sudo` davor bei einem Systemdienst) oder unter Windows `& "$env:TEMP\windows\$Arch\provider.exe" update`. Tippst du nur `provider update`, führst du den Miner aus, den du hast, und der bricht weiterhin ab. Das Update ersetzt den Miner, den dein Dienst betreibt, und startet ihn neu.
>
> Danach sind Updates wieder automatisch: verteilt über etwa 16 Stunden nach jedem Release, mit der 10-Minuten-Verbindungsprüfung, einem Rollback und einer 7-tägigen Sperre für ein Release, das sie nicht besteht. `provider status` zeigt dann, dass Updates automatisch sind oder dass du auf dem neuesten Stand bist.
>
> Wenn du den Miner selbst betreibst, ohne diesen Dienst, bricht `provider update` ebenfalls ab: Installiere das neue Release wie unter [Manueller Download](/docs/miner/install#manual-download) und starte den Miner neu.
>
> **Auch das Docker-Image `bringyour/community-provider` hat sich nicht aktualisiert.** Ein Container aktualisiert sich nie selbst, und das Image wurde von Juli bis zum 22. November 2026 nicht neu gebaut, sodass jeder seiner Tags auf Version 2026.7.2 blieb. Jetzt enthält es das aktuelle Release: Ziehe es neu und erstelle deine Container neu, wie unter [Updates](/docs/miner/updates#docker) beschrieben.
>
> Nicht betroffen: die Apps und Miner, die ein Installer eingerichtet hat und die sich über `urnet-tools` aktualisieren.

Ein UR-Miner teilt deine Internetverbindung als Exit für einen Netzbetreiber. Validatoren prüfen, dass er wirklich Verkehr trägt, und Bittensor SN25 (netuid 25) zahlt für diese Arbeit Belohnungen im α-Token des Subnets, der als $UR auftritt. Die ganze Rolle auf einer Seite, von den Voraussetzungen bis zu den Belohnungen, zeigt [Bittensor SN25 mit UR minen](/miners).

Lieber eine App? Die [Apps von URnetwork](https://ur.io/products) sind eine einfache Alternative, um vom Smartphone oder Computer aus zu minen: Installiere eine von der [Download-Seite auf ur.io](https://ur.io/install), dann mint sie im Hintergrund, mit URnetwork als Betreiber. Dieser Leitfaden behandelt das Miner-Programm, das unter Linux, macOS und Windows läuft und für jeden Betreiber minen kann.

Diese Seite bringt dich von null zu einem laufenden Miner. Der Rest des Miner-Leitfadens geht tiefer, ein Thema pro Seite:

| Seite | Was sie behandelt |
| --- | --- |
| [Installieren](/docs/miner/install) | Die Installer für Linux, macOS und Windows, ein manueller Download und der Build aus dem Quellcode. |
| [Betreiben und überwachen](/docs/miner/run) | Starten und Stoppen, Betrieb im Hintergrund, Logs und die Statusseite, Backups. |
| [Einen Extender betreiben](/docs/miner/extender) | Die Ports, die du für den Extender des Miners öffnest, Firewalls und Portweiterleitung und wie er unter Linux auf Port 443 lauschen darf. |
| [Updates](/docs/miner/updates) | Wie der Miner aktuell bleibt und wie du das steuerst. |
| [Bezahlt werden](/docs/miner/rewards) | Deine Auszahlungs-Wallet festlegen, wie Belohnungen gezählt werden und wie du sie beanspruchst. |
| [Fehlerbehebung](/docs/miner/troubleshooting) | Die häufigen Fehler und was du jeweils tun kannst. |
| [Fortgeschritten](/docs/miner/advanced) | Für jeden Betreiber minen, mehrere Exits auf einem Host, automatische Claims und die Spitzenstufe für große Flotten. |
| [Referenz](/docs/miner/reference) | Alle alltäglichen Befehle, die Dateien, die der Miner anlegt, Umgebungsvariablen und ein Glossar. |

Für die anderen Rollen siehe [Einen Validator betreiben](/docs/validator) und [Netzbetreiber werden](/docs/operator).

## Wie Miner bezahlt werden

Die meisten Miner treten dem **Pool** eines Betreibers bei. Du brauchst keine eigene Bittensor-Registrierung: Du meldest dich beim Betreiber an, dein Miner registriert sich selbst als Gerät, und die Belohnungen des Pools werden an die Bittensor-Wallet gezahlt, die du wählst. Große Flotten können stattdessen ihre eigene Miner-UID beanspruchen; siehe [die Spitzenstufe](/docs/miner/advanced#claim-your-own-miner-uid-head-tier).

```text
your miner (provider)
  │ carries internet traffic for
  ↓
a network operator  ←─  validators
  │ pays its pool       measure it
  ↓ every epoch
your Bittensor coldkey (α, $UR)
```

## Was du brauchst

- **Einen Linux-, macOS- oder Windows-Computer, der online bleibt.** Ein Heim-PC, ein Server oder ein Raspberry Pi 2 oder neuer funktionieren. Unter Windows läuft der Miner, solange du angemeldet bist.
- **Eine stabile öffentliche Internetadresse pro Miner.** Um mehr als einen Exit von einem Host zu betreiben, siehe [Mehrere Exits pro Host](/docs/miner/advanced#several-exits-on-one-host).
- **Offene Ports für den Extender.** Der Miner betreibt auch einen Extender, der einen Anteil an jedem Vertrag verdient, den er trägt. Er braucht eingehenden TCP-Port 443; die UDP-Ports 443 und 4053 werden empfohlen, UDP 53 ist optional. Unter Linux braucht er außerdem die Erlaubnis, auf Port 443 zu lauschen. Siehe [Einen Extender betreiben](/docs/miner/extender).
- **Ein Konto bei einem Netzbetreiber.** Der Miner nutzt den Standardbetreiber `bringyour.com`, sofern du nicht [einen anderen wählst](/docs/miner/run#choose-an-operator). Von deinem Konto bekommst du einen **Auth-Code**, um den Miner anzumelden.
- **Eine Bittensor-Wallet-Adresse (Coldkey)** für deine Belohnungen. Das ist eine ss58-Adresse, die mit `5` beginnt. Du kannst auf einem anderen Gerät für sie signieren; ihr Geheimnis muss nie auf dem Miner liegen.

## Ohne GPU minen

SN25-Mining braucht keine GPU. Ein UR-Miner berechnet nichts für ein Modell: Er trägt Internetverkehr. Der Miner teilt deine Verbindung als Exit für einen Netzbetreiber, Validatoren prüfen, dass er wirklich Verkehr trägt, und das Subnet zahlt für diese Arbeit in seinem α-Token, der als $UR auftritt. Es zählt also eine Verbindung, die online bleibt, nicht Rechenleistung.

**Auf einem Computer.** Ein Computer, der online bleibt, genügt: Ein Heim-PC, ein Server oder ein Raspberry Pi 2 oder neuer funktionieren. Jedes Release enthält den Miner für Linux auf 64- und 32-Bit-Intel, -AMD und -ARM (kein Pi Zero oder Pi 1), für macOS auf Apple Silicon und Intel (der Installer braucht macOS 12 oder neuer) und für Windows auf 64-Bit-Intel oder -AMD und auf ARM64. Jeder Miner braucht außerdem:

- eine stabile öffentliche Internetadresse;
- eingehenden TCP-Port 443 für seinen Extender, dazu werden die UDP-Ports 443 und 4053 empfohlen ([Einen Extender betreiben](/docs/miner/extender));
- ein Konto bei einem Netzbetreiber, von dem du den Auth-Code bekommst, mit dem sich der Miner anmeldet;
- eine Bittensor-Wallet-Adresse (Coldkey) für deine Belohnungen. Du kannst auf einem anderen Gerät für sie signieren; ihr Geheimnis muss nie auf dem Miner liegen.

Der Miner nimmt mit `--max-memory` ein weiches Speicherziel an und wählt eines anhand des Arbeitsspeichers des Computers, wenn du keines festlegst.

**Auf einem Telefon oder Laptop.** Stattdessen kann eine URnetwork-App im Hintergrund minen, mit URnetwork als Betreiber. Installiere eine von [ur.io/install](https://ur.io/install) und schalte das Bereitstellen ein. Du musst kein Programm installieren, keinen Port öffnen und dich nicht selbst bei Bittensor registrieren. Bezahlt wird sie genauso, in SN25-α, an die Wallet, die du in der App unter „Einnahmen“ festlegst.

**So wird bezahlt.** Die meisten Miner treten dem Pool eines Betreibers bei, eine eigene Registrierung brauchst du also nicht: Die Belohnungen des Pools werden an den Coldkey gezahlt, den du wählst. Der Anteil eines Geräts richtet sich nach dem Verkehr, den es abgeschlossen hat, und danach, wie zuverlässig die Validatoren es gemessen haben; bezahlter und kostenloser Verkehr gleicher Größe bringt dieselbe Gutschrift. Für deine Bandbreite gibt es keinen festen Preis. Siehe [Bezahlt werden](/docs/miner/rewards).

## Schnellstart

Das Miner-Programm heißt `provider`. Installiere es, führe `provider setup` aus und prüfe es mit `provider status`.

### 1. Installieren

Der Installer ist der einfachste Weg. Er legt den Miner in deinem Home-Ordner ab, betreibt ihn im Hintergrund und hält ihn automatisch aktuell.

Unter **Linux**:

```bash
curl -fsSL https://raw.githubusercontent.com/urnetwork/connect/main/scripts/Provider_Install_Linux.sh | sh
```

Unter **macOS**:

```bash
curl -fsSL https://raw.githubusercontent.com/urnetwork/connect/main/scripts/Provider_Install_macOS.sh | sh
```

Unter **Windows**, in PowerShell (nicht als Administrator):

```powershell
irm https://raw.githubusercontent.com/urnetwork/connect/main/scripts/Provider_Install_Win32.ps1 | iex
```

Öffne dann ein neues Terminal. Der Installer fragt nach einem Auth-Code aus deinem Betreiberkonto (beim Standardbetreiber aus deinem URnetwork-Konto auf [ur.io](https://ur.io)), registriert dieses Gerät und beginnt mit dem Mining.

Der Installer nennt den Befehl `urnetwork`, nicht `provider`. Wenn du ihn benutzt hast, tippe `urnetwork` überall, wo dieser Leitfaden `provider` sagt, auch in Befehlen, die der Miner zum Kopieren ausgibt.

Um ohne Installer zu installieren, siehe [Manueller Download](/docs/miner/install#manual-download).

### 2. Setup ausführen

```bash
provider setup
```

Es führt dich durch vier Schritte, und du kannst es jederzeit abbrechen und erneut ausführen; die erledigten Schritte bleiben erhalten:

1. **Anmelden.** Füge einen Auth-Code aus deinem Betreiberkonto ein. Die Eingabeaufforderung blendet aus, was du einfügst.
2. **Dieses Gerät registrieren.** Ein neues Gerät bekommt seine eigene Miner-Identität, gespeichert in `~/.urnetwork`.
3. **Auszahlungsadresse.** Die Adresse deines Bittensor-Coldkeys. Setup gibt eine kurze Nachricht aus; signiere sie in deiner Wallet-App (Polkadot.js, Talisman oder btcli) und füge die Signatur ein. Du kannst Enter drücken, um das zu überspringen und [sie später festzulegen](/docs/miner/rewards#set-your-payout-wallet).
4. **Am Laufen halten.** Startet den Miner jetzt im Hintergrund und erneut nach jedem Neustart (unter Windows bei jeder Anmeldung) und hält ihn aktuell.

Wenn du einen Installer benutzt hast, hat er dich bereits angemeldet, dieses Gerät registriert und betreibt den Miner im Hintergrund. Führe `urnetwork setup --no-service` aus, um deine Auszahlungsadresse hinzuzufügen; `--no-service` verhindert, dass Setup neben dem Miner des Installers einen zweiten Hintergrund-Miner hinzufügt.

### 3. Den Zustand prüfen

```bash
provider status
```

Eine Minute nach dem Start des Miners sollten die Zeilen Miner, Signed in, Device und Connected jeweils ein ✓ haben. Der Befehl endet mit 0, wenn alles in Ordnung ist, mit 3, wenn das Gerät eingerichtet werden muss, und mit 4, wenn der Miner nicht läuft oder nicht verbunden ist, sodass auch Skripte ihn prüfen können (`provider status --json` gibt die Details aus).

Wenn etwas nicht stimmt, gibt `status` den nächsten auszuführenden Befehl aus. `provider doctor` sucht nach der Ursache: den Zustandsordner, DNS, die Verbindung, einen Proxy, der TLS inspiziert, und die Uhr. Logs sowie Stoppen und Starten findest du unter [Betreiben und überwachen](/docs/miner/run).

### 4. Deinen Miner sichern

Kopiere den Ordner `~/.urnetwork` an einen privaten Ort. Er enthält die Identität dieses Geräts und deine signierte Wallet-Historie. Wenn du ihn verlierst, lässt sich das Gerät nicht wiederherstellen, auch wenn du dich weiterhin bei deinem Konto anmelden kannst. Siehe [Deinen Miner sichern](/docs/miner/run#back-up-your-miner).

Das war's. Belohnungen werden pro Settlement-Epoche gezählt, im Mainnet etwa eine Woche, und nach dem Ende der Epoche beansprucht: siehe [Bezahlt werden](/docs/miner/rewards). Wenn etwas nicht funktioniert hat, siehe [Fehlerbehebung](/docs/miner/troubleshooting).

### Schritt für Schritt

`provider setup` führt diese Befehle für dich aus. Um es von Hand zu erledigen:

```bash
provider login                    # paste the auth code when asked
provider start                    # the first start asks before registering this device
provider wallet challenge '<your coldkey ss58 address>'
provider service install          # in a second terminal, after Ctrl-C in the first
```

`provider wallet challenge` gibt eine zu signierende Nachricht aus; führe dann den `provider wallet set`-Befehl aus, den er ausgibt, mit deiner Signatur. [Bezahlt werden](/docs/miner/rewards#set-your-payout-wallet) erklärt das. `login`, `start` und `network` sind dieselben Befehle wie `auth`, `provide` und `choose_network`.

## Quellen dieses Leitfadens

Dieser Leitfaden folgt der aktuellen [`sn/miner`-Implementierung](https://github.com/urfoundation/sn/tree/main/miner) und ihrem [`cli/miner`-Einstiegspunkt](https://github.com/urfoundation/sn/tree/main/cli/miner). Viele Teile davon werden in Gesprächen [auf unserem Discord](https://discord.gg/urnetwork) verfeinert, wo du auch um Hilfe bitten kannst.
