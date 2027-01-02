<?php

declare(strict_types=1);

namespace Mpc\MpCore\Upgrades;

use TYPO3\CMS\Core\Database\Connection;
use TYPO3\CMS\Core\Database\ConnectionPool;
use TYPO3\CMS\Install\Attribute\UpgradeWizard;
use TYPO3\CMS\Install\Updates\DatabaseUpdatedPrerequisite;
use TYPO3\CMS\Install\Updates\UpgradeWizardInterface;

/**
 * File references used to store an empty caption instead of NULL, which hid
 * the caption from the file metadata.
 */
#[UpgradeWizard('mpCoreEmptyFileReferenceCaption')]
final readonly class EmptyFileReferenceCaptionUpgradeWizard implements UpgradeWizardInterface
{
    private const TABLE = 'sys_file_reference';

    public function __construct(
        private ConnectionPool $connectionPool,
    ) {}

    public function getTitle(): string
    {
        return 'MP Core: Use file metadata captions for images without their own caption';
    }

    public function getDescription(): string
    {
        return 'Sets empty captions of file references to NULL, so that TYPO3 falls back to the '
            . 'caption from the file metadata. Captions with text stay unchanged.';
    }

    public function updateNecessary(): bool
    {
        // Connection::count() would skip hidden and deleted references.
        $queryBuilder = $this->getConnection()->createQueryBuilder();
        $queryBuilder->getRestrictions()->removeAll();
        $count = $queryBuilder
            ->count('uid')
            ->from(self::TABLE)
            ->where($queryBuilder->expr()->eq('caption', $queryBuilder->createNamedParameter('')))
            ->executeQuery()
            ->fetchOne();

        return (int)$count > 0;
    }

    public function executeUpdate(): bool
    {
        $this->getConnection()->update(self::TABLE, ['caption' => null], ['caption' => '']);

        return true;
    }

    public function getPrerequisites(): array
    {
        return [
            DatabaseUpdatedPrerequisite::class,
        ];
    }

    private function getConnection(): Connection
    {
        return $this->connectionPool->getConnectionForTable(self::TABLE);
    }
}
