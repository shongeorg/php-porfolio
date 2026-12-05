<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Server-side pagination metadata + URL building.
 */
final class Pagination
{
    public readonly int $page;
    public readonly int $perPage;
    public readonly int $total;
    public readonly int $totalPages;
    public readonly int $offset;
    public readonly string $path;
    public readonly string $pageParam;
    /** @var array<string, scalar> */
    public readonly array $query;

    /**
     * @param array<string, scalar> $query
     */
    public function __construct(
        int $page,
        int $perPage,
        int $total,
        string $path,
        array $query = [],
        string $pageParam = 'page',
    ) {
        $this->perPage = max(1, $perPage);
        $this->total = max(0, $total);
        $this->totalPages = max(1, (int) ceil($this->total / $this->perPage));
        $this->page = max(1, min($page, $this->totalPages));
        $this->offset = ($this->page - 1) * $this->perPage;
        $this->path = $path === '' ? '/' : $path;
        $this->pageParam = $pageParam;
        $this->query = $query;
    }

    public static function fromRequest(Request $request, int $perPage, int $total, string $pageParam = 'page'): self
    {
        $page = (int) $request->input($pageParam, '1');
        if (!is_numeric($request->input($pageParam, '1'))) {
            $page = 1;
        }
        $page = max(1, $page);

        $query = [];
        foreach ($request->query as $key => $value) {
            if (is_string($key) && is_scalar($value) && $key !== $pageParam) {
                $query[$key] = $value;
            }
        }

        return new self($page, $perPage, $total, $request->path, $query, $pageParam);
    }

    public function hasPages(): bool
    {
        return $this->totalPages > 1;
    }

    public function hasPrevious(): bool
    {
        return $this->page > 1;
    }

    public function hasNext(): bool
    {
        return $this->page < $this->totalPages;
    }

    public function pageUrl(int $page): string
    {
        $query = $this->query;
        $query[$this->pageParam] = max(1, $page);

        return $this->path . '?' . http_build_query($query);
    }

    public function previousUrl(): string
    {
        return $this->pageUrl($this->page - 1);
    }

    public function nextUrl(): string
    {
        return $this->pageUrl($this->page + 1);
    }

    /**
     * @return list<int>
     */
    public function pageNumbers(int $window = 2): array
    {
        $start = max(1, $this->page - $window);
        $end = min($this->totalPages, $this->page + $window);
        $pages = [];
        for ($i = $start; $i <= $end; $i++) {
            $pages[] = $i;
        }

        return $pages;
    }
}
