// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { initCodeCopy } from '../Assets/Scripts/code/codeCopy.js';

const writeText = vi.fn();
const observe = vi.fn();
let notifyResize;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<code>inline</code><pre><code>  first\n<span>&lt;second&gt;</span>\n</code></pre><pre><code>another</code></pre>';
  writeText.mockReset().mockResolvedValue(undefined);
  observe.mockClear();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) {
      notifyResize = callback;
    }

    observe = observe;
  });
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('adds one button per block and copies only the chosen snippet with its original whitespace', async () => {
  initCodeCopy();
  initCodeCopy();

  const buttons = document.querySelectorAll('button');
  expect(buttons).toHaveLength(2);
  const [button] = buttons;
  const panel = button.closest('.code-copy-panel');
  expect(panel.querySelector('pre')).not.toBeNull();
  expect(button.closest('pre')).toBeNull();
  expect(button.getAttribute('aria-label')).toBe('Copy code');
  expect(button.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  button.focus();
  button.click();
  await vi.waitFor(() => {
    expect(document.querySelector('[role="status"]').textContent).toBe('Copied!');
  });
  expect(writeText).toHaveBeenCalledExactlyOnceWith('  first\n<second>\n');
  expect(document.activeElement).toBe(button);
});

it('provides manual-copy instructions when the browser denies access', async () => {
  writeText.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
  initCodeCopy();
  document.querySelector('button').click();

  await vi.waitFor(() => {
    expect(document.querySelector('[role="status"]').textContent).toBe('Could not copy. Please copy the code manually.');
  });
});

it('clears visible feedback five seconds after the copy completes', async () => {
  initCodeCopy();
  document.querySelector('button').click();
  await vi.advanceTimersByTimeAsync(0);
  const status = document.querySelector('[role="status"]');

  await vi.advanceTimersByTimeAsync(4999);
  expect(status.textContent).toBe('Copied!');
  await vi.advanceTimersByTimeAsync(1);
  expect(status.textContent).toBe('');
});

it('clears the previous status on activation and ignores out-of-order clipboard results', async () => {
  initCodeCopy();
  const [firstButton, secondButton] = document.querySelectorAll('button');
  const [firstStatus, secondStatus] = document.querySelectorAll('[role="status"]');
  firstButton.click();
  await vi.advanceTimersByTimeAsync(0);
  expect(firstStatus.textContent).toBe('Copied!');

  let finishSecondCopy;
  writeText.mockImplementationOnce(() => new Promise((resolve) => {
    finishSecondCopy = resolve;
  }));
  secondButton.click();
  expect(firstStatus.textContent).toBe('');

  firstButton.click();
  await vi.advanceTimersByTimeAsync(0);
  finishSecondCopy();
  await vi.advanceTimersByTimeAsync(0);
  expect(firstStatus.textContent).toBe('Copied!');
  expect(secondStatus.textContent).toBe('');
});

it('adds a keyboard scroll stop only while a snippet overflows, without replacing existing tabindex', () => {
  const [block, explicitBlock] = document.querySelectorAll('pre');
  explicitBlock.tabIndex = -1;
  let width = 200;
  Object.defineProperties(block, {
    clientWidth: { get: () => width },
    scrollWidth: { value: 300 }
  });

  initCodeCopy();
  expect(observe).toHaveBeenCalledExactlyOnceWith(block);
  notifyResize([{ target: block }]);
  expect(block.getAttribute('tabindex')).toBe('0');
  width = 300;
  notifyResize([{ target: block }]);
  expect(block.hasAttribute('tabindex')).toBe(false);
  expect(explicitBlock.tabIndex).toBe(-1);
});

it('leaves the content unchanged when the Clipboard API is unavailable', () => {
  vi.stubGlobal('navigator', {});
  const content = document.body.innerHTML;
  initCodeCopy();
  expect(document.body.innerHTML).toBe(content);
});
