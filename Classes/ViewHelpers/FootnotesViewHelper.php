<?php

declare(strict_types=1);

namespace Mpc\MpCore\ViewHelpers;

use Mpc\MpCore\Service\FootnotesAggregator;
use TYPO3Fluid\Fluid\Core\ViewHelper\AbstractViewHelper;

final class FootnotesViewHelper extends AbstractViewHelper
{
    protected $escapeOutput = false;

    public function __construct(
        private readonly FootnotesAggregator $footnotesAggregator,
    ) {}

    public function initializeArguments(): void
    {
        parent::initializeArguments();
        $this->registerArgument('heading', 'string', 'Localized accessible heading for the footnotes section.', true);
        $this->registerArgument('backlink', 'string', 'Localized accessible backlink label.', true);
    }

    public function render(): string
    {
        return $this->footnotesAggregator->aggregate(
            (string)$this->renderChildren(),
            (string)$this->arguments['heading'],
            (string)$this->arguments['backlink'],
        );
    }
}
