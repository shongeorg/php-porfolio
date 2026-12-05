<section class="container">
    <div class="hero">
        <h1 class="hero__title">Привіт, я веб-розробник.</h1>
        <p class="hero__lead">
            Ласкаво просимо до мого портфоліо. Тут зібрані проєкти, які я будую:
            прості, швидкі та доступні сайти на чистому PHP, HTML, CSS та JavaScript.
        </p>
        <div class="hero__actions">
            <a class="btn btn--primary" href="#projects">Переглянути проєкти</a>
            <a class="btn btn--secondary" href="#github">GitHub</a>
        </div>
    </div>

    <div class="section-head" id="projects">
        <h2 class="section-title">Проєкти</h2>
        <span class="muted"><?= e((string) ($totalProjects ?? count($projects))) ?> опубліковано</span>
    </div>

    <?php if ($projects === []): ?>
        <div class="empty-state">
            <p><strong>Проєктів поки що немає.</strong></p>
            <p class="muted">Додайте перший проєкт через адмінку.</p>
        </div>
    <?php else: ?>
        <div class="projects-grid">
            <?php foreach ($projects as $project): ?>
                <?= \App\Support\View::render('components.project_card', ['project' => $project]) ?>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>

    <?= \App\Support\View::render('components.pagination', ['pagination' => $pagination ?? null]) ?>

    <?= \App\Support\View::render('components.github_panel', [
        'githubProfile' => $githubProfile,
        'githubRepos' => $githubRepos,
        'githubUsername' => $githubUsername,
    ]) ?>
</section>
