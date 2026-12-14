const express = require('express');
const router = express.Router();
const controller = require('../controllers/certificate.controller');
const { verifyToken, isAdmin } = require('../middlewares/authJwt');

// Public read
router.get('/', controller.findAll);

// Admin-only write/delete
router.post('/', [verifyToken, isAdmin], controller.create);
router.put('/:id', [verifyToken, isAdmin], controller.update);
router.delete('/:id', [verifyToken, isAdmin], controller.delete);

module.exports = router;