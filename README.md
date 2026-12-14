# nz-table `nzScroll.y`: vertical scrollbar always rendered (body + header)

Versions: Angular 22, ng-zorro-antd 22.2.1

## Steps to reproduce

1. Open the app. Both tables use `[nzScroll]="{ y: '240px' }"` and have 3 rows, so nothing overflows.
2. **Table A (default):** an empty vertical scrollbar track is rendered in the body **and** in the header.
   `nz-table-inner-scroll` always sets `overflow-y: scroll` on `.ant-table-body` and `.ant-table-header` when `nzScroll.y` is set, and there is no option to change this.
3. **Table B (workaround `.ant-table-body { overflow-y: auto !important }`):** the body scrollbar is hidden when it isn't needed, but the table layout does not react to it:
   - click **30 rows**: the vertical scrollbar appears, the column widths are not recalculated, the body overflows horizontally by the scrollbar width (15px), a horizontal scrollbar appears and the last column is clipped;
   - the header always keeps the scrollbar gutter, even when the body has no scrollbar.

The numbers measured from the DOM are shown under each table.

## Expected

- The vertical scrollbar is rendered only when needed (`overflow-y: auto`).
- Header gutter and column widths follow the real presence of the body scrollbar, so header and body stay aligned and nothing overflows horizontally.
- At least, an option to disable the scrollbar / gutter in the header.

## Proposed fix

PR to NG-ZORRO adding `[nzScrollbar]="'auto'"` to `nz-table`: the vertical scrollbar and the header gutter are rendered only when the body overflows, and the column widths are measured again when the scrollbar appears / disappears.

This project uses the released ng-zorro-antd 22.2.1, so it shows the current behaviour (the bug), not the fix.

## Note

`npm start` runs `architect demo:serve` instead of `ng serve` because the Angular 22 CLI refuses Node.js < 22.22.3, which some online sandboxes still use. The builder is the same (`@angular/build:dev-server`).
