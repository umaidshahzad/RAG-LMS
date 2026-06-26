const router = require("express").Router();
const multer = require("multer");
const { uploadDocument, getDocuments, deleteDocument } = require("../controllers/UploadDocument");
const { auth } = require("../middlewares/verify");

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post("/upload", auth, upload.single("pdf"), uploadDocument);
router.get("/all", auth, getDocuments);
router.delete("/delete/:documentId", auth, deleteDocument);

module.exports = router;
