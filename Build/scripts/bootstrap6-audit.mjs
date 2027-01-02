#!/usr/bin/env node

import {readFileSync, readdirSync, statSync} from 'node:fs';
import {relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const buildRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const packageRoot = resolve(buildRoot, '..');
const sourceRoots = [
  resolve(buildRoot, 'Assets/Scss'),
  resolve(buildRoot, 'Assets/Scripts'),
  resolve(packageRoot, 'ContentBlocks'),
  resolve(packageRoot, 'Resources/Extensions'),
  resolve(packageRoot, 'Resources/Private')
];
const sourceExtensions = new Set(['.css', '.html', '.js', '.mjs', '.scss', '.vue', '.yml', '.yaml']);
const excludedPathParts = ['Administration', 'Backend', 'Static/JavaScripts/ckeditor'];
const patterns = [
  ['Sass @import', /@import\s/],
  ['v5 dialog/offcanvas/menu hook', /data-bs-(?:toggle|dismiss)="(?:modal|offcanvas|dropdown)"/],
  ['v5 component event', /(?:bs\.(?:modal|offcanvas|dropdown))/],
  ['v5 component class', /class=["'][^"']*(?<![-\w])(?:modal|offcanvas|dropdown-menu|dropdown-item|dropdown-toggle)(?![-\w])|\.(?:modal|offcanvas)(?![-\w])/],
  ['v5 responsive utility', /(?<![-\w])(?:col|d|g|gx|gy|offset|row-cols|m[setblrxy]?|p[setblrxy]?|container)-(?:sm|md|lg|xl|xxl)(?:-[\w-]+)?/],
  ['v5 button variant', /(?<![-\w])btn-(?:primary|secondary|success|danger|warning|info|light|dark)(?![-\w])/],
  ['v5 text utility', /(?<![-\w])(?:text-(?:primary|secondary|success|danger|warning|info|muted|body-secondary))(?![-\w])/],
  ['v5 form class', /(?<![-\w])(?:form-check(?:-input|-label)?|form-select)(?![-\w])/],
  ['v5 font utility', /(?<![-\w])fs-[1-6](?![-\w])/],
  ['v5 validation hook', /needs-validation|was-validated|popperConfig/],
  ['v5 custom property', /--bs-[\w-]+/],
  ['v5 transition state', /\.collapsing/],
  ['v5 carousel hook', /data-bs-ride|carousel-control-(?:prev|next)(?:-icon)?|carousel-dark|carousel-stacked/]
];

function collectFiles(directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      return collectFiles(path);
    }
    return sourceExtensions.has(entry.name.slice(entry.name.lastIndexOf('.'))) && statSync(path).isFile()
      ? [path]
      : [];
  });
}

const findings = [];

for (const file of sourceRoots.flatMap(collectFiles)) {
  const relativePath = relative(packageRoot, file).replaceAll('\\', '/');
  if (excludedPathParts.some((part) => relativePath.includes(part))) {
    continue;
  }

  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    patterns.forEach(([label, pattern]) => {
      if (pattern.test(line)) {
        findings.push(`${relativePath}:${index + 1}: ${label}: ${line.trim()}`);
      }
    });
  });
}

if (findings.length > 0) {
  console.error(findings.join('\n'));
  process.exit(1);
}

console.log('Bootstrap 6 audit passed.');
