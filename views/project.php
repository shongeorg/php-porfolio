<section class="container">
    <p><a href="<?= e(appUrl('')) ?>#projects">← До проєктів</a></p>
    <article class="project-detail">
        <h1><?= e($project['title']) ?></h1>
        <?php if (!empty($project['image_path']) && isSafeImagePath((string) $project['image_path'])): ?>
            <img class="project-detail__image" src="<?= e(appUrl(ltrim((string) $project['image_path'], '/'))) ?>" alt="<?= e($project['title']) ?>">
        <?php endif; ?>
        <?php if (trim((string) $project['description']) !== ''): ?>
            <p><?= e($project['description']) ?></p>
        <?php endif; ?>
        <?php $tags = formatTags((string) ($project['tags'] ?? '')); ?>
        <?php if ($tags !== []): ?>
            <ul class="inline-list" aria-label="Технології"><?php foreach ($tags as $tag): ?><li class="tag"><?= e($tag) ?></li><?php endforeach; ?></ul>
        <?php endif; ?>
        <div class="project-card__footer">
            <?php $github = trim((string) ($project['github_url'] ?? '')); ?>
            <?php if ($github !== '' && isSafeUrl($github)): ?><a class="btn btn--secondary" href="<?= e($github) ?>" target="_blank" rel="noopener noreferrer">GitHub</a><?php endif; ?>
            <?php $site = trim((string) ($project['site_url'] ?? '')); ?>
            <?php if ($site !== '' && isSafeUrl($site)): ?><a class="btn btn--primary" href="<?= e($site) ?>" target="_blank" rel="noopener noreferrer">Сайт</a><?php endif; ?>
        </div>
    </article>
</section>
