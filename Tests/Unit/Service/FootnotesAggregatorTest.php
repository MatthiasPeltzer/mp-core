<?php

declare(strict_types=1);

namespace Mpc\MpCore\Tests\Unit\Service;

use Mpc\MpCore\Service\FootnotesAggregator;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

#[CoversClass(FootnotesAggregator::class)]
final class FootnotesAggregatorTest extends TestCase
{
    #[Test]
    public function aggregatesFootnotesAcrossContentElementsInReferenceOrder(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>First <sup><a href="#fn-1" id="fnref-1" aria-describedby="footnotes-heading">[1]</a></sup>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Footnotes</h2><ol><li id="fn-1" role="note">First note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
<div id="c20"><p>Second <sup><a href="#fn-1" id="fnref-1" aria-describedby="footnotes-heading">[1]</a></sup>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Footnotes</h2><ol><li id="fn-1" role="note">Second note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate($html, 'Footnotes', 'Back to reference');

        self::assertSame(1, substr_count($result, '<section aria-labelledby="footnotes-heading">'));
        self::assertSame(1, substr_count($result, 'id="footnotes-heading"'));
        self::assertStringContainsString('id="fnref-f-c10-1"', $result);
        self::assertStringContainsString('href="#fn-f-c10-1"', $result);
        self::assertStringContainsString('id="fnref-f-c20-1"', $result);
        self::assertStringContainsString('href="#fn-f-c20-1"', $result);
        self::assertStringContainsString('id="fn-f-c10-1" role="note"', $result);
        self::assertStringContainsString('id="fn-f-c20-1" role="note"', $result);
        self::assertStringContainsString('href="#fnref-f-c10-1" aria-label="Back to reference 1"', $result);
        self::assertStringContainsString('href="#fnref-f-c20-1" aria-label="Back to reference 2"', $result);
        self::assertMatchesRegularExpression(
            '/<\/div>\s*<div id="c20">.*<\/div>\s*<section aria-labelledby="footnotes-heading">/s',
            $result,
        );
    }

    #[Test]
    public function preservesContentWithoutFootnotesExactly(): void
    {
        $html = '<div id="c10"><p>No footnotes.</p></div>';

        self::assertSame(
            $html,
            (new FootnotesAggregator())->aggregate($html, 'Footnotes', 'Back to reference'),
        );
    }

    #[Test]
    public function keepsOneGlobalTargetForRepeatedReferencesInOneElement(): void
    {
        $html = <<<'HTML'
<div id="c10"><p><a href="#fn-1" id="fnref-1">[1]</a> and <a href="#fn-1" id="fnref-1">[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Footnotes</h2><ol><li id="fn-1" role="note">One.</li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate($html, 'Footnotes', 'Back to reference');

        self::assertSame(1, substr_count($result, 'id="fnref-f-c10-1"'));
        self::assertSame(1, substr_count($result, 'id="fnref-f-c10-1-2"'));
        self::assertSame(1, substr_count($result, 'id="fn-f-c10-1" role="note"'));
    }

    #[Test]
    public function preservesLocalizedBacklinkLabelsWhileRenumbering(): void
    {
        $html = <<<'HTML'
<div id="c10"><p><a href="#fn-1" id="fnref-1">[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Fußnoten</h2><ol><li id="fn-1" role="note">Eins. <a href="#fnref-1" aria-label="Zurück zum Verweis 1">↩</a></li></ol></section></div>
<div id="c20"><p><a href="#fn-1" id="fnref-1">[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Fußnoten</h2><ol><li id="fn-1" role="note">Zwei. <a href="#fnref-1" aria-label="Zurück zum Verweis 1">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate($html, 'Fußnoten', 'Zurück zum Verweis');

        self::assertStringContainsString('aria-label="Zurück zum Verweis 1"', $result);
        self::assertStringContainsString('aria-label="Zurück zum Verweis 2"', $result);
        self::assertStringContainsString(
            '<h2 id="footnotes-heading" class="visually-hidden">Fußnoten</h2>',
            $result,
        );
    }

    #[Test]
    public function replacesStoredBacklinkLanguageWithFrontendLanguage(): void
    {
        $html = <<<'HTML'
<div id="c10"><p><a href="#fn-1" id="fnref-1">[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-1" role="note">Eins. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate(
            $html,
            'Fußnoten',
            'Zurück zum Verweis',
        );

        self::assertStringContainsString(
            'aria-label="Zurück zum Verweis 1"',
            $result,
        );
        self::assertStringNotContainsString('Back to reference', $result);
    }

    #[Test]
    public function doesNotDuplicateAnAlreadyCorrectReferenceLabel(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>Text <a href="#fn-1" id="fnref-1"><sup>[1]</sup>[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Footnotes</h2><ol><li id="fn-1" role="note">One.</li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate($html, 'Footnotes', 'Back to reference');

        self::assertSame(1, substr_count($result, '[1]'));
        self::assertStringContainsString(
            '<sup><a href="#fn-f-c10-1" id="fnref-f-c10-1"',
            $result,
        );
    }

    #[Test]
    public function movesSuperscriptOutsideTheReferenceLink(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>Text <a href="#fn-1" id="fnref-1"><sup>[1]</sup></a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading">Footnotes</h2><ol><li id="fn-1" role="note">One.</li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate($html, 'Footnotes', 'Back to reference');

        self::assertStringContainsString(
            '<sup><a href="#fn-f-c10-1" id="fnref-f-c10-1"',
            $result,
        );
        self::assertStringNotContainsString('<a href="#fn-f-c10-1" id="fnref-f-c10-1"', str_replace(
            '<sup><a href="#fn-f-c10-1" id="fnref-f-c10-1"',
            '',
            $result,
        ));
        self::assertStringNotContainsString('<sup><sup>', $result);
    }

    #[Test]
    public function keepsLocalFootnotesAfterTheirContentElement(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>First <a href="#fn-1" id="fnref-1">[1]</a>.</p><section data-footnotes-placement="content" aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-1" role="note">First note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
<div id="c20"><p>Second <a href="#fn-1" id="fnref-1">[1]</a>.</p><section data-footnotes-placement="content" aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-1" role="note">Second note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate(
            $html,
            'Footnotes',
            'Back to reference',
        );

        self::assertSame(
            2,
            substr_count($result, '<section aria-labelledby="footnotes-heading-'),
        );
        self::assertStringContainsString('id="fnref-c-c10-1"', $result);
        self::assertStringContainsString('href="#fn-c-c10-1"', $result);
        self::assertStringContainsString('id="fn-c-c10-1" role="note"', $result);
        self::assertStringContainsString('id="fnref-c-c20-1"', $result);
        self::assertStringContainsString('href="#fn-c-c20-1"', $result);
        self::assertStringContainsString('id="fn-c-c20-1" role="note"', $result);
        self::assertMatchesRegularExpression(
            '/<div id="c10">.*<section aria-labelledby="footnotes-heading-c10">.*<\/div>.*<div id="c20">/s',
            $result,
        );
        self::assertStringNotContainsString('data-footnotes-placement', $result);
    }

    #[Test]
    public function mixesArticleAndLocalFootnotesWithinOneContentElement(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>Article <a href="#fn-1" id="fnref-1">[1]</a>. Local <a href="#fn-2" id="fnref-2">[2]</a>.</p><section data-footnotes-placement="article" aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-1" data-footnotes-placement="article" role="note">Global note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li><li id="fn-2" data-footnotes-placement="content" role="note">Local note. <a href="#fnref-2" aria-label="Back to reference 2">↩</a></li></ol></section></div>
<div id="c20"><p>Next <a href="#fn-1" id="fnref-1">[1]</a>.</p><section aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-1" role="note">Second global note. <a href="#fnref-1" aria-label="Back to reference 1">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate(
            $html,
            'Footnotes',
            'Back to reference',
        );

        self::assertSame(1, substr_count($result, '<section aria-labelledby="footnotes-heading">'));
        self::assertSame(1, substr_count($result, '<section aria-labelledby="footnotes-heading-c10">'));
        self::assertStringContainsString('id="fn-f-c10-1" role="note">Global note.', $result);
        self::assertStringContainsString('id="fn-f-c20-1" role="note">Second global note.', $result);
        self::assertStringContainsString('id="fn-c-c10-2" role="note">Local note.', $result);
        self::assertStringContainsString('href="#fnref-c-c10-2"', $result);
        self::assertStringContainsString(
            'id="fnref-c-c10-2" aria-describedby="footnotes-heading-c10">[1]</a>',
            $result,
        );
        self::assertStringNotContainsString('data-footnotes-placement', $result);
        self::assertMatchesRegularExpression(
            '/<div id="c10">.*<section aria-labelledby="footnotes-heading-c10">.*<\/div>.*<div id="c20">.*<section aria-labelledby="footnotes-heading">/s',
            $result,
        );
    }

    #[Test]
    public function ordersLocalNotesByReferenceOccurrenceInsteadOfStoredListOrder(): void
    {
        $html = <<<'HTML'
<div id="c10"><p>First local <a href="#fn-5" id="fnref-5">[3]</a>, second local <a href="#fn-6" id="fnref-6">[2]</a>, third local <a href="#fn-7" id="fnref-7">[1]</a>.</p><section data-footnotes-placement="content" aria-labelledby="footnotes-heading"><h2 id="footnotes-heading"></h2><ol><li id="fn-7" data-footnotes-placement="content" role="note">Seven. <a href="#fnref-7">↩</a></li><li id="fn-6" data-footnotes-placement="content" role="note">Six. <a href="#fnref-6">↩</a></li><li id="fn-5" data-footnotes-placement="content" role="note">Five. <a href="#fnref-5">↩</a></li></ol></section></div>
HTML;

        $result = (new FootnotesAggregator())->aggregate(
            $html,
            'Footnotes',
            'Back to reference',
        );

        self::assertMatchesRegularExpression(
            '/id="fnref-c-c10-5"[^>]*>\[1\].*id="fnref-c-c10-6"[^>]*>\[2\].*id="fnref-c-c10-7"[^>]*>\[3\]/s',
            $result,
        );
        self::assertMatchesRegularExpression(
            '/id="fn-c-c10-5"[^>]*>Five\..*id="fn-c-c10-6"[^>]*>Six\..*id="fn-c-c10-7"[^>]*>Seven\./s',
            $result,
        );
    }
}
