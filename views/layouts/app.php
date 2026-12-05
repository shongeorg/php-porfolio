<!doctype html>
<html lang="uk">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <?= render_seo($seoPage ?? 'portfolio', $seo ?? null) ?>
    <link rel="icon" type="image/svg+xml" href="<?= e(appUrl('favicon.svg')) ?>">
    <link rel="stylesheet" href="<?= e(appUrl('index.css')) ?>">
    <script>(function(){try{var t=localStorage.getItem("app_theme")||(document.cookie.match(/(?:^|; )app_theme=(dark|light)/)||[])[1]||"system";if(t!=="dark"&&t!=="light"){t="system";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>
    <script src="<?= e(appUrl('vendor/htmx.min.js')) ?>" defer></script>
    <script src="<?= e(appUrl('index.js')) ?>" defer></script>
</head>
<body>
    <a class="skip-link" href="#main">Перейти до контенту</a>
    <?= \App\Support\View::render('components.header') ?>
    <main id="main" class="site-main">
        <?= $content ?>
    </main>
    <?= \App\Support\View::render('components.footer') ?>
</body>
</html>
