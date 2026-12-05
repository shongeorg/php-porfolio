<section class="container error-page">
    <p class="error-page__code">500</p>
    <h1><?= e($title ?? 'Помилка сервера') ?></h1>
    <p class="error-page__message"><?= e($message ?? 'Щось пішло не так. Спробуйте пізніше.') ?></p>
    <p><a class="btn btn--primary" href="<?= e(appUrl('')) ?>">На головну</a></p>
</section>
