<section class="container error-page">
    <p class="error-page__code">405</p>
    <h1><?= e($title ?? 'Метод не підтримується') ?></h1>
    <p class="error-page__message"><?= e($message ?? 'Цей HTTP-метод не дозволений для цього маршруту.') ?></p>
    <p><a class="btn btn--primary" href="<?= e(appUrl('')) ?>">На головну</a></p>
</section>
