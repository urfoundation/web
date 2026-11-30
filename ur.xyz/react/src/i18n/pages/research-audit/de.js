// German copy of the security audit page (/de/research/audit). Keys mirror
// en.js. Cure53's two quotes stay in English on the page; quote1Translation and
// quote2Translation are the translations shown under them.
export default {
    name: "Sicherheitsaudit",
    eyebrow: "Forschung · Sicherheitsaudit",
    metaTitle: "Sicherheitsaudit durch Cure53 | UR",
    description: "Das unabhängige Sicherheitsaudit von Cure53 zur Kryptografie und zu den Protokollen von URnetwork, November 2026, mit dem vollständigen Bericht als PDF.",
    release: "ZUR SOFORTIGEN VERÖFFENTLICHUNG",
    heading: "URnetwork schließt erstes unabhängiges Sicherheitsaudit mit Cure53 ab, bestätigt seine kryptografischen Grundlagen und behebt alle Befunde",
    subtitle: "Das White-Box-Review durch vier Auditoren bestätigt die Kernkryptografie von URnetwork ohne Timing-Schwachstellen über Seitenkanäle; alle neun festgestellten Protokoll- und Netzwerkprobleme wurden behoben und von Cure53 erneut verifiziert.",
    dateline: "San Francisco, CA - 29. November 2026",
    intro: "Bring Your, Inc. (d.b.a. URnetwork), das von seinen Mitgliedern getragene Privatsphäre-Netzwerk, hat heute den Abschluss seines ersten unabhängigen Sicherheitsaudits bekanntgegeben, durchgeführt von der Berliner Sicherheitsfirma Cure53.",
    scope: "Der intensive White-Box-Penetrationstest und das Quellcode-Audit umfassten 22 Auditor-Tage über zwei Wochen im November 2026. Ein Team von vier Cure53-Fachleuten untersuchte die Kernarchitektur von URnetwork, darunter das Connect-Protokoll, die Datenebene, die Sitzungsverschlüsselung und die Mechanismen der Peer-Identität.",
    highlight: "Der Abschlussbericht von Cure53 hob die Stärke der kryptografischen Entwicklung von URnetwork hervor und richtete den Blick auf die Solidität seines zentralen Sicherheitsdesigns:",
    quote1Translation: "„Die zugrunde liegenden kryptografischen Primitive, Schlüssellängen und die Zufallszahlenerzeugung sind klug konfiguriert. Darüber hinaus erfüllen die eigenen Konstruktionen ihre dokumentierten Designziele, und Seitenkanaltests über die kryptografischen Implementierungen hinweg ergaben keine Timing-Schwachstellen.“",
    concluding: "In seiner abschließenden Bewertung der Codebasis stellte Cure53 außerdem fest:",
    quote2Translation: "„Die Auswahl der Algorithmen und das beabsichtigte Verhalten der Konstruktionen werden vom internen Team erkennbar verstanden.“",
    findings: "Entsprechend den Zielen einer gegnerischen White-Box-Prüfung identifizierte Cure53 neun ausnutzbare Schwachstellen in der übergeordneten Verbindungsverwaltung, der Egress-Filterung und dem Umgang mit Ressourcen. In enger Zusammenarbeit mit Cure53 über Live-Reporting hat das Entwicklungsteam von URnetwork jeden Befund behoben, und Cure53 hat unabhängig bestätigt, dass alle neun Probleme behoben sind und nicht mehr bestehen. Die neuesten veröffentlichten Versionen enthalten alle Korrekturen.",
    colwellQuote: "„Wir haben URnetwork gebaut, um das Versprechen alltäglicher Verschlüsselung für alle einzulösen. Dieses Audit ist für uns ein wichtiger Schritt, um weiterhin unsere Transparenz zu zeigen und unseren Entwicklungsprozess zu stärken.“",
    colwellAttribution: "— Brien Colwell, Entwickler",
    report: "Der vollständige Auditbericht von Cure53 ist unter {link} verfügbar.",
    aboutHeading: "Über URnetwork",
    aboutBody: "URnetwork ist ein Privatsphäre-Netzwerk, das von seinen Mitgliedern getragen wird. Statt den Datenverkehr über zentrale VPN-Server in Rechenzentren zu leiten, leitet URnetwork den Verkehr der Nutzer über die Geräte teilnehmender Mitglieder und bietet so dezentrale Privatsphäre und Ausfallsicherheit. Mehr erfahren unter {site}.",
    mediaHeading: "Pressekontakt",
    translationLabel: "Übersetzung",
};
