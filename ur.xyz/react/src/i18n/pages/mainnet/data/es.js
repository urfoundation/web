// /mainnet in Spanish: the translation of en.js beside it (the notices, the box at the top and the epochs, from
// data/mainnet.js). Same keys as en.js; after changing a translation, run
// `node tests/i18n-staleness.mjs --unit mainnet/data --accept es <key> ...` from react/.
export default {
    notices: {
        'notice-fleet-document-runtimes-604-607': {
            title: 'Los comandos de flota del proveedor vuelven a funcionar en el runtime 607 de Bittensor',
            paragraphs: [
                'Bittensor pasó al runtime 607 el 30 de diciembre (bloque 9.834.222). Los comandos de flota del proveedor comprueban un documento que nombra exactamente el runtime en uso, así que dejaron de funcionar con el del 604. El documento nuevo, catalog-604-607.json, nombra tanto el 604 como el 607: descárgalo, como indica la guía del minero; sustituye a runtime-604.json. Las versiones del proveedor desde la v2026.12.17 lo aceptan; no hace falta volver a registrarse ni volver a vincular.',
            ],
            link: 'La guía del minero',
        },
        'notice-fleet-document-runtime-604': {
            title: 'Los comandos de flota del proveedor vuelven a funcionar en el runtime 604 de Bittensor',
            paragraphs: [
                'Bittensor pasó al runtime 604 el 29 de diciembre a las 18:59 UTC (bloque 9.830.527). Los comandos de flota del proveedor comprueban un documento hecho exactamente para el runtime en uso, así que dejaron de funcionar con el del 603. El documento para el 604 ya es público: descarga el nuevo, runtime-604.json, como indica la guía del minero. Las versiones del proveedor desde la v2026.12.17 lo aceptan; no hace falta volver a registrarse ni volver a vincular.',
            ],
            link: 'La guía del minero',
        },
        'notice-validator-build-runtime-602': {
            title: 'Actualización de validadores de SN25, 25 dic, actualizada el 31 dic: si ejecutas el validador sn, actualízalo ahora a una compilación que contenga el commit 601d9c02.',
            paragraphs: [
                'Este aviso es para los operadores de validadores de SN25 que ejecutan el validador sn, de github.com/urfoundation/sn.',
                'Por qué ahora: el runtime 602 de Bittensor está en vigor desde el bloque 9.781.144, el 22 de diciembre a las 22:23 UTC. Las compilaciones del validador sn anteriores al commit 310b437e rechazan el runtime 602 y no fijan pesos en él.',
                'Desde la época 12 hay un segundo motivo. Empieza en el bloque 9.801.628, hacia el 25 de diciembre a las 18:38 UTC, y desde entonces la ventana para la raíz de pagos es de 14.400 bloques en lugar de 1200. La compilación etiquetada validator-v2026.12.15 y las anteriores no lo aceptan.',
                'Qué hacer: ejecuta la versión de sn v2026.12.22-1131888770 o posterior, o una compilación de sn main en el commit 310b437e o posterior. Ambas cubren el runtime 602, la ventana más larga y las enmiendas de liquidación de las versiones 4 y 5. Sustituyen a la compilación que indicamos el 15 de diciembre, el commit 1ab10c7b.',
                'Actualización, 31 de diciembre: Bittensor usa ahora el runtime 607. La versión v2026.12.22-1131888770 y las compilaciones más antiguas no lo admiten, así que no fijan pesos. Ejecuta una compilación de sn que contenga el commit 601d9c02, de sn main o de una versión posterior.',
            ],
            link: 'Ver el commit',
        },
        'notice-subnet-latency-split': {
            title: 'Desde el próximo lanzamiento de servidores del operador de red, la confiabilidad dentro de una subred compartida sigue a la latencia. Un dispositivo muy por detrás de la latencia más baja de su subred no recibe ninguna parte de ella.',
            paragraphs: [
                'Desde el próximo lanzamiento de servidores del operador de red, previsto para la noche del 21 al 22 de diciembre UTC, la confiabilidad de una subred se reparte entre sus dispositivos según la latencia en lugar de a partes iguales. La confiabilidad de un proveedor pondera con qué frecuencia se ofrece a los clientes y, con ello, el tráfico que transporta. Se cuenta en bloques de 60 segundos, y cada bloque de una subred, el /29 de una dirección IPv4 o el /56 de una dirección IPv6, vale lo mismo.',
                'Los dispositivos de una subred se comparan con una sola medición: la mediana del tiempo que tardaron las tres comprobaciones de red correctas más recientes de cada dispositivo en la última hora en abrir una conexión con un sitio web a través de él, o, donde menos de dos dispositivos tengan esa comprobación, la latencia de conexión de cada dispositivo con la plataforma. Un dispositivo sin esa medición se compara con la otra.',
                'Un dispositivo con 1,5 veces o más la latencia más baja con la que se compara, contada como al menos 10 ms, no recibe ninguna parte del bloque, y tampoco un dispositivo sin ninguna medición de latencia mientras otro dispositivo de la subred tenga una. Los demás se reparten el bloque entero, más cuanto más cerca estén de la latencia más baja, cada uno hasta la mitad del rendimiento medido en su conexión.',
                'Cada subred conserva exactamente la confiabilidad que tiene hoy, y un dispositivo solo en su subred no se ve afectado. A los clientes se les siguen ofreciendo proveedores ponderados por confiabilidad, y las recompensas del pool de SN25 se siguen repartiendo según el uso completado. Así, en una subred compartida, el tráfico, y con él el uso completado y las recompensas, se desplaza hacia los dispositivos con la latencia más baja, y donde dispositivos de redes distintas comparten una subred, las ganancias se desplazan entre esas redes.',
                'Hasta el 23 de diciembre a las 18:00 UTC, la mitad de las subredes compartidas, elegida mediante un hash fijo de la subred, usa el nuevo reparto y la otra mitad conserva el reparto a partes iguales, para comparar. A partir de entonces lo usan todas las subredes compartidas, sin otro lanzamiento. El operador de red compara la entrega, la latencia y la carga de los dispositivos entre las dos mitades y puede detener el cambio con un lanzamiento de servidores. No tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-validator-upgrade-v4': {
            title: 'Actualización de validadores de SN25, 15 dic: si ejecutas el validador sn, actualízalo a más tardar el martes 22 de diciembre. Planeamos firmar la enmienda de liquidación versión 4 desde la época 12.',
            paragraphs: [
                'Este aviso es para los operadores de validadores de SN25 que ejecutan el validador sn, de github.com/urfoundation/sn. El validador lee las enmiendas de liquidación firmadas en ur.xyz/amendments.yml.',
                'Qué cambia: planeamos firmar la enmienda de liquidación versión 4, el esquema de hash de salida, desde la época de liquidación 12 de SN25, que empieza en el bloque 9.801.628, prevista para el viernes 25 de diciembre hacia las 18:38 UTC. Desde esa época, el operador de red calcula los hashes de prefijos de salida de cada época de liquidación con una clave de 32 bytes aleatorios propia de esa época, y borra la clave un día después de la época. A partir de entonces, nadie, ni siquiera el operador de red, puede comprobar una dirección contra los hashes de esa época. El egress_hash_key_id de la política sigue siendo mainnet-v1 y desde entonces nombra el esquema, y GET /verify/stats del operador de red añade egress_hash_scheme_id: mainnet-epoch-v1 desde esa época.',
                'Qué cambia para tu validador: ninguna puntuación y ningún ajuste. Los validadores ya comparan los hashes de salida solo dentro de un mismo tempo nativo y una misma generación de liquidación, y nada lee el id del esquema.',
                'Qué hacer: ejecuta la compilación que indica nuestro aviso del 25 de diciembre. El 15 de diciembre pedimos, a más tardar el martes 22 de diciembre, una compilación de la rama main de sn en el commit 1ab10c7b o posterior, etiquetado como validator-v2026.12.15. La versión del 28 de noviembre no lee la versión 4. Una compilación sin la versión 4 rechaza todo el archivo de enmiendas en cuanto el archivo incluye una línea de la versión 4: conserva la copia que ya tiene y registra un rechazo en cada actualización, cada 10 minutos; no puede aceptar ninguna enmienda posterior; y un validador sin copia guardada, tras una instalación nueva o con el directorio de estado vacío, no puede auditar la liquidación v2 hasta que se actualice.',
                'Para comprobar tu compilación, ejecuta grep -n "V4 Version = 4" amendment/amendment.go en tu copia de sn. Imprime una línea cuando la compilación lee la versión 4.',
                'La misma compilación también lee la enmienda de liquidación versión 5, el puerto seguro del tope, e incluye el inicio de sesión de los validadores para leer los intentos, el registro de claves de cliente v2 y la regla de coldkeys del censo.',
                'Solo firmamos la línea de la versión 4 cuando todos los validadores que leen el archivo de enmiendas puedan leerla. Si no, empieza desde una época posterior.',
                'Actualización, 25 de diciembre: la versión 4 ahora no empezará antes de la época 13, hacia el 1 de enero.',
                'Actualización, 31 de diciembre: la versión 4 tampoco empieza con la época 13. Anunciaremos aquí su primera época antes de firmarla.',
            ],
            link: 'Ver el hito',
        },
        'notice-epoch-10-zero-price': {
            title: 'Actualización de la liquidación de SN25, 14 dic: la raíz perdida de la época 9 dejó al pool de proveedores sin peso en la época 10. La época 10 tiene ahora precio cero como puente, y la pérdida se compensará.',
            paragraphs: [
                'El depósito de demanda de cada época se calcula a partir de la declaración de uso de la época anterior, y la época 9 no tiene ninguna, porque su raíz no se registró dentro de su ventana (el aviso del 11 de diciembre). Por eso no se pudo calcular el depósito de la época 10, y según la regla publicada los validadores no dieron peso al pool de proveedores desde el inicio de la época 10, en el bloque 9.700.828, el 11 de diciembre a las 18:35 UTC. Nuestro paso de depósito siguió reintentando sin lanzar ninguna alerta, así que no lo detectamos hasta el 14 de diciembre. El fallo es nuestro.',
                'Hemos corregido la causa de la raíz perdida, una comprobación demasiado estricta en nuestro generador de liquidaciones que activó una vinculación de flota revocada, y la corrección ya está en funcionamiento. Una raíz perdida no puede registrarse tarde, pero la financiación de la época 9 está a salvo: está en la bóveda de la liquidación v2, y la raíz de la época 10, prevista para el 18 de diciembre entre las 18:37 y las 22:37 UTC aproximadamente, paga juntas las épocas 9 y 10.',
                'El puente: el 14 de diciembre, el propietario de la subred firmó con la clave MainnetSigner, 0x16C372dbBb24cd8473345ab13971E40814C8658F, una entrada con precio cero para la época 10, que entró en vigor en ur.xyz/price.yml a las 21:55 UTC. Los validadores vuelven a leer la hoja en unos 5 minutos, y el peso del pool vuelve cuando sus nuevos pesos llegan a la cadena, entre 1 y 2,5 horas después de que la entrada entrara en vigor, durante el resto de la época 10. La época 8 tuvo el mismo puente. El precio de la época 11, las tasas de la época 9 con un tope de 3000 α, se publica cuando se registre la raíz de la época 10 el 18 de diciembre, así que la época 11 empieza con precio cero hasta entonces.',
                'Al igual que con las épocas 7 y 8, el operador de red compensa a los proveedores por la época 10 con fondos propios, en alfa: un importe igual al depósito de demanda que faltó, 3000 α (el tope), y un importe igual a la parte estimada de la emisión que le correspondía al pool de proveedores mientras no tuvo peso, desde el inicio de la época 10 hasta que volvió su peso. También sigue pendiente la parte perdida de la época 8, 717,29 α, que prometió el aviso del 1 de diciembre. Prevemos incluir ambas en la liquidación de la época 10 el 18 de diciembre, y publicaremos aquí los importes exactos.',
                'La época 11 empieza hacia el 18 de diciembre a las 18:37 UTC. En cuanto se publique su precio, el depósito de demanda del operador de red para ella se hará con alfa que ya tiene. Los mineros no necesitan hacer nada.',
                'Antes de que empiece la época 11, añadimos alertas para cada paso de una época que se retrase, falle o no se realice, y para una época sin nada registrado 30 minutos después de empezar. El paso de depósito también registrará el fallo y avisará cuando no pueda ejecutarse, en lugar de reintentar en silencio.',
                'Actualización, 15 de diciembre: la compensación, 4442,89 α, está programada para añadirse a la financiación de la época 10. Se compone del depósito de demanda que faltó, 3000 α; la parte estimada de la emisión que le correspondía al pool de proveedores desde el inicio de la época 10, bloque 9.700.828, hasta el bloque 9.725.019, 725,60 α; y la parte perdida de la época 8, 717,29 α. El operador de red la ha transferido con fondos propios a la bóveda de la liquidación v2, con 0,1 α para el redondeo, y el Safe de gobernanza ha programado el cambio a través del timelock público de 72 horas. Puede ejecutarse desde el 17 de diciembre a las 23:40 UTC, y se ejecutará antes de que cierre la época 10, hacia el 18 de diciembre a las 18:37 UTC. Después, la raíz de la época 10 la paga, repartida según el uso medido de cada proveedor en la época 10. El bloque 9.725.019 era una estimación redondeada al alza de cuándo volvería el peso del pool, para que el cambio pudiera programarse antes y ningún proveedor cobrara de menos. El peso volvió en el bloque 9.724.053, el 15 de diciembre a las 00:02 UTC, así que la compensación paga a los proveedores de la época 10 28,97 α más que la parte estimada del pool hasta ese bloque. Cada cifra está redondeada a la centésima de alfa.',
                'Actualización, 19 de diciembre: la compensación, 4442,89 α, se añadió a la financiación de la época 10 el 18 de diciembre a las 10:50 UTC, en el bloque 9.748.882, antes de que cerrara la época 10. La raíz de la época 10 se registró dentro de su ventana el 18 de diciembre a las 19:08 UTC, en el bloque 9.751.372. Paga juntas las épocas 9 y 10, 27.409,90 α en total, con la compensación, repartida según el uso medido de cada proveedor, y las reclamaciones se abren cuando se finaliza tras su período de impugnación de 14.400 bloques. El precio de la época 11, las tasas de la época 9 con un tope de 3000 α, entró en vigor en ur.xyz/price.yml el 19 de diciembre a las 07:58 UTC, en lugar del 18 de diciembre como estaba previsto, y el depósito de demanda del operador de red para la época 11, 3000 α, llegó en el bloque 9.755.232, pagado con alfa que ya tenía.',
            ],
            link: 'Ver el hito',
        },
        'notice-epoch-9-root-missed': {
            title: 'Actualización de la liquidación de SN25, 11 dic: la raíz de liquidación de la época 9 no se registró dentro de su ventana, que se cerró a las 22:36 UTC.',
            paragraphs: [
                'La época 9 está totalmente financiada, y sus pagos se harán con la raíz de la época 10, unos 7 días más tarde de lo habitual. No se pierde nada, y los mineros no necesitan hacer nada. La causa fue una comprobación de coherencia demasiado estricta en nuestro generador de liquidaciones, activada por una rotación rutinaria de miembros de la flota. La corrección se publicará mucho antes de la ventana de la época 10.',
            ],
            link: 'Ver el hito',
        },
        'notice-epoch-8-late-binding-release': {
            title: 'Un dispositivo vinculado dentro de la ventana de la época 8 conservó su parte del pool hasta que la versión del validador entró en funcionamiento, en el bloque 9.617.575. El pago de la época 8 lo aplica.',
            paragraphs: [
                'La versión del validador de SN25 que incluye la ventana de vinculación tardía de la época 8 entró en funcionamiento el 30 de noviembre a las 05:02 UTC, en el bloque 9.617.575, el primer bloque en el momento de su arranque o después. Llegó más tarde de lo previsto, y el retraso fue nuestro. El validador puntúa el trabajo que mide una vez que su versión está en funcionamiento, así que un dispositivo vinculado dentro de la ventana contó para la puntuación de su flota solo desde ese bloque.',
                'El aviso del 27 de noviembre decía que un dispositivo vinculado dentro de la ventana saldría del pool de proveedores durante toda la época 8, así que, con la versión retrasada, no habría ganado nada hasta entonces, ni en el pool ni con la puntuación de su flota. En cambio, conservó su parte del pool de la época 8 por el tráfico de sus contratos cerrados antes del bloque 9.617.575, y desde ese bloque su trabajo cuenta para la puntuación de su flota y no gana parte del pool. Ningún otro dispositivo ni ninguna otra época cambia.',
                'El pago de la época 8 se calculó y se verificó con esta regla. Su raíz, registrada el 4 de diciembre a las 18:39 UTC ({root}), fue aprobada por el validador a las 18:44 UTC, en el bloque 9.650.471 ({approved}), y finalizada el 6 de diciembre a las 18:40 UTC, en el bloque 9.664.853 ({finalized}). Las reclamaciones de las épocas 7 y 8 están abiertas, y no tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-epochs-7-9-payouts': {
            title: 'La raíz de la época 8 paga las épocas 7 y 8, con la compensación. Las reclamaciones se abren hacia el 6 de diciembre, y el depósito de demanda de la época 9 ya está hecho.',
            paragraphs: [
                'La época 8 terminó en el bloque 9.650.428 el 4 de diciembre a las 18:35 UTC, y su financiación, 750,65 α, ya estaba en la bóveda de la liquidación v2 a las 18:41 UTC. El pool de la época 8 también contiene los 15.406,57 α que le asignó el cambio ejecutado el 3 de diciembre ({assigned}): los depósitos de demanda de las épocas 7 y 8, 3000 α cada uno, que el operador de red hizo con fondos propios el 30 de noviembre; la parte perdida del pool en la época 7, 1292,29 α; los 4132,72 α recuperados de la época 3; los 3482,26 α arrastrados de la época 1; y el resto del excedente de la bóveda, 499,31 α. Cada cifra está redondeada a la centésima de alfa.',
                'El operador de red compró el alfa de los depósitos con USDC en Solana y lo puso en stake en Bittensor: para el depósito de la época 7, en {swap7} y {stake7}, bloque 9.621.670, y para el de la época 8, en {swap8} y {stake8}, bloque 9.622.349. Los dos depósitos, 6000 α, pasaron a la bóveda en {transfer}, bloque 9.622.438, y al escrow de la bóveda en {escrow}, bloque 9.622.458. La parte perdida de la época 7 siguió el 2 de diciembre: {swapShare} y {stakeShare}, bloque 9.630.745; luego {transferShare}, bloque 9.630.755, y {escrowShare}, bloque 9.630.768.',
                'La raíz de la época 8 se registró dentro de su ventana el 4 de diciembre a las 18:39 UTC, en el bloque 9.650.447 ({root}). Paga juntas las épocas 7 y 8, 16.332,88 α en total, porque la raíz propia de la época 7 no se registró dentro de su ventana: la financiación propia de la época 7, 175,65 α, se reparte según el uso de la época 7, y la financiación recuperada de la época 3 según el de la época 3; el resto, según el uso medido de cada proveedor en la época 8. Las reclamaciones de las épocas 7 y 8 se abren cuando la raíz se finaliza tras su período de impugnación de 14.400 bloques, desde el bloque 9.664.847, hacia el 6 de diciembre a las 18:39 UTC. Los saldos de la liquidación v2 nunca caducan.',
                'Las reclamaciones están abiertas para las épocas hasta la 6: 4290,79 α finalizados, de los que se han reclamado 4253,20 α y aún pueden reclamarse 37,58 α.',
                'La época 9 comenzó en el bloque 9.650.428 el 4 de diciembre a las 18:35 UTC, al precio publicado para la época 9, y termina en el bloque 9.700.828, hacia el 11 de diciembre a las 18:35 UTC. El depósito de demanda del operador de red para la época 9 llegó a las 18:43 UTC, en el bloque 9.650.468 ({deposit9}): 3000 α, el tope, porque el uso de la época 8 lo valoró en 7526,55 α. El operador lo compró con 1767,35 USDC, por 3018,97 α.',
            ],
            table: {
                caption: 'El depósito de demanda, la financiación y el estado de cada época, con las transacciones que los acreditan, a 5 de diciembre de 2026.',
                columns: { epoch: 'Época', deposit: 'Depósito de demanda', funding: 'Financiación', status: 'Estado' },
                rows: [
                    { deposit: 'Con fondos propios del operador, en el pool de la época 8', funding: 'Captada en su cierre', status: 'Se paga con la raíz de la época 8, registrada el 4 de diciembre. Las reclamaciones se abren hacia el 6 de diciembre, 18:39 UTC' },
                    { deposit: 'Con fondos propios del operador, en el pool de la época 8', funding: 'Captada en su cierre, junto a los 15.406,57 α asignados el 3 de diciembre', status: 'Raíz registrada el 4 de diciembre. Las reclamaciones se abren hacia el 6 de diciembre, 18:39 UTC' },
                    { deposit: 'El tope: el uso de la época 8 lo valoró en 7526,55 α', funding: 'Se captará en su cierre', status: 'En curso. Termina hacia el 11 de diciembre, 18:35 UTC' },
                ],
            },
            link: 'Leer el aviso completo',
        },
        'notice-epoch-7-root-epoch-8-zero-price': {
            title: 'La raíz de la época 7 no se registró dentro de su ventana. La época 7 se paga con la raíz de la época 8, y la época 8 tiene precio cero como puente.',
            paragraphs: [
                'La raíz de pagos de la época 7 no se registró dentro de su ventana, los bloques 9.600.028 a 9.601.228, el 27 de noviembre de 18:33 a 22:33 UTC. El paso del servidor del operador de red que construye el libro mayor de una época superó su límite de tiempo dos veces. El fallo es nuestro. Hay una corrección en marcha, prevista antes de que se abra la ventana de la raíz de la época 8 el 4 de diciembre.',
                'Las épocas 5 y 6 no se ven afectadas. Sus raíces se registraron y finalizaron en los bloques 9.513.759, el 15 de noviembre, y 9.564.411, el 22 de noviembre, y pueden reclamarse.',
                'La financiación de la época 7, 175,65 α captados cuando la época se cerró en el bloque 9.600.031, permanece en la bóveda v2. La liquidación v2 paga una época perdida a partir de su propio uso en la siguiente raíz, así que la época 7 se paga con la raíz de la época 8. La época 8 termina en el bloque 9.650.428, previsto para el 4 de diciembre a las 18:33:24 UTC. Sus reclamaciones se abren cuando el validador haya aprobado esa raíz y haya pasado el período de impugnación de 14.400 bloques.',
                'La época 8 tiene precio cero, como puente. El depósito de cada época se calcula a partir de la declaración de uso de la época anterior, y la época 7 no puede tener ninguna sin una raíz en su ventana. Según la regla publicada, el pool de proveedores no habría tenido entonces peso durante toda la época 8, por un fallo que no es de los proveedores. Una entrada firmada con precio cero solo para la época 8, publicada en ur.xyz/price.yml, devuelve al pool su peso durante el resto de la época 8, entre 1 y 2,5 horas después de que la entrada entrara en vigor. Es una excepción a la práctica habitual de publicar un precio al menos una época antes de que entre en vigor.',
                'El precio vuelve desde la época 9, con las mismas tasas y el mismo tope que desde la época 7, en una segunda entrada firmada, y los depósitos de demanda del operador se reanudan desde la época 9.',
                'El depósito de demanda del operador para la época 7, la primera época con precio, no llegó, así que el pool de proveedores no tuvo peso durante la mayor parte de la época 7. Por eso la financiación de la época 7 es pequeña.',
                'El operador de red compensa a los proveedores por las épocas 7 y 8 con fondos propios, en alfa: un importe igual a los dos depósitos de demanda que faltaron, 3000 α por cada época (el tope), y un importe igual a la parte estimada de la emisión que le correspondía al pool de proveedores mientras no tuvo peso. Para la época 7 son 1292,29 α: lo captado por la época 6, 1467,95 α, menos los 175,65 α que captó la época 7. Para la época 8 es lo captado por la época 6 por bloque, por cada bloque desde el inicio de la época 8 hasta que volvió el peso. Los importes de los depósitos y la parte de la época 7 o bien se añaden a la financiación de la época 8 y se pagan con la raíz de la época 8, repartidos según el uso medido de cada proveedor en la época 8, o bien, si eso no puede hacerse a tiempo, se pagan directamente a la wallet de pago de cada proveedor, repartidos según su uso medido en la época a la que corresponde cada parte. La parte de la época 8 queda fijada cuando se conozca el bloque en el que volvió el peso, y se paga directamente o con un pago posterior. Este aviso indicará cómo se pagó cada parte una vez pagada.',
                'Corrección: el pool de extensores (WHITEPAPER.md §8.6) empieza con la época 9, no con la época 8 como decían avisos anteriores. Captura la bandera no empieza con la época 8 ni con la 9: su primera época se anunciará cuando su pool esté registrado en la cadena.',
                'No se pierde ninguna financiación captada: los saldos de la liquidación v2 nunca caducan, y una época perdida se paga en una raíz posterior.',
                'Actualización, 2 de diciembre: el operador de red ha transferido 7292,39 α propios a la bóveda v2: los dos depósitos de demanda que faltaron, 3000 α cada uno, la parte de la época 7, 1292,29 α, y 0,1 α para el redondeo. Un cambio a través del timelock público de 72 horas, ejecutable desde el 3 de diciembre a las 21:13 UTC, añade los depósitos y la parte de la época 7 a la financiación de la época 8, y después la raíz de la época 8 los paga según el uso medido de cada proveedor en la época 8. La parte de la época 8 aún no está fijada.',
                'Actualización, 3 de diciembre: el cambio se ejecutó a las 22:07 UTC (transacción 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Los dos depósitos que faltaron, 3000 α cada uno, y la parte de la época 7, 1292,29 α, forman ahora parte de la financiación de la época 8. La raíz de la época 8 los paga según el uso medido de cada proveedor en la época 8. La parte de la época 8 aún no está fijada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-epoch-8-late-binding': {
            title: 'Las vinculaciones del Top 200 que lleguen hasta el 29 de noviembre cuentan para la época 8.',
            paragraphs: [
                'El documento de autoridad de runtime de flotas para el runtime 497 se publicó el 27 de noviembre hacia las 20:40 UTC, después de que la época 8 empezara en el bloque 9.600.028, así que ninguna flota pudo vincularse a tiempo para la época 8. El retraso fue nuestro.',
                'Por única vez y solo para la época 8, una vinculación firmada para empezar en la época 9 que entra en cualquier bloque del 9.600.028 al 9.615.060 cuenta también para la época 8, desde el bloque en el que entra. El bloque 9.615.061 se espera el 29 de noviembre hacia las 20:40 UTC, y no antes. Una vinculación que entra en ese bloque o después espera a la época 9, como dice la regla normal.',
                'Un dispositivo vinculado dentro de la ventana cuenta en la puntuación de su flota desde el bloque en el que entra su vinculación. Como cualquier dispositivo vinculado, sale del pool de proveedores durante toda la época 8, así que tenlo en cuenta antes de vincular un dispositivo que gana bien en el pool. Las vinculaciones hechas antes de la época 8, y todas las demás épocas, no cambian.',
                'La excepción entra en vigor con las versiones del validador de SN25 y del servidor del operador de red que la incluyen, y el trabajo que el validador midió antes conserva su puntuación. Para usar la ventana, vincula antes del bloque 9.615.061 con --valid_from_epoch 9.',
                'Actualización, 7 de diciembre: la versión del validador que incluye la ventana entró en funcionamiento el 30 de noviembre a las 05:02 UTC, en el bloque 9.617.575, más tarde de lo previsto. Por eso, un dispositivo vinculado dentro de la ventana conservó su parte del pool de la época 8 por su trabajo anterior a ese bloque, y desde ese bloque cuenta para la puntuación de su flota. El pago de la época 8 lo aplica, y el aviso del 7 de diciembre da los detalles.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-proxy-slots-count-again': {
            title: 'Los slots de proxy vuelven a contar como cualquier otro proveedor.',
            paragraphs: [
                'Desde el lanzamiento de servidores del operador de red del 21 de noviembre de 2026, un slot de proxy cuenta en la dirección de su proxy como cualquier otro proveedor: sus saltos de rastro registran su /29 o /48, es candidato de Captura la bandera y sus registros de extensor cuentan como activos.',
                'No tienes que hacer nada. Puedes vincular un slot de proxy como cualquier otro dispositivo. Los saltos que un slot de proxy confirmó entre el 19 de noviembre y este lanzamiento no registraron ningún prefijo y conservan lo que registraron.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-extender-webrtc-relay-share': {
            title: 'Los extensores accesibles solo por WebRTC ganan su parte únicamente de los contratos que retransmiten. Los dispositivos que comparten su dirección no se retransmiten a través de ellos.',
            paragraphs: [
                'Desde el primer lanzamiento de servidores del operador de red posterior al 16 de noviembre, un extensor accesible solo por WebRTC cuenta como uno de los saltos de un contrato y gana su parte del uso de ese contrato únicamente si el dispositivo del contrato también mantiene una conexión con la plataforma que no pasa por ese extensor. Esto sigue la regla del propietario de la subred del 11 de noviembre: solo los contratos que se retransmiten de verdad a través de un extensor le generan su parte.',
                'WebRTC permite retransmitir tráfico a un host detrás de un router doméstico o un NAT de operador. Un dispositivo solo llega a uno de estos extensores señalizándolo a través de su propia conexión con la plataforma, por lo que cada dispositivo cuyo tráfico retransmite mantiene una conexión que no pasa por él. Un dispositivo detrás del mismo router o NAT no mantiene esa conexión: se conecta directamente con la plataforma desde la dirección que comparte con el extensor.',
                'Por eso, ese dispositivo ya no hace que el extensor sea un salto, y a su proveedor se le acredita todo el uso del contrato, cuando antes se le acreditaba una parte al extensor, por lo general la mitad. El 16 de noviembre, uno de estos extensores era un salto de cada contrato de 84 dispositivos de otras dos redes detrás de su dirección, y ninguno mantenía una conexión en otro lugar. Un dispositivo cuyo tráfico el extensor retransmite lo conserva como uno de los saltos de sus contratos, como antes.',
                'Los extensores accesibles por TCP, QUIC o DNS se evalúan como antes. Los contratos creados antes del lanzamiento conservan sus saltos.',
                'Las recompensas del pool de SN25 se siguen repartiendo según el uso completado, y el subsidio a proveedores del operador de red sigue los mismos saltos. Para el tráfico desde el corte del 6 de octubre, ese subsidio solo cuenta para los puntos semanales que otorga. No tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-top200-binding-open': {
            title: 'La vinculación de flotas del Top 200 está abierta en SN25. Una red del Top 200 puede reclamar su puesto.',
            paragraphs: [
                'Los mineros principales ya pueden reclamar un puesto en el Top 200 de SN25, sus 200 puestos de nivel superior. La página Top 200 de ur.io y las apps actuales ya no dicen que todavía no se puede reclamar: invitan a reclamar su puesto a una red cuya posición prevista está dentro del Top 200. Reclamar es opcional, y nada cambia para un proveedor que no reclama.',
                'Reclamar lleva tres pasos. Registra un hotkey en SN25: el registro quema TAO de tu coldkey, y lo quemado no se reembolsa. Publica el manifiesto de la flota desde ese hotkey: cuando el compromiso es definitivo, el oráculo de compromisos del operador de red lo replica por sí solo en el coordinador de la cadena 964. Después vincula cada dispositivo a la flota, por hasta 12 épocas, a partir de una época posterior a la actual. La página Top 200, las apps y la guía de línea de comandos explican cada paso, y ningún paso pide una frase de recuperación.',
                'El validador de SN25 pondera las flotas seleccionadas del Top 200 en proporción a la puntuación de cada flota, no a su posición, y un puesto solo paga mientras el validador dirige sus pesos. Una flota se puntúa por los dispositivos que mide el validador, y como máximo 7 dispositivos de cada flota pasan por delante de otros proveedores a la cohorte medida, así que vincula como máximo 7, salvo que los demás ya se estén midiendo. Desde la época 8, la cohorte cuenta un dispositivo solo hasta dos épocas después de su última medición, y cada red del Top 400 que no ha reclamado su puesto tiene un dispositivo medido. Las recompensas se pagan en alfa, cuyo valor cambia y puede bajar.',
                'Un dispositivo vinculado sale del pool de proveedores: mientras su vinculación está activa en cualquiera de los dos límites de una época, no gana ninguna parte del pool en esa época, gane o no su flota. Un UID sin emisión puede ser reemplazado cuando termina su inmunidad, unos 3 días después de registrarse, y una vinculación empieza como pronto en la siguiente época, así que regístrate en los 3 días anteriores a la época en la que empieza tu vinculación.',
                'Un compromiso de más de 100.800 bloques (14 días) no puede vincular dispositivos nuevos, y los compromisos en el formato anterior no se replican, así que una flota que publicó en ese formato, o hace más de 14 días, vuelve a publicar. Las escrituras por línea de comandos necesitan la versión del proveedor con el comando fleet storage y el documento de autoridad de runtime de flotas revisado para el runtime actual de la cadena, el 491, publicado en el repositorio sn con su SHA-256, y un runtime nuevo de la cadena necesita un documento nuevo.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-providers-without-udp-or-ipv6': {
            title: 'Los proveedores sin UDP o IPv6 se ofrecerán para el tráfico que transportan. Las recompensas de SN25 se cuentan como antes.',
            paragraphs: [
                'La sonda de calidad del operador de red carga sitios de prueba a través de cada proveedor por HTTPS (TCP), por HTTP/3 (QUIC, que funciona sobre UDP) donde un sitio lo ofrece, y por IPv6 donde las conexiones de un proveedor lo demuestran. Una comprobación solo se supera cuando se supera cada carga. Así, un proveedor que no transporta UDP, o cuyo IPv6 falla, no supera sus comprobaciones, y a los clientes se les ofrece rara vez o nunca, incluso para el tráfico que transporta. El 12 de noviembre, unos 20.700 proveedores no superaron sus comprobaciones solo por sus cargas por HTTP/3.',
                'Un cambio que ofrece estos proveedores para el tráfico que transportan se está desplegando con la próxima versión del servidor del operador de red y las próximas versiones de las apps. Con ambas, a los clientes se les ofrece un proveedor cuyas comprobaciones fallaron solo por HTTP/3 (UDP) para tráfico TCP, y uno cuyas comprobaciones fallaron solo por IPv6 para tráfico IPv4. Los clientes nunca envían UDP a un proveedor que no lo transporta. Cada app mantiene algunos de estos proveedores junto a los habituales, y estos compiten por cada conexión TCP que pueden transportar. Las apps también recurren a ellos donde una ubicación tiene muy pocos proveedores que transporten UDP.',
                'Solo las comprobaciones fallidas cuentan en contra de un proveedor: uno sin ninguna comprobación fallida por UDP o IPv6 se ofrece para ambos, como antes, y uno que recupera UDP o IPv6 vuelve a ofrecerse para ello en un plazo de 8 horas. Los proxies alojados del operador de red reciben el mismo cambio con su próxima versión, y las apps anteriores a estas versiones mantienen la selección anterior.',
                'La puntuación, los pesos y los pagos de SN25 no leen ninguna de las comprobaciones de la sonda de calidad, y nada de eso cambia: las recompensas del pool se siguen repartiendo según el uso completado. Un proveedor que se ofrece para el tráfico que transporta sirve más de ese tráfico, así que gana más solo gracias a él.',
                'Con las mismas versiones, el estado de un proveedor en las apps indica cuántas de sus comprobaciones fallaron solo por HTTP/3 (UDP), o solo por IPv6, y para qué se ofrece. No tienes que hacer nada. Un proveedor que no transporta UDP puede volver a transportarlo si se actualiza a la última versión, ya que algunas compilaciones antiguas no enrutan UDP, y si su red no bloquea UDP.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-extender-pool': {
            title: 'El pool de extensores empieza con la época 9. Los bytes servidos dentro de una misma red cuentan para los extensores, no para los proveedores.',
            paragraphs: [
                'Actualización, 3 de diciembre: el pool de extensores empieza con la época 9, en el bloque 9.650.428, previsto para el 4 de diciembre a las 18:33 UTC, y no con la época 8. Donde este aviso da la época 8 como inicio, léase época 9.',
                'Desde la época 8, que comienza en el bloque 9.600.028 hacia las 18:25 UTC del 27 de noviembre, la parte del uso de cada contrato que no gana ningún proveedor cuenta en su lugar para los extensores, según aprobó el propietario de la subred el 10 de noviembre. A un proveedor, intermediario o extensor que está en la red del dispositivo que abrió un contrato ya no se le acredita su parte de ese contrato, en el plan gratuito o en uno de pago: esa parte va al pool de extensores, y los demás saltos del contrato conservan las suyas. La parte que tiene un punto final de la plataforma registrado por el operador de red, como los nodos de borde de sidecar, también va allí; sidecar aún no se ha lanzado, así que, hasta que se lance, los bytes del pool provienen solo del tráfico dentro de una misma red. Se conserva el crédito por tráfico dentro de una misma red ganado antes de la época 8.',
                'Solo cuentan los contratos que financió un saldo de datos, en el plan gratuito o en uno de pago, y nunca el propio tráfico de medición y de prueba del operador de red, que sigue pagando a los proveedores que lo transportan. En cada época, la mitad de los bytes del pool se reparte a partes iguales entre todos los bloques de direcciones /29 IPv4 o /48 IPv6 que contienen un extensor elegible, y luego a partes iguales entre los extensores de cada bloque. La otra mitad se reparte entre los extensores elegibles en proporción a los bytes que retransmitió cada uno en la época, según decidió el propietario de la subred el 16 de noviembre; si ninguno retransmitió tráfico, todo se reparte por bloque. Los bytes se ponderan junto a las filas de los proveedores hasta el uso elegible de los proveedores en la época, así que los extensores se llevan como mucho la mitad de un pool. Si no hay ningún extensor elegible, los bytes se descartan. Un extensor que transporta un contrato conserva su propia parte de él, como uno de los n saltos del contrato, salvo que esté en la red del dispositivo que abrió el contrato.',
                'Un extensor cuenta cuando, al final de la época, está en el pool activo, con al menos una dirección que supera el desafío de cinco minutos del operador de red; tiene una wallet de pago y no está vinculado a la flota de un minero de nivel superior; y no está en una de las propias redes del operador de red. Los registros que comparten un cliente de proveedor, una dirección IPv4 o un /64 IPv6 cuentan una sola vez.',
                'Desde la época 8, el encabezado del libro mayor de cada época indica los bytes del pool, el censo de los extensores del operador de red, por hash con clave del prefijo /29 o /48 y nunca por dirección, los bytes que retransmitió cada uno y sus partes, y la declaración de uso de la época, versión 2, agrega las dos partes del pool, su peso tras el tope y los contratos y las redes pagadoras que hay detrás. Las épocas 6 y 7 se ejecutan primero en la sombra: después de cada una, el operador publica un informe sin firmar de lo que habría pagado el pool, sobre el que se ejecutan las comprobaciones del validador y por el que nunca se paga nada.',
                'El propietario de la subred firmará durante la época 7 la entrada de enmienda que pone en marcha el pool, junto a la de Captura la bandera, y esta entrará en vigor cuando se publique en ur.xyz/amendments.yml antes de que empiece la época 8. Las recompensas se pagan en alfa, cuyo valor cambia y puede bajar. La parte de un extensor se paga en la wallet de pago que ya usa y se reclama con su cuenta del pool, en el mismo flujo de reclamación. No tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-extender-relay-share': {
            title: 'Los extensores solo ganan su parte en los contratos que pueden retransmitir. A los proveedores en la dirección de un extensor se les acredita todo.',
            paragraphs: [
                'Desde la versión del servidor del operador de red del 12 de noviembre, un extensor es uno de los saltos de un contrato, y gana su parte del uso del contrato, solo cuando puede haber retransmitido el contrato. Esta es la regla que fijó el propietario de la subred el 11 de noviembre: un contrato que llega a través de un extensor cuenta al extensor como uno de sus n saltos, a cada uno de los cuales se le acredita 1/n del uso.',
                'El operador de red cuenta una conexión como retransmitida cuando llega desde la dirección de un extensor. Tres tipos de conexión llegan desde esa dirección sin ser retransmitidos, y ya no convierten al extensor en un salto: la propia conexión del host del extensor, otros dispositivos de la propia red del extensor que comparten su dirección, y proveedores de otras redes que comparten su dirección mientras actúan como proveedores públicos, ya que un proveedor público siempre se conecta directamente a la plataforma.',
                'Así, a un proveedor de otra red en la dirección de un extensor se le acredita todo el uso de sus contratos, mientras que antes a la red del extensor se le acreditaba una parte, normalmente la mitad. Lo mismo ocurre con un proveedor que sirve a un dispositivo que se conecta desde la dirección de un extensor de la propia red del dispositivo, mientras que antes se le acreditaba una parte a la propia red del dispositivo. Dentro de una misma red, a los proveedores de una flota en la dirección de su propio extensor se les acredita el uso que sirven, y el total de la red no cambia. Los propios contratos del host de un extensor no cambian.',
                'Ahora cuenta un tipo de retransmisión que antes no contaba: una conexión desde otra dirección del /64 IPv6 de un extensor. Los hosts suelen enviar desde una dirección temporal de su /64 en lugar de la que usaron para activarse, así que las retransmisiones de un extensor desde esa dirección no le reportaban nada. En esos contratos, el extensor es ahora uno de los saltos, junto al proveedor.',
                'Las recompensas del pool de SN25 se siguen repartiendo según el uso completado, y el subsidio a proveedores del operador de red, que para el tráfico desde el corte del 6 de octubre solo cuenta para los puntos semanales que otorga, sigue los mismos saltos. Los contratos creados antes de esta versión conservan sus saltos. No tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-capture-the-flag': {
            title: 'Captura la bandera: diez slots en cada país, junto al pool de proveedores. Su inicio se ha aplazado.',
            paragraphs: [
                'Actualización, 3 de diciembre: al contrario de lo que decían avisos anteriores, Captura la bandera no empieza con la época 8, ni tampoco con la 9. Su primera época se anunciará cuando su pool esté registrado en la cadena. Las fechas que se indican más abajo ya no son válidas.',
                'Desde la época 8, que comienza en el bloque 9.600.028 hacia las 18:25 UTC del 27 de noviembre, cada operador de red obtiene un segundo pool de SN25 junto a su pool de proveedores: Captura la bandera. El pool de proveedores paga por el uso, y Captura la bandera paga por estar presente en un país. Cada uno de los 249 países de la ISO 3166-1 tiene diez slots en cada época (una semana), cinco para proveedores y cinco para extensores, y todos los slots valen lo mismo: la nueva financiación del pool para la época dividida entre 2490.',
                'Un proveedor o extensor entra en la selección aleatoria de su país cuando estuvo en línea, superando las comprobaciones de su operador de red y en ese país, durante al menos la mitad de la época, y está activo al final de ella. Cada operador registra en la cadena su lista de participantes, y una ronda de drand publicada después selecciona al azar hasta cinco ganadores por país y rol. Los mineros de un mismo bloque de direcciones /29 IPv4 o /48 IPv6 cuentan como un solo participante. Con cinco participantes o menos, cada uno gana un slot; con más, la probabilidad de cada participante es 5 entre el número de participantes.',
                'Un slot sin ganador se traslada al fondo acumulado de su país para ese rol. Cada ganador se lleva su propio slot y una quinta parte de ese fondo, así que un minero que está solo en un país se lleva una quinta parte de lo que queda por cada época que permanece.',
                'Desde la época 8, el pool de proveedores recibe 9/10 de la parte de la emisión de los proveedores en lugar de toda. En la época 4 esa parte fue de 1195,84 α; a esa escala, el pool de proveedores recibiría 1076,26 α y Captura la bandera 119,58 α. Cuando se ponderen las flotas de nivel superior, el pool de proveedores recibirá 4/10. Estas cifras están a la escala de la época 4 y no son una previsión. Las recompensas se pagan en alfa, cuyo valor cambia y puede bajar, y lo que recibe un minero depende de su tiempo en línea, de cuántos otros cumplen los requisitos en su país y de la emisión de la red.',
                'A los ganadores se les paga en la wallet de pago que ya usa el pool de proveedores, así que no hay nada nuevo que firmar. Las reclamaciones de Captura la bandera de la época 8 se abren hacia el 7 de diciembre, junto con las reclamaciones de su pool, en el mismo flujo de reclamación. El pool se registra a través del timelock de 72 horas antes de que empiece la época 8, y los hitos de abajo indican cada paso. No tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        'notice-pro-grant-cycle': {
            title: 'Los datos de Pro pasan al ciclo propio de cada red. Las recompensas de SN25 se cuentan como antes.',
            paragraphs: [
                'Con la versión del servidor del operador de red del 11 de noviembre, una red Pro recibe sus datos mensuales completos en su propio ciclo mensual, contado desde el día en que su suscripción comenzó o se renovó por última vez, en lugar del día 1 de cada mes. La asignación de cada ciclo lleva la parte de los ingresos de la suscripción que corresponde a ese ciclo, y un pago ya no añade un crédito de 600 GiB por separado.',
                'Las recompensas del pool de SN25 se cuentan como antes. El pool de cada operador se reparte según el uso completado, y los pagos de suscripción no intervienen en él.',
                'Lo que cambia son los ingresos por suscripción que cuenta el subsidio a proveedores del operador de red, que para el tráfico desde el corte del 6 de octubre no paga USDC y solo cuenta para los puntos semanales que otorga el operador de red. El subsidio cuenta los ingresos a través de los saldos que financian el tráfico liquidado. Antes, los ingresos de un período pagado podían contar dos veces, completos a través de su crédito de 600 GiB y de nuevo como una parte a través de la asignación mensual, y una suscripción de Google Play de larga duración contaba solo una parte repartida entre los meses desde su inicio. Desde esta versión, los ingresos de cada período cuentan una vez, a través de las asignaciones de sus ciclos.',
                'Así, el subsidio cuenta menos donde los ingresos contaban dos veces, como en el primer mes de una suscripción nueva, y más para las suscripciones de Google Play de larga duración. Su calendario sigue el ciclo propio de cada red en lugar del día 1. Un pago abonado durante un ciclo en curso, como una segunda suscripción, añade sus ingresos a los ciclos siguientes, y la parte que se solapa con el ciclo en curso no se cuenta.',
                'Nada de lo asignado antes de esta versión cambia. Una red Pro que tiene la asignación del 1 de noviembre recibe su primera asignación por ciclo el 1 de diciembre a las 00:00 UTC, cuando termina el mes de esa asignación. Los clientes pagan lo mismo, y no tienes que hacer nada.',
            ],
            link: 'Leer el aviso completo',
        },
        notice: {
            title: 'Pago de la época 3 retrasado. Los fondos están a salvo.',
            paragraphs: [
                'La raíz de pagos de la época 3 no se registró dentro de su ventana el 30 de octubre, porque un paso del servidor agotó su tiempo de espera a la escala de la red principal. Ese paso ya está corregido. La época 1 no tenía trabajo elegible que pagar, así que su financiación se trasladó según la regla del protocolo para registros omitidos.',
                'La financiación de ambas épocas está a salvo en la bóveda de liquidación v1: 3482,26 α de la época 1 y 4132,72 α de la época 3. La financiación trasladada no caduca.',
                'Al final de la época 4 (hacia las 18:25 UTC del 6 de noviembre), una raíz de recuperación mueve estos fondos a la bóveda v2. Se pagan con la época 5, y los fondos de la época 3 van a los proveedores que hicieron el trabajo de la época 3. Se esperan reclamaciones desde aproximadamente el 15 de noviembre. La época 4 no se ve afectada, y no tienes que hacer nada.',
                'Actualización, 6 de noviembre: la raíz de recuperación se registró en el bloque 9.449.041, y los fondos llegan a la bóveda v2 tras su período de impugnación de 48 horas, hacia el 8 de noviembre. Los cambios en el contrato de liquidación v2 esperan ahora 72 horas en un timelock público, así que la incorporación de los fondos a la época 5 se programa a más tardar el 10 de noviembre. El calendario de arriba no cambia.',
                'Actualización, 11 de noviembre: los fondos recuperados llegaron a la bóveda v2 el 8 de noviembre a las 18:30 UTC. Su incorporación al pago de la época 5 no se programó antes de las 18:25 UTC del 10 de noviembre, y los cambios en el contrato de liquidación v2 esperan 72 horas, así que no se pagan con la época 5. Permanecen en la bóveda v2 hasta que se añadan al pago de una época posterior, y este aviso se actualizará cuando eso se programe. El pago ordinario de la época 5 no se ve afectado.',
                'Actualización, 3 de diciembre: los fondos recuperados se añadieron a la financiación de la época 8 (transacción 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Los 4132,72 α de la época 3 van a los proveedores que hicieron el trabajo de la época 3, según el propio uso de la época 3, y los 3482,26 α de la época 1 se pagan con el pago de la época 8, según el uso de la época 8.',
            ],
            link: 'Leer el aviso completo',
        },
    },

    actions: {
        headline: '¡La red principal está activa!',
        title: 'Qué deben hacer los mineros',
        steps: [
            {
                title: 'Instala el nuevo minero.',
                detail: 'Desde el 28 de octubre, los proveedores verificados como modernos se eligen primero en «Calidad» y «Velocidad», así que el minero antiguo pasa a tener menos prioridad.',
                link: 'Guía del minero: Instalar',
            },
            {
                title: 'Registra tu wallet de Bittensor en el nuevo minero.',
                detail: 'Tus recompensas se asocian a la wallet que registres.',
                link: 'Guía del minero: Ejecutar la configuración',
            },
            {
                title: 'La liquidación v2 paga cada época desde la época 4.',
                detail: 'La liquidación v2 empezó con la época 4, desde aproximadamente las 18:25 UTC del 30 de octubre, así que el límite de la versión 1 de 1500 mineros pagados por época ya no se aplica. Sus primeras reclamaciones se abrieron el 8 de noviembre a las 19:10 UTC. La financiación de la época 3 se ha recuperado, como explica el aviso de la época 3 arriba.',
            },
        ],
        closing: 'Con la liquidación v2 activa, la subred está preparada para funcionar por sí sola y escalar a millones de mineros. Los nuevos mineros pueden participar en Bittensor desde {link1} sin ninguna experiencia con Bittensor.',
        closingLinks: [
            'las apps',
        ],
    },

    epochs: {
        0: 'Arranque, sin raíz de pagos',
        1: 'La primera época de pago',
        2: 'Versión 1',
        3: 'Versión 1: el pool v2 no se registró a tiempo',
        4: 'La primera época de la liquidación v2',
        5: 'El primer cierre y las primeras reclamaciones de la liquidación v2',
        6: 'Su uso fija el precio del primer depósito de demanda',
        7: 'La primera época con depósitos de demanda con precio',
        8: 'Precio cero como puente; su raíz también paga la época 7',
    },

    before: {
        title: 'Antes del lanzamiento',
    },
};
