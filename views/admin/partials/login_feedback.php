<div id="login-feedback" aria-live="polite">
    <?php if (!empty($errors)): ?>
        <div class="alert alert--error" role="alert">
            <ul class="alert__list">
                <?php foreach ($errors as $error): ?><li><?= e($error) ?></li><?php endforeach; ?>
            </ul>
        </div>
    <?php endif; ?>
</div>
