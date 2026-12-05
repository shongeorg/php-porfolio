<section class="container error-page">
    <p class="error-page__code">404</p>
    <h1><?= e($title ?? 'Сторінку не знайдено') ?></h1>
    <p class="error-page__message"><?= e($message ?? 'Такої сторінки не існує.') ?></p>
    <p><a class="btn btn--primary" href="<?= e(appUrl('')) ?>">На головну</a></p>
</section>
