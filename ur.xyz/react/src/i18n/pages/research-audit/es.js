// Spanish copy of the security audit page (/es/research/audit). Keys mirror
// en.js. Cure53's two quotes stay in English on the page; quote1Translation and
// quote2Translation are the translations shown under them.
export default {
    name: "Auditoría de seguridad",
    eyebrow: "Investigación · Auditoría de seguridad",
    metaTitle: "Auditoría de seguridad de Cure53 | UR",
    description: "La auditoría de seguridad independiente de Cure53 sobre la criptografía y los protocolos de URnetwork, noviembre de 2026, con el informe completo en PDF.",
    release: "PARA PUBLICACIÓN INMEDIATA",
    heading: "URnetwork completa su primera auditoría de seguridad independiente con Cure53, que verifica sus fundamentos criptográficos, y corrige todos los hallazgos",
    subtitle: "La revisión de caja blanca realizada por cuatro auditores valida la criptografía central de URnetwork sin ningún fallo de temporización por canal lateral; los nueve problemas de protocolo y de red identificados se han resuelto y Cure53 los ha verificado de nuevo.",
    dateline: "San Francisco, CA - 29 de noviembre de 2026",
    intro: "Bring Your, Inc. (d.b.a. URnetwork), la red de privacidad impulsada por sus miembros, anunció hoy la finalización de su primera auditoría de seguridad independiente, realizada por la empresa de seguridad Cure53, con sede en Berlín.",
    scope: "La intensiva prueba de penetración de caja blanca y auditoría del código fuente abarcó 22 días-auditor a lo largo de dos semanas en noviembre de 2026. Un equipo de cuatro especialistas de Cure53 examinó la arquitectura central de URnetwork, incluidos su protocolo connect, su plano de datos, el cifrado de sesiones y los mecanismos de identidad de los pares.",
    highlight: "El informe final de Cure53 destacó la fortaleza de la ingeniería criptográfica de URnetwork y se centró en la solidez de su diseño de seguridad central:",
    quote1Translation: "«Las primitivas criptográficas subyacentes, los tamaños de clave y la generación de números aleatorios están configurados con acierto. Además, las construcciones propias cumplen sus objetivos de diseño documentados, y las pruebas de canal lateral en las implementaciones criptográficas no revelaron ningún fallo de temporización.»",
    concluding: "En su evaluación final del código, Cure53 señaló además:",
    quote2Translation: "«Es evidente que el equipo interno comprende la selección de algoritmos y el comportamiento previsto de las construcciones.»",
    findings: "En línea con los objetivos de una evaluación adversaria de caja blanca, Cure53 identificó nueve vulnerabilidades explotables en la gestión de conexiones de nivel superior, el filtrado de salida y la gestión de recursos. En estrecha colaboración con Cure53 mediante informes en tiempo real, el equipo de ingeniería de URnetwork resolvió todos los hallazgos, y Cure53 verificó de forma independiente que los nueve problemas se han corregido y ya no existen. Las últimas versiones publicadas incluyen todas las correcciones.",
    colwellQuote: "«Creamos URnetwork para cumplir la promesa de un cifrado cotidiano para todos. Esta auditoría es un paso importante para seguir demostrando nuestra transparencia y fortalecer nuestro proceso de desarrollo.»",
    colwellAttribution: "— Brien Colwell, desarrollador",
    report: "El informe completo de la auditoría de Cure53 está disponible en {link}.",
    aboutHeading: "Acerca de URnetwork",
    aboutBody: "URnetwork es una red de privacidad impulsada por sus miembros. En lugar de enrutar el tráfico a través de servidores VPN centralizados en centros de datos, URnetwork enruta el tráfico de los usuarios a través de los dispositivos de los miembros participantes, lo que ofrece privacidad descentralizada y resiliencia. Más información en {site}.",
    mediaHeading: "Contacto de prensa",
    translationLabel: "Traducción",
};
