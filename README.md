# nz-table `[nzScrollbar]`: vertical scrollbar only when needed (proposed fix)

This branch runs the demo against **ng-zorro-antd built from the fork branch**
[roccobalocco/ng-zorro-antd@feat/table-scrollbar-auto](https://github.com/roccobalocco/ng-zorro-antd/tree/feat/table-scrollbar-auto)
(commit `4692930`), packed as `vendor/ng-zorro-antd-fork-4692930.tgz`.

- Bug on the released 22.2.1 (branch `main`): https://stackblitz.com/github/roccobalocco/nz-table-scrollbar-repro
- Proposed fix (this branch): https://stackblitz.com/github/roccobalocco/nz-table-scrollbar-repro/tree/fix

## What it shows

Switch between **3 rows** (no overflow) and **30 rows** (overflow). The numbers measured from the DOM are shown under each table.

| Table | Configuration | Result |
| --- | --- | --- |
| A | default (`nzScrollbar="always"`) | unchanged behaviour: scrollbar always rendered, header gutter always reserved |
| B | `nzScrollbar="auto"` | scrollbar and header gutter only when the body overflows; columns aligned, no horizontal overflow |
| C | `nzScrollbar="auto"` + `nzWidthConfig` | same as B with manual column widths |
| D | old CSS workaround `overflow-y: auto !important` | for comparison: with 30 rows an unexpected horizontal scrollbar appears and the last column is clipped |

## Note

`npm start` runs `architect demo:serve` instead of `ng serve` because the Angular 22 CLI refuses Node.js < 22.22.3, which some online sandboxes still use. The builder is the same (`@angular/build:dev-server`).
