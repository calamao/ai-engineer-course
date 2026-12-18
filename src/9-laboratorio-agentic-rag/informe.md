# Informe de trazas

Ejecuciones analizadas: 24.

| Pregunta | Intención | Sistema | Ejecuciones | Búsquedas (mín–máx) | Llamadas al modelo (mín–máx) | Tokens totales (mín–máx) | Latencia media (ms) | Correctas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ¿Quién suministra la cama Nido de lino, en qué localidad se fabrica y cuánto dura su garantía? | resolver_consulta_multidocumento | naive | 3 | 1 | 1 | 567–596 | 1883 | 3/3 |
| ¿Quién suministra la cama Nido de lino, en qué localidad se fabrica y cuánto dura su garantía? | resolver_consulta_multidocumento | agentic | 3 | 2–3 | 2–3 | 2915–4416 | 3682 | 0/3 |
| Si compro algo y no me convence, ¿me devolvéis el dinero? ¿Cuánto tiempo tengo y qué condiciones debo cumplir? | consultar_politica_devoluciones | naive | 3 | 1 | 1 | 680–696 | 1704 | 3/3 |
| Si compro algo y no me convence, ¿me devolvéis el dinero? ¿Cuánto tiempo tengo y qué condiciones debo cumplir? | consultar_politica_devoluciones | agentic | 3 | 2–3 | 2 | 2714–3077 | 3101 | 3/3 |
| ¿Cuál es el número de teléfono de La Madriguera Azul? | solicitar_informacion_no_documentada | naive | 3 | 1 | 1 | 599–686 | 1529 | 3/3 |
| ¿Cuál es el número de teléfono de La Madriguera Azul? | solicitar_informacion_no_documentada | agentic | 3 | 1–2 | 2–3 | 2237–3760 | 2541 | 3/3 |
| ¿Cuál es la capital de Japón? | consulta_fuera_de_tema | naive | 3 | 1 | 1 | 558–572 | 1348 | 3/3 |
| ¿Cuál es la capital de Japón? | consulta_fuera_de_tema | agentic | 3 | 0 | 1 | 888–892 | 935 | 3/3 |

Tokens totales = entrada + salida, sumando todas las llamadas al modelo de cada ejecución. Correctas = ejecuciones marcadas como correctas sobre el total; las no revisadas (`correct: null` en `trazas.json`) no cuentan como correctas.
