const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const {
    createPlayer,
    getPlayers,
    getPlayerById,
    updatePlayer,
    deletePlayer,
    uploadImage,
    deleteImage,
} = require('../controllers/playerController');

// multer config - store files temporarily in uploads folder
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: function (req, file, cb) {
        // unique filename: fieldname-timestamp.ext
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    },
});

// only allow image files
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

// all routes are protected
router.post('/', protect, upload.single('image'), createPlayer);
router.get('/', protect, getPlayers);
router.get('/:id', protect, getPlayerById);
router.put('/:id', protect, upload.single('image'), updatePlayer);
router.delete('/:id', protect, deletePlayer);

// image specific routes
router.put('/:id/image', protect, upload.single('image'), uploadImage);
router.delete('/:id/image', protect, deleteImage);

module.exports = router;
