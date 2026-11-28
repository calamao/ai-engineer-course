```shell
Per-case results:
┌─────────┬─────────┬────────┬───────────────────────────┬──────┬───────────┬───────────┬─────────┬────────────┐
│ (index) │ model   │ prompt │ dataset                   │ case │ expected  │ actual    │ correct │ callTimeMs │
├─────────┼─────────┼────────┼───────────────────────────┼──────┼───────────┼───────────┼─────────┼────────────┤
│ 0       │ 'fast'  │ 'v1'   │ 'dev'                     │ 1    │ 'APT'     │ 'APT'     │ true    │ '1386.0'   │
│ 1       │ 'fast'  │ 'v1'   │ 'dev'                     │ 2    │ 'APT'     │ 'APT'     │ true    │ '1042.1'   │
│ 2       │ 'fast'  │ 'v1'   │ 'dev'                     │ 3    │ 'APT'     │ 'APT'     │ true    │ '1001.4'   │
│ 3       │ 'fast'  │ 'v1'   │ 'dev'                     │ 4    │ 'APT'     │ 'APT'     │ true    │ '958.1'    │
│ 4       │ 'fast'  │ 'v1'   │ 'dev'                     │ 5    │ 'APT'     │ 'APT'     │ true    │ '902.9'    │
│ 5       │ 'fast'  │ 'v1'   │ 'dev'                     │ 6    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '1071.8'   │
│ 6       │ 'fast'  │ 'v1'   │ 'dev'                     │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '1175.2'   │
│ 7       │ 'fast'  │ 'v1'   │ 'dev'                     │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '1138.3'   │
│ 8       │ 'fast'  │ 'v1'   │ 'dev'                     │ 9    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '1053.1'   │
│ 9       │ 'fast'  │ 'v1'   │ 'dev'                     │ 10   │ 'REVIEW'  │ 'REVIEW'  │ true    │ '954.2'    │
│ 10      │ 'fast'  │ 'v1'   │ 'dev'                     │ 11   │ 'DISCARD' │ 'REVIEW'  │ false   │ '909.4'    │
│ 11      │ 'fast'  │ 'v1'   │ 'dev'                     │ 12   │ 'DISCARD' │ 'REVIEW'  │ false   │ '2002.4'   │
│ 12      │ 'fast'  │ 'v1'   │ 'dev'                     │ 13   │ 'DISCARD' │ 'DISCARD' │ true    │ '7231.4'   │
│ 13      │ 'fast'  │ 'v1'   │ 'dev'                     │ 14   │ 'DISCARD' │ 'REVIEW'  │ false   │ '8295.0'   │
│ 14      │ 'fast'  │ 'v1'   │ 'dev'                     │ 15   │ 'DISCARD' │ 'REVIEW'  │ false   │ '3481.2'   │
│ 15      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 1    │ 'APT'     │ 'APT'     │ true    │ '7801.0'   │
│ 16      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '3225.5'   │
│ 17      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 3    │ 'DISCARD' │ 'REVIEW'  │ false   │ '7672.9'   │
│ 18      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 4    │ 'APT'     │ 'REVIEW'  │ false   │ '7933.0'   │
│ 19      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 5    │ 'APT'     │ 'REVIEW'  │ false   │ '2150.9'   │
│ 20      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 6    │ 'DISCARD' │ 'REVIEW'  │ false   │ '7897.4'   │
│ 21      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '8020.1'   │
│ 22      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 8    │ 'REVIEW'  │ 'APT'     │ false   │ '3352.2'   │
│ 23      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 9    │ 'DISCARD' │ 'REVIEW'  │ false   │ '7804.9'   │
│ 24      │ 'fast'  │ 'v1'   │ 'hold-out'                │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '3146.1'   │
│ 25      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 1    │ 'APT'     │ 'APT'     │ true    │ '6860.2'   │
│ 26      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '7408.1'   │
│ 27      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '7652.8'   │
│ 28      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 4    │ 'APT'     │ 'APT'     │ true    │ '2874.0'   │
│ 29      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 5    │ 'APT'     │ 'APT'     │ true    │ '6835.6'   │
│ 30      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '7184.6'   │
│ 31      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '6344.6'   │
│ 32      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3292.9'   │
│ 33      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 9    │ 'DISCARD' │ 'REVIEW'  │ false   │ '7411.1'   │
│ 34      │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '7145.6'   │
│ 35      │ 'fast'  │ 'v2'   │ 'dev'                     │ 1    │ 'APT'     │ 'APT'     │ true    │ '3074.3'   │
│ 36      │ 'fast'  │ 'v2'   │ 'dev'                     │ 2    │ 'APT'     │ 'APT'     │ true    │ '7601.6'   │
│ 37      │ 'fast'  │ 'v2'   │ 'dev'                     │ 3    │ 'APT'     │ 'APT'     │ true    │ '7348.2'   │
│ 38      │ 'fast'  │ 'v2'   │ 'dev'                     │ 4    │ 'APT'     │ 'APT'     │ true    │ '3241.3'   │
│ 39      │ 'fast'  │ 'v2'   │ 'dev'                     │ 5    │ 'APT'     │ 'APT'     │ true    │ '7547.4'   │
│ 40      │ 'fast'  │ 'v2'   │ 'dev'                     │ 6    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '6698.8'   │
│ 41      │ 'fast'  │ 'v2'   │ 'dev'                     │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '7418.4'   │
│ 42      │ 'fast'  │ 'v2'   │ 'dev'                     │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3209.4'   │
│ 43      │ 'fast'  │ 'v2'   │ 'dev'                     │ 9    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '7112.2'   │
│ 44      │ 'fast'  │ 'v2'   │ 'dev'                     │ 10   │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3742.8'   │
│ 45      │ 'fast'  │ 'v2'   │ 'dev'                     │ 11   │ 'DISCARD' │ 'DISCARD' │ true    │ '7949.0'   │
│ 46      │ 'fast'  │ 'v2'   │ 'dev'                     │ 12   │ 'DISCARD' │ 'DISCARD' │ true    │ '7316.7'   │
│ 47      │ 'fast'  │ 'v2'   │ 'dev'                     │ 13   │ 'DISCARD' │ 'DISCARD' │ true    │ '3320.6'   │
│ 48      │ 'fast'  │ 'v2'   │ 'dev'                     │ 14   │ 'DISCARD' │ 'DISCARD' │ true    │ '7161.3'   │
│ 49      │ 'fast'  │ 'v2'   │ 'dev'                     │ 15   │ 'DISCARD' │ 'DISCARD' │ true    │ '7332.0'   │
│ 50      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 1    │ 'APT'     │ 'APT'     │ true    │ '6079.2'   │
│ 51      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '3271.7'   │
│ 52      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '7700.1'   │
│ 53      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 4    │ 'APT'     │ 'APT'     │ true    │ '7281.9'   │
│ 54      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 5    │ 'APT'     │ 'APT'     │ true    │ '3295.9'   │
│ 55      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '7512.6'   │
│ 56      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '6896.3'   │
│ 57      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 8    │ 'REVIEW'  │ 'APT'     │ false   │ '3834.9'   │
│ 58      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 9    │ 'DISCARD' │ 'REVIEW'  │ false   │ '7074.6'   │
│ 59      │ 'fast'  │ 'v2'   │ 'hold-out'                │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '8032.3'   │
│ 60      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 1    │ 'APT'     │ 'APT'     │ true    │ '1883.8'   │
│ 61      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '6810.8'   │
│ 62      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '7671.8'   │
│ 63      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 4    │ 'APT'     │ 'APT'     │ true    │ '2988.1'   │
│ 64      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 5    │ 'APT'     │ 'APT'     │ true    │ '7173.7'   │
│ 65      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '7800.2'   │
│ 66      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3167.4'   │
│ 67      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '7249.8'   │
│ 68      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 9    │ 'DISCARD' │ 'DISCARD' │ true    │ '7686.5'   │
│ 69      │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '10018.6'  │
│ 70      │ 'smart' │ 'v1'   │ 'dev'                     │ 1    │ 'APT'     │ 'APT'     │ true    │ '2179.9'   │
│ 71      │ 'smart' │ 'v1'   │ 'dev'                     │ 2    │ 'APT'     │ 'APT'     │ true    │ '1435.7'   │
│ 72      │ 'smart' │ 'v1'   │ 'dev'                     │ 3    │ 'APT'     │ 'APT'     │ true    │ '1625.9'   │
│ 73      │ 'smart' │ 'v1'   │ 'dev'                     │ 4    │ 'APT'     │ 'APT'     │ true    │ '1419.2'   │
│ 74      │ 'smart' │ 'v1'   │ 'dev'                     │ 5    │ 'APT'     │ 'APT'     │ true    │ '1482.4'   │
│ 75      │ 'smart' │ 'v1'   │ 'dev'                     │ 6    │ 'REVIEW'  │ 'APT'     │ false   │ '1315.5'   │
│ 76      │ 'smart' │ 'v1'   │ 'dev'                     │ 7    │ 'REVIEW'  │ 'DISCARD' │ false   │ '2086.5'   │
│ 77      │ 'smart' │ 'v1'   │ 'dev'                     │ 8    │ 'REVIEW'  │ 'DISCARD' │ false   │ '1841.8'   │
│ 78      │ 'smart' │ 'v1'   │ 'dev'                     │ 9    │ 'REVIEW'  │ 'DISCARD' │ false   │ '1649.8'   │
│ 79      │ 'smart' │ 'v1'   │ 'dev'                     │ 10   │ 'REVIEW'  │ 'REVIEW'  │ true    │ '1819.5'   │
│ 80      │ 'smart' │ 'v1'   │ 'dev'                     │ 11   │ 'DISCARD' │ 'DISCARD' │ true    │ '1509.1'   │
│ 81      │ 'smart' │ 'v1'   │ 'dev'                     │ 12   │ 'DISCARD' │ 'DISCARD' │ true    │ '1760.3'   │
│ 82      │ 'smart' │ 'v1'   │ 'dev'                     │ 13   │ 'DISCARD' │ 'DISCARD' │ true    │ '1958.6'   │
│ 83      │ 'smart' │ 'v1'   │ 'dev'                     │ 14   │ 'DISCARD' │ 'DISCARD' │ true    │ '4172.6'   │
│ 84      │ 'smart' │ 'v1'   │ 'dev'                     │ 15   │ 'DISCARD' │ 'DISCARD' │ true    │ '8619.6'   │
│ 85      │ 'smart' │ 'v1'   │ 'hold-out'                │ 1    │ 'APT'     │ 'APT'     │ true    │ '4053.9'   │
│ 86      │ 'smart' │ 'v1'   │ 'hold-out'                │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '8251.4'   │
│ 87      │ 'smart' │ 'v1'   │ 'hold-out'                │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '3178.6'   │
│ 88      │ 'smart' │ 'v1'   │ 'hold-out'                │ 4    │ 'APT'     │ 'APT'     │ true    │ '8261.4'   │
│ 89      │ 'smart' │ 'v1'   │ 'hold-out'                │ 5    │ 'APT'     │ 'REVIEW'  │ false   │ '4662.0'   │
│ 90      │ 'smart' │ 'v1'   │ 'hold-out'                │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '8736.5'   │
│ 91      │ 'smart' │ 'v1'   │ 'hold-out'                │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '2791.4'   │
│ 92      │ 'smart' │ 'v1'   │ 'hold-out'                │ 8    │ 'REVIEW'  │ 'APT'     │ false   │ '7832.2'   │
│ 93      │ 'smart' │ 'v1'   │ 'hold-out'                │ 9    │ 'DISCARD' │ 'REVIEW'  │ false   │ '5270.1'   │
│ 94      │ 'smart' │ 'v1'   │ 'hold-out'                │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '4041.3'   │
│ 95      │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 1    │ 'APT'     │ 'APT'     │ true    │ '6957.4'   │
│ 96      │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '7530.9'   │
│ 97      │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '3681.7'   │
│ 98      │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 4    │ 'APT'     │ 'APT'     │ true    │ '7341.6'   │
│ 99      │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 5    │ 'APT'     │ 'APT'     │ true    │ '8032.7'   │
│ 100     │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '1784.3'   │
│ 101     │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '6805.7'   │
│ 102     │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '7504.9'   │
│ 103     │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 9    │ 'DISCARD' │ 'DISCARD' │ true    │ '7673.7'   │
│ 104     │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '2036.9'   │
│ 105     │ 'smart' │ 'v2'   │ 'dev'                     │ 1    │ 'APT'     │ 'APT'     │ true    │ '7596.8'   │
│ 106     │ 'smart' │ 'v2'   │ 'dev'                     │ 2    │ 'APT'     │ 'APT'     │ true    │ '8191.3'   │
│ 107     │ 'smart' │ 'v2'   │ 'dev'                     │ 3    │ 'APT'     │ 'APT'     │ true    │ '4028.0'   │
│ 108     │ 'smart' │ 'v2'   │ 'dev'                     │ 4    │ 'APT'     │ 'APT'     │ true    │ '8564.1'   │
│ 109     │ 'smart' │ 'v2'   │ 'dev'                     │ 5    │ 'APT'     │ 'APT'     │ true    │ '2631.1'   │
│ 110     │ 'smart' │ 'v2'   │ 'dev'                     │ 6    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '8154.3'   │
│ 111     │ 'smart' │ 'v2'   │ 'dev'                     │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '5011.8'   │
│ 112     │ 'smart' │ 'v2'   │ 'dev'                     │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '8965.7'   │
│ 113     │ 'smart' │ 'v2'   │ 'dev'                     │ 9    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '2024.4'   │
│ 114     │ 'smart' │ 'v2'   │ 'dev'                     │ 10   │ 'REVIEW'  │ 'REVIEW'  │ true    │ '8158.7'   │
│ 115     │ 'smart' │ 'v2'   │ 'dev'                     │ 11   │ 'DISCARD' │ 'DISCARD' │ true    │ '4426.1'   │
│ 116     │ 'smart' │ 'v2'   │ 'dev'                     │ 12   │ 'DISCARD' │ 'DISCARD' │ true    │ '8685.9'   │
│ 117     │ 'smart' │ 'v2'   │ 'dev'                     │ 13   │ 'DISCARD' │ 'DISCARD' │ true    │ '2870.0'   │
│ 118     │ 'smart' │ 'v2'   │ 'dev'                     │ 14   │ 'DISCARD' │ 'DISCARD' │ true    │ '8357.1'   │
│ 119     │ 'smart' │ 'v2'   │ 'dev'                     │ 15   │ 'DISCARD' │ 'DISCARD' │ true    │ '2951.8'   │
│ 120     │ 'smart' │ 'v2'   │ 'hold-out'                │ 1    │ 'APT'     │ 'APT'     │ true    │ '8217.0'   │
│ 121     │ 'smart' │ 'v2'   │ 'hold-out'                │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '3391.0'   │
│ 122     │ 'smart' │ 'v2'   │ 'hold-out'                │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '7982.6'   │
│ 123     │ 'smart' │ 'v2'   │ 'hold-out'                │ 4    │ 'APT'     │ 'APT'     │ true    │ '8445.4'   │
│ 124     │ 'smart' │ 'v2'   │ 'hold-out'                │ 5    │ 'APT'     │ 'APT'     │ true    │ '2553.7'   │
│ 125     │ 'smart' │ 'v2'   │ 'hold-out'                │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '8885.2'   │
│ 126     │ 'smart' │ 'v2'   │ 'hold-out'                │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3180.6'   │
│ 127     │ 'smart' │ 'v2'   │ 'hold-out'                │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '9356.0'   │
│ 128     │ 'smart' │ 'v2'   │ 'hold-out'                │ 9    │ 'DISCARD' │ 'REVIEW'  │ false   │ '3272.2'   │
│ 129     │ 'smart' │ 'v2'   │ 'hold-out'                │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '8854.7'   │
│ 130     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 1    │ 'APT'     │ 'APT'     │ true    │ '1207.1'   │
│ 131     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 2    │ 'DISCARD' │ 'DISCARD' │ true    │ '7790.5'   │
│ 132     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 3    │ 'DISCARD' │ 'DISCARD' │ true    │ '7837.0'   │
│ 133     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 4    │ 'APT'     │ 'APT'     │ true    │ '3469.1'   │
│ 134     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 5    │ 'APT'     │ 'APT'     │ true    │ '8214.4'   │
│ 135     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 6    │ 'DISCARD' │ 'DISCARD' │ true    │ '3680.2'   │
│ 136     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 7    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '8025.8'   │
│ 137     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 8    │ 'REVIEW'  │ 'REVIEW'  │ true    │ '3680.0'   │
│ 138     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 9    │ 'DISCARD' │ 'DISCARD' │ true    │ '7147.2'   │
│ 139     │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ 10   │ 'DISCARD' │ 'DISCARD' │ true    │ '7306.2'   │
└─────────┴─────────┴────────┴───────────────────────────┴──────┴───────────┴───────────┴─────────┴────────────┘
Metrics:
┌─────────┬─────────┬────────┬───────────────────────────┬──────────┬─────────────────┬───────────────┐
│ (index) │ model   │ prompt │ dataset                   │ accuracy │ averageCallTime │ over75Percent │
├─────────┼─────────┼────────┼───────────────────────────┼──────────┼─────────────────┼───────────────┤
│ 0       │ 'fast'  │ 'v1'   │ 'dev'                     │ '73.3%'  │ '2.17 s'        │ '✗'           │
│ 1       │ 'fast'  │ 'v1'   │ 'hold-out'                │ '40.0%'  │ '5.90 s'        │ '✗'           │
│ 2       │ 'fast'  │ 'v1'   │ 'hold-out + dev few-shot' │ '90.0%'  │ '6.30 s'        │ '✓'           │
│ 3       │ 'fast'  │ 'v2'   │ 'dev'                     │ '100.0%' │ '6.00 s'        │ '✓'           │
│ 4       │ 'fast'  │ 'v2'   │ 'hold-out'                │ '80.0%'  │ '6.10 s'        │ '✓'           │
│ 5       │ 'fast'  │ 'v2'   │ 'hold-out + dev few-shot' │ '100.0%' │ '6.25 s'        │ '✓'           │
│ 6       │ 'smart' │ 'v1'   │ 'dev'                     │ '73.3%'  │ '2.33 s'        │ '✗'           │
│ 7       │ 'smart' │ 'v1'   │ 'hold-out'                │ '70.0%'  │ '5.71 s'        │ '✗'           │
│ 8       │ 'smart' │ 'v1'   │ 'hold-out + dev few-shot' │ '100.0%' │ '5.93 s'        │ '✓'           │
│ 9       │ 'smart' │ 'v2'   │ 'dev'                     │ '100.0%' │ '6.04 s'        │ '✓'           │
│ 10      │ 'smart' │ 'v2'   │ 'hold-out'                │ '90.0%'  │ '6.41 s'        │ '✓'           │
│ 11      │ 'smart' │ 'v2'   │ 'hold-out + dev few-shot' │ '100.0%' │ '5.84 s'        │ '✓'           │
└─────────┴─────────┴────────┴───────────────────────────┴──────────┴─────────────────┴───────────────┘

```
