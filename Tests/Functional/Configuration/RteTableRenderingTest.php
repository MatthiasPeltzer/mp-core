<?php

declare(strict_types=1);

namespace Mpc\MpCore\Tests\Functional\Configuration;

use Mpc\MpCore\Tests\Functional\Support\FunctionalSiteTrait;
use Mpc\MpCore\Tests\Support\MpCoreFunctionalTestCase;
use PHPUnit\Framework\Attributes\Test;
use TYPO3\TestingFramework\Core\Functional\Framework\Frontend\InternalRequest;

/**
 * Renders RTE tables through lib.parseFunc_RTE, including the HTML sanitizer.
 */
final class RteTableRenderingTest extends MpCoreFunctionalTestCase
{
    use FunctionalSiteTrait;

    protected array $testExtensionsToLoad = [
        'b13/container',
        'friendsoftypo3/content-blocks',
        'mpc/mp-core',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        $this->importCSVDataSet(__DIR__ . '/../Fixtures/pages.csv');
        $this->setUpFrontendRootPage(1, ['EXT:mp_core/Tests/Functional/Fixtures/TypoScript/RteTable.typoscript']);
        $this->writeMinimalSiteConfiguration();
    }

    #[Test]
    public function onlyTablesWithTheSortableStyleGetTheSortHook(): void
    {
        $response = $this->executeFrontendSubRequest((new InternalRequest('http://localhost/'))->withPageId(1));
        $body = (string)$response->getBody();

        self::assertSame(2, substr_count($body, '<figure class="table-responsive" tabindex="0">'));
        self::assertStringContainsString(
            '<table class="table table-striped table-hover" data-table-sort="true"><thead><tr><th>A</th>',
            $body,
        );
        self::assertStringContainsString(
            '<table class="table table-striped table-hover"><thead><tr><th>B</th>',
            $body,
        );
    }
}
