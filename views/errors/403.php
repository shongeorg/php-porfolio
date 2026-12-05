<section class="container error-page">
    <p class="error-page__code">403</p>
    <h1><?= e($title ?? 'Доступ заборонено') ?></h1>
    <p class="error-page__message"><?= e($message ?? 'У вас немає доступу до цієї сторінки.') ?></p>
    <p><a class="btn btn--primary" href="<?= e(appUrl('admin/login')) ?>">Увійти</a></p>
</section>
