const FOOTNOTE_TARGET_PATTERN =
  /^(?:#|t3:\/\/page\?uid=current#)fn-([1-9][0-9]*)$/;
const FOOTNOTE_REFERENCE_PATTERN =
  /^(?:#|t3:\/\/page\?uid=current#)fnref-([1-9][0-9]*)$/;

/**
 * @param {unknown} value
 * @param {RegExp} pattern
 * @returns {number|null}
 */
function parseFootnoteNumber(value, pattern) {
  if (typeof value !== 'string') {
    return null;
  }

  const match = value.match(pattern);
  return match ? Number.parseInt(match[1], 10) : null;
}

/**
 * @param {unknown} value
 * @returns {number|null}
 */
export function parseFootnoteTarget(value) {
  return parseFootnoteNumber(value, FOOTNOTE_TARGET_PATTERN);
}

/**
 * @param {unknown} value
 * @returns {number|null}
 */
export function parseFootnoteReference(value) {
  return parseFootnoteNumber(value, FOOTNOTE_REFERENCE_PATTERN);
}

/**
 * @param {Iterable<unknown>} values
 * @returns {number}
 */
export function getNextFootnoteNumber(values) {
  let maximum = 0;

  for (const value of values) {
    const number = typeof value === 'number' ? value : Number(value);

    if (Number.isSafeInteger(number) && number > maximum) {
      maximum = number;
    }
  }

  return maximum + 1;
}
