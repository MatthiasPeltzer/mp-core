import {describe, expect, it} from 'vitest';
import {
  getNextFootnoteNumber,
  parseFootnoteReference,
  parseFootnoteTarget
} from '../Assets/Static/JavaScripts/ckeditor/footnotes-utils-v2.js';

describe('footnote markup helpers', () => {
  it.each([
    ['#fn-1', 1],
    ['#fn-42', 42],
    ['t3://page?uid=current#fn-7', 7],
    ['#fn-0', null],
    ['#fn--1', null],
    ['t3://page?uid=42#fn-1', null],
    ['javascript:#fn-1', null],
    [null, null]
  ])('parses target %s as %s', (value, expected) => {
    expect(parseFootnoteTarget(value)).toBe(expected);
  });

  it.each([
    ['#fnref-1', 1],
    ['#fnref-99', 99],
    ['t3://page?uid=current#fnref-5', 5],
    ['#fn-1', null],
    ['#fnref-0', null]
  ])('parses backlink target %s as %s', (value, expected) => {
    expect(parseFootnoteReference(value)).toBe(expected);
  });

  it('continues after the highest existing footnote', () => {
    expect(getNextFootnoteNumber([1, 3, 2, 3, 'invalid', null])).toBe(4);
  });

  it('starts at one for an empty document', () => {
    expect(getNextFootnoteNumber([])).toBe(1);
  });
});
