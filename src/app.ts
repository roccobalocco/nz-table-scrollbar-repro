import { AfterViewChecked, Component, ElementRef, inject, signal } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule, NzTableScrollbar } from 'ng-zorro-antd/table';

interface Row {
  id: number;
  name: string;
  age: number;
  address: string;
}

const makeRows = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    name: `Edward King ${i}`,
    age: 20 + (i % 30),
    address: `London, Park Lane no. ${i}`,
  }));

interface Demo {
  title: string;
  description: string;
  scrollbar: NzTableScrollbar;
  widthConfig: string[];
  cssClass: string;
}

interface Measure {
  bodyOverflows: boolean;
  headerScrollbar: number;
  bodyScrollbar: number;
  colDiffs: number[];
  bodyHOverflow: number;
}

@Component({
  selector: 'app-root',
  imports: [NzTableModule, NzButtonModule],
  template: `
    <h2>nz-table <code>[nzScrollbar]</code>: vertical scrollbar only when needed (proposed fix)</h2>
    <p>
      ng-zorro-antd built from the fork branch
      <a href="https://github.com/roccobalocco/ng-zorro-antd/tree/feat/table-scrollbar-auto" target="_blank">roccobalocco/ng-zorro-antd&#64;feat/table-scrollbar-auto</a>
      (commit 14534cf: second review, mode and <code>nzWidthConfig</code> changed together, and <code>nzWidthConfig</code> changed at runtime). The default behaviour is unchanged; the new opt-in <code>nzScrollbar="auto"</code> renders the
      scrollbar and the header gutter only when the body overflows, without misaligned columns or an unexpected horizontal
      scrollbar.
    </p>

    <div class="toolbar">
      <button nz-button [nzType]="rows().length === 3 ? 'primary' : 'default'" (click)="rows.set(makeRows(3))">3 rows (no overflow)</button>
      <button nz-button [nzType]="rows().length === 30 ? 'primary' : 'default'" (click)="rows.set(makeRows(30))">30 rows (overflow)</button>
    </div>

    <div class="panels">
      @for (demo of demos; track demo.title; let i = $index) {
        <div class="panel">
          <h3>{{ demo.title }}</h3>
          <p [innerHTML]="demo.description"></p>
          <nz-table
            #table
            [class]="demo.cssClass"
            nzBordered
            nzSize="small"
            [nzData]="rows()"
            [nzScroll]="{ y: '240px' }"
            [nzScrollbar]="demo.scrollbar"
            [nzWidthConfig]="demo.widthConfig"
            [nzShowPagination]="false"
            [nzFrontPagination]="false"
          >
            <thead>
              <tr><th>Name</th><th>Age</th><th>Address</th></tr>
            </thead>
            <tbody>
              @for (row of table.data; track row.id) {
                <tr><td>{{ row.name }}</td><td>{{ row.age }}</td><td>{{ row.address }}</td></tr>
              }
            </tbody>
          </nz-table>
          <div class="measure" [innerHTML]="report(measures()[i])"></div>
        </div>
      }
    </div>

    <h3>E. Review case: mode + nzWidthConfig changed in the same click</h3>
    <p class="e-desc">
      600px table, two automatic columns, 3 rows, <code>nzScrollbar="auto"</code>. The button sets
      <code>nzScrollbar='always'</code> and <code>nzWidthConfig=['300px', null]</code> in one handler: the flexible
      column must shrink to fit next to the gutter (no horizontal scrollbar).
    </p>
    <div class="toolbar">
      <button nz-button nzType="primary" (click)="eScrollbar.set('always'); eWidthConfig.set(['300px', null])">'always' + ['300px', null]</button>
      <button nz-button (click)="eScrollbar.set('always'); eWidthConfig.set([null, null])">'always' + [null, null]</button>
      <button nz-button (click)="eScrollbar.set('auto'); eWidthConfig.set([])">reset</button>
    </div>
    <p class="e-desc">
      Also try <code>[null, null]</code> then <code>['300px', null]</code> without reset: before the fix the flexible column
      kept its old width and an 8px horizontal scrollbar appeared.
    </p>
    <div>
    </div>
    <div class="panel panel-e">
      <nz-table
        #tableE
        nzBordered
        nzSize="small"
        [nzData]="eRows"
        [nzScroll]="{ y: '225px' }"
        [nzScrollbar]="eScrollbar()"
        [nzWidthConfig]="eWidthConfig()"
        [nzShowPagination]="false"
        [nzFrontPagination]="false"
      >
        <thead>
          <tr><th>Name</th><th>Address</th></tr>
        </thead>
        <tbody>
          @for (row of tableE.data; track row.id) {
            <tr><td>{{ row.name }}</td><td>{{ row.address }}</td></tr>
          }
        </tbody>
      </nz-table>
      <div class="measure" [innerHTML]="report(measures()[demos.length], false)"></div>
    </div>
  `,
})
export class App implements AfterViewChecked {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly makeRows = makeRows;
  readonly rows = signal<Row[]>(makeRows(3));
  readonly measures = signal<(Measure | null)[]>([]);
  readonly eRows = makeRows(3);
  readonly eScrollbar = signal<NzTableScrollbar>('auto');
  readonly eWidthConfig = signal<Array<string | null>>([]);

  readonly demos: Demo[] = [
    {
      title: "A. Default: nzScrollbar='always'",
      description: 'Unchanged behaviour: the scrollbar track is always rendered in the body and the header keeps a matching gutter.',
      scrollbar: 'always',
      widthConfig: [],
      cssClass: '',
    },
    {
      title: "B. New: nzScrollbar='auto'",
      description: 'No scrollbar and no header gutter with 3 rows. With 30 rows they appear, columns stay aligned and there is no horizontal overflow.',
      scrollbar: 'auto',
      widthConfig: [],
      cssClass: '',
    },
    {
      title: "C. New: nzScrollbar='auto' + nzWidthConfig",
      description: 'Same as B with manual column widths (<code>150px</code>, <code>80px</code>, auto).',
      scrollbar: 'auto',
      widthConfig: ['150px', '80px', ''],
      cssClass: '',
    },
    {
      title: 'D. Old CSS workaround (for comparison)',
      description: '<code>.ant-table-body { overflow-y: auto !important }</code> with the default mode: with 30 rows the body overflows horizontally and the last column is clipped.',
      scrollbar: 'always',
      widthConfig: [],
      cssClass: 'scrollbar-auto',
    },
  ];

  /** Measures the rendered DOM after every check and shows the numbers under each table. */
  ngAfterViewChecked(): void {
    const panels = Array.from(this.host.nativeElement.querySelectorAll('.panel')) as Element[];
    setTimeout(() => {
      const next = panels.map((panel) => this.measure(panel));
      if (JSON.stringify(next) !== JSON.stringify(this.measures())) this.measures.set(next);
    }, 100);
  }

  private measure(panel: Element): Measure | null {
    const header = panel.querySelector<HTMLElement>('.ant-table-header');
    const body = panel.querySelector<HTMLElement>('.ant-table-body');
    const firstRow = body?.querySelector<HTMLElement>('tr.ant-table-row');
    if (!header || !body || !firstRow) return null;
    const tds = Array.from(firstRow.querySelectorAll<HTMLElement>('td'));
    return {
      bodyOverflows: body.scrollHeight > body.clientHeight,
      headerScrollbar: header.offsetWidth - header.clientWidth,
      bodyScrollbar: body.offsetWidth - body.clientWidth,
      colDiffs: Array.from(header.querySelectorAll<HTMLElement>('th')).map((th, i) =>
        tds[i] ? Math.round(th.getBoundingClientRect().width - tds[i].getBoundingClientRect().width) : 0,
      ),
      bodyHOverflow: body.scrollWidth - body.clientWidth,
    };
  }

  /** `checkNeedless` is off for case E, where 'always' renders the scrollbar on purpose. */
  report(m: Measure | null | undefined, checkNeedless = true): string {
    if (!m) return '';
    const needless = checkNeedless && !m.bodyOverflows && (m.bodyScrollbar > 0 || m.headerScrollbar > 0);
    const aligned = m.colDiffs.every((d) => d === 0);
    return [
      `body overflows vertically: ${m.bodyOverflows}`,
      `scrollbar width → header: ${m.headerScrollbar}px, body: ${m.bodyScrollbar}px`,
      needless ? '<span class="warn">• scrollbar / gutter rendered although the content does not overflow</span>' : '<span class="ok">✓ no needless scrollbar</span>',
      aligned ? '<span class="ok">✓ header / body columns aligned</span>' : `<span class="bad">✗ columns misaligned [${m.colDiffs.join(', ')}]</span>`,
      m.bodyHOverflow > 0 ? `<span class="bad">✗ unexpected horizontal scrollbar (${m.bodyHOverflow}px), last column clipped</span>` : '<span class="ok">✓ no horizontal overflow</span>',
    ].join('<br>');
  }
}
