<?php
$pagination = $pagination ?? null;
$target = $target ?? null;
$hx = $target !== null;
if ($pagination instanceof \App\Support\Pagination && $pagination->hasPages()):
?>
<nav class="pagination" aria-label="Пагінація">
    <?php if ($pagination->hasPrevious()): ?>
        <a class="btn btn--secondary btn--sm" href="<?= e($pagination->previousUrl()) ?>"
           <?= $hx ? 'hx-get="' . e($pagination->previousUrl()) . '" hx-target="' . e($target) . '" hx-swap="outerHTML" hx-push-url="true"' : '' ?>>← Назад</a>
    <?php else: ?>
        <span class="btn btn--secondary btn--sm" aria-disabled="true">← Назад</span>
    <?php endif; ?>

    <ol class="pagination__pages inline-list">
        <?php foreach ($pagination->pageNumbers() as $n): ?>
            <li>
                <?php if ($n === $pagination->page): ?>
                    <span class="pagination__page is-current" aria-current="page"><?= e((string) $n) ?></span>
                <?php else: ?>
                    <a class="pagination__page" href="<?= e($pagination->pageUrl($n)) ?>"
                       <?= $hx ? 'hx-get="' . e($pagination->pageUrl($n)) . '" hx-target="' . e($target) . '" hx-swap="outerHTML" hx-push-url="true"' : '' ?>><?= e((string) $n) ?></a>
                <?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ol>

    <span class="pagination__info muted">Сторінка <?= e((string) $pagination->page) ?> з <?= e((string) $pagination->totalPages) ?></span>

    <?php if ($pagination->hasNext()): ?>
        <a class="btn btn--secondary btn--sm" href="<?= e($pagination->nextUrl()) ?>"
           <?= $hx ? 'hx-get="' . e($pagination->nextUrl()) . '" hx-target="' . e($target) . '" hx-swap="outerHTML" hx-push-url="true"' : '' ?>>Далі →</a>
    <?php else: ?>
        <span class="btn btn--secondary btn--sm" aria-disabled="true">Далі →</span>
    <?php endif; ?>
</nav>
<?php endif; ?>
