<div class="alert alert--error" role="alert">
    <strong><?= e((string) ($status ?? 500)) ?></strong>
    <?= e($message ?? 'Помилка.') ?>
</div>
