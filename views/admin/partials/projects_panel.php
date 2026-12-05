<?php
$projects = $projects ?? [];
$mode = $mode ?? null;
$editing = $editing ?? null;
$formErrors = $formErrors ?? [];
$old = $old ?? [];
$message = $message ?? null;
$messageType = $messageType ?? 'success';
$flash = $flash ?? null;
$csrfToken = \App\Support\Csrf::token();
$formSource = $old !== [] ? $old : ($editing ?? []);
$csrfHidden = '<input type="hidden" name="csrf_token" value="' . e($csrfToken) . '">';
?>
<section class="admin-panel" id="projects-panel">
    <?php if ($flash !== null): ?>
        <div class="alert alert--<?= e($flash['type'] === 'error' ? 'error' : 'success') ?>" role="status"><?= e($flash['message']) ?></div>
    <?php endif; ?>

    <div id="admin-message" aria-live="polite">
        <?php if ($message !== null && $message !== ''): ?>
            <div class="alert alert--<?= e($messageType === 'error' ? 'error' : 'success') ?>" role="status"><?= e($message) ?></div>
        <?php endif; ?>
        <?php if ($formErrors !== []): ?>
            <div class="alert alert--error" role="alert">
                <ul class="alert__list"><?php foreach ($formErrors as $err): ?><li><?= e($err) ?></li><?php endforeach; ?></ul>
            </div>
        <?php endif; ?>
    </div>

    <div class="card" id="editor-panel">
        <?php if ($mode === 'create' || $mode === 'edit'): ?>
            <h2 class="card__title"><?= $mode === 'edit' ? 'Редагувати проєкт' : 'Новий проєкт' ?></h2>
            <?= \App\Support\View::render('admin.partials.project_form', [
                'mode' => $mode,
                'project' => array_merge($mode === 'edit' ? ($editing ?? []) : [], $formSource),
                'errors' => $formErrors,
            ]) ?>
        <?php else: ?>
            <div class="section-head section-head--tight">
                <h2 class="card__title card__title--tight">Новий проєкт</h2>
                <a class="btn btn--secondary btn--sm"
                   href="<?= e(appUrl('admin/projects/create')) ?>"
                   hx-get="<?= e(appUrl('admin/projects/create')) ?>"
                   hx-target="#projects-panel"
                   hx-swap="outerHTML">+ Додати проєкт</a>
            </div>
            <?= \App\Support\View::render('admin.partials.project_form', [
                'mode' => 'create',
                'project' => $old,
                'errors' => [],
            ]) ?>
        <?php endif; ?>
    </div>

    <div class="card">
        <h2 class="card__title">Усі проєкти</h2>
        <?php if ($projects === []): ?>
            <div class="empty-state"><p>Проєктів поки що немає. Додайте перший вище.</p></div>
        <?php else: ?>
            <div class="table-wrap" tabindex="0" role="region" aria-label="Список проєктів">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">Назва</th>
                            <th scope="col">Технології</th>
                            <th scope="col">Порядок</th>
                            <th scope="col">Статус</th>
                            <th scope="col">Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($projects as $project):
                            $pid = (int) $project['id'];
                            $isActive = (int) $project['is_active'] === 1;
                        ?>
                            <tr id="project-row-<?= $pid ?>">
                                <td><?= e((string) $pid) ?></td>
                                <td>
                                    <?php if (!empty($project['image_path']) && isSafeImagePath((string) $project['image_path'])): ?><img class="row-thumb" src="<?= e(appUrl(ltrim((string) $project['image_path'], '/'))) ?>" alt="" width="48" height="36"><?php endif; ?>
                                    <strong><?= e($project['title']) ?></strong>
                                    <?php if (!empty($project['site_url']) && isSafeUrl((string) $project['site_url'])): ?>
                                        <br><small class="data-table__muted"><?= e((string) parse_url((string) $project['site_url'], PHP_URL_HOST)) ?></small>
                                    <?php endif; ?>
                                </td>
                                <td><?= e($project['tags'] !== '' ? $project['tags'] : '—') ?></td>
                                <td><?= e((string) $project['sort_order']) ?></td>
                                <td>
                                    <?php if ($isActive): ?>
                                        <span class="badge badge--active">✓ Активний</span>
                                    <?php else: ?>
                                        <span class="badge badge--hidden">Прихований</span>
                                    <?php endif; ?>
                                </td>
                                <td class="data-table__actions">
                                    <form class="action-form" method="post" action="<?= e(appUrl('admin/projects/reorder')) ?>"
                                          hx-post="<?= e(appUrl('admin/projects/reorder')) ?>" hx-target="#projects-panel" hx-swap="outerHTML">
                                        <?= $csrfHidden ?><input type="hidden" name="id" value="<?= $pid ?>"><input type="hidden" name="direction" value="up">
                                        <button class="btn btn--ghost btn--icon" type="submit" title="Вище" aria-label="Перемістити вище">↑</button>
                                    </form>
                                    <form class="action-form" method="post" action="<?= e(appUrl('admin/projects/reorder')) ?>"
                                          hx-post="<?= e(appUrl('admin/projects/reorder')) ?>" hx-target="#projects-panel" hx-swap="outerHTML">
                                        <?= $csrfHidden ?><input type="hidden" name="id" value="<?= $pid ?>"><input type="hidden" name="direction" value="down">
                                        <button class="btn btn--ghost btn--icon" type="submit" title="Нижче" aria-label="Перемістити нижче">↓</button>
                                    </form>
                                    <a class="btn btn--ghost btn--icon" title="Редагувати" aria-label="Редагувати"
                                       href="<?= e(appUrl('admin/projects/' . $pid . '/edit')) ?>">✏️</a>
                                    <form class="action-form" method="post" action="<?= e(appUrl('admin/projects/' . $pid . '/visibility')) ?>"
                                          hx-post="<?= e(appUrl('admin/projects/' . $pid . '/visibility')) ?>" hx-target="#projects-panel" hx-swap="outerHTML">
                                        <?= $csrfHidden ?>
                                        <button class="btn btn--ghost btn--icon" type="submit" title="<?= $isActive ? 'Приховати' : 'Показати' ?>" aria-label="<?= $isActive ? 'Приховати' : 'Показати' ?>"><?= $isActive ? '🙈' : '👁️' ?></button>
                                    </form>
                                    <form class="action-form" method="post" action="<?= e(appUrl('admin/projects/' . $pid . '/delete')) ?>"
                                          hx-post="<?= e(appUrl('admin/projects/' . $pid . '/delete')) ?>" hx-target="#projects-panel" hx-swap="outerHTML"
                                          hx-confirm="Видалити проєкт «<?= e($project['title']) ?>»?">
                                        <?= $csrfHidden ?>
                                        <button class="btn btn--danger btn--icon" type="submit" title="Видалити" aria-label="Видалити">🗑️</button>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
        <?= \App\Support\View::render('components.pagination', ['pagination' => $pagination ?? null, 'target' => '#projects-panel']) ?>
    </div>
</section>
