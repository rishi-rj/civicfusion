import express from 'express';
import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  updateProjectStatus,
  updateProjectProgress,
  archiveProject
} from '../controllers/projectController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllProjects);
router.get('/:id', getProjectById);

// Protected routes - require authentication
router.use(authenticate);

// Official-only routes
router.post('/', authorize('official', 'admin'), createProject);
router.put('/:id', authorize('official', 'admin'), updateProject);
router.put('/:id/status', authorize('official', 'admin'), updateProjectStatus);
router.put('/:id/progress', authorize('official', 'admin'), updateProjectProgress);
router.put('/:id/archive', authorize('official', 'admin'), archiveProject);

export default router;
