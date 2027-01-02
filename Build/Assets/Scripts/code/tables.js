/**
 * Content tables: opt-in column sorting and accessible horizontal scrolling.
 *
 * Both are progressive enhancements of server-rendered tables. Without
 * JavaScript the table stays complete, readable and scrollable.
 */
import { i18n } from './i18n.js';

const SORTABLE_TABLE = 'table[data-table-sort]';
const SCROLL_REGION = '.table-responsive';

/** Header content that must not be moved into a <button>. */
const NOT_ALLOWED_IN_BUTTON = 'a, button, input, select, textarea, [tabindex], p, div, ul, ol, dl, table, figure';

/** A pinned first column wider than this share of the region would hide the data. */
const MAX_STICKY_COLUMN_RATIO = 0.4;

/** Pixels kept free between the pinned column and a focused element. */
const FOCUS_OUTLINE_SPACE = 8;

const EMPTY = Symbol('empty');

const normalize = (text) => text.replace(/\s+/g, ' ').trim();

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Parser for numbers as written in the page language, e.g. "1.234,50 €" (de)
 * or "$1,234.50" (en). Returns null for everything else, so "24.12.2026" or
 * "1.2.3" are never mistaken for numbers.
 *
 * @param {string} locale
 * @returns {(text: string) => number | null}
 */
export function createNumberParser(locale) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.8);
  const partValue = (type, fallback) => normalizeSeparator(parts.find((part) => part.type === type)?.value ?? fallback);
  const group = partValue('group', ',');
  const decimal = partValue('decimal', '.');
  const digits = `(?:\\d{1,3}(?:${escapeRegExp(group)}\\d{3})+|\\d+)(?:${escapeRegExp(decimal)}\\d+)?`;
  const pattern = new RegExp(`^([+\\-−–]?)\\s*(?:\\p{Sc}\\s*)?(${digits})(?:\\s*(?:\\p{Sc}|%|[A-Z]{3}))?$`, 'u');

  return (text) => {
    const match = pattern.exec(normalizeSeparator(text));
    if (!match) {
      return null;
    }
    const value = Number(match[2].replaceAll(group, '').replace(decimal, '.'));
    return match[1] && match[1] !== '+' ? -value : value;
  };
}

/** Typographic apostrophes and (narrow) no-break spaces are used as group separators. */
function normalizeSeparator(text) {
  return text.replace(/\s/g, ' ').replaceAll('’', "'");
}

/**
 * Sort key for unambiguous dates: "2026-12-24" and "24.12.2026".
 * Slash dates are skipped because day and month order depends on the region.
 *
 * @param {string} text
 * @returns {number | null}
 */
export function parseDate(text) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const dotted = /^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})$/.exec(text);
  if (!iso && !dotted) {
    return null;
  }
  const [year, month, day] = (iso ? iso.slice(1) : dotted.slice(1).reverse()).map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= 31 ? year * 10000 + month * 100 + day : null;
}

/**
 * Returns the row order for one column. A column is only treated as numeric or
 * as dates if every filled cell matches. Empty cells always stay at the end,
 * and equal values keep their current order.
 *
 * @param {string[]} values cell texts in current row order
 * @param {'ascending' | 'descending'} direction
 * @param {string} locale
 * @returns {number[]} indexes into values
 */
export function sortedIndexes(values, direction, locale) {
  const texts = values.map(normalize);
  const filled = texts.filter((text) => text !== '');
  const parser = [createNumberParser(locale), parseDate].find((parse) => filled.every((text) => parse(text) !== null));
  const keys = texts.map((text) => {
    if (text === '') {
      return EMPTY;
    }
    return parser ? parser(text) : text;
  });
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const compare = parser ? (a, b) => a - b : collator.compare;
  const factor = direction === 'descending' ? -1 : 1;

  return keys
    .map((_, index) => index)
    .sort((a, b) => {
      if (keys[a] === EMPTY || keys[b] === EMPTY) {
        return Number(keys[a] === EMPTY) - Number(keys[b] === EMPTY);
      }
      return factor * compare(keys[a], keys[b]);
    });
}

/**
 * Only simple data tables can be sorted without breaking their meaning: one
 * header row, one body and no merged cells.
 *
 * @param {HTMLTableElement} table
 * @returns {boolean}
 */
export function isSortable(table) {
  if (table.tHead?.rows.length !== 1 || table.tBodies.length !== 1 || table.tBodies[0].rows.length < 2) {
    return false;
  }
  const rows = [table.tHead.rows[0], ...table.tBodies[0].rows];
  const columnCount = rows[0].cells.length;
  return rows.every(
    (row) => row.cells.length === columnCount && [...row.cells].every((cell) => cell.colSpan === 1 && cell.rowSpan === 1)
  );
}

function sortBy(table, header, status) {
  const body = table.tBodies[0];
  const rows = [...body.rows];
  const direction = header.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
  const values = rows.map((row) => row.cells[header.cellIndex].textContent);
  const locale = document.documentElement.lang || 'en';

  body.append(...sortedIndexes(values, direction, locale).map((index) => rows[index]));

  // WAI-ARIA: aria-sort belongs on one header at a time.
  for (const cell of header.parentElement.cells) {
    cell.removeAttribute('aria-sort');
  }
  header.setAttribute('aria-sort', direction);

  // WCAG 4.1.3: not every screen reader reports a changed aria-sort by itself.
  const template = direction === 'ascending' ? i18n.tableSortedAscending : i18n.tableSortedDescending;
  status.textContent = template.replace('{{column}}', () => normalize(header.textContent));
}

/**
 * Follows the WAI-ARIA APG sortable table pattern: a native <button> inside the
 * <th>, so Enter, Space and focus work without extra key handling. The button
 * text is only the column title; screen readers repeat it for every cell.
 *
 * @param {HTMLTableElement} table
 */
export function enhanceSortableTable(table) {
  if (!isSortable(table)) {
    return;
  }

  // Next to the table, not in <body>: a modal dialog makes the rest of the page inert.
  const status = document.createElement('div');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  (table.closest(SCROLL_REGION) ?? table).after(status);

  for (const header of table.tHead.rows[0].cells) {
    if (header.tagName !== 'TH' || normalize(header.textContent) === '' || header.querySelector(NOT_ALLOWED_IN_BUTTON)) {
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.tableSortButton = '';
    button.append(...header.childNodes);
    button.addEventListener('click', () => sortBy(table, header, status));
    header.append(button);
  }
}

let captionCount = 0;

/**
 * WCAG 2.1.1 / 4.1.2: a scrollable table must be reachable by keyboard and have
 * a name. If everything fits, the extra tab stop and landmark are removed.
 *
 * @param {HTMLElement} region
 * @param {HTMLTableElement} table
 */
export function updateScrollRegion(region, table) {
  const isScrollable = region.scrollWidth > region.clientWidth + 1;
  const firstCell = table.tBodies[0]?.rows[0]?.cells[0];

  const isPinned =
    isScrollable &&
    firstCell?.tagName === 'TH' &&
    firstCell.offsetWidth <= region.clientWidth * MAX_STICKY_COLUMN_RATIO;

  region.toggleAttribute('data-sticky-column', isPinned);
  // WCAG 2.4.11: a focused button must not end up underneath the pinned column.
  region.style.scrollPaddingInlineStart = isPinned ? `${firstCell.offsetWidth + FOCUS_OUTLINE_SPACE}px` : '';

  if (!isScrollable) {
    for (const attribute of ['tabindex', 'role', 'aria-labelledby', 'aria-label']) {
      region.removeAttribute(attribute);
    }
    return;
  }

  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  if (table.caption && normalize(table.caption.textContent) !== '') {
    table.caption.id ||= `table-caption-${++captionCount}`;
    region.setAttribute('aria-labelledby', table.caption.id);
  } else {
    region.setAttribute('aria-label', i18n.tableScrollRegion);
  }
}

/**
 * @param {ParentNode} root
 */
export function initTables(root = document) {
  root.querySelectorAll(SORTABLE_TABLE).forEach(enhanceSortableTable);

  root.querySelectorAll(SCROLL_REGION).forEach((region) => {
    const table = region.querySelector(':scope > table');
    if (!table) {
      return;
    }
    // Browsers do not scroll to partly covered elements. Keyboard focus only:
    // moving the button during a mouse click would make the click miss.
    region.addEventListener('focusin', ({ target }) => {
      if (target !== region && target.matches(':focus-visible')) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    const observer = new ResizeObserver(() => updateScrollRegion(region, table));
    observer.observe(region);
    observer.observe(table);
  });
}
