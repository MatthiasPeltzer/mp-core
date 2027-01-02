<?php

declare(strict_types=1);

namespace Mpc\MpCore\Upgrades;

use TYPO3\CMS\Core\Database\Connection;
use TYPO3\CMS\Core\Database\ConnectionPool;
use TYPO3\CMS\Install\Attribute\UpgradeWizard;
use TYPO3\CMS\Install\Updates\DatabaseUpdatedPrerequisite;
use TYPO3\CMS\Install\Updates\UpgradeWizardInterface;

/**
 * Version 1.x saved Bootstrap 5 button classes such as "btn btn-primary" in
 * link layouts and rich text. Bootstrap 6 splits them into a variant and a
 * theme: "btn btn-solid theme-primary".
 */
#[UpgradeWizard('mpCoreButtonStyle')]
final readonly class ButtonStyleUpgradeWizard implements UpgradeWizardInterface
{
    private const LINK_LAYOUT_TABLE = 'tt_content';
    private const LINK_LAYOUT_FIELD = 'tx_link_layout';

    /**
     * Saved links can carry several button styles. The first match in this list
     * is the one version 1.x displayed: screen.css gave "primary" precedence,
     * the others followed the reverse order of the Bootstrap 5 stylesheet.
     */
    private const THEMES_BY_PRECEDENCE = [
        'primary',
        'danger',
        'warning',
        'info',
        'success',
        'tertiary',
        'secondary',
        'quaternary',
    ];

    public function __construct(
        private ConnectionPool $connectionPool,
    ) {}

    public function getTitle(): string
    {
        return 'MP Core: Convert saved button styles to Bootstrap 6';
    }

    public function getDescription(): string
    {
        return 'Replaces Bootstrap 5 button classes such as "btn btn-primary" with "btn btn-solid theme-primary" '
            . 'in the link layout of content elements and in the HTML of all rich text fields, including HTML '
            . 'content elements. Text that only mentions these class names stays unchanged.';
    }

    public function updateNecessary(): bool
    {
        foreach ($this->findChanges() as $ignored) {
            return true;
        }

        return false;
    }

    public function executeUpdate(): bool
    {
        foreach ($this->findChanges() as $change) {
            $this->connectionPool->getConnectionForTable($change['table'])->update(
                $change['table'],
                [$change['field'] => $change['value']],
                ['uid' => $change['uid']],
            );
        }

        return true;
    }

    public function getPrerequisites(): array
    {
        return [
            DatabaseUpdatedPrerequisite::class,
        ];
    }

    /**
     * @return \Generator<int, array{table: string, field: string, uid: int, value: string}>
     */
    private function findChanges(): \Generator
    {
        foreach ($this->fetchCandidates(self::LINK_LAYOUT_TABLE, self::LINK_LAYOUT_FIELD) as $uid => $value) {
            $converted = $this->convertClasses($value);
            if ($converted !== $value) {
                yield ['table' => self::LINK_LAYOUT_TABLE, 'field' => self::LINK_LAYOUT_FIELD, 'uid' => $uid, 'value' => $converted];
            }
        }

        foreach ($this->getRichTextFields() as [$table, $field]) {
            foreach ($this->fetchCandidates($table, $field) as $uid => $value) {
                $converted = $this->convertHtml($value);
                if ($converted !== $value) {
                    yield ['table' => $table, 'field' => $field, 'uid' => $uid, 'value' => $converted];
                }
            }
        }
    }

    /**
     * Includes hidden and deleted records and all workspaces, so that restored
     * or published content has the new classes as well.
     *
     * @return array<int, string>
     */
    private function fetchCandidates(string $table, string $field): array
    {
        $queryBuilder = $this->connectionPool->getQueryBuilderForTable($table);
        $queryBuilder->getRestrictions()->removeAll();
        $rows = $queryBuilder
            ->select('uid', $field)
            ->from($table)
            ->where($queryBuilder->expr()->like($field, $queryBuilder->createNamedParameter('%btn-%', Connection::PARAM_STR)))
            ->executeQuery()
            ->fetchAllAssociative();

        $candidates = [];
        foreach ($rows as $row) {
            $candidates[(int)$row['uid']] = (string)$row[$field];
        }

        return $candidates;
    }

    /**
     * @return list<array{string, string}>
     */
    private function getRichTextFields(): array
    {
        $fields = [];
        foreach ($GLOBALS['TCA'] ?? [] as $table => $tableConfiguration) {
            foreach ($tableConfiguration['columns'] ?? [] as $field => $column) {
                if (($column['config']['type'] ?? '') === 'text' && $this->isRichText($tableConfiguration, $field)) {
                    $fields[] = [(string)$table, (string)$field];
                }
            }
        }

        return $fields;
    }

    /**
     * @param array<string, mixed> $tableConfiguration
     */
    private function isRichText(array $tableConfiguration, string $field): bool
    {
        if ((bool)($tableConfiguration['columns'][$field]['config']['enableRichtext'] ?? false)) {
            return true;
        }
        foreach ($tableConfiguration['types'] ?? [] as $type) {
            if ((bool)($type['columnsOverrides'][$field]['config']['enableRichtext'] ?? false)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Only touches class attributes inside of tags, never text content.
     */
    private function convertHtml(string $html): string
    {
        return preg_replace_callback(
            '~<[a-z](?:[^<>"\']|"[^"]*"|\'[^\']*\')*+>~i',
            fn (array $tag): string => preg_replace_callback(
                '~(\sclass\s*=\s*)(["\'])(.*?)\2~is',
                fn (array $attribute): string => $attribute[1] . $attribute[2] . $this->convertClasses($attribute[3]) . $attribute[2],
                $tag[0],
            ) ?? $tag[0],
            $html,
        ) ?? $html;
    }

    private function convertClasses(string $classes): string
    {
        $tokens = preg_split('/\s+/', $classes, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        if (!in_array('btn', $tokens, true)) {
            return $classes;
        }

        $replacements = [];
        foreach (self::THEMES_BY_PRECEDENCE as $theme) {
            $replacements['btn-' . $theme] = ['btn-solid', 'theme-' . $theme];
            $replacements['btn-outline-' . $theme] = ['btn-outline', 'theme-' . $theme];
        }
        $displayed = array_values(array_intersect(array_keys($replacements), $tokens))[0] ?? null;
        if ($displayed === null) {
            return $classes;
        }

        $converted = [];
        foreach ($tokens as $token) {
            if ($token === $displayed) {
                array_push($converted, ...$replacements[$token]);
            } elseif (!isset($replacements[$token])) {
                $converted[] = $token;
            }
        }

        return implode(' ', array_unique($converted));
    }
}
