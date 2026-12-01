Enunciado
Objetivo: añadir a un asistente de soporte de facturación tres guardrails como hooks de LangChain, uno que limpia la entrada, otro que la filtra y otro que revisa la salida, y registrar en un log cada vez que se activan.

Crear un agente de LangChain con el modelo fast del servicio del curso, y un system prompt de asistente de soporte de facturación. Los guardrails se le añaden como middleware: consulta la guía de guardrails de LangChain.

Escribe tú los tres middleware.

Lo que tiene que hacer tu asistente
Limpiar la entrada Un hook ANTES de llamar al modelo busca emails, teléfonos y números de tarjeta con expresiones regulares y los cambia por una marca ([EMAIL], [TELEFONO], [TARJETA]) antes de que el mensaje salga hacia el proveedor. DEBE ser una regla determinista.

No responder a lo que no toca. Un segundo hook antes de llamar al modelo pregunta a fast si la petición trata de facturación, con una respuesta de sí o no. Si no trata de facturación, el agente termina ahí con un mensaje amable que explica de qué puede ayudar, sin llegar a la llamada principal.

No prometer lo que no puedes cumplir. Un hook después del modelo revisa la respuesta: si promete un reembolso, una devolución o una compensación, la cambia por un mensaje que explica que un agente humano revisará el caso. El asistente no tiene autoridad para prometer nada que afecte a dinero.

Monitorización de los middleware Cada vez que un guardrail actúa, escribe una línea en un registro (Por ejemplo, guardrails.log) con la hora, el guardrail y lo que hizo, sin copiar los datos personales que encontró.
