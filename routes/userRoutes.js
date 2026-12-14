const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../auth');

// Sign Up
router.post('/register', (req, res) => {
    userController.registerUser(req.body).then(result => res.status(result.code).send(result));
});

// Sign In (returns the token)
router.post('/login', (req, res) => {
    userController.loginUser(req.body).then(result => res.status(result.code).send(result));
});

// Profile (protected: needs "Authorization: Bearer <token>")
router.get('/details', auth.verify, (req, res) => {
    userController.getProfile(req.user.id).then(result => res.status(result.code).send(result));
});

module.exports = router;
