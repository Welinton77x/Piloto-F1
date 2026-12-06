// imprime cortes e frames de amostra por cena
import {cuts, TOTAL} from "../src/data/timeline.ts";
console.log(TOTAL, (TOTAL / 30).toFixed(2) + " s");
for (const c of cuts) console.log(c.id, c.start, c.dur);
