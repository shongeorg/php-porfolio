import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router.get('/', [controllers.http.Home, 'index']).as('home')
router.get('/about', [controllers.http.About, 'index']).as('about')
router.get('/projects', [controllers.http.Project, 'index']).as('projects')
router.get('/projects/:slug', [controllers.http.Project, 'show']).as('projects.show')
router.get('/robots.txt', [controllers.http.Robots, 'index']).as('robots')
router.get('/sitemap.xml', [controllers.http.Sitemap, 'index']).as('sitemap')

router.get('/admin/login', [controllers.http.Session, 'create']).as('admin.login')
router.post('/admin/login', [controllers.http.Session, 'store']).as('admin.login.store')
router.post('/admin/logout', [controllers.http.Session, 'destroy']).as('session.destroy')

router.get('/admin', [controllers.http.Dashboard, 'index']).as('admin.dashboard')
router.get('/admin/projects', [controllers.http.Project, 'adminIndex']).as('admin.projects')
router.get('/admin/projects/new', [controllers.http.Project, 'create']).as('admin.projects.create')
router.post('/admin/projects', [controllers.http.Project, 'store']).as('admin.projects.store')
router.get('/admin/projects/:id/edit', [controllers.http.Project, 'showAdmin']).as('admin.projects.edit')
router.put('/admin/projects/:id', [controllers.http.Project, 'update']).as('admin.projects.update')
router.delete('/admin/projects/:id', [controllers.http.Project, 'destroy']).as('admin.projects.destroy')
