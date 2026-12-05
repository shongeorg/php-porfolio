<?php

declare(strict_types=1);

namespace App\Repositories;

/**
 * SQLite data access for projects. Prepared statements everywhere.
 */
final class ProjectRepository
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    /** @return list<array<string, mixed>> active projects, ordered for display */
    public function allActive(): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM projects WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
        );
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /** @return list<array<string, mixed>> active projects, paginated */
    public function allActivePaginated(int $limit, int $offset): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM projects WHERE is_active = 1 ORDER BY sort_order ASC, id ASC LIMIT ? OFFSET ?'
        );
        $stmt->bindValue(1, max(1, $limit), \PDO::PARAM_INT);
        $stmt->bindValue(2, max(0, $offset), \PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /** @return list<array<string, mixed>> every project, paginated */
    public function allPaginated(int $limit, int $offset): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC LIMIT ? OFFSET ?');
        $stmt->bindValue(1, max(1, $limit), \PDO::PARAM_INT);
        $stmt->bindValue(2, max(0, $offset), \PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /** @return list<array<string, mixed>> every project, ordered */
    public function all(): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC');
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public function find(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /**
     * @param array{title: string, description: string, image_path: ?string, github_url: ?string, site_url: ?string, tags: string, sort_order: int, is_active: int, slug?: string} $data
     */
    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO projects (title, description, image_path, github_url, site_url, tags, sort_order, is_active, slug)
             VALUES (:title, :description, :image_path, :github_url, :site_url, :tags, :sort_order, :is_active, :slug)'
        );
        $stmt->execute([
            'title' => $data['title'],
            'description' => $data['description'],
            'image_path' => $data['image_path'],
            'github_url' => $data['github_url'],
            'site_url' => $data['site_url'],
            'tags' => $data['tags'],
            'sort_order' => $data['sort_order'],
            'is_active' => $data['is_active'],
            'slug' => $data['slug'] ?? '',
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * @param array{title: string, description: string, image_path: ?string, github_url: ?string, site_url: ?string, tags: string, sort_order: int, is_active: int} $data
     */
    public function update(int $id, array $data): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE projects SET
                title = :title,
                description = :description,
                image_path = :image_path,
                github_url = :github_url,
                site_url = :site_url,
                tags = :tags,
                sort_order = :sort_order,
                is_active = :is_active,
                slug = :slug,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = :id'
        );

        return $stmt->execute([
            'id' => $id,
            'title' => $data['title'],
            'description' => $data['description'],
            'image_path' => $data['image_path'],
            'github_url' => $data['github_url'],
            'site_url' => $data['site_url'],
            'tags' => $data['tags'],
            'sort_order' => $data['sort_order'],
            'is_active' => $data['is_active'],
            'slug' => $data['slug'] ?? '',
        ]);
    }

    /** @return array<string, mixed>|null */
    public function findBySlug(string $slug): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM projects WHERE slug = ? AND is_active = 1');
        $stmt->execute([$slug]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    public function slugExists(string $slug, int $exceptId = 0): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM projects WHERE slug = ? AND id <> ?');
        $stmt->execute([$slug, $exceptId]);

        return $stmt->fetchColumn() !== false;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->pdo->prepare('DELETE FROM projects WHERE id = ?');
        $stmt->execute([$id]);

        return $stmt->rowCount() > 0;
    }

    public function setActive(int $id, bool $active): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE projects SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
        );
        $stmt->execute([$active ? 1 : 0, $id]);

        return $stmt->rowCount() >= 0;
    }

    public function count(): int
    {
        return (int) $this->pdo->query('SELECT COUNT(*) FROM projects')->fetchColumn();
    }

    public function countActive(): int
    {
        return (int) $this->pdo->query('SELECT COUNT(*) FROM projects WHERE is_active = 1')->fetchColumn();
    }

    /**
     * Persist an explicit ordering. `$orderedIds` lists project ids in desired order.
     * Renumbers sort_order 1..N inside a transaction.
     *
     * @param list<int> $orderedIds
     */
    public function applyOrder(array $orderedIds): bool
    {
        $this->pdo->beginTransaction();
        try {
            $stmt = $this->pdo->prepare(
                'UPDATE projects SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
            );

            $position = 1;
            foreach ($orderedIds as $id) {
                $stmt->execute([$position, $id]);
                $position++;
            }

            $this->pdo->commit();

            return true;
        } catch (\Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }
    }

    public function pdo(): \PDO
    {
        return $this->pdo;
    }
}
