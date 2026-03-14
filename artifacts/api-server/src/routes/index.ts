import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import subjectsRouter from "./subjects.js";
import tutorsRouter from "./tutors.js";
import recommendationsRouter from "./recommendations.js";
import requestsRouter from "./requests.js";
import reviewsRouter from "./reviews.js";
import messagesRouter from "./messages.js";
import adminRouter from "./admin.js";

const router = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/subjects", subjectsRouter);
router.use("/tutors", tutorsRouter);
router.use("/recommendations", recommendationsRouter);
router.use("/requests", requestsRouter);
router.use("/reviews", reviewsRouter);
router.use("/messages", messagesRouter);
router.use("/admin", adminRouter);

export default router;
