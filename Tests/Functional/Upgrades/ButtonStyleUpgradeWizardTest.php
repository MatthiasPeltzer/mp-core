<?php

declare(strict_types=1);

namespace Mpc\MpCore\Tests\Functional\Upgrades;

use Mpc\MpCore\Tests\Support\MpCoreFunctionalTestCase;
use Mpc\MpCore\Tests\Support\MpCoreTcaManifest;
use Mpc\MpCore\Upgrades\ButtonStyleUpgradeWizard;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use TYPO3\CMS\Core\Database\Connection;

final class ButtonStyleUpgradeWizardTest extends MpCoreFunctionalTestCase
{
    protected array $testExtensionsToLoad = MpCoreTcaManifest::FUNCTIONAL_TEST_EXTENSIONS;

    private ButtonStyleUpgradeWizard $subject;

    protected function setUp(): void
    {
        parent::setUp();
        $this->subject = new ButtonStyleUpgradeWizard($this->getConnectionPool());
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function savedLinkLayouts(): iterable
    {
        yield 'primary' => ['btn btn-primary', 'btn btn-solid theme-primary'];
        yield 'secondary' => ['btn btn-secondary', 'btn btn-solid theme-secondary'];
        yield 'tertiary' => ['btn btn-tertiary', 'btn btn-solid theme-tertiary'];
        yield 'quaternary' => ['btn btn-quaternary', 'btn btn-solid theme-quaternary'];
    }

    #[Test]
    #[DataProvider('savedLinkLayouts')]
    public function linkLayoutsBecomeValuesTheEditorOffers(string $saved, string $expected): void
    {
        $this->insert('tt_content', ['uid' => 1, 'tx_link_layout' => $saved]);

        $this->assertWizardConverts();

        self::assertSame($expected, $this->fetchValue('tt_content', 'tx_link_layout', 1));
        self::assertContains(
            $expected,
            array_column($GLOBALS['TCA']['tt_content']['columns']['tx_link_layout']['config']['items'], 'value'),
        );
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function savedRichText(): iterable
    {
        yield 'other classes and attributes are kept' => [
            '<p><a class="btn btn-primary internal-link" href="t3://page?uid=380">Go</a></p>',
            '<p><a class="btn btn-solid theme-primary internal-link" href="t3://page?uid=380">Go</a></p>',
        ];
        yield 'class after an attribute that contains a bracket' => [
            '<a title="a > b" href="#" class=\'btn btn-secondary\'>Go</a>',
            '<a title="a > b" href="#" class=\'btn btn-solid theme-secondary\'>Go</a>',
        ];
        yield 'primary wins over other styles, as in version 1.x' => [
            '<a class="btn btn-primary btn btn-tertiary" href="#">Go</a>',
            '<a class="btn btn-solid theme-primary" href="#">Go</a>',
        ];
        yield 'later Bootstrap 5 style wins without primary' => [
            '<a class="btn btn-tertiary btn-secondary" href="#">Go</a>',
            '<a class="btn btn-solid theme-tertiary" href="#">Go</a>',
        ];
        yield 'outline' => [
            '<a class="btn btn-outline-primary btn-lg" href="#">Go</a>',
            '<a class="btn btn-outline theme-primary btn-lg" href="#">Go</a>',
        ];
        yield 'several links' => [
            '<a class="btn btn-primary" href="#">A</a><a class="download" href="#">B</a><a class="btn btn-tertiary" href="#">C</a>',
            '<a class="btn btn-solid theme-primary" href="#">A</a><a class="download" href="#">B</a><a class="btn btn-solid theme-tertiary" href="#">C</a>',
        ];
    }

    #[Test]
    #[DataProvider('savedRichText')]
    public function buttonsInRichTextAreConverted(string $saved, string $expected): void
    {
        $this->insert('tt_content', ['uid' => 1, 'CType' => 'text', 'bodytext' => $saved]);

        $this->assertWizardConverts();

        self::assertSame($expected, $this->fetchValue('tt_content', 'bodytext', 1));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function unaffectedRichText(): iterable
    {
        yield 'class names in text' => ['<p>Use <code class="rounded">btn btn-primary</code> here.</p>'];
        yield 'escaped markup' => ['<pre>&lt;a class="btn btn-primary"&gt;</pre>'];
        yield 'other attribute' => ['<a data-class="btn btn-primary" href="#">Go</a>'];
        yield 'without the base class' => ['<a class="btn-primary" href="#">Go</a>'];
        yield 'similar class name' => ['<a class="btn btn-primary-custom" href="#">Go</a>'];
        yield 'already converted' => ['<a class="btn  btn-solid theme-primary" href="#">Go</a>'];
    }

    #[Test]
    #[DataProvider('unaffectedRichText')]
    public function unaffectedRichTextDoesNotTriggerTheWizard(string $saved): void
    {
        $this->insert('tt_content', ['uid' => 1, 'CType' => 'text', 'bodytext' => $saved]);

        self::assertFalse($this->subject->updateNecessary());
        self::assertTrue($this->subject->executeUpdate());
        self::assertSame($saved, $this->fetchValue('tt_content', 'bodytext', 1));
    }

    #[Test]
    public function richTextFieldsOfOtherTablesAreConverted(): void
    {
        $this->insert('sys_file_metadata', ['uid' => 1, 'description' => '<a class="btn btn-primary" href="#">Go</a>']);

        $this->assertWizardConverts();

        self::assertSame(
            '<a class="btn btn-solid theme-primary" href="#">Go</a>',
            $this->fetchValue('sys_file_metadata', 'description', 1),
        );
    }

    #[Test]
    public function hiddenAndDeletedRecordsAreConverted(): void
    {
        $this->insert('tt_content', ['uid' => 1, 'tx_link_layout' => 'btn btn-primary', 'hidden' => 1]);
        $this->insert('tt_content', ['uid' => 2, 'tx_link_layout' => 'btn btn-primary', 'deleted' => 1]);
        $this->insert('tt_content', ['uid' => 3, 'tx_link_layout' => 'internal-link']);

        $this->assertWizardConverts();

        self::assertSame('btn btn-solid theme-primary', $this->fetchValue('tt_content', 'tx_link_layout', 1));
        self::assertSame('btn btn-solid theme-primary', $this->fetchValue('tt_content', 'tx_link_layout', 2));
        self::assertSame('internal-link', $this->fetchValue('tt_content', 'tx_link_layout', 3));
    }

    private function assertWizardConverts(): void
    {
        self::assertTrue($this->subject->updateNecessary());
        self::assertTrue($this->subject->executeUpdate());
        self::assertFalse($this->subject->updateNecessary());
    }

    /**
     * @param array<string, int|string> $record
     */
    private function insert(string $table, array $record): void
    {
        $this->getConnectionPool()->getConnectionForTable($table)->insert($table, $record);
    }

    private function fetchValue(string $table, string $field, int $uid): string
    {
        $queryBuilder = $this->getConnectionPool()->getQueryBuilderForTable($table);
        $queryBuilder->getRestrictions()->removeAll();

        return (string)$queryBuilder
            ->select($field)
            ->from($table)
            ->where($queryBuilder->expr()->eq('uid', $queryBuilder->createNamedParameter($uid, Connection::PARAM_INT)))
            ->executeQuery()
            ->fetchOne();
    }
}
