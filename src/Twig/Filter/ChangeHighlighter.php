<?php

declare(strict_types=1);

/*
 * This file is part of the package t3o/get.typo3.org.
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * For the full copyright and license information, please read the
 * LICENSE file that was distributed with this source code.
 *
 * The TYPO3 project - inspiring people to share!
 */

namespace App\Twig\Filter;

use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

class ChangeHighlighter extends AbstractExtension
{
    /**
     * @return \Twig\TwigFilter[]
     */
    public function getFilters(): array
    {
        return [
            new TwigFilter(
                'changehighlighter',
                fn(string $changeList): ?string => $this->highlightChanges($changeList)
            ),
        ];
    }

    public function highlightChanges(string $changeList): ?string
    {
        $pattern = '#^<li>(?<commit>(?:\d{4}\-\d{2}\-\d{2}\s)?[a-f0-9]{10,40})(?<rest>.*?)(?<important>\[!!!\])?\[(?<type>[A-Z!]+)\](?<subject>.*)</li>$#m';
        $changeList = preg_replace_callback(
            $pattern,
            static fn(array $matches): string => sprintf(
                '<li class="change-list-item"><span class="tag-label tag-label-%s">%s</span><span class="change-list-subject">%s</span><span class="change-list-hash">%s</span></li>',
                strtolower($matches['type']),
                ucfirst(strtolower($matches['type'])),
                trim($matches['important'] . $matches['rest'] . $matches['subject']),
                $matches['commit']
            ),
            $changeList
        );

        return $changeList === null ? null : str_replace(
            ['<ul>', '<li>'],
            ['<ul class="change-list">', '<li class="change-list-item">'],
            $changeList
        );
    }
}
