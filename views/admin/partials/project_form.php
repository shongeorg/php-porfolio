<?php
$isEdit = ($mode ?? 'create') === 'edit';
$project = $project ?? [];
$errors = $errors ?? [];
$value = static function (string $key, string $default = '') use ($project): string {
    $v = $project[$key] ?? $default;
    return is_scalar($v) ? (string) $v : $default;
};
$action = $isEdit
    ? appUrl('admin/projects/' . (int) ($project['id'] ?? 0) . '/update')
    : appUrl('admin/projects');
$formId = $isEdit ? 'project-form-edit' : 'project-form-create';
$target = '#projects-panel';
?>
<form
    class="form-grid"
    id="<?= e($formId) ?>"
    method="post"
    action="<?= e($action) ?>"
    hx-post="<?= e($action) ?>"
    hx-target="<?= e($target) ?>"
    hx-swap="outerHTML"
    hx-encoding="multipart/form-data"
    hx-headers='{"X-CSRF-Token": "<?= e(\App\Support\Csrf::token()) ?>"}'
    enctype="multipart/form-data"
    novalidate
>
    <?= csrf_field() ?>

    <div class="field">
        <label class="field__label" for="<?= e($formId) ?>-title">Назва <span aria-hidden="true">*</span></label>
        <input class="field__input" type="text" id="<?= e($formId) ?>-title" name="title"
               value="<?= e($value('title')) ?>" required maxlength="200"
               aria-invalid="<?= !empty($errors) ? 'true' : 'false' ?>" aria-required="true">
    </div>

    <div class="field">
        <label class="field__label" for="<?= e($formId) ?>-slug">Slug</label>
        <input class="field__input" type="text" id="<?= e($formId) ?>-slug" name="slug"
               value="<?= e($value('slug')) ?>" maxlength="80" pattern="[a-z0-9-]+" placeholder="my-project">
        <span class="field__hint">Порожньо — згенерується з назви. Лише a-z, 0-9, дефіс.</span>
    </div>

    <div class="field">
        <label class="field__label" for="<?= e($formId) ?>-description">Опис</label>
        <textarea class="field__textarea" id="<?= e($formId) ?>-description" name="description"
                  maxlength="5000"><?= e($value('description')) ?></textarea>
    </div>

    <div class="form-grid form-grid--2">
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-github">GitHub URL</label>
            <input class="field__input" type="url" id="<?= e($formId) ?>-github" name="github_url"
                   value="<?= e($value('github_url')) ?>" placeholder="https://github.com/..." maxlength="500">
        </div>
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-site">URL сайту</label>
            <input class="field__input" type="url" id="<?= e($formId) ?>-site" name="site_url"
                   value="<?= e($value('site_url')) ?>" placeholder="https://..." maxlength="500">
        </div>
    </div>

    <div class="form-grid form-grid--2">
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-image-upload">Завантажити зображення</label>
            <input class="field__input" type="file" id="<?= e($formId) ?>-image-upload" name="image" data-image-input accept="image/png,image/jpeg,image/webp,image/gif,image/avif">
            <span class="field__hint">PNG, JPEG, WebP, GIF, AVIF, до 5 МБ. Зберігається локально в storage/uploads.</span>
            <?php if (!empty($value('image_path'))): ?><span class="field__hint">Поточне: <?= e($value('image_path')) ?></span><?php endif; ?>
            <img class="image-preview" data-image-preview src="<?= !empty($value('image_path')) && isSafeImagePath($value('image_path')) ? e(appUrl(ltrim($value('image_path'), '/'))) : '' ?>" alt="" width="160"<?= empty($value('image_path')) ? ' hidden' : '' ?>>
        </div>
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-image">…або шлях/URL до зображення</label>
            <input class="field__input" type="text" id="<?= e($formId) ?>-image" name="image_path"
                   value="<?= e($value('image_path')) ?>" placeholder="/uploads/... або https://..." maxlength="500">
            <span class="field__hint">Локальний шлях або безпечний http(s).</span>
        </div>
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-tags">Технології</label>
            <input class="field__input" type="text" id="<?= e($formId) ?>-tags" name="tags"
                   value="<?= e($value('tags')) ?>" placeholder="PHP, SQLite, HTMX" maxlength="500">
            <span class="field__hint">Через кому.</span>
        </div>
    </div>

    <div class="form-grid form-grid--2">
        <div class="field">
            <label class="field__label" for="<?= e($formId) ?>-order">Порядок</label>
            <input class="field__input" type="number" id="<?= e($formId) ?>-order" name="sort_order"
                   value="<?= e($value('sort_order', '0')) ?>" min="0" step="1" inputmode="numeric">
        </div>
        <div class="field field--end">
            <label class="checkbox" for="<?= e($formId) ?>-active">
                <input type="checkbox" id="<?= e($formId) ?>-active" name="is_active" value="1"
                       <?= ($value('is_active', '1') === '1' || $value('is_active', '1') === 'true') ? 'checked' : '' ?>>
                <span>Активний (показувати на сайті)</span>
            </label>
        </div>
    </div>

    <div class="form-actions">
        <button class="btn btn--primary" type="submit"><?= $isEdit ? 'Зберегти зміни' : 'Створити проєкт' ?></button>
        <?php if ($isEdit): ?>
            <a class="btn btn--secondary" href="<?= e(appUrl('admin/projects')) ?>">Скасувати</a>
        <?php endif; ?>
    </div>
</form>
