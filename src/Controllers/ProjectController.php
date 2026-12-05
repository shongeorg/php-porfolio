<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\CsrfMiddleware;
use App\Repositories\ProjectRepository;
use App\Services\ProjectService;
use App\Support\HttpException;
use App\Support\Request;
use App\Support\Response;
use App\Support\Session;
use App\Support\View;

final class ProjectController
{
    public function __construct(
        private readonly ProjectRepository $repo,
        private readonly ProjectService $projects,
        private readonly \App\Services\ImageUploadService $images,
    ) {
    }

    /** GET /admin/projects */
    public function index(Request $request): Response
    {
        $data = $this->panelData([
            'title' => 'Управління проєктами',
            'seoPage' => 'admin',
        ], $request);

        $panel = View::fragment('admin.partials.projects_panel', $data);

        if ($request->isHtmx()) {
            return Response::html($panel);
        }

        return Response::html(View::page('admin.projects', [
            'title' => 'Управління проєктами',
            'seoPage' => 'admin',
            'panel' => $panel,
        ]));
    }

    /** GET /admin/projects/create */
    public function create(Request $request): Response
    {
        $data = $this->panelData([
            'mode' => 'create',
            'title' => 'Новий проєкт',
            'seoPage' => 'admin',
        ]);

        if ($request->isHtmx()) {
            return Response::html(View::fragment('admin.partials.projects_panel', $data));
        }

        return Response::html(View::page('admin.projects', [
            'title' => $data['title'],
            'seoPage' => 'admin',
            'panel' => View::fragment('admin.partials.projects_panel', $data),
        ]));
    }

    /** GET /admin/projects/{id}/edit */
    public function edit(Request $request, array $params): Response
    {
        $id = $this->idFrom($params);
        $project = $this->repo->find($id);

        if ($project === null) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        $data = $this->panelData([
            'mode' => 'edit',
            'editing' => $project,
            'title' => 'Редагувати проєкт',
            'seoPage' => 'admin',
        ]);

        if ($request->isHtmx()) {
            return Response::html(View::fragment('admin.partials.projects_panel', $data));
        }

        return Response::html(View::page('admin.projects', [
            'title' => $data['title'],
            'seoPage' => 'admin',
            'panel' => View::fragment('admin.partials.projects_panel', $data),
        ]));
    }

    /** POST /admin/projects */
    public function store(Request $request): Response
    {
        CsrfMiddleware::verify($request);

        $input = $this->inputFrom($request);
        $upload = $this->handleImageUpload($request, $input['image_path'] ?? null);
        if (!$upload['ok']) {
            return $this->formErrors($request, [$upload['error']], $input, 'create', null);
        }
        if ($upload['path'] !== null) {
            $input['image_path'] = $upload['path'];
        }

        $result = $this->projects->create($input);

        if (!$result['ok']) {
            return $this->formErrors($request, $result['errors'], $input, 'create', null);
        }

        return $this->mutationSuccess($request, 'Проєкт створено.');
    }

    /** POST /admin/projects/{id}/update */
    public function update(Request $request, array $params): Response
    {
        CsrfMiddleware::verify($request);

        $id = $this->idFrom($params);

        if ($this->repo->find($id) === null) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        $existing = $this->repo->find($id);
        $input = $this->inputFrom($request);
        $oldImage = is_array($existing) && isset($existing['image_path']) ? (string) $existing['image_path'] : null;

        $upload = $this->handleImageUpload($request, $input['image_path'] ?? null);
        if (!$upload['ok']) {
            return $this->formErrors($request, [$upload['error']], $input, 'edit', $existing);
        }
        if ($upload['path'] !== null) {
            $input['image_path'] = $upload['path'];
        }

        $result = $this->projects->update($id, $input);

        if (!$result['ok']) {
            return $this->formErrors($request, $result['errors'], $input, 'edit', $this->repo->find($id));
        }

        if ($upload['path'] !== null && $oldImage !== null && $oldImage !== $input['image_path']) {
            $this->images->deleteIfUploaded($oldImage);
        }

        if ($request->isHtmx()) {
            return Response::html('', 200, ['HX-Redirect' => appUrl('admin/projects')]);
        }

        Session::flash('success', 'Проєкт оновлено.');

        return Response::redirect(appUrl('admin/projects'));
    }

    /** POST /admin/projects/{id}/delete */
    public function destroy(Request $request, array $params): Response
    {
        CsrfMiddleware::verify($request);

        $id = $this->idFrom($params);
        $existing = $this->repo->find($id);
        $image = is_array($existing) && isset($existing['image_path']) ? (string) $existing['image_path'] : null;

        if (!$this->repo->delete($id)) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        if ($image !== null) {
            $this->images->deleteIfUploaded($image);
        }

        return $this->mutationSuccess($request, 'Проєкт видалено.');
    }

    /** POST /admin/projects/{id}/visibility */
    public function visibility(Request $request, array $params): Response
    {
        CsrfMiddleware::verify($request);

        $id = $this->idFrom($params);

        $newState = $this->projects->toggleVisibility($id);
        if ($newState === null) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        return $this->mutationSuccess($request, $newState ? 'Проєкт показано.' : 'Проєкт приховано.');
    }

    /** POST /admin/projects/reorder */
    public function reorder(Request $request): Response
    {
        CsrfMiddleware::verify($request);

        $id = (int) $request->string('id', '0');
        $direction = $request->string('direction', $request->string('dir', 'up'));
        $direction = $direction === 'down' ? 'down' : 'up';

        if ($id < 1) {
            throw new HttpException(422, 'Invalid id', 'Некоректний ідентифікатор проєкту.');
        }

        if ($this->repo->find($id) === null) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        $this->projects->move($id, $direction);

        return $this->mutationSuccess($request, 'Порядок оновлено.');
    }



    /**
     * @param array<string, mixed> $overrides
     * @return array<string, mixed>
     */
    private function panelData(array $overrides = [], ?Request $request = null): array
    {
        $perPage = 10;
        $total = $this->repo->count();
        $pagination = $request !== null
            ? \App\Support\Pagination::fromRequest($request, $perPage, $total)
            : new \App\Support\Pagination(1, $perPage, $total, '/admin/projects');
        $projects = $request !== null
            ? $this->repo->allPaginated($pagination->perPage, $pagination->offset)
            : $this->repo->all();

        return array_merge([
            'projects' => $projects,
            'pagination' => $pagination,
            'mode' => null,
            'editing' => null,
            'formErrors' => [],
            'old' => [],
            'message' => null,
            'messageType' => 'success',
            'flash' => Session::takeFlash(),
        ], $overrides);
    }

    /**
     * @param list<string> $errors
     * @param array<string, mixed> $old
     */
    private function formErrors(Request $request, array $errors, array $old, string $mode, ?array $editing): Response
    {
        if ($request->isHtmx()) {
            return Response::html(
                View::fragment('admin.partials.projects_panel', $this->panelData([
                    'mode' => $mode,
                    'editing' => $editing,
                    'formErrors' => $errors,
                    'old' => $old,
                    'message' => implode(' ', $errors),
                    'messageType' => 'error',
                ])),
                422
            );
        }

        Session::flash('error', implode(' ', $errors));

        return Response::redirect(appUrl($mode === 'edit' && $editing !== null
            ? 'admin/projects/' . (int) $editing['id'] . '/edit'
            : 'admin/projects/create'));
    }

    private function mutationSuccess(Request $request, string $message): Response
    {
        if ($request->isHtmx()) {
            return Response::html(
                View::fragment('admin.partials.projects_panel', $this->panelData([
                    'message' => $message,
                    'messageType' => 'success',
                ])),
                200
            );
        }

        Session::flash('success', $message);

        return Response::redirect(appUrl('admin/projects'));
    }

    /**
     * @return array{ok: bool, error: ?string, path: ?string}
     */
    private function handleImageUpload(Request $request, ?string $currentImagePath): array
    {
        $file = $request->files['image'] ?? null;
        if (!is_array($file) || !isset($file['error']) || (int) $file['error'] === UPLOAD_ERR_NO_FILE) {
            return ['ok' => true, 'error' => null, 'path' => null];
        }

        return $this->images->store($file);
    }

    /**
     * @return array<string, mixed>
     */
    private function inputFrom(Request $request): array
    {
        return [
            'title' => $request->string('title'),
            'description' => $request->string('description'),
            'image_path' => $request->string('image_path'),
            'slug' => $request->string('slug'),
            'github_url' => $request->string('github_url'),
            'site_url' => $request->string('site_url'),
            'tags' => $request->string('tags'),
            'sort_order' => $request->string('sort_order', '0'),
            'is_active' => $request->post('is_active'),
        ];
    }

    /**
     * @param array<string, string> $params
     */
    private function idFrom(array $params): int
    {
        $id = (int) ($params['id'] ?? 0);
        if ($id < 1) {
            throw new HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        return $id;
    }
}
