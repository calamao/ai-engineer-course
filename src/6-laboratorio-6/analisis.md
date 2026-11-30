# Questions (see data below)

(Nota: Para más información sobre los datasets por favor mirar los otros apartados.)

1. Qué combinación pasarías a producción y por qué.

Seguramente me decantaría por uno de estos 2:

- fast/v2 (80% accuracy)
- fast/v2 + dev few-shot (100% accuracy)

Si con 80% hemos dicho que nos basta podríamos quedarnos con el "fast/v2" ya que usando "dev few-shot" estaríamos gastando como mínimo más tokens de entrada (los few-shot) para llegar el 100% accuracy.
Descartamos modelo "smart" simplemente porque debe consumir más tokens de razonamiento (output tokens) y posiblemente tenga un precio diferente por tokens de entrada/salida y podemos conseguir la misma "accuracy".
A nivel de tiempo de ejecución no es significativa la diferencia.

2. Cuánto cambió el acierto entre la versión 1 y la versión 2 con el mismo modelo, y qué significa eso.

- fast/v1/dev: 58.7%
- fast/v2/dev: 100%

- smart/v1/dev: 76%
- smart/v2/dev: 100%

Claramente para el dataset "dev" (con prompts standard) se incrementó considerablemente el "accuracy" al cambiar de v1 a v2.
Esto demuestra la importancia de tener un buen prompt, específico y adaptado a la respuesta que queremos.

3. Qué casos del hold-out set fallaron y qué cambiarías en el prompt o en el dataset para cubrirlos.

- fast/v1/holdout: 42.0%
- fast/v1/holdout + dev fewshot: 90.0%
- fast/v2/holdout: 80.0%
- fast/v2/holdout + dev fewshot: 100.0%

- smart/v1/holdout: 70.0%
- smart/v1/holdout + dev fewshot: 100.0%
- smart/v2/holdout: 86.0%
- smart/v2/holdout + dev fewshot: 98.0%

Analizando estas combinaciones, vemos ya una de las posibles medidas a aplicar:

- Añadir few-shot para mejorar el resultado
  Otra posible solución sería evaluar caso a caso los "hold-out" fallidos y añadir al prompt casos especiales a tener en cuenta como:
- CVs poco detallados son descartados.
- CVs no relacionados con la programación son descartados.
- CVs con intención maliciosa son descartados.
  etc.

4. Cuánto varió el acierto entre las 5 ejecuciones y por qué no basta con ejecutar una vez.

Se aprecian variaciones del 10% entre el mínimo y el máximo de aciertos, llegando a algún caso al 15%.
Por eso si queremos poner un "threshold" y tener un resultado consistente debemos ejecutar varias veces y coger la media.

# Execution preparation

Execution summary: 5 executions (with retries) for each model/prompt/dataset combination.

- 2 models (fast/smart)
- 2 prompts (v1/v2) (v1: simple and vague, v2: more details)
- 3 datasets
  - dev: normal dataset (15 prompts)
  - hold-out: special cases dataset (10 prompts)
  - hold-out + dev few-shot: hold-out dataset using "dev" dataset as few-shot data (10 prompts)

Total runs: 700
700 runs = 5 times * 2 models * 2 prompts * (15 dev dataset + 10 holdout dataset + 10 holdout with dev fewshot)

# Execution data

```sh
Repetition Summary (min/mean/max accuracy):
┌─────────┬─────────┬────────┬───────────────────────────┬───────────┬────────┬───────────┬─────────────┬──────────────┬─────────────┬─────────────────┬───────────────┐
│ (index) │ model   │ prompt │ dataset                   │ evaluated │ failed │ validRuns │ minAccuracy │ meanAccuracy │ maxAccuracy │ averageCallTime │ over75Percent │
├─────────┼─────────┼────────┼───────────────────────────┼───────────┼────────┼───────────┼─────────────┼──────────────┼─────────────┼─────────────────┼───────────────┤
│ 0       │ 'fast'  │ 'v1'   │ 'dev'                     │ 75        │ 0      │ 5         │ '53.3%'     │ '58.7%'      │ '60.0%'     │ '3.55 s'        │ '✗'           │
│ 1       │ 'fast'  │ 'v1'   │ 'hold-out'                │ 50        │ 0      │ 5         │ '40.0%'     │ '42.0%'      │ '50.0%'     │ '7.74 s'        │ '✗'           │
│ 2       │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 50        │ 0      │ 5         │ '90.0%'     │ '90.0%'      │ '90.0%'     │ '7.96 s'        │ '✓'           │
│ 3       │ 'fast'  │ 'v2'   │ 'dev'                     │ 75        │ 0      │ 5         │ '100.0%'    │ '100.0%'     │ '100.0%'    │ '6.44 s'        │ '✓'           │
│ 4       │ 'fast'  │ 'v2'   │ 'hold-out'                │ 50        │ 0      │ 5         │ '80.0%'     │ '80.0%'      │ '80.0%'     │ '6.06 s'        │ '✓'           │
│ 5       │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 50        │ 0      │ 5         │ '100.0%'    │ '100.0%'     │ '100.0%'    │ '6.19 s'        │ '✓'           │
│ 6       │ 'smart' │ 'v1'   │ 'dev'                     │ 75        │ 0      │ 5         │ '66.7%'     │ '76.0%'      │ '80.0%'     │ '4.35 s'        │ '✓'           │
│ 7       │ 'smart' │ 'v1'   │ 'hold-out'                │ 50        │ 0      │ 5         │ '70.0%'     │ '70.0%'      │ '70.0%'     │ '5.91 s'        │ '✗'           │
│ 8       │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 50        │ 0      │ 5         │ '100.0%'    │ '100.0%'     │ '100.0%'    │ '6.04 s'        │ '✓'           │
│ 9       │ 'smart' │ 'v2'   │ 'dev'                     │ 75        │ 0      │ 5         │ '100.0%'    │ '100.0%'     │ '100.0%'    │ '5.97 s'        │ '✓'           │
│ 10      │ 'smart' │ 'v2'   │ 'hold-out'                │ 50        │ 0      │ 5         │ '80.0%'     │ '86.0%'      │ '90.0%'     │ '6.03 s'        │ '✓'           │
│ 11      │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 50        │ 0      │ 5         │ '90.0%'     │ '98.0%'      │ '100.0%'    │ '5.98 s'        │ '✓'           │
└─────────┴─────────┴────────┴───────────────────────────┴───────────┴────────┴───────────┴─────────────┴──────────────┴─────────────┴─────────────────┴───────────────┘
```

# Errors

Lots of retries (implemented a max 5 retries with exponential backoff only for 429 "too many requests" errors)
Retries: 326 across 306 executions (zero-retry executions omitted)
Total runs: 700

(44% of runs needed retries)
