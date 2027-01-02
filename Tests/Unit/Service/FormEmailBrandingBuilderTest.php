<?php

declare(strict_types=1);

namespace Mpc\MpCore\Tests\Unit\Service;

use Mpc\MpCore\Service\FormEmailBrandingBuilder;
use Mpc\MpCore\Service\SiteLogoResolver;
use TYPO3\CMS\Core\LinkHandling\LinkService;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;
use Psr\Http\Message\ServerRequestInterface;
use GuzzleHttp\Psr7\Uri;
use TYPO3\CMS\Core\Resource\File;
use TYPO3\CMS\Core\Resource\ResourceFactory;
use TYPO3\CMS\Core\Routing\RouterInterface;
use TYPO3\CMS\Core\Site\Entity\Site;
use TYPO3\CMS\Core\Site\Entity\SiteLanguage;
use TYPO3\CMS\Core\Site\Entity\SiteSettings;

#[CoversClass(FormEmailBrandingBuilder::class)]
final class FormEmailBrandingBuilderTest extends TestCase
{
    #[Test]
    public function buildFromRequestReturnsEmptyWithoutSite(): void
    {
        $request = $this->createMock(ServerRequestInterface::class);
        $request->method('getAttribute')->with('site')->willReturn(null);

        $builder = new FormEmailBrandingBuilder(new SiteLogoResolver(
            $this->createMock(ResourceFactory::class),
            $this->createMock(LinkService::class),
        ));
        self::assertSame([], $builder->buildFromRequest($request));
    }

    #[Test]
    public function buildFromRequestMergesLogoColorsAndCustomFooter(): void
    {
        $file = $this->createMock(File::class);
        $file->method('getPublicUrl')->willReturn('https://example.test/fileadmin/logo.png');
        $file->method('getProperty')->willReturnCallback(
            static fn (string $property): int => match ($property) {
                'width' => 180,
                'height' => 180,
                default => 0,
            },
        );
        $linkService = $this->createMock(LinkService::class);
        $linkService->method('resolveByStringRepresentation')
            ->with('t3://file?uid=5')
            ->willReturn(['file' => $file]);
        $logoResolver = new SiteLogoResolver($this->createMock(ResourceFactory::class), $linkService);

        $settings = SiteSettings::createFromSettingsTree([
            'form.email.logo' => 't3://file?uid=5',
            'form.email.logoAlt' => 'mpcore',
            'form.email.footerText' => '<p>Custom footer</p>',
            'form.email.headerColor' => '',
            'form.email.footerColor' => '',
            'mpcConsent.imprintPage' => 0,
            'mpcConsent.privacyPolicyPage' => 0,
        ]);

        $site = $this->createMock(Site::class);
        $site->method('getRootPageId')->willReturn(1);
        $site->method('getBase')->willReturn(new Uri('https://example.test/'));
        $router = $this->createMock(RouterInterface::class);
        $router->method('generateUri')->willReturn(new Uri('https://example.test/'));
        $site->method('getRouter')->willReturn($router);
        $site->method('getConfiguration')->willReturn([
            'color-primary' => '#112233',
            'color-secondary' => '#445566',
            'color-tertiary' => '#778899',
            'websiteTitle' => 'Site title',
            'copyrightText' => 'mpcore',
        ]);
        $site->method('getSettings')->willReturn($settings);
        $site->method('getIdentifier')->willReturn('mpc');

        $language = $this->createMock(SiteLanguage::class);
        $language->method('toArray')->willReturn([
            'websiteTitle' => 'DE title',
        ]);
        $language->method('getLanguageId')->willReturn(0);

        $request = $this->createMock(ServerRequestInterface::class);
        $request->method('getAttribute')->willReturnMap([
            ['site', null, $site],
            ['language', null, $language],
        ]);

        $builder = new FormEmailBrandingBuilder($logoResolver);
        $brand = $builder->buildFromRequest($request);

        self::assertSame('https://example.test/fileadmin/logo.png', $brand['logoUrl']);
        self::assertSame(48, $brand['logoWidth']);
        self::assertSame(48, $brand['logoHeight']);
        self::assertSame('mpcore', $brand['logoAlt']);
        self::assertSame('https://example.test/', $brand['homeUrl']);
        self::assertSame('#112233', $brand['headerBackgroundColor']);
        self::assertSame('#445566', $brand['footerBackgroundColor']);
        self::assertSame('<p>Custom footer</p>', $brand['footerText']);
        self::assertSame('Custom footer', $brand['footerTextPlain']);
    }

    #[Test]
    public function buildFromRequestBuildsPlainFooterWithLegalUrls(): void
    {
        $logoResolver = new SiteLogoResolver($this->createMock(ResourceFactory::class), $this->createMock(LinkService::class));

        $settings = SiteSettings::createFromSettingsTree([
            'form.email.logo' => '',
            'form.email.footerText' => '',
            'mpcConsent.imprintPage' => 10,
            'mpcConsent.privacyPolicyPage' => 11,
        ]);

        $site = $this->createMock(Site::class);
        $site->method('getRootPageId')->willReturn(1);
        $site->method('getBase')->willReturn(new Uri('https://example.test/'));
        $router = $this->createMock(RouterInterface::class);
        $router->method('generateUri')->willReturnCallback(
            static fn (int|string $pageUid): Uri => new Uri('https://example.test/page-' . $pageUid)
        );
        $site->method('getRouter')->willReturn($router);
        $site->method('getConfiguration')->willReturn(['copyrightText' => 'mpc GmbH']);
        $site->method('getSettings')->willReturn($settings);
        $site->method('getIdentifier')->willReturn('mpc');

        $language = $this->createMock(SiteLanguage::class);
        $language->method('toArray')->willReturn([]);
        $language->method('getLanguageId')->willReturn(0);

        $request = $this->createMock(ServerRequestInterface::class);
        $request->method('getAttribute')->willReturnMap([
            ['site', null, $site],
            ['language', null, $language],
        ]);

        $brand = (new FormEmailBrandingBuilder($logoResolver))->buildFromRequest($request);

        self::assertStringContainsString('©', $brand['footerTextPlain']);
        self::assertStringContainsString('mpc GmbH', $brand['footerTextPlain']);
        self::assertStringContainsString('Impressum: https://example.test/page-10', $brand['footerTextPlain']);
        self::assertStringContainsString('Datenschutz: https://example.test/page-11', $brand['footerTextPlain']);
    }

    #[Test]
    public function buildFromRequestPlainFooterOmitsUnsafeHyperlinks(): void
    {
        $logoResolver = new SiteLogoResolver($this->createMock(ResourceFactory::class), $this->createMock(LinkService::class));

        $settings = SiteSettings::createFromSettingsTree([
            'form.email.logo' => '',
            'form.email.footerText' => '<p>Safe <a href="https://example.test/legal">Legal</a> '
                . '<a href="javascript:alert(1)">Bad</a></p>',
        ]);

        $site = $this->createMock(Site::class);
        $site->method('getRootPageId')->willReturn(1);
        $site->method('getBase')->willReturn(new Uri('https://example.test/'));
        $router = $this->createMock(RouterInterface::class);
        $router->method('generateUri')->willReturn(new Uri('https://example.test/'));
        $site->method('getRouter')->willReturn($router);
        $site->method('getConfiguration')->willReturn([]);
        $site->method('getSettings')->willReturn($settings);
        $site->method('getIdentifier')->willReturn('mpc');

        $language = $this->createMock(SiteLanguage::class);
        $language->method('toArray')->willReturn([]);
        $language->method('getLanguageId')->willReturn(0);

        $request = $this->createMock(ServerRequestInterface::class);
        $request->method('getAttribute')->willReturnMap([
            ['site', null, $site],
            ['language', null, $language],
        ]);

        $brand = (new FormEmailBrandingBuilder($logoResolver))->buildFromRequest($request);

        self::assertStringContainsString('Legal: https://example.test/legal', $brand['footerTextPlain']);
        self::assertStringNotContainsString('javascript:', $brand['footerTextPlain']);
        self::assertStringContainsString('Bad', $brand['footerTextPlain']);
    }
}
