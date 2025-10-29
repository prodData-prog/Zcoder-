const express = require('express');
const { updateProfile, getProfile, createProfile, getOtherProfile } = require('../controllers/profileController');
const requireAuth = require('../middleware/requireAuth');
const parser = require('../middleware/multerConfig'); // Import the multer configuration

const router = express.Router();

router.use(requireAuth);

router.get('/', getProfile);
router.post('/', parser.single('profileImage'), createProfile); // Use multer middleware for file upload
router.put('/', parser.single('profileImage'), updateProfile); // Use multer middleware for file upload
router.get('/:usenam', getOtherProfile);

module.exports = router;
