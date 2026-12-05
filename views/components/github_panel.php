<section class="github-panel" id="github" aria-label="Інформація з GitHub">
    <div class="github-panel__head">
        <h2 class="section-title">GitHub</h2>
        <a class="btn btn--secondary btn--sm" href="<?= e($githubProfile['htmlUrl'] ?? 'https://github.com/' . $githubUsername) ?>" target="_blank" rel="noopener noreferrer">@<?= e($githubUsername) ?></a>
    </div>

    <?php if ($githubProfile !== null): ?>
        <div class="github-profile">
            <?php if (!empty($githubProfile['avatarUrl'])): ?>
                <img class="github-profile__avatar" src="<?= e($githubProfile['avatarUrl']) ?>" alt="Аватар @<?= e($githubProfile['login']) ?>" width="64" height="64" loading="lazy">
            <?php endif; ?>
            <div>
                <div class="github-profile__name"><?= e($githubProfile['name']) ?></div>
                <div class="github-profile__meta">@<?= e($githubProfile['login']) ?></div>
                <?php if (!empty($githubProfile['location'])): ?>
                    <div class="github-profile__meta"><?= e($githubProfile['location']) ?></div>
                <?php endif; ?>
            </div>
        </div>

        <?php if (!empty($githubProfile['bio'])): ?>
            <p class="muted"><?= e($githubProfile['bio']) ?></p>
        <?php endif; ?>

        <div class="github-stats">
            <div class="github-stat"><span class="github-stat__value"><?= e((string) $githubProfile['publicRepos']) ?></span><span class="github-stat__label">репозиторіїв</span></div>
            <div class="github-stat"><span class="github-stat__value"><?= e((string) $githubProfile['followers']) ?></span><span class="github-stat__label">підписників</span></div>
            <div class="github-stat"><span class="github-stat__value"><?= e((string) $githubProfile['following']) ?></span><span class="github-stat__label">підписок</span></div>
        </div>
    <?php else: ?>
        <p class="muted">Не вдалося завантажити профіль GitHub. Портфоліо працює й без нього.</p>
    <?php endif; ?>

    <?php if (!empty($githubRepos)): ?>
        <h3 class="section-title">Останні репозиторії</h3>
        <ul class="github-repos">
            <?php foreach ($githubRepos as $repo): ?>
                <li class="github-repo">
                    <a class="github-repo__name" href="<?= e($repo['htmlUrl']) ?>" target="_blank" rel="noopener noreferrer"><?= e($repo['name']) ?></a>
                    <?php if (!empty($repo['description'])): ?><p class="github-repo__desc"><?= e($repo['description']) ?></p><?php endif; ?>
                    <div class="github-repo__meta">
                        <?php if (!empty($repo['language'])): ?><span><?= e($repo['language']) ?></span><?php endif; ?>
                        <span>★ <?= e((string) $repo['stars']) ?></span>
                    </div>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</section>
