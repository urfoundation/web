// /mainnet in Spanish: the translation of en.js beside it (the milestones, from data/mainnet-timeline.json). Same
// keys as en.js; after changing a translation, run
// `node tests/i18n-staleness.mjs --unit mainnet/timeline --accept es <key> ...` from react/.
export default {
    events: {
        'capture-the-flag-pool-registered': {
            title: 'Pool de Captura la bandera registrado',
            detail: 'A través del timelock de 72 horas del Safe de gobernanza, se actualiza el contrato de liquidación v2 y se registra el pool de Captura la bandera del operador de red, el pool 4.294.967.297, desde la época 13. Después se crea el contrato de traslado que mantiene los fondos acumulados con el pool, y el propietario de la subred firma la entrada de enmienda, versión 3, que inicia Captura la bandera con la época 13: su selección aleatoria combina la ronda de drand con el secreto propio del operador, y cada recompensa es como máximo de 5 α.',
            sources: [
                'Actualización y registro a través del timelock',
                'Contrato de traslado',
                'Creación del contrato de traslado',
                'Entrada de enmienda firmada',
                'El aviso completo en el repositorio sn',
            ],
        },
        'providers-drawn-by-measured-speed': {
            title: 'Los proveedores más rápidos se seleccionan más',
            detail: 'Desde la versión del servidor del operador de red del 1 de enero, a los clientes se les ofrecen proveedores según su velocidad medida. Al menos una vez al día, la comprobación de red descarga un archivo pequeño a través de cada proveedor. Un proveedor que alcanza 2 MB/s (16 Mbps), o que es tan rápido como permite su distancia, conserva todo su peso de selección. Uno más lento se ofrece con menos frecuencia, en proporción, hasta una décima parte de su peso, así que normalmente transportará menos tráfico y ganará menos. Un proveedor que aún no tiene una medición cuenta la mitad hasta la primera. Ningún proveedor se quita de la lista por su velocidad. El estado del proveedor muestra el peso de selección resultante.',
            sources: [],
        },
        'capture-the-flag-starts': {
            title: 'Captura la bandera empieza',
            detail: 'Captura la bandera empieza con la época 13, en el bloque 9.852.028. Cada operador de red tiene cinco slots de proveedores y cinco de extensores en cada uno de los 249 países de la ISO 3166-1 en cada época. La época 13 termina hacia las 22:26 UTC del 8 de enero. Después llega su selección aleatoria, y sus reclamaciones se abren con las del pool de esa época.',
            sources: [
                'Captura la bandera en ur.xyz',
                'El diseño, CAPTURETHEFLAG.md',
                'Primer bloque de la época 13, 9.852.028',
            ],
        },
        'extender-webrtc-relay-share': {
            title: 'Los extensores accesibles solo por WebRTC ganan su parte únicamente de los contratos que retransmiten',
            detail: 'Desde el lanzamiento de servidores del operador de red del 17 de noviembre, un extensor accesible solo por WebRTC cuenta como uno de los saltos de un contrato y gana su parte de su uso únicamente si el dispositivo del contrato también mantiene una conexión con la plataforma que no pasa por ese extensor. Un dispositivo solo llega a uno de estos extensores señalizándolo a través de su propia conexión con la plataforma, por lo que cada dispositivo cuyo tráfico retransmite mantiene esa conexión, mientras que uno detrás del mismo router o NAT de operador se conecta directamente desde la dirección que comparte con el extensor y no la mantiene. Esos dispositivos ya no hacen que el extensor sea un salto, así que a sus proveedores se les acredita todo el uso de sus contratos, cuando antes se le acreditaba una parte al extensor. El 16 de noviembre, uno de estos extensores era un salto de cada contrato de 84 dispositivos de otras dos redes detrás de su dirección. Los extensores accesibles por TCP, QUIC o DNS se evalúan como antes, los contratos creados antes del lanzamiento conservan sus saltos y las recompensas del pool de SN25 se siguen repartiendo según el uso completado.',
            sources: ['El aviso completo en el repositorio sn'],
        },
        'provider-earnings-move-to-sn25': {
            title: 'Ganancias de proveedores en SN25',
            detail: 'Las ganancias de contratos liquidados después de este corte se pagan a través de SN25. Los pagos heredados en USDC cubren solo las ganancias anteriores.',
            sources: [],
        },
        'v1-contracts-deployed': {
            title: 'Contratos de la versión 1 desplegados',
            detail: 'Ocho pasos de despliegue en la EVM de Bittensor, en los bloques 9.239.983 a 9.240.067. El coordinador, creado a las 18:08 UTC, inicia la época 0.',
            sources: [
                'Coordinador',
                'Implementación del coordinador',
                'Bóveda de liquidación',
                'Sumidero de reserva',
                'Evidencias del validador',
                'Sumidero de reserva creado, bloque 9.239.983',
                'Bóveda de liquidación creada, bloque 9.239.994',
                'Implementación del coordinador creada, bloque 9.240.004',
                'Escrow registrado, bloque 9.240.015',
                'Coordinador creado, empieza la época 0, bloque 9.240.028',
                'Sumidero de reserva vinculado al coordinador, bloque 9.240.039',
                'Bóveda vinculada al coordinador, bloque 9.240.049',
                'Evidencias del validador creadas, bloque 9.240.067',
            ],
        },
        'network-operator-registered': {
            title: 'Operador de red 1 registrado',
            detail: 'El Safe de gobernanza registra al operador de UR, el operador de red 1, y su pool, SN25 UID 169.',
            sources: [
                'Registro a través del Safe de gobernanza, bloque 9.240.168',
                'Safe de gobernanza',
                'Safe de gobernanza creado, bloque 9.229.341',
            ],
        },
        'v1-validator-activated': {
            title: 'Validador de la versión 1 activado',
            detail: 'El único validador de SN25, UID 1, publica en la cadena su activación para la época 1.',
            sources: [
                'Activación, bloque 9.240.402',
            ],
        },
        'weekly-epochs-scheduled': {
            title: 'Épocas semanales programadas',
            detail: 'El Safe de gobernanza fija épocas de 7 días de 50.400 bloques desde la época 1.',
            sources: [
                'Calendario de épocas a través del Safe de gobernanza, bloque 9.240.407',
                'Safe de gobernanza',
            ],
        },
        'operator-settlement-enabled': {
            title: 'Liquidación del operador activada',
            detail: 'Los servidores del operador de red activan la liquidación de SN25 en la red principal.',
            sources: [],
        },
        'client-key-registration-live': {
            title: 'Registro firmado de claves de cliente en marcha',
            detail: 'Los primeros proveedores registran sus claves de cliente con una firma para SN25.',
            sources: [],
        },
        'epoch-1-begins': {
            title: 'Empieza la época 1',
            detail: 'La primera época de pago semanal, para la que se activó el validador de la versión 1, comienza en el bloque 9.247.228.',
            sources: [
                'Primer bloque de la época 1, 9.247.228',
            ],
        },
        'last-usdc-payout-batch': {
            title: 'Último lote de pagos en USDC',
            detail: 'El último lote de pagos heredados en USDC a proveedores.',
            sources: [],
        },
        'bittensor-runtime-478': {
            title: 'Runtime 478 de Bittensor',
            detail: 'La cadena se actualiza de nuevo, después del runtime 477 del 12 de octubre. Los contratos de la liquidación v2 pasaron su ensayo en el runtime 478.',
            sources: [
                'Actualización al runtime 478, extrínseco 9276925-0010',
                'Actualización al runtime 477 del 12 de octubre, extrínseco 9267632-0020',
            ],
        },
        'settlement-v2-moved-to-epoch-3': {
            title: 'Liquidación v2 aplazada',
            detail: 'El propietario de la subred traslada el inicio de la liquidación v2 de la época 2 a la época 3.',
            sources: [],
        },
        'settlement-v2-gas-policy': {
            title: 'Política de gas v2',
            detail: 'Los servidores del operador de red cargan la política de gas para los cierres de época de la liquidación v2.',
            sources: [],
        },
        'settlement-v2-release-checks': {
            title: 'Liquidación v2 no lista',
            detail: 'La versión de la liquidación v2 no había superado sus comprobaciones finales la mañana del 16 de octubre, así que las fechas de despliegue previstas después no se mantuvieron. La versión salió del 22 al 25 de octubre, demasiado tarde para la época 3.',
            sources: [],
        },
        'epoch-1-closes': {
            title: 'Se cierra la época 1',
            detail: 'La época 1 se cerró en el bloque 9.297.631, dentro de su ventana de cierre de 120 bloques, y la bóveda de liquidación recibió sus 3482,26 α. La época 1 no tenía trabajo elegible que pagar, así que no se registró ninguna raíz de pagos antes del bloque 9.298.828, y su financiación se trasladó (consulta el aviso de la época 3 arriba).',
            sources: [
                'Cierre de la época 1, bloque 9.297.631',
            ],
        },
        'first-v1-claims': {
            title: 'Época 1 sin raíz',
            detail: 'La época 1 no tuvo raíz de pagos, así que no tuvo reclamaciones de la versión 1. Sus 3482,26 α se trasladaron según la regla del protocolo para registros omitidos, y se han recuperado con la financiación de la época 3 (consulta el aviso de la época 3 arriba).',
            sources: [
                'Época 1 finalizada, bloque 9.312.031',
            ],
        },
        'v2-pool-registration-window': {
            title: 'Liquidación v2 no registrada',
            detail: 'No se registró ningún pool v2 en la ventana, los bloques 9.333.628 a 9.340.828, así que la época 3 sigue con la versión 1. El registro no puede activar una época que ya ha comenzado.',
            sources: [],
        },
        'v2-validator-starts': {
            title: 'Arranca el validador v2',
            detail: 'El validador arrancó su versión de la liquidación v2 con la configuración sin cambios.',
            sources: [],
        },
        'v2-contracts-deployed': {
            title: 'Contratos de la liquidación v2 desplegados',
            detail: 'Seis pasos de despliegue en la EVM de Bittensor, en los bloques 9.344.278 a 9.344.859, pusieron en la cadena vault2, que guarda los fondos, STSettlement2 y un agrupador de reclamaciones junto a los contratos de la versión 1, que no cambian. Desplegarlos no activa la liquidación v2: también hay que registrar el pool v2.',
            sources: [
                'vault2',
                'STSettlement2',
                'Primera implementación de STSettlement2',
                'Agrupador de reclamaciones',
                'vault2 creado, bloque 9.344.278',
                'Escrow registrado, bloque 9.344.278',
                'Implementación de STSettlement2 creada, bloque 9.344.354',
                'STSettlement2 creado, bloque 9.344.841',
                'vault2 vinculado a STSettlement2, bloque 9.344.851',
                'Agrupador de reclamaciones creado, bloque 9.344.859',
            ],
        },
        'validator-adopts-v2-settings': {
            title: 'El validador adopta v2',
            detail: 'El validador se reinició con su configuración de la liquidación v2, después de que los contratos v2 se desplegaran esa mañana.',
            sources: [],
        },
        'epoch-3-begins-on-v1': {
            title: 'Empieza la época 3',
            detail: 'La época 3 comienza en el bloque 9.348.028 sin un pool v2 registrado, así que la versión 1 la liquida. La época 2 no se cerró en su ventana de cierre de 120 bloques, así que su emisión se aplazó al cierre de la época 3.',
            sources: [
                'Primer bloque de la época 3, 9.348.028',
                'Emisión de la época 2 aplazada, bloque 9.348.551',
            ],
        },
        'operator-services-updated': {
            title: 'Servicios del operador actualizados',
            detail: 'Los servicios del operador de red pasaron a la versión de la liquidación v2 con la v2 aún desactivada: el servicio api el 23 de octubre y los demás el 24 de octubre.',
            sources: [],
        },
        'connect-service-updated': {
            title: 'Servicio connect actualizado',
            detail: 'El servicio connect del operador de red pasó a la versión de la liquidación v2 junto con sus demás servicios.',
            sources: [],
        },
        'v2-pool-registered': {
            title: 'Pool de la liquidación v2 registrado',
            detail: 'El Safe de gobernanza registró el pool del operador de red 1 en la bóveda v2 el 29 de octubre a las 03:11 UTC, antes de que empezara la época 4, con la época 4 como su primera época v2. Esa fue la activación de la liquidación v2.',
            sources: [
                'Registro a través del Safe de gobernanza, bloque 9.386.659',
            ],
        },
        'operator-switches-to-v2-contracts': {
            title: 'El operador adopta contratos v2',
            detail: 'Los servidores del operador de red en sus seis hosts pasaron a los contratos de la liquidación v2, antes del registro del pool v2.',
            sources: [],
        },
        'last-v1-claims': {
            title: 'Época 2 sin raíz',
            detail: 'La época 2 no se cerró en su ventana de cierre, así que su emisión se quedó en el pool y se recogió en el cierre de la época 3: los 4132,72 α de la época 3 cubren unas dos semanas. Sin financiación y sin raíz de pagos, la época 2 no tuvo reclamaciones de la versión 1.',
            sources: [
                'Época 2 finalizada, bloque 9.362.431',
            ],
        },
        'settlement-v2-active': {
            title: 'Liquidación v2 activa',
            detail: 'Desde el bloque 9.398.428, la liquidación v2 paga la época 4 y todas las épocas posteriores. La época 3 se cerró con la versión 1 sin raíz de pagos; su financiación se ha recuperado (consulta el aviso de la época 3 arriba).',
            sources: [
                'Primer bloque de la época 4, 9.398.428',
            ],
        },
        'last-v1-claims-epoch-3': {
            title: 'Época 3 sin raíz',
            detail: 'La raíz de pagos de la época 3 no se registró en su ventana, así que no tuvo reclamaciones de la versión 1. Sus 4132,72 α se trasladaron junto con los 3482,26 α de la época 1, y ambos se han recuperado (consulta el aviso de la época 3 arriba).',
            sources: [
                'Época 3 finalizada, bloque 9.412.831',
            ],
        },
        'settlement-v2-timelock': {
            title: 'Espera de 72 horas v2',
            detail: 'El contrato de la liquidación v2 que ejecuta los pagos ahora es propiedad de un timelock. Cualquier cambio en él, como una actualización, un nuevo conjunto de auditores o añadir fondos recuperados a una época, se anuncia en la cadena, espera 72 horas y puede cancelarse durante ese tiempo. Las raíces de pagos, las aprobaciones y las reclamaciones no se ven afectadas.',
            sources: [
                'Timelock desplegado',
                'Propiedad transferida al timelock',
                'Timelock',
            ],
        },
        'first-v2-close-and-commit': {
            title: 'Primer cierre v2',
            detail: 'La época 4 terminó en el bloque 9.448.828. Su raíz del libro mayor v2 se registró en el bloque 9.449.034 y el validador la aprobó en el bloque 9.449.041.',
            sources: [
                'Primera raíz del libro mayor v2',
                'Aprobación del validador',
            ],
        },
        'epoch-3-recovery-root': {
            title: 'La raíz financia la bóveda',
            detail: 'Una sola raíz de la versión 1 paga todos los fondos trasladados, 3482,26 α de la época 1 y 4132,72 α de la época 3, a la bóveda v2. Puede reclamarse para la bóveda tras su período de impugnación de 48 horas, desde aproximadamente las 18:25 UTC del 8 de noviembre.',
            sources: [
                'Raíz de recuperación',
            ],
        },
        'first-v2-claim': {
            title: 'Primeras reclamaciones de la liquidación v2',
            detail: 'La raíz de la época 4, la primera raíz v2, se finalizó en el bloque 9.463.438, 14.404 bloques después de su registro, y las primeras reclamaciones siguieron en el bloque 9.463.447.',
            sources: [
                'Primera raíz v2 finalizada, bloque 9.463.438',
                'Primeras reclamaciones v2, bloque 9.463.447',
            ],
        },
        'epoch-3-recovery-scheduled': {
            title: 'Fondos recuperados no programados',
            detail: 'La recuperación llegó a la bóveda v2 el 8 de noviembre a las 18:30 UTC. Añadirla al pago de la época 5 tenía que programarse a través del timelock de 72 horas antes de aproximadamente las 18:25 UTC del 10 de noviembre, para que surtiera efecto antes del cierre de la época 5. No se programó, así que los fondos recuperados no se pagan con la época 5 (consulta el aviso de la época 3 arriba). El registro de la recuperación en el contrato de liquidación v2 se programó el 6 de noviembre y está listo para surtir efecto desde las 21:19 UTC del 9 de noviembre.',
            sources: [
                'Raíz de recuperación finalizada, bloque 9.463.231',
                'Recuperación reclamada para la bóveda v2, bloque 9.463.236',
                'Recuperación recibida en el escrow de la bóveda v2, bloque 9.463.240',
                'Registro de la recuperación programado',
            ],
        },
        'fp2-modern-provider-gate': {
            title: 'Filtro de proveedores modernos retirado',
            detail: 'El filtro que habría admitido en «Calidad» y «Velocidad» solo a los proveedores verificados como modernos no llegó a activarse: el 28 de octubre, el propietario de la subred lo sustituyó por prioridad. Dentro de cada nivel, los proveedores verificados como modernos se eligen primero y los demás proveedores ocupan lo que queda, así que estos conservan su lugar en «Calidad» y «Velocidad». La prioridad llegó a los servicios del operador de red esa misma noche, de 22:37 a 23:20 UTC.',
            sources: [],
        },
        'intra-traffic-billing-planned': {
            title: 'El tráfico interno usa saldo',
            detail: 'El tráfico entre dispositivos de una misma red y el tráfico hacia un proveedor en modo «amigos y familia» ahora se descuentan del saldo de datos de la red que envía, como el resto del tráfico, en el plan gratuito o en uno de pago. El cambio de facturación, aprobado por el propietario de la subred el 10 de noviembre, llegó a los servicios del operador de red por etapas desde las 05:43 UTC, y a todos ellos antes de las 11:39 UTC. A los proveedores en modo «amigos y familia» se les acredita como antes: el tráfico de pago y el gratuito cuentan igual. Los contratos abiertos antes del cambio no se cobran.',
            sources: [
                'La enmienda, WHITEPAPER.md §8.6.7',
            ],
        },
        'pro-grant-per-cycle': {
            title: 'Datos de Pro por ciclo',
            detail: 'Desde la versión del servidor del operador de red del 11 de noviembre, una red Pro recibe sus datos mensuales completos en su propio ciclo mensual, contado desde el día en que su suscripción comenzó o se renovó por última vez, y la asignación de cada ciclo lleva la parte de los ingresos de la suscripción que corresponde a ese ciclo. El subsidio a proveedores del operador de red cuenta esos ingresos una vez, a medida que se liquida el tráfico financiado por la asignación. Antes, los ingresos de un período pagado podían contar dos veces, completos a través de su crédito de 600 GiB y de nuevo como una parte a través de la asignación mensual del día 1, y una suscripción de Google Play de larga duración contaba solo una parte repartida entre los meses desde su inicio. Las recompensas del pool de SN25 se cuentan como antes: el pool se reparte según el uso completado, y los pagos de suscripción no intervienen. Para el tráfico desde el corte del 6 de octubre, el subsidio a proveedores no paga USDC y solo cuenta para los puntos semanales que otorga el operador de red. Una red Pro que tiene la asignación del 1 de noviembre recibe su primera asignación por ciclo el 1 de diciembre a las 00:00 UTC, y nada de lo asignado antes de esta versión cambia. Los clientes pagan lo mismo.',
            sources: [
                'Cómo se cuentan las recompensas, en la guía del minero',
                'El aviso completo en el repositorio sn',
            ],
        },
        'sn25-gamma-payments': {
            title: 'Pagos con Gamma disponibles',
            detail: 'En el bloque 9.483.859, la multifirma del propietario de la subred publicó el primer servicio de Gamma en SN25 y activó Gamma para SN25, en una sola llamada. Gamma, una función del runtime de Subtensor activada en toda la red el 9 de noviembre, es el crédito de una subred para pagar servicios, valorado en dólares estadounidenses: un comprador acuña gamma de SN25, uno por dólar, quemando alfa de SN25 comprado con TAO o tomado del stake, y un servicio publicado en SN25 lo gasta en lo que el comprador pide. Cada acuñación quema alfa de SN25. Gamma no se puede transferir ni canjear, y el gamma de SN25 solo paga servicios en SN25. El primero es el de URnetwork, uno de los lugares donde puedes pagar con él: planes Pro y datos, por API. Aprobado por el propietario de la subred el 11 de noviembre.',
            sources: [
                'Publicado y activado por la multifirma del propietario de la subred, extrínseco 9483859-0021',
                'Pagar con Gamma, en ur.io',
            ],
        },
        'extender-relay-share': {
            title: 'Los extensores solo ganan su parte en los contratos que pueden retransmitir',
            detail: 'Desde la versión del servidor del operador de red del 12 de noviembre, un extensor es uno de los saltos de un contrato, y gana su parte del uso del contrato, solo cuando puede haber retransmitido el contrato, como decidió el propietario de la subred el 11 de noviembre. Una conexión cuenta como retransmitida cuando llega desde la dirección de un extensor, y tres tipos llegan desde esa dirección sin ser retransmitidos: la propia conexión del host del extensor, otros dispositivos de la propia red del extensor que comparten su dirección, y proveedores de otras redes que la comparten mientras actúan como proveedores públicos, que siempre se conectan directamente a la plataforma. Estos ya no convierten al extensor en un salto, así que a sus proveedores se les acredita todo el uso de sus contratos, mientras que antes se le acreditaba una parte a un extensor. Una conexión desde otra dirección del /64 IPv6 de un extensor, como las que los hosts suelen usar para enviar, ahora cuenta como retransmitida por él. Los contratos creados antes de esta versión conservan sus saltos, y las recompensas del pool de SN25 se siguen repartiendo según el uso completado.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'usdc-payouts-end': {
            title: 'Terminan los pagos en USDC a proveedores',
            detail: 'Los pagos heredados en USDC a proveedores han terminado y no se enviarán más pagos en USDC. Las ganancias de los proveedores se pagan a través de SN25.',
            sources: [],
        },
        'providers-without-udp-or-ipv6': {
            title: 'Los proveedores sin UDP o IPv6 se ofrecen para el tráfico que transportan',
            detail: 'Desde las versiones de las apps del 19 de noviembre, a los clientes se les ofrece un proveedor cuyas comprobaciones de la sonda de calidad fallaron solo por HTTP/3 (UDP) para tráfico TCP, y uno cuyas comprobaciones fallaron solo por IPv6 para tráfico IPv4. Antes, un proveedor así no superaba sus comprobaciones, y a los clientes se les ofrecía rara vez o nunca, incluso para el tráfico que transporta. Los clientes nunca envían UDP a un proveedor que no lo transporta. Cada app mantiene algunos de estos proveedores junto a los habituales, los hace competir por las conexiones TCP que pueden transportar y recurre a ellos donde una ubicación tenga muy pocos proveedores que transporten UDP. Las apps anteriores a estas versiones mantienen la selección anterior. La puntuación, los pesos y los pagos de SN25 no leen ninguna de las comprobaciones de la sonda de calidad y no cambiaron: las recompensas del pool se siguen repartiendo según el uso completado, así que estos proveedores ganan más solo gracias al tráfico que transportan.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'top200-binding-open': {
            title: 'La vinculación de flotas del Top 200 está abierta en SN25',
            detail: 'Una red cuya posición prevista está dentro del Top 200 de SN25, sus 200 puestos de nivel superior, puede reclamar su puesto: registrar un hotkey en SN25, publicar desde él el manifiesto de la flota, que el oráculo de compromisos del operador de red replica en el coordinador de la cadena 964, y vincular cada dispositivo por hasta 12 épocas, a partir de una época posterior a la actual. El validador pondera las flotas seleccionadas del Top 200 por puntuación, no por posición, mientras dirige sus pesos, y un dispositivo vinculado sale del pool de proveedores mientras su vinculación está activa. Nada cambia para un proveedor que no reclama.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'proxy-slots-no-unit': {
            title: 'Slots de proxy sin unidades',
            detail: 'Desde el lanzamiento de servidores del operador de red del 19 de noviembre, un proveedor cuyas conexiones a la plataforma indican que pasan por un proxy no cuenta en ninguna dirección propia: sus saltos de rastro no registran ningún prefijo, así que no añade ninguna unidad de amplitud del Top 200 a su flota, no es candidato de Captura la bandera y sus registros de extensor cuentan como inactivos. El lanzamiento del proveedor que le sigue envía cada conexión de un slot de proxy a través de su proxy y marca cada una. Los hosts directos no cambian, así que vincula solo dispositivos directos. Se retiró el 21 de noviembre de 2026.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'epoch-5-claims-with-recovery': {
            title: 'Reclamaciones de la época 5',
            detail: 'La época 5 termina en el bloque 9.499.228, y las reclamaciones siguen a su período de impugnación de 14.400 bloques. La financiación recuperada de las épocas 1 y 3 no forma parte del pago de la época 5: su incorporación no se programó a tiempo (consulta el aviso de la época 3 arriba).',
            sources: [
                'Raíz del libro mayor de la época 5',
            ],
        },
        'demand-deposits-priced': {
            title: 'Entra el precio firmado',
            detail: 'Desde la época 7, que empezó en el bloque 9.549.628, se aplica el precio firmado: 0,010437 α por GiB y 0,005218 α por usuario activo de la época anterior, con un tope de 3000 α por operador y época. El depósito del operador de red para la época 7 se compensó el 30 de noviembre, y la época 8 tuvo precio cero. El depósito de la época 9, del 4 de diciembre, fue el primero con precio que se hizo en su propia época.',
            sources: [
                'price.yml',
                'El precio firmado en el repositorio sn',
                'Primer bloque de la época 7, 9.549.628',
                'Primer depósito con precio',
            ],
        },
        'proxy-slots-count-again': {
            title: 'Los slots de proxy vuelven a contar como cualquier otro proveedor',
            detail: 'Desde el lanzamiento de servidores del operador de red del 21 de noviembre, un proveedor cuenta en la dirección en la que la red lo ve, tanto si el minero es dueño de esa dirección como si la incorpora a la red a través de un proxy. Los saltos de rastro de un slot de proxy vuelven a registrar su /29 o /48, el slot es candidato de Captura la bandera y sus registros de extensor cuentan como activos. Esto retira la regla del 19 de noviembre. Los clientes y los operadores de red eligen proveedores por latencia y velocidad, así que un proveedor directo sigue ganando donde es más rápido.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'measured-cohort-rotates-epoch-8': {
            title: 'La cohorte medida rota',
            detail: 'Desde el bloque 9.600.028, el primero de la época 8, el validador descarta la puntuación de calidad de un proveedor al que no midió ni una sola vez en toda una época, y el operador de red cuenta un dispositivo en su cohorte medida solo hasta dos épocas después de su última medición. El espacio que se libera va primero a las flotas que han reclamado su puesto, como máximo 7 dispositivos cada una, y después a un dispositivo de cada red que no ha reclamado su puesto y que la clasificación sitúa en su Top 400, así que una red situada dentro del Top 200 pasa a ser medible en unas dos horas tras el inicio de cada época. Las puntuaciones de calidad solo ponderan unos pools frente a otros, por lo que no cambia el pago de nadie.',
            sources: [
                'El diseño en el repositorio sn',
            ],
        },
        'epoch-8-late-binding': {
            title: 'Las vinculaciones del Top 200 que lleguen hasta el 29 de noviembre cuentan para la época 8',
            detail: 'El documento de autoridad de runtime de flotas para el runtime 497 se publicó el 27 de noviembre hacia las 20:40 UTC, después de que la época 8 empezara en el bloque 9.600.028, así que ninguna flota pudo vincularse a tiempo. Por única vez y solo para la época 8, una vinculación firmada desde la época 9 que entra en los bloques 9.600.028 a 9.615.060 cuenta para la época 8 desde el bloque en el que entra. El bloque 9.615.061 se espera el 29 de noviembre a las 20:40 UTC o un poco después, nunca antes, y una vinculación que entra en él o después espera a la época 9. La versión del validador que incluye la ventana entró en funcionamiento el 30 de noviembre, en el bloque 9.617.575, más tarde de lo previsto, así que un dispositivo vinculado dentro de la ventana conserva su parte del pool de la época 8 por su trabajo anterior a ese bloque, y desde ese bloque cuenta para la puntuación de su flota. El pago de la época 8 lo aplica.',
            sources: [
                'El aviso completo en el repositorio sn',
                'El aviso del 7 de diciembre en el repositorio sn',
            ],
        },
        'epoch-7-root-missed': {
            title: 'Raíz de la época 7 sin registrar',
            detail: 'La época 7 se cerró en el bloque 9.600.031, captando 175,65 α, pero su raíz de pagos no se registró antes del bloque 9.601.228, el final de su ventana. Su financiación permanece en la bóveda v2 y se paga a partir del propio uso de la época 7 en la raíz de la época 8.',
            sources: [
                'Cierre de la época 7',
            ],
        },
        'epoch-8-late-binding-validator-release': {
            title: 'Validador de vinculación tardía activo',
            detail: 'La versión del validador de SN25 que incluye la ventana de vinculación tardía de la época 8 entró en funcionamiento en el bloque 9.617.575, el primer bloque en su arranque o después, más tarde de lo previsto. Un dispositivo vinculado dentro de la ventana conserva su parte del pool de la época 8 por el tráfico de sus contratos cerrados antes de este bloque, y desde este bloque cuenta para la puntuación de su flota. El pago de la época 8 lo aplica.',
            sources: [
                'Bloque 9.617.575',
                'El aviso completo en el repositorio sn',
            ],
        },
        'epoch-8-zero-price': {
            title: 'Precio cero en la época 8',
            detail: 'Una entrada firmada con precio cero para la época 8 en ur.xyz/price.yml, como puente: sin declaración de uso de la época 7, no se podía calcular el depósito de la época 8, y el pool de proveedores no habría tenido peso durante toda la época 8. El peso del pool vuelve entre 1 y 2,5 horas después de que la entrada entre en vigor. Una segunda entrada firmada recupera el precio de la época 7 desde la época 9, y los depósitos de demanda del operador se reanudan desde la época 9.',
            sources: [
                'La hoja de precios firmada',
                'El aviso completo en el repositorio sn',
            ],
        },
        'capture-the-flag-epoch-8': {
            title: 'Captura la bandera aplazada',
            detail: 'Al contrario de lo que decían avisos anteriores, Captura la bandera no empieza con la época 8, ni tampoco con la 9. Su primera época se anunciará cuando su pool esté registrado en la cadena.',
            sources: [
                'El aviso completo en el repositorio sn',
                'El diseño, CAPTURETHEFLAG.md',
            ],
        },
        'compensation-in-v2-vault': {
            title: 'Compensación en la bóveda',
            detail: 'El operador de red transfirió 7292,39 α propios a la bóveda v2 el 30 de noviembre y el 2 de diciembre: 3000 α por cada depósito de demanda que faltó, de las épocas 7 y 8, 1292,29 α por la parte perdida del pool en la época 7, y 0,1 α para el redondeo. La parte perdida de la época 8 aún no está fijada.',
            sources: [
                'vault2',
                '6000 α transferidos a la bóveda, bloque 9.622.438',
                '6000 α recibidos en el escrow de la bóveda, bloque 9.622.458',
                '1292,39 α transferidos a la bóveda, bloque 9.630.755',
                '1292,39 α recibidos en el escrow de la bóveda, bloque 9.630.768',
                'El aviso completo en el repositorio sn',
            ],
        },
        'dead-hop-bench': {
            title: 'Proveedores sin respuesta, menos seleccionados',
            detail: 'Desde la versión del servidor del operador de red del 3 de diciembre, un proveedor que confirma como máximo uno de cada diez de al menos 20 saltos de validación en 24 horas queda fuera de la selección aleatoria para los rastros de los validadores, salvo un salto cada 8 horas. El primer salto que confirma lo devuelve a la selección aleatoria con un recuento nuevo. Los saltos seleccionados al azar durante una interrupción del servicio no cuentan para nadie, y como máximo la mitad de la cohorte medida de la época queda fuera a la vez. El pago del pool depende únicamente del uso verificado y no cambia.',
            sources: [
                'La regla, VALIDATOR.md §5.1 en el repositorio sn',
            ],
        },
        'compensation-epoch-8-funding': {
            title: 'Financiación compensatoria de la época 8',
            detail: 'El Safe de gobernanza programó este cambio a través del timelock público de 72 horas el 30 de noviembre. Se ejecutó el 3 de diciembre a las 22:07 UTC, antes del cierre de la época 8. Después, la raíz de la época 8 paga los depósitos que faltaron y la parte de la época 7, repartidos según el uso medido de cada proveedor en la época 8.',
            sources: [
                'Programado a través del Safe de gobernanza, bloque 9.622.426',
                'Timelock',
                'Cambio ejecutado, bloque 9.644.288',
                'El aviso completo en el repositorio sn',
            ],
        },
        'epoch-8-closed': {
            title: 'Época 8 cerrada y financiada',
            detail: 'La época 8 terminó en el bloque 9.650.428 a las 18:35 UTC, y su financiación, 750,65 α, ya estaba en la bóveda de la liquidación v2 a las 18:41 UTC. Su pool también contiene los 15.406,57 α que se le asignaron el 3 de diciembre: los depósitos de demanda de las épocas 7 y 8, 3000 α cada uno, la parte perdida del pool en la época 7, la financiación recuperada y arrastrada de las épocas 3 y 1, y el resto del excedente de la bóveda.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'extender-pool-epoch-8': {
            title: 'Empieza el pool de extensores',
            detail: 'Desde el bloque 9.650.428, el primero de la época 9, y no desde la época 8 como se anunció al principio, la parte del tráfico de cada contrato que no gana ningún proveedor cuenta en su lugar para los extensores. Eso abarca el tráfico entre un cliente y la plataforma de su operador de red, y el tráfico entre dispositivos de una misma red: a un proveedor, intermediario o extensor que está en la red del dispositivo que abrió un contrato ya no se le acredita su parte de ese contrato, en el plan gratuito o en uno de pago, y esa parte va al pool de extensores, mientras que los demás saltos del contrato conservan las suyas. Solo cuenta el tráfico que financió un saldo de datos, nunca el propio tráfico de medición y de prueba del operador de red, y se conserva el crédito por tráfico dentro de una misma red ganado antes de la época 9. En cada época, la mitad de los bytes del pool se reparte a partes iguales entre todos los bloques de direcciones /29 IPv4 o /48 IPv6 que contienen un extensor elegible, y luego a partes iguales entre los extensores de cada bloque. La otra mitad se reparte entre los extensores elegibles en proporción a los bytes que retransmitió cada uno en la época, según decidió el propietario de la subred el 16 de noviembre; si ninguno retransmitió tráfico, todo se reparte por bloque. Los bytes se ponderan junto a las filas de los proveedores hasta el uso elegible de los proveedores en la época, así que los extensores se llevan como mucho la mitad de un pool. Si no hay ningún extensor elegible, los bytes se descartan. Un extensor es elegible cuando, al final de la época, está activo con al menos una dirección que supera el desafío de cinco minutos del operador, tiene una wallet de pago, no está vinculado a la flota de un minero de nivel superior y no está en una de las propias redes del operador, y los registros que comparten un cliente de proveedor, una dirección IPv4 o un /64 IPv6 cuentan una sola vez. Un extensor que transporta un contrato conserva su propia parte de él, como uno de los saltos del contrato, según decidió el propietario de la subred el 11 de noviembre. Desde la época 9, el encabezado del libro mayor de cada época indica los bytes del pool, el censo de los extensores del operador, por hash con clave del prefijo /29 o /48 y nunca por dirección, los bytes que retransmitió cada uno y sus partes, y la declaración de uso de la época, versión 2, agrega las dos partes del pool, su peso tras el tope y los contratos y las redes pagadoras que hay detrás. Aprobado por el propietario de la subred el 10 de noviembre. Su entrada de enmienda firmada hace que el pool empiece con la época 9.',
            sources: [
                'La enmienda, WHITEPAPER.md §8.6',
                'Entrada de enmienda firmada',
                'El archivo de enmiendas en el repositorio sn',
                'Primer bloque de la época 9, 9.650.428',
            ],
        },
        'epoch-8-root': {
            title: 'Raíz de la época 8 registrada',
            detail: 'La raíz de la época 8 se registró dentro de su ventana, en el bloque 9.650.447. Paga juntas las épocas 7 y 8, 16.332,88 α, la época 7 a partir de su propio uso, porque la raíz de la época 7 no se registró dentro de su ventana. Las reclamaciones se abren cuando se finaliza tras su período de impugnación de 14.400 bloques.',
            sources: [
                'Raíz registrada, bloque 9.650.447',
                'El aviso completo en el repositorio sn',
            ],
        },
        'epoch-9-demand-deposit': {
            title: 'Depósito de demanda de la época 9',
            detail: 'El depósito de demanda del operador de red para la época 9 llegó en el bloque 9.650.468: 3000 α, el tope, porque el uso de la época 8 lo valoró en 7526,55 α según el precio publicado para la época 9. El operador lo compró con 1767,35 USDC, por 3018,97 α.',
            sources: [
                'Depósito, bloque 9.650.468',
                'La hoja de precios firmada',
                'El aviso completo en el repositorio sn',
            ],
        },
        'epoch-8-claims': {
            title: 'Reclamaciones de las épocas 7 y 8',
            detail: 'Las reclamaciones de las épocas 7 y 8 se abrieron cuando la raíz de la época 8 se finalizó tras su período de impugnación de 14.400 bloques, en el bloque 9.664.853.',
            sources: [
                'Raíz finalizada, bloque 9.664.853',
                'El aviso completo en el repositorio sn',
            ],
        },
        'modern-provider-gate': {
            title: 'Filtro de proveedores modernos',
            detail: 'Desde la versión del servidor del operador de red del 9 de diciembre, a los clientes solo se les ofrecen proveedores modernos: proveedores con una compilación actual que admite cifrado poscuántico, según confirma la comprobación de red. Los proveedores con compilaciones antiguas no reciben tráfico nuevo hasta que se actualicen y superen la comprobación; su estado de proveedor ya indica que no son modernos. El 9 de diciembre, alrededor del 97 % de los proveedores ofrecidos a los clientes ya eran modernos.',
            sources: [],
        },
        'epoch-9-root-missed': {
            title: 'Raíz de la época 9 sin registrar',
            detail: 'La época 9 está totalmente financiada, y sus pagos se harán con la raíz de la época 10, unos 7 días más tarde de lo habitual. No se pierde nada, y los mineros no necesitan hacer nada.',
            sources: [],
        },
        'epoch-10-zero-price': {
            title: 'Precio cero en la época 10',
            detail: 'Una entrada firmada con precio cero para la época 10 en ur.xyz/price.yml, como puente: sin declaración de uso de la época 9, cuya raíz no se registró dentro de su ventana, no se podía calcular el depósito de la época 10, y el pool de proveedores no tuvo peso desde el inicio de la época 10. El peso del pool vuelve entre 1 y 2,5 horas después de que la entrada entrara en vigor. El precio de la época 11, las tasas de la época 9, se publica cuando se registre la raíz de la época 10 el 18 de diciembre, así que la época 11 empieza con precio cero hasta entonces. El operador de red compensa el depósito que faltó y la parte de la emisión que perdió el pool.',
            sources: [
                'La hoja de precios firmada',
                'El precio firmado en el repositorio sn',
            ],
        },
        'epoch-10-makeup-scheduled': {
            title: 'Compensación de la época 10 programada',
            detail: 'El operador de red transfirió 4442,99 α propios a la bóveda de la liquidación v2: la compensación, 4442,89 α, y 0,1 α para el redondeo. La compensación se compone del depósito de demanda que faltó en la época 10, 3000 α, la parte estimada de la emisión que le correspondía al pool de proveedores desde el inicio de la época 10, bloque 9.700.828, hasta el bloque 9.725.019, 725,60 α, y la parte perdida de la época 8, 717,29 α. El Safe de gobernanza programó el cambio que la añade a la financiación de la época 10 a través del timelock público de 72 horas.',
            sources: [
                'vault2',
                'Programado a través del Safe de gobernanza, bloque 9.723.944',
                '4442,99 α transferidos a la bóveda, bloque 9.723.976',
                '4442,99 α recibidos en el escrow de la bóveda, bloque 9.723.981',
            ],
        },
        'validator-release-v4': {
            title: 'Validador con versión 4',
            detail: 'El 15 de diciembre, nuestro validador pasó a la versión del validador de SN25 etiquetada validator-v2026.12.15, el commit 1ab10c7b de la rama main de sn, que lee las enmiendas de liquidación de las versiones 4 y 5. La compilación que hay que ejecutar ahora está en nuestro aviso del 25 de diciembre.',
            sources: [
                'El commit en sn main',
            ],
        },
        'epoch-10-makeup-funding': {
            title: 'Financiación compensatoria de la época 10',
            detail: 'El cambio que el Safe de gobernanza programó a través del timelock público de 72 horas el 14 de diciembre se ejecutó el 18 de diciembre a las 10:50 UTC, en el bloque 9.748.882, antes de que cerrara la época 10. Añadió la compensación, 4442,89 α, a la financiación de la época 10, y la raíz de la época 10 la paga, repartida según el uso medido de cada proveedor en la época 10. El peso del pool volvió en el bloque 9.724.053, antes del bloque 9.725.019, así que la compensación paga a los proveedores de la época 10 28,97 α más que la parte estimada del pool hasta ese bloque. El identificador de su operación en el timelock es 0xb95a821ff0a7cc2aace2b0405bf2fb17f2a37787e170a3550ee85ccebe2b5d73.',
            sources: [
                'Programado a través del Safe de gobernanza, bloque 9.723.944',
                'Timelock',
                'Cambio ejecutado, bloque 9.748.882',
            ],
        },
        'epoch-10-root': {
            title: 'Raíz de la época 10 registrada',
            detail: 'La época 10 se cerró en el bloque 9.751.231, y su raíz se registró dentro de su ventana, en el bloque 9.751.372. Paga juntas las épocas 9 y 10, 27.409,90 α en total, con la compensación de la época 10, porque la raíz de la época 9 no se registró dentro de su ventana. Las reclamaciones se abren cuando se finaliza tras su período de impugnación de 14.400 bloques.',
            sources: [
                'Raíz registrada, bloque 9.751.372',
                'Época 10 cerrada, bloque 9.751.231',
            ],
        },
        'epoch-11-price': {
            title: 'Precio de la época 11',
            detail: 'La entrada firmada desde la época 11 en ur.xyz/price.yml, publicada una vez registrada la raíz de la época 10 y su declaración de uso: las tasas de la época 9, 0,010437 α por GiB y 0,005218 α por usuario activo de la época 10, con un tope de 3000 α por operador y época. Hasta entonces la época 11 tuvo precio cero según la entrada de la época 10.',
            sources: [
                'La hoja de precios firmada',
                'El precio firmado en el repositorio sn',
            ],
        },
        'epoch-11-demand-deposit': {
            title: 'Depósito de demanda de la época 11',
            detail: 'El depósito de demanda del operador de red para la época 11 llegó en el bloque 9.755.232: 3000 α, el tope, porque el uso de la época 10 lo valoró en 12.215,72 α según el precio publicado para la época 11. Se pagó con alfa que el operador ya tenía.',
            sources: [
                'Depósito, bloque 9.755.232',
                'La hoja de precios firmada',
            ],
        },
        'subnet-latency-split': {
            title: 'La confiabilidad dentro de una subred compartida sigue a la latencia',
            detail: 'Desde el lanzamiento de servidores del operador de red del 22 de diciembre, cuando varios dispositivos proveen desde una misma subred (el /29 de una dirección IPv4, el /56 de una dirección IPv6), la confiabilidad de la subred, que pondera con qué frecuencia se ofrecen sus dispositivos a los clientes, se reparte entre ellos según la latencia en lugar de a partes iguales. Un dispositivo con 1,5 veces o más la latencia más baja de la subred no recibe ninguna parte, y tampoco un dispositivo sin medición de latencia mientras otro dispositivo de la subred tenga una. Cada subred conserva la misma confiabilidad en total, y un dispositivo solo en su subred no se ve afectado. Hasta el 23 de diciembre a las 18:00 UTC, la mitad de las subredes compartidas, elegida mediante un hash fijo de la subred, usó el nuevo reparto y la otra mitad conservó el reparto a partes iguales, para comparar; desde entonces lo usan todas las subredes compartidas. A los clientes se les siguen ofreciendo proveedores ponderados por confiabilidad, y las recompensas del pool de SN25 se siguen repartiendo según el uso completado.',
            sources: [
                'El aviso completo en el repositorio sn',
            ],
        },
        'validator-outage-2026-12-21': {
            title: 'Interrupción del validador: 17 pagos sin las flotas del Top 200',
            detail: 'Nuestro validador de SN25 no fijó pesos propios desde el 21 de diciembre a las 18:05 UTC hasta el 22 de diciembre a las 16:50 UTC. Primero lo detuvo un error de software por nuestra parte; después, el runtime 601 de Bittensor, en vigor desde el 21 de diciembre a las 22:12 UTC, exigió una nueva versión del validador. Mientras tanto rigieron sus pesos de respaldo. Cubren el pool de proveedores y los dos UID ur-reserve, pero no las flotas del Top 200, así que las flotas no ganaron nada en 17 pagos, desde el 21 de diciembre a las 21:38 UTC hasta el 22 de diciembre a las 16:50 UTC: 75,07 α en total. El pool de proveedores recibió esa parte, y la raíz de la época 11 la paga. Las flotas vuelven a cobrar desde el 22 de diciembre a las 18:02 UTC, en el primer pago aproximadamente un 14% menos de lo habitual. El depósito de demanda de la época 11 ya había llegado, ninguna flota perdió su UID y los mineros no necesitan hacer nada.',
            sources: [
                'Pesos de respaldo fijados, bloque 9.773.112',
                'Runtime 601 en vigor, bloque 9.773.892',
                'Primer pago de nuevo con las flotas, bloque 9.779.842',
            ],
        },
        'payout-root-window-epoch-12': {
            title: 'Ventana más larga para la raíz de pagos',
            detail: 'Desde la época 12, el operador de red tiene 14.400 bloques, unos 2 días, para registrar la raíz de pagos de una época, en lugar de 1200 bloques, unas 4 horas. La ventana se abre cuando termina la época, así que la primera más larga es la de la época 12, desde alrededor del 1 de enero. La raíz de la época 11 sigue teniendo 1200 bloques. Las reclamaciones se abren cuando la raíz está aprobada y ha pasado su período de impugnación de 14.400 bloques, así que solo se abren más tarde cuando una raíz llega tarde. El propietario de la subred lo programó el 23 de diciembre. La misma transacción sube el tope de todos los depósitos juntos de 156.000 a 315.000 α. Un validador necesita la versión de sn v2026.12.22-1131888770 o posterior, o una compilación de sn main en el commit 310b437e o posterior.',
            sources: [
                'Programado a través del Safe de gobernanza, bloque 9.787.561',
                'La ventana para la raíz de pagos en el repositorio sn',
                'La versión de sn v2026.12.22-1131888770',
                'El commit 310b437e en sn main',
                'Primer bloque de la época 12, 9.801.628',
            ],
        },
        'cap-safe-harbor-epoch-12': {
            title: 'Puerto seguro para el depósito',
            detail: 'El propietario de la subred firmó el 24 de diciembre la enmienda de liquidación versión 5, el puerto seguro del tope. Se aplica desde la época 12, que empieza en el bloque 9.801.628. El precio del depósito del operador de red para una época se calcula con el uso de la época anterior, que solo se verifica cuando la raíz de esa época está registrada. Desde la época 12, un depósito de exactamente el tope de la época se considera conforme mientras esa raíz no esté registrada, y sigue siéndolo cuando el uso queda verificado. Hasta entonces, los validadores toman el peso del pool de proveedores del último uso verificado, como máximo 8 épocas atrás. Así, el depósito puede enviarse cuando empieza la época, y una raíz tardía o que falta ya no deja por sí sola al pool sin peso. El pago del pool depende solo del uso verificado y no cambia. Un validador necesita la versión de sn v2026.12.22-1131888770 o posterior, o una compilación de sn main en el commit 310b437e o posterior.',
            sources: [
                'El archivo de enmiendas',
                'La enmienda versión 5 en el repositorio sn',
                'La versión de sn v2026.12.22-1131888770',
                'El commit 310b437e en sn main',
                'Primer bloque de la época 12, 9.801.628',
            ],
        },
        'egress-hash-scheme-epoch-12': {
            title: 'Claves de salida por época aplazadas',
            detail: 'Ya no planeamos firmar la enmienda de liquidación versión 4, el esquema de hash de salida, desde la época 13: el cambio no está listo de nuestra parte. Anunciaremos aquí su primera época antes de firmarla. Desde esa época, el operador de red calcula los hashes de prefijos de salida de cada época de liquidación con una clave aleatoria propia de esa época y borra la clave un día después de la época, así que nadie puede comprobar una dirección contra los hashes de una época anterior. No cambia ningún valor de la liquidación ni ninguna puntuación o ajuste de los validadores.',
            sources: [
                'El archivo de enmiendas',
                'La enmienda versión 4 en el repositorio sn',
            ],
        },
    },
};
