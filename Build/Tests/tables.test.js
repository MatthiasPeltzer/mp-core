// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createNumberParser,
  enhanceSortableTable,
  initTables,
  isSortable,
  parseDate,
  sortedIndexes,
  updateScrollRegion
} from '../Assets/Scripts/code/tables.js';

// i18n.js reads the page language once, on import.
vi.hoisted(() => {
  document.documentElement.lang = 'de';
});

const sorted = (values, direction = 'ascending', locale = 'de') =>
  sortedIndexes(values, direction, locale).map((index) => values[index]);

function render(html) {
  document.body.innerHTML = html;
  return document.querySelector('table');
}

const simpleTable = `
  <figure class="table-responsive" tabindex="0">
    <table data-table-sort="true">
      <caption>Preise</caption>
      <thead><tr><th>Artikel</th><th>Preis</th><th><a href="#info">Info</a></th><th></th></tr></thead>
      <tbody>
        <tr><th>Birne</th><td>10,00 €</td><td>a</td><td>x</td></tr>
        <tr><th>Äpfel</th><td>9,50 €</td><td>b</td><td>y</td></tr>
        <tr><th>Zitrone</th><td>1.200,00 €</td><td>c</td><td>z</td></tr>
      </tbody>
    </table>
  </figure>`;

const rowTitles = (table) => [...table.tBodies[0].rows].map((row) => row.cells[0].textContent);

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('createNumberParser', () => {
  it('reads numbers in the page language', () => {
    const de = createNumberParser('de');
    expect(de('1.234,50 €')).toBe(1234.5);
    expect(de('1234')).toBe(1234);
    expect(de('−5 %')).toBe(-5);
    expect(de('12\u00a0EUR')).toBe(12);
    expect(createNumberParser('en')('$1,234.50')).toBe(1234.5);
    expect(createNumberParser('fr')('1\u202f234,5')).toBe(1234.5);
  });

  it('rejects dates, versions and text', () => {
    const de = createNumberParser('de');
    for (const text of ['24.12.2026', '1.2.3', '1.10', 'U 1', '12 Stück', '']) {
      expect(de(text)).toBeNull();
    }
  });
});

describe('parseDate', () => {
  it('reads ISO and dotted dates only', () => {
    expect(parseDate('2026-12-24')).toBe(20261224);
    expect(parseDate('4.1.2026')).toBe(20260104);
    expect(parseDate('12/24/2026')).toBeNull();
    expect(parseDate('45.13.2026')).toBeNull();
  });
});

describe('sortedIndexes', () => {
  it('sorts text by language rules with natural numbers', () => {
    expect(sorted(['Zebra', 'Äpfel', 'Birne'])).toEqual(['Äpfel', 'Birne', 'Zebra']);
    expect(sorted(['U 10', 'U 2', 'U 1'])).toEqual(['U 1', 'U 2', 'U 10']);
  });

  it('sorts numbers and dates by value', () => {
    expect(sorted(['1.000', '20', '3,5'])).toEqual(['3,5', '20', '1.000']);
    expect(sorted(['01.02.2026', '15.01.2026', '31.12.2025'])).toEqual(['31.12.2025', '15.01.2026', '01.02.2026']);
  });

  it('keeps empty cells last in both directions', () => {
    expect(sorted(['', 'b', 'a'])).toEqual(['a', 'b', '']);
    expect(sorted(['', 'b', 'a'], 'descending')).toEqual(['b', 'a', '']);
  });

  it('keeps the order of equal values in both directions', () => {
    expect(sortedIndexes(['x', 'a', 'x'], 'ascending', 'de')).toEqual([1, 0, 2]);
    expect(sortedIndexes(['x', 'a', 'x'], 'descending', 'de')).toEqual([0, 2, 1]);
  });
});

describe('isSortable', () => {
  it('refuses merged cells, several header rows and missing headers', () => {
    expect(isSortable(render(simpleTable))).toBe(true);
    const body = '<tbody><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr></tbody>';
    const head = '<tr><th>A</th><th>B</th></tr>';
    expect(isSortable(render(`<table><thead>${head}</thead>${body}</table>`))).toBe(true);
    expect(isSortable(render(`<table>${body}</table>`))).toBe(false);
    expect(isSortable(render(`<table><thead>${head}${head}</thead>${body}</table>`))).toBe(false);
    expect(
      isSortable(render(`<table><thead>${head}</thead><tbody><tr><td colspan="2">1</td></tr><tr><td>3</td><td>4</td></tr></tbody></table>`))
    ).toBe(false);
  });
});

describe('enhanceSortableTable', () => {
  it('adds buttons named after the column and skips links and empty headers', () => {
    const table = render(simpleTable);
    enhanceSortableTable(table);
    const buttons = [...table.querySelectorAll('thead button')];
    expect(buttons.map((button) => button.textContent)).toEqual(['Artikel', 'Preis']);
    expect(table.querySelector('[aria-sort]')).toBeNull();
  });

  it('sorts, toggles the direction, keeps focus and announces the result', () => {
    const table = render(simpleTable);
    enhanceSortableTable(table);
    const [title, price] = table.querySelectorAll('thead button');
    const status = document.querySelector('.table-responsive + [role="status"]');

    price.focus();
    price.click();
    expect(rowTitles(table)).toEqual(['Äpfel', 'Birne', 'Zitrone']);
    expect(price.parentElement.getAttribute('aria-sort')).toBe('ascending');
    expect(status.textContent).toBe('Sortiert nach Preis, aufsteigend');
    expect(document.activeElement).toBe(price);

    price.click();
    expect(rowTitles(table)).toEqual(['Zitrone', 'Birne', 'Äpfel']);
    expect(status.textContent).toBe('Sortiert nach Preis, absteigend');

    title.click();
    expect(table.querySelectorAll('[aria-sort]')).toHaveLength(1);
    expect(title.parentElement.getAttribute('aria-sort')).toBe('ascending');
  });
});

describe('updateScrollRegion', () => {
  function measure(region, { scrollWidth, firstColumn }) {
    Object.defineProperty(region, 'clientWidth', { configurable: true, value: 300 });
    Object.defineProperty(region, 'scrollWidth', { configurable: true, value: scrollWidth });
    Object.defineProperty(region.querySelector('tbody th'), 'offsetWidth', { configurable: true, value: firstColumn });
  }

  it('names the region while it scrolls and removes the tab stop when it fits', () => {
    const table = render(simpleTable);
    const region = table.parentElement;

    measure(region, { scrollWidth: 600, firstColumn: 60 });
    updateScrollRegion(region, table);
    expect(region.getAttribute('role')).toBe('region');
    expect(region.tabIndex).toBe(0);
    expect(document.getElementById(region.getAttribute('aria-labelledby'))).toBe(table.caption);
    expect(region.hasAttribute('data-sticky-column')).toBe(true);
    expect(region.style.scrollPaddingInlineStart).toBe('68px');

    measure(region, { scrollWidth: 300, firstColumn: 60 });
    updateScrollRegion(region, table);
    for (const attribute of ['role', 'tabindex', 'aria-labelledby', 'data-sticky-column']) {
      expect(region.hasAttribute(attribute)).toBe(false);
    }
  });

  it('falls back to a generic name and does not pin a wide first column', () => {
    const table = render(simpleTable);
    table.caption.remove();
    const region = table.parentElement;
    measure(region, { scrollWidth: 600, firstColumn: 200 });
    updateScrollRegion(region, table);
    expect(region.getAttribute('aria-label')).toBe('Tabelle, horizontal scrollbar');
    expect(region.hasAttribute('data-sticky-column')).toBe(false);
  });
});

describe('initTables', () => {
  it('only makes opted-in tables sortable but observes every scroll region', () => {
    const observe = vi.fn();
    vi.stubGlobal('ResizeObserver', class { observe = observe; });
    render(simpleTable.replace(' data-table-sort="true"', '') + simpleTable);
    initTables();
    const [plain, sortable] = document.querySelectorAll('table');
    expect(plain.querySelector('button')).toBeNull();
    expect(sortable.querySelector('button')).not.toBeNull();
    expect(observe).toHaveBeenCalledTimes(4);
    vi.unstubAllGlobals();
  });
});
