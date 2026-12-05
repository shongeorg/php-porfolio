<article class="project-card">
    <div class="project-card__media">
        <?php if (!empty($project['image_path']) && isSafeImagePath((string) $project['image_path'])): ?>
            <img src="<?= e(appUrl(ltrim((string) $project['image_path'], '/'))) ?>" alt="<?= e($project['title']) ?>" loading="lazy">
        <?php else: ?>
            <span class="project-card__media-fallback" aria-hidden="true"><?= e(mb_substr((string) $project['title'], 0, 1)) ?></span>
        <?php endif; ?>
    </div>
    <div class="project-card__body">
        <h3 class="project-card__title"><?= e($project['title']) ?></h3>
        <?php if (trim((string) $project['description']) !== ''): ?>
            <p class="project-card__desc"><?= e($project['description']) ?></p>
        <?php endif; ?>
        <?php $tags = formatTags((string) ($project['tags'] ?? '')); ?>
        <?php if ($tags !== []): ?>
            <ul class="project-card__tags inline-list" aria-label="Технології">
                <?php foreach ($tags as $tag): ?>
                    <li class="tag"><?= e($tag) ?></li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
    </div>
    <div class="project-card__footer">
        <?php $github = trim((string) ($project['github_url'] ?? '')); ?>
        <?php if ($github !== '' && isSafeUrl($github)): ?>
            <a class="btn btn--secondary btn--sm" href="<?= e($github) ?>" target="_blank" rel="noopener noreferrer">GitHub</a>
        <?php endif; ?>
        <?php $site = trim((string) ($project['site_url'] ?? '')); ?>
        <?php if ($site !== '' && isSafeUrl($site)): ?>
            <a class="btn btn--primary btn--sm" href="<?= e($site) ?>" target="_blank" rel="noopener noreferrer">Сайт</a>
        <?php endif; ?>
    </div>
</article>
