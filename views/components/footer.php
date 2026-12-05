<footer class="site-footer">
    <div class="container site-footer__inner">
        <p>© <?= e(date('Y')) ?> Портфоліо розробника. Навчальний проєкт на чистому PHP + HTMX.</p>
        <nav class="site-footer__links" aria-label="Соцмережі">
            <a href="https://github.com/<?= e(\App\Support\Config::current()->githubUsername) ?>" target="_blank" rel="noopener noreferrer">GitHub</a>
            <span class="site-footer__sep" aria-hidden="true">·</span>
            <a href="<?= e(appUrl('')) ?>">На головну</a>
        </nav>
    </div>
</footer>
