<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ProjectRepository;

/**
 * Project business logic: server-side validation, normalization, ordering.
 */
final class ProjectService
{
    public const TITLE_MAX = 200;
    public const DESCRIPTION_MAX = 5000;
    public const TAGS_MAX = 500;
    public const URL_MAX = 500;

    public function __construct(private readonly ProjectRepository $repo)
    {
    }

    /**
     * Validate raw admin form input.
     *
     * @param array<string, mixed> $input
     * @return list<string> list of human-readable errors (empty = valid)
     */
    public function validate(array $input): array
    {
        $errors = [];

        $title = trim((string) ($input['title'] ?? ''));
        if ($title === '') {
            $errors[] = 'Назва проєкту обовʼязкова.';
        } elseif (mb_strlen($title) > self::TITLE_MAX) {
            $errors[] = 'Назва проєкту задовга (максимум ' . self::TITLE_MAX . ' символів).';
        }

        $description = (string) ($input['description'] ?? '');
        if (mb_strlen($description) > self::DESCRIPTION_MAX) {
            $errors[] = 'Опис задовгий (максимум ' . self::DESCRIPTION_MAX . ' символів).';
        }

        $github = trim((string) ($input['github_url'] ?? ''));
        if ($github !== '') {
            if (mb_strlen($github) > self::URL_MAX || !isSafeUrl($github)) {
                $errors[] = 'Некоректний GitHub URL (дозволені лише http:// та https://).';
            }
        }

        $site = trim((string) ($input['site_url'] ?? ''));
        if ($site !== '') {
            if (mb_strlen($site) > self::URL_MAX || !isSafeUrl($site)) {
                $errors[] = 'Некоректний URL сайту (дозволені лише http:// та https://).';
            }
        }

        $image = trim((string) ($input['image_path'] ?? ''));
        if ($image !== '') {
            if (mb_strlen($image) > self::URL_MAX || !isSafeImagePath($image)) {
                $errors[] = 'Некоректний шлях до зображення.';
            }
        }

        $tagsRaw = (string) ($input['tags'] ?? '');
        if (mb_strlen($tagsRaw) > self::TAGS_MAX) {
            $errors[] = 'Забагато тегів (максимум ' . self::TAGS_MAX . ' символів).';
        }


        $sortOrder = $input['sort_order'] ?? 0;
        if (is_string($sortOrder)) {
            $sortOrder = trim($sortOrder);
            if ($sortOrder === '' ) {
                $sortOrder = '0';
            }
            if (!preg_match('/^\d+$/', $sortOrder)) {
                $errors[] = 'Порядок має бути цілим числом не менше 0.';
            }
        } elseif (!is_int($sortOrder) || $sortOrder < 0) {
            $errors[] = 'Порядок має бути цілим числом не менше 0.';
        }

        return $errors;
    }

    /**
     * Normalize validated input into a repository-ready record.
     *
     * @param array<string, mixed> $input
     * @return array{title: string, description: string, image_path: ?string, github_url: ?string, site_url: ?string, tags: string, sort_order: int, is_active: int}
     */
    public function normalize(array $input): array
    {
        $tags = formatTags((string) ($input['tags'] ?? ''));

        return [
            'title' => trim((string) ($input['title'] ?? '')),
            'description' => trim((string) ($input['description'] ?? '')),
            'image_path' => $this->nullableString($input['image_path'] ?? null),
            'github_url' => $this->nullableString($input['github_url'] ?? null),
            'site_url' => $this->nullableString($input['site_url'] ?? null),
            'tags' => joinTags($tags),
            'sort_order' => max(0, (int) (is_string($input['sort_order'] ?? null) ? trim((string) $input['sort_order']) : ($input['sort_order'] ?? 0))),
            'is_active' => $this->isChecked($input['is_active'] ?? null) ? 1 : 0,
            'slug' => $this->normalizeSlug($input['slug'] ?? '', (string) ($input['title'] ?? '')),
        ];
    }

    /**
     * Create a project. Returns [ok, errors, id].
     *
     * @param array<string, mixed> $input
     * @return array{ok: bool, errors: list<string>, id: int}
     */
    public function create(array $input): array
    {
        $errors = $this->validate($input);
        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors, 'id' => 0];
        }

        $data = $this->normalize($input);
        $data['slug'] = $this->uniqueSlug($data['slug'], 0);
        $id = $this->repo->create($data);

        return ['ok' => true, 'errors' => [], 'id' => $id];
    }

    /**
     * Update a project. Returns [ok, errors].
     *
     * @param array<string, mixed> $input
     * @return array{ok: bool, errors: list<string>}
     */
    public function update(int $id, array $input): array
    {
        $errors = $this->validate($input);
        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        if ($this->repo->find($id) === null) {
            return ['ok' => false, 'errors' => ['Проєкт не знайдено.']];
        }

        $data = $this->normalize($input);
        $data['slug'] = $this->uniqueSlug($data['slug'], $id);
        $this->repo->update($id, $data);

        return ['ok' => true, 'errors' => []];
    }

    /**
     * Toggle visibility. Returns new state or null if project missing.
     */
    public function toggleVisibility(int $id): ?bool
    {
        $project = $this->repo->find($id);
        if ($project === null) {
            return null;
        }

        $newState = ((int) $project['is_active']) !== 1;
        $this->repo->setActive($id, $newState);

        return $newState;
    }

    /**
     * Move a project up or down one position; renumbers ordering in a transaction.
     */
    public function move(int $id, string $direction): bool
    {
        $rows = $this->repo->all();
        $ids = array_map(static fn (array $row): int => (int) $row['id'], $rows);

        $pos = array_search($id, $ids, true);
        if ($pos === false) {
            return false;
        }

        $target = $direction === 'up' ? $pos - 1 : $pos + 1;
        if ($target < 0 || $target >= count($ids)) {
            return true;
        }

        $tmp = $ids[$pos];
        $ids[$pos] = $ids[$target];
        $ids[$target] = $tmp;

        return $this->repo->applyOrder($ids);
    }

    private function normalizeSlug(mixed $slug, string $title): string
    {
        $slug = trim((string) $slug);
        if ($slug === '') {
            return slugify($title);
        }

        return slugify($slug);
    }

    private function uniqueSlug(string $slug, int $exceptId): string
    {
        $slug = $slug === '' ? 'project' : $slug;
        $base = $slug;
        $n = 2;
        while ($this->repo->slugExists($slug, $exceptId)) {
            $slug = $base . '-' . $n;
            $n++;
        }

        return $slug;
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    private function isChecked(mixed $value): bool
    {
        return $value === true
            || $value === 1
            || $value === '1'
            || $value === 'on'
            || $value === 'true'
            || $value === 'checked';
    }
}
