import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => res.render('index', { page: 'home' }));
router.get('/programmes', (req, res) => res.render('programmes', { page: 'programmes' }));
router.get('/about', (req, res) => res.render('about', { page: 'about' }));
router.get('/enlist', (req, res) => res.render('enlist', { page: 'enlist' }));
router.get('/admin', (req, res) => res.render('admin', { page: 'admin' }));

// Old URLs from the previous version of the site still work
const legacy = {
  '/src/pages/programs.html': '/programmes',
  '/src/pages/about.html': '/about',
  '/src/pages/enlist.html': '/enlist',
  '/admin/admin.html': '/admin',
  '/programs': '/programmes'
};

for (const [from, to] of Object.entries(legacy)) {
  router.get(from, (req, res) => res.redirect(301, to));
}

export default router;
