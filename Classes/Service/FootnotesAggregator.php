<?php

declare(strict_types=1);

namespace Mpc\MpCore\Service;

final readonly class FootnotesAggregator
{
    private const HEADING_ID = 'footnotes-heading';
    private const PLACEMENT_ATTRIBUTE = 'data-footnotes-placement';
    private const PLACEMENT_CONTENT = 'content';

    public function aggregate(string $html, string $headingText, string $backlinkLabel): string
    {
        if (!str_contains($html, 'footnotes-heading')) {
            return $html;
        }

        $document = new \DOMDocument('1.0', 'UTF-8');
        $previousUseErrors = libxml_use_internal_errors(true);

        try {
            $loaded = $document->loadHTML(
                '<?xml encoding="UTF-8"><div data-mpc-footnotes-root>' . $html . '</div>',
                LIBXML_HTML_NODEFDTD | LIBXML_HTML_NOIMPLIED,
            );
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previousUseErrors);
        }

        if (!$loaded) {
            throw new \RuntimeException('Could not parse rendered article HTML for footnote aggregation.', 1797420001);
        }

        $xpath = new \DOMXPath($document);
        $root = $this->queryNodes($xpath, '//*[@data-mpc-footnotes-root]')[0] ?? null;

        if (!$root instanceof \DOMElement) {
            throw new \RuntimeException('Could not locate the article footnote aggregation root.', 1797420002);
        }

        $sections = $this->queryNodes(
            $xpath,
            './/section[@aria-labelledby="' . self::HEADING_ID . '"]',
            $root,
        );

        if ($sections === []) {
            return $html;
        }

        $globalNotes = [];
        $localNotes = [];
        $localSections = [];
        $localDisplayNumbers = [];

        foreach ($sections as $section) {
            if (!$section instanceof \DOMElement) {
                continue;
            }

            $scope = $this->findContentElementId($section);
            $sectionPlacement = $section->getAttribute(self::PLACEMENT_ATTRIBUTE);

            foreach ($this->queryNodes(
                $xpath,
                './/li[@role="note" and starts-with(@id, "fn-")]',
                $section,
            ) as $note) {
                if (!$note instanceof \DOMElement) {
                    continue;
                }

                $localNumber = $this->parseNumber($note->getAttribute('id'), 'fn-');

                if ($localNumber !== null) {
                    $key = $this->mappingKey($scope, $localNumber);
                    $placement = $note->getAttribute(self::PLACEMENT_ATTRIBUTE);
                    $isContentPlacement = $placement === self::PLACEMENT_CONTENT
                        || (
                            $placement === ''
                            && $sectionPlacement === self::PLACEMENT_CONTENT
                        );

                    if ($isContentPlacement) {
                        $localNotes[$key] = $note;
                        $localSections[$scope] = $section;
                    } else {
                        $globalNotes[$key] = $note;
                    }
                }
            }
        }

        $references = $this->queryNodes(
            $xpath,
            './/a[starts-with(@id, "fnref-") and starts-with(@href, "#fn-")]',
            $root,
        );
        $mapping = [];
        $referenceOccurrences = [];
        $localReferenceCounters = [];
        $nextNumber = 1;

        foreach ($references as $reference) {
            if (!$reference instanceof \DOMElement) {
                continue;
            }

            $localNumber = $this->parseNumber($reference->getAttribute('href'), '#fn-');

            if ($localNumber === null) {
                continue;
            }

            $key = $this->mappingKey($this->findContentElementId($reference), $localNumber);

            if (isset($localNotes[$key])) {
                $scope = (string)strstr($key, ':', true);
                $localNumber = (int)substr($key, strlen($scope) + 1);
                $localReferenceCounters[$scope] = ($localReferenceCounters[$scope] ?? 0) + 1;
                $localDisplayNumbers[$key] ??= $localReferenceCounters[$scope];
                $displayNumber = $localDisplayNumbers[$key];
                ['note' => $targetId, 'reference' => $referenceId] = $this->stableIds('c', $key);
                $referenceOccurrences[$key] = ($referenceOccurrences[$key] ?? 0) + 1;
                $uniqueReferenceId = $referenceOccurrences[$key] === 1
                    ? $referenceId
                    : $referenceId . '-' . $referenceOccurrences[$key];

                $reference->setAttribute('href', '#' . $targetId);
                $reference->setAttribute('id', $uniqueReferenceId);
                $reference->setAttribute(
                    'aria-describedby',
                    $this->localHeadingId($scope),
                );
                $this->replaceReferenceLabel($reference, $displayNumber, $document);
            } else {
                $mapping[$key] ??= $nextNumber++;
                $globalNumber = $mapping[$key];
                ['note' => $targetId, 'reference' => $referenceId] = $this->stableIds('f', $key);
                $referenceOccurrences[$key] = ($referenceOccurrences[$key] ?? 0) + 1;
                $uniqueReferenceId = $referenceOccurrences[$key] === 1
                    ? $referenceId
                    : $referenceId . '-' . $referenceOccurrences[$key];

                $reference->setAttribute('href', '#' . $targetId);
                $reference->setAttribute('id', $uniqueReferenceId);
                $reference->setAttribute('aria-describedby', self::HEADING_ID);
                $this->replaceReferenceLabel($reference, $globalNumber, $document);
            }

            $this->normalizeReferenceWrapper($reference, $document);
        }

        $orderedNotes = [];

        foreach ($globalNotes as $key => $note) {
            if (!isset($mapping[$key])) {
                $mapping[$key] = $nextNumber++;
            }

            $globalNumber = $mapping[$key];
            ['note' => $noteId, 'reference' => $referenceId] = $this->stableIds('f', $key);
            $this->updateNote(
                $note,
                $noteId,
                $referenceId,
                $backlinkLabel,
                $globalNumber,
                $xpath,
            );
            $note->removeAttribute(self::PLACEMENT_ATTRIBUTE);
            $orderedNotes[$globalNumber] = $note;
        }

        ksort($orderedNotes);

        foreach ($sections as $section) {
            if (!$section instanceof \DOMElement) {
                continue;
            }

            $scope = $this->findContentElementId($section);

            if (!isset($localSections[$scope])) {
                $section->parentNode?->removeChild($section);
            }
        }

        foreach ($localSections as $scope => $section) {
            $headingId = $this->localHeadingId($scope);
            $section->setAttribute('aria-labelledby', $headingId);
            $section->removeAttribute(self::PLACEMENT_ATTRIBUTE);
            $heading = $this->queryNodes(
                $xpath,
                './/h2[@id="' . self::HEADING_ID . '"]',
                $section,
            )[0] ?? null;

            if ($heading instanceof \DOMElement) {
                $heading->setAttribute('id', $headingId);
                $heading->setAttribute('class', 'visually-hidden');
                $heading->textContent = $headingText;
            }
        }

        foreach ($localNotes as $key => $note) {
            [$scope] = explode(':', $key, 2);
            $displayNumber = $localDisplayNumbers[$key]
                ?? (($localReferenceCounters[$scope] ?? 0) + 1);
            $localDisplayNumbers[$key] = $displayNumber;
            $localReferenceCounters[$scope] = max(
                $localReferenceCounters[$scope] ?? 0,
                $displayNumber,
            );
            ['note' => $noteId, 'reference' => $referenceId] = $this->stableIds('c', $key);

            $this->updateNote(
                $note,
                $noteId,
                $referenceId,
                $backlinkLabel,
                $displayNumber,
                $xpath,
            );
            $note->removeAttribute(self::PLACEMENT_ATTRIBUTE);
        }

        foreach ($localSections as $scope => $section) {
            $list = $this->queryNodes(
                $xpath,
                './/ol',
                $section,
            )[0] ?? null;

            if (!$list instanceof \DOMElement) {
                continue;
            }

            $localNotesForScope = array_filter(
                $localNotes,
                static fn (string $key): bool => str_starts_with($key, $scope . ':'),
                ARRAY_FILTER_USE_KEY,
            );

            uasort(
                $localNotesForScope,
                fn (\DOMElement $left, \DOMElement $right): int =>
                    $this->localNoteDisplayNumber($left, $localDisplayNumbers)
                    <=> $this->localNoteDisplayNumber($right, $localDisplayNumbers),
            );

            foreach ($localNotesForScope as $note) {
                $list->appendChild($note);
            }
        }

        if ($orderedNotes !== []) {
            $mergedSection = $document->createElement('section');
            $mergedSection->setAttribute('aria-labelledby', self::HEADING_ID);

            $mergedHeading = $document->createElement('h2');
            $mergedHeading->setAttribute('id', self::HEADING_ID);
            $mergedHeading->setAttribute('class', 'visually-hidden');
            $mergedHeading->appendChild($document->createTextNode($headingText));

            $list = $document->createElement('ol');

            foreach ($orderedNotes as $note) {
                $list->appendChild($note);
            }

            $mergedSection->appendChild($mergedHeading);
            $mergedSection->appendChild($list);
            $root->appendChild($mergedSection);
        }

        $result = '';

        foreach ($root->childNodes as $child) {
            $saved = $document->saveHTML($child);

            if ($saved === false) {
                throw new \RuntimeException('Could not serialize aggregated article footnotes.', 1797420003);
            }

            $result .= $saved;
        }

        return $result;
    }

    /**
     * @return list<\DOMNode>
     */
    private function queryNodes(\DOMXPath $xpath, string $expression, ?\DOMNode $context = null): array
    {
        $nodes = $context === null
            ? $xpath->query($expression)
            : $xpath->query($expression, $context);

        if ($nodes === false) {
            return [];
        }

        $result = [];

        foreach ($nodes as $node) {
            if ($node instanceof \DOMNode) {
                $result[] = $node;
            }
        }

        return $result;
    }

    private function findContentElementId(\DOMNode $node): string
    {
        $parent = $node->parentNode;

        while ($parent instanceof \DOMNode) {
            if ($parent instanceof \DOMElement
                && preg_match('/^c[1-9][0-9]*$/', $parent->getAttribute('id')) === 1
            ) {
                return $parent->getAttribute('id');
            }

            $parent = $parent->parentNode;
        }

        return 'article';
    }

    private function mappingKey(string $scope, int $localNumber): string
    {
        return $scope . ':' . $localNumber;
    }

    /**
     * @param array<string, int> $displayNumbers
     */
    private function localNoteDisplayNumber(
        \DOMElement $note,
        array $displayNumbers,
    ): int {
        $scope = $this->findContentElementId($note);
        $number = $this->parseNumber($note->getAttribute('id'), 'fn-c-' . $scope . '-')
            ?? $this->parseNumber($note->getAttribute('id'), 'fn-');

        return $displayNumbers[$this->mappingKey($scope, $number ?? 0)] ?? PHP_INT_MAX;
    }

    /**
     * @return array{note: string, reference: string}
     */
    private function stableIds(string $placement, string $key): array
    {
        [$scope, $noteKey] = explode(':', $key, 2);
        $suffix = $placement . '-' . $scope . '-' . $noteKey;

        return [
            'note' => 'fn-' . $suffix,
            'reference' => 'fnref-' . $suffix,
        ];
    }

    private function localHeadingId(string $scope): string
    {
        return self::HEADING_ID . '-' . $scope;
    }

    private function parseNumber(string $value, string $prefix): ?int
    {
        if (!str_starts_with($value, $prefix)) {
            return null;
        }

        $number = substr($value, strlen($prefix));

        if (preg_match('/^[1-9][0-9]*$/', $number) !== 1) {
            return null;
        }

        $parsed = filter_var($number, FILTER_VALIDATE_INT);

        return is_int($parsed) ? $parsed : null;
    }

    private function replaceReferenceLabel(
        \DOMElement $reference,
        int $globalNumber,
        \DOMDocument $document,
    ): void {
        $xpath = new \DOMXPath($document);
        $labelFound = false;

        foreach ($this->queryNodes($xpath, './/text()', $reference) as $textNode) {
            if (!$textNode instanceof \DOMText) {
                continue;
            }

            $replacement = preg_replace(
                '/\[[0-9]+\]/',
                '[' . $globalNumber . ']',
                $textNode->nodeValue ?? '',
            );

            if ($replacement === null || $replacement === ($textNode->nodeValue ?? '')) {
                if (preg_match('/\[[0-9]+\]/', $textNode->nodeValue ?? '') === 1) {
                    if ($labelFound) {
                        $textNode->parentNode?->removeChild($textNode);
                    } else {
                        $labelFound = true;
                    }
                }

                continue;
            }

            if ($labelFound) {
                $textNode->parentNode?->removeChild($textNode);
            } else {
                $textNode->nodeValue = $replacement;
                $labelFound = true;
            }
        }

        if (!$labelFound) {
            $reference->appendChild($document->createTextNode('[' . $globalNumber . ']'));
        }
    }

    private function normalizeReferenceWrapper(
        \DOMElement $reference,
        \DOMDocument $document,
    ): void {
        $xpath = new \DOMXPath($document);

        foreach ($this->queryNodes($xpath, './/sup|.//sub', $reference) as $wrapper) {
            if (!$wrapper instanceof \DOMElement || $wrapper->parentNode === null) {
                continue;
            }

            while ($wrapper->firstChild !== null) {
                $wrapper->parentNode->insertBefore($wrapper->firstChild, $wrapper);
            }

            $wrapper->parentNode->removeChild($wrapper);
        }

        $parent = $reference->parentNode;

        if ($parent instanceof \DOMElement && $parent->tagName === 'sup') {
            return;
        }

        if ($parent === null) {
            throw new \RuntimeException('Footnote reference has no parent element.', 1797420004);
        }

        $sup = $document->createElement('sup');
        $parent->insertBefore($sup, $reference);
        $sup->appendChild($reference);
    }

    private function updateNote(
        \DOMElement $note,
        string $noteId,
        string $referenceId,
        string $backlinkLabel,
        int $displayNumber,
        \DOMXPath $xpath,
    ): void {
        $note->setAttribute('id', $noteId);
        $note->setAttribute('role', 'note');

        foreach ($xpath->query('.//a[starts-with(@href, "#fnref-")]', $note) ?: [] as $backlink) {
            if (!$backlink instanceof \DOMElement) {
                continue;
            }

            $backlink->setAttribute('href', '#' . $referenceId);
            $backlink->setAttribute(
                'aria-label',
                $backlinkLabel . ' ' . $displayNumber,
            );
        }
    }
}
