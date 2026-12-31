import { Router } from 'express';
import {
    analyseBrief,
    listBriefs,
    getBriefById,
    updateBrief,
    addClarificationRound,
    rescanBrief,
    generateBrief,
    deleteBrief,
} from '../controllers/briefsController.js';

const router = Router();

router.post('/analyse', analyseBrief);
router.get('/', listBriefs);
router.get('/:id', getBriefById);
router.put('/:id', updateBrief);
router.post('/:id/clarifications', addClarificationRound);
router.post('/:id/rescan', rescanBrief);
router.post('/:id/generate', generateBrief);
router.delete('/:id', deleteBrief);

export default router;
