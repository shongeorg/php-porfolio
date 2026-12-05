<header class="site-header">
    <div class="container site-header__inner">
        <a class="brand" href="<?= e(appUrl('')) ?>">
            <span class="brand__mark" aria-hidden="true">☕</span>
            <span>Портфоліо</span>
        </a>
        <div class="site-header__actions">
            <button class="btn btn--ghost btn--icon theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Увімкнути темну тему" title="Увімкнути темну тему">
                <span data-theme-icon aria-hidden="true">☾</span>
            </button>
        <nav class="site-nav" aria-label="Головна навігація">
            <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav-list" aria-label="Меню">
                <span aria-hidden="true">☰</span>
            </button>
            <ul class="site-nav__list" id="site-nav-list">
                <li><a class="site-nav__link" href="<?= e(appUrl('')) ?>">Проєкти</a></li>
                <li><a class="site-nav__link" href="<?= e(appUrl('')) ?>#github">GitHub</a></li>
                <?php if (\App\Support\Session::isAdmin()): ?>
                    <li><a class="site-nav__link site-nav__link--accent" href="<?= e(appUrl('admin')) ?>">Адмінка</a></li>
                    <li>
                        <form method="post" action="<?= e(appUrl('admin/logout')) ?>" class="action-form">
                            <?= csrf_field() ?>
                            <button class="site-nav__link site-nav__button" type="submit">Вийти</button>
                        </form>
                    </li>
                <?php else: ?>
                    <li><a class="site-nav__link" href="<?= e(appUrl('admin/login')) ?>">Вхід</a></li>
                <?php endif; ?>
            </ul>
        </nav>
        </div>
    </div>
</header>
