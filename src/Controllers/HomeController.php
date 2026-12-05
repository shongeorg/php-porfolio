<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Repositories\ProjectRepository;
use App\Services\GitHubService;
use App\Services\SeoService;
use App\Support\Request;
use App\Support\Response;
use App\Support\View;

final class HomeController
{
    public function __construct(
        private readonly ProjectRepository $repo,
        private readonly GitHubService $github,
        private readonly SeoService $seo,
    ) {
    }

    public function show(Request $request, array $params): Response
    {
        $slug = (string) ($params['slug'] ?? '');
        $project = $this->repo->findBySlug($slug);

        if ($project === null) {
            throw new \App\Support\HttpException(404, 'Project not found', 'Проєкт не знайдено.');
        }

        return Response::html(View::page('project', [
            'title' => (string) $project['title'],
            'seoPage' => 'portfolio',
            'project' => $project,
        ]));
    }

    public function index(Request $request): Response
    {
        $perPage = 12;
        $totalActive = $this->repo->countActive();
        $pagination = \App\Support\Pagination::fromRequest($request, $perPage, $totalActive);
        $projects = $this->repo->allActivePaginated($pagination->perPage, $pagination->offset);


        $githubProfile = null;
        $githubRepos = [];
        try {
            $githubProfile = $this->github->profile();
            $githubRepos = $this->github->repositories(6);
        } catch (\Throwable) {
            $githubProfile = null;
            $githubRepos = [];
        }

        return Response::html(View::page('home', [
            'title' => $this->seo->forPage('portfolio')['title'],
            'seoPage' => 'portfolio',
            'seo' => $this->seo->forPage('portfolio'),
            'projects' => $projects,
            'pagination' => $pagination,
            'totalProjects' => $totalActive,
            'githubProfile' => $githubProfile,
            'githubRepos' => $githubRepos,
            'githubUsername' => $this->github->username(),
        ]));
    }
}
