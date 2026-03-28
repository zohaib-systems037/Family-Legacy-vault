import { Router, type IRouter } from "express";
import healthRouter from "./health";
import familyMembersRouter from "./familyMembers";
import documentsRouter from "./documents";
import cvRouter from "./cv";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(familyMembersRouter);
router.use(documentsRouter);
router.use(cvRouter);

export default router;
