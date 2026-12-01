# Questions

1. Por qué importa el orden en el que se ejecutan los guardrails.

Es importante si el input de uno depende de la respuesta del otro.
También es importante el hecho de indicar si es "beforeAgent" teniendo claro los prompts que pueden ser modificados o bloqueados antes de llegar al modelo.

2. Qué guardrail añadirías si el asistente pudiera ejecutar acciones, como anular una factura.

Si es posible añadiría un "HumanInTheLoop" middleware para validar la anulación.
También añadiría un check de "prompt injection".
También tendríamos que mantener un log de esas acciones y un correcto reporting.
