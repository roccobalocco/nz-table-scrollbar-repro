import { AfterViewChecked, Component, ElementRef, inject, signal } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';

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

interface Measure {
  headerRight: number;
  bodyRight: number;
  headerScrollbar: number;
  bodyScrollbar: number;
  bodyOverflows: boolean;
  bodyHOverflow: number;
  colDiffs: number[];
}

@Component({
  selector: 'app-root',
  imports: [NzTableModule, NzButtonModule],
  template: `
    <h2>nz-table with nzScroll.y: the vertical scrollbar is always rendered (body + header)</h2>
    <p>
      ng-zorro-antd 22.2.1 sets <code>overflow-y: scroll</code> on <code>.ant-table-body</code> and on
      <code>.ant-table-header</code> whenever <code>nzScroll.y</code> is set, so the scrollbar track is visible even when
      the content does not overflow, also in the header. There is no option to turn it off. Forcing
      <code>overflow-y: auto</code> hides it in the body, but the table layout (column widths, header gutter) is not
      recalculated when the scrollbar appears or disappears.
    </p>

    <div class="toolbar">
      <button nz-button [nzType]="rows().length === 3 ? 'primary' : 'default'" (click)="setRows(3)">3 rows (no overflow)</button>
      <button nz-button [nzType]="rows().length === 30 ? 'primary' : 'default'" (click)="setRows(30)">30 rows (overflow)</button>
    </div>

    <div class="panels">
      <div class="panel">
        <h3>A. Default behaviour</h3>
        <p>With 3 rows an empty scrollbar track is shown in the body <b>and in the header</b>.</p>
        <nz-table #tableA nzBordered nzSize="small" [nzData]="rows()" [nzScroll]="{ y: '240px' }" [nzShowPagination]="false" [nzFrontPagination]="false">
          <thead>
            <tr><th>Name</th><th>Age</th><th>Address</th></tr>
          </thead>
          <tbody>
            @for (row of tableA.data; track row.id) {
              <tr><td>{{ row.name }}</td><td>{{ row.age }}</td><td>{{ row.address }}</td></tr>
            }
          </tbody>
        </nz-table>
        <div class="measure" [innerHTML]="report(measureA())"></div>
      </div>

      <div class="panel">
        <h3>B. Workaround: <code>.ant-table-body {{ '{' }} overflow-y: auto !important {{ '}' }}</code></h3>
        <p>The scrollbar is gone when not needed, but column widths are not recalculated when it appears / disappears: switch 3 → 30 rows (horizontal overflow, last column clipped) and 30 → 3 rows. The header always keeps the scrollbar gutter.</p>
        <nz-table #tableB class="scrollbar-auto" nzBordered nzSize="small" [nzData]="rows()" [nzScroll]="{ y: '240px' }" [nzShowPagination]="false" [nzFrontPagination]="false">
          <thead>
            <tr><th>Name</th><th>Age</th><th>Address</th></tr>
          </thead>
          <tbody>
            @for (row of tableB.data; track row.id) {
              <tr><td>{{ row.name }}</td><td>{{ row.age }}</td><td>{{ row.address }}</td></tr>
            }
          </tbody>
        </nz-table>
        <div class="measure" [innerHTML]="report(measureB())"></div>
      </div>
    </div>

    <h3>Expected</h3>
    <ul>
      <li>The vertical scrollbar is rendered only when the body actually overflows (<code>overflow-y: auto</code>).</li>
      <li>The header reserves the scrollbar gutter only when the body has a scrollbar, so columns stay aligned in both cases.</li>
      <li>At least, an option to disable the scrollbar / gutter in the header.</li>
    </ul>
  `,
})
export class App implements AfterViewChecked {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly rows = signal<Row[]>(makeRows(3));
  readonly measureA = signal<Measure | null>(null);
  readonly measureB = signal<Measure | null>(null);

  setRows(n: number): void {
    this.rows.set(makeRows(n));
  }

  /** Measures the rendered DOM after every check and shows the numbers under each table. */
  ngAfterViewChecked(): void {
    const panels = this.host.nativeElement.querySelectorAll('.panel');
    setTimeout(() => {
      const a = this.measure(panels[0]);
      const b = this.measure(panels[1]);
      if (JSON.stringify(a) !== JSON.stringify(this.measureA())) this.measureA.set(a);
      if (JSON.stringify(b) !== JSON.stringify(this.measureB())) this.measureB.set(b);
    }, 100);
  }

  private measure(panel: Element | undefined): Measure | null {
    const header = panel?.querySelector<HTMLElement>('.ant-table-header');
    const body = panel?.querySelector<HTMLElement>('.ant-table-body');
    const lastTh = header?.querySelector<HTMLElement>('tr > th:last-of-type');
    const lastTd = body?.querySelector<HTMLElement>('tr.ant-table-row > td:last-of-type');
    if (!header || !body || !lastTh || !lastTd) return null;
    return {
      headerRight: Math.round(lastTh.getBoundingClientRect().right),
      bodyRight: Math.round(lastTd.getBoundingClientRect().right),
      headerScrollbar: header.offsetWidth - header.clientWidth,
      bodyScrollbar: body.offsetWidth - body.clientWidth,
      bodyOverflows: body.scrollHeight > body.clientHeight,
      bodyHOverflow: body.scrollWidth - body.clientWidth,
      colDiffs: [...header.querySelectorAll<HTMLElement>('tr > th')].map((th, i) => {
        const td = body.querySelectorAll<HTMLElement>('tr.ant-table-row > td')[i];
        return td ? Math.round(th.getBoundingClientRect().width - td.getBoundingClientRect().width) : 0;
      }),
    };
  }

  report(m: Measure | null): string {
    if (!m) return '';
    const needless = !m.bodyOverflows && (m.bodyScrollbar > 0 || m.headerScrollbar > 0);
    const colsAligned = m.colDiffs.every((d) => d === 0);
    return [
      `body overflows vertically: ${m.bodyOverflows}`,
      `scrollbar width → header: ${m.headerScrollbar}px, body: ${m.bodyScrollbar}px`,
      needless ? '<span class="bad">✗ scrollbar rendered although the content does not overflow</span>' : '<span class="ok">✓ no needless scrollbar</span>',
      `header − body column width (px): [${m.colDiffs.join(', ')}]`,
      colsAligned ? '<span class="ok">✓ header / body columns aligned</span>' : '<span class="bad">✗ header / body columns misaligned</span>',
      `body horizontal overflow: ${m.bodyHOverflow}px`,
      m.bodyHOverflow > 0 ? '<span class="bad">✗ unexpected horizontal scrollbar, last column clipped</span>' : '<span class="ok">✓ no horizontal overflow</span>',
    ].join('<br>');
  }
}
