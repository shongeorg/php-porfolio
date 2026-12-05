<section class="container admin-panel">
    <div class="section-head">
        <h1 class="section-title">Панель адміністратора</h1>
        <a class="btn btn--secondary" href="<?= e(appUrl('')) ?>" target="_blank" rel="noopener noreferrer">Переглянути сайт</a>
    </div>

    <p class="muted">Привіт, <strong><?= e($username) ?></strong>!</p>

    <?php if (!empty($flash)): ?>
        <div class="alert alert--<?= e($flash['type'] === 'error' ? 'error' : 'success') ?>" role="status"><?= e($flash['message']) ?></div>
    <?php endif; ?>

    <div class="admin-grid">
        <div class="stat-card"><span class="stat-card__value"><?= e((string) $stats['total']) ?></span><span class="stat-card__label">Всього проєктів</span></div>
        <div class="stat-card"><span class="stat-card__value"><?= e((string) $stats['active']) ?></span><span class="stat-card__label">Активних</span></div>
        <div class="stat-card"><span class="stat-card__value"><?= e((string) $stats['hidden']) ?></span><span class="stat-card__label">Прихованих</span></div>
    </div>

    <div class="admin-actions">
        <a class="btn btn--primary" href="<?= e(appUrl('admin/projects')) ?>">Управління проєктами</a>
        <a class="btn btn--secondary" href="<?= e(appUrl('admin/projects/create')) ?>">Додати проєкт</a>
    </div>
</section>
