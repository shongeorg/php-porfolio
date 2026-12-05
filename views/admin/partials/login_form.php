<form
    class="form-grid"
    method="post"
    action="<?= e(appUrl('admin/login')) ?>"
    hx-post="<?= e(appUrl('admin/login')) ?>"
    hx-target="#login-feedback"
    hx-swap="outerHTML"
    id="login-form"
    novalidate
>
    <?= csrf_field() ?>

    <?= \App\Support\View::render('admin.partials.login_feedback', ['errors' => $errors ?? []]) ?>

    <div class="field">
        <label class="field__label" for="username">Імʼя користувача</label>
        <input class="field__input" type="text" id="username" name="username"
               value="<?= e($username ?? '') ?>" autocomplete="username" required autofocus
               aria-invalid="<?= !empty($errors) ? 'true' : 'false' ?>">
    </div>

    <div class="field">
        <label class="field__label" for="password">Пароль</label>
        <input class="field__input" type="password" id="password" name="password"
               autocomplete="current-password" required aria-invalid="<?= !empty($errors) ? 'true' : 'false' ?>">
    </div>

    <button class="btn btn--primary" type="submit">Увійти</button>
</form>
