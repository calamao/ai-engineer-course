# Task

Lo que tiene que hacer tu código

- Un buscador en memoria: calcula los embeddings una vez y guárdalos en indice.json. search(consulta, k) devuelve los k chunks más parecidos con id, titulo, fuente, fecha, texto y similitud (similitud coseno: más es mejor).
- Un naive RAG de referencia: answerQuestion(search, pregunta, k) busca una vez con k=3 y responde con ese contexto.
- El agentic RAG: runAgent(search, pregunta):
  - Le da al modelo una herramienta buscar_documentacion(consulta) que devuelve 2 chunks con su id.
  - Con un system prompt que diga cuándo buscar y cuándo no.
  - Con un límite de 5 iteraciones. Si se agota, no inventa una respuesta: devuelve un aviso claro.
- Una traza por consulta, en trazas.json, para los dos sistemas: la pregunta, el sistema (naive o agentic), cada búsqueda con su consulta y los ids que devolvió, el número de llamadas al modelo, los tokens de entrada y salida sumando todas las llamadas, la latencia total y la respuesta.

Dos pistas:

Un mismo mensaje del modelo puede traer varias tool_calls. Recórrelas todas y responde a cada una con su tool_call_id, o la siguiente llamada fallará.
Pasa encoding_format: "float" al pedir los embeddings. Con el formato por defecto, el servicio del curso devuelve vectores que no sirven.

# AI response

Creados 10 documentos cortos sobre la tienda ficticia La Madriguera Azul. Incluye la cadena de tres documentos sobre la cama Nido (proveedor, lugar de fabricación y garantía) y una política de reembolso redactada formalmente.
