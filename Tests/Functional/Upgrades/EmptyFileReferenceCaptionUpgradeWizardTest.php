<?php

declare(strict_types=1);

namespace Mpc\MpCore\Tests\Functional\Upgrades;

use Mpc\MpCore\Tests\Support\MpCoreFunctionalTestCase;
use Mpc\MpCore\Tests\Support\MpCoreTcaManifest;
use Mpc\MpCore\Upgrades\EmptyFileReferenceCaptionUpgradeWizard;
use PHPUnit\Framework\Attributes\Test;
use TYPO3\CMS\Core\Database\Connection;

final class EmptyFileReferenceCaptionUpgradeWizardTest extends MpCoreFunctionalTestCase
{
    protected array $testExtensionsToLoad = MpCoreTcaManifest::FUNCTIONAL_TEST_EXTENSIONS;

    private Connection $connection;

    private EmptyFileReferenceCaptionUpgradeWizard $subject;

    protected function setUp(): void
    {
        parent::setUp();
        $this->connection = $this->getConnectionPool()->getConnectionForTable('sys_file_reference');
        $this->subject = new EmptyFileReferenceCaptionUpgradeWizard($this->getConnectionPool());
    }

    #[Test]
    public function newFileReferencesHaveNoCaptionOfTheirOwn(): void
    {
        $this->connection->insert('sys_file_reference', ['uid' => 1]);

        self::assertNull($this->fetchCaption(1));
        self::assertFalse($this->subject->updateNecessary());
    }

    #[Test]
    public function emptyCaptionsBecomeNullAndTextIsKept(): void
    {
        $this->connection->insert('sys_file_reference', ['uid' => 1, 'caption' => '']);
        $this->connection->insert('sys_file_reference', ['uid' => 2, 'caption' => 'Own caption']);
        $this->connection->insert('sys_file_reference', ['uid' => 3, 'caption' => '', 'hidden' => 1]);

        self::assertTrue($this->subject->updateNecessary());
        self::assertTrue($this->subject->executeUpdate());

        self::assertNull($this->fetchCaption(1));
        self::assertSame('Own caption', $this->fetchCaption(2));
        self::assertNull($this->fetchCaption(3));
        self::assertFalse($this->subject->updateNecessary());
    }

    #[Test]
    public function hiddenAndDeletedReferencesAloneMakeTheUpdateNecessary(): void
    {
        $this->connection->insert('sys_file_reference', ['uid' => 1, 'caption' => '', 'hidden' => 1]);
        self::assertTrue($this->subject->updateNecessary());
        $this->subject->executeUpdate();

        $this->connection->insert('sys_file_reference', ['uid' => 2, 'caption' => '', 'deleted' => 1]);
        self::assertTrue($this->subject->updateNecessary());
        $this->subject->executeUpdate();

        self::assertNull($this->fetchCaption(1));
        self::assertNull($this->fetchCaption(2));
        self::assertFalse($this->subject->updateNecessary());
    }

    private function fetchCaption(int $uid): ?string
    {
        $queryBuilder = $this->connection->createQueryBuilder();
        $queryBuilder->getRestrictions()->removeAll();
        $row = $queryBuilder
            ->select('caption')
            ->from('sys_file_reference')
            ->where($queryBuilder->expr()->eq('uid', $queryBuilder->createNamedParameter($uid, Connection::PARAM_INT)))
            ->executeQuery()
            ->fetchAssociative();
        self::assertIsArray($row);

        return $row['caption'];
    }
}
