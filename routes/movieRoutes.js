const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const auth = require('../auth');

// NOTE: Every movie route uses auth.verify, so a valid token (from Sign In) is required.

router.post('/', auth.verify, (req, res) => {
    movieController.createMovie(req.body).then(result => res.status(result.code).send(result));
});

router.get('/', auth.verify, (req, res) => {
    movieController.getAllMovies(req.query.fields).then(result => res.status(result.code).send(result));
});

router.get('/stats', auth.verify, (req, res) => {
    movieController.getMovieStats().then(result => res.status(result.code).send(result));
});

router.post('/archive-watched', auth.verify, (req, res) => {
    movieController.archiveWatchedMovies().then(result => res.status(result.code).send(result));
});

// GET - Fetch all archived movies
router.get('/archived', auth.verify, (req, res) => {
    movieController.getArchivedMovies().then(result => res.status(result.code).send(result));
});

// Restore route
router.patch('/:id/restore', auth.verify, (req, res) => {
    movieController.restoreMovie(req.params.id).then(result => res.status(result.code).send(result));
});

router.get('/:id', auth.verify, (req, res) => {
    movieController.getSpecificMovie(req.params.id).then(result => res.status(result.code).send(result));
});

router.patch('/:id', auth.verify, (req, res) => {
    movieController.updateMovie(req.params.id, req.body).then(result => res.status(result.code).send(result));
});

// Soft Delete route
router.delete('/:id', auth.verify, (req, res) => {
    movieController.softDeleteMovie(req.params.id).then(result => res.status(result.code).send(result));
});

// Hard Delete route (Extra feature and really just to clear the database with)
router.delete('/:id/hard', auth.verify, (req, res) => {
    movieController.hardDeleteMovie(req.params.id).then(result => res.status(result.code).send(result));
});

module.exports = router;