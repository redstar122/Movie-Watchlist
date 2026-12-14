const jwt = require('jsonwebtoken');

// Secret key used to sign and check tokens (keep this private)
const secret = "MovieWatchlistSecretKey";

// CREATE TOKEN: Called after a successful sign in
module.exports.createAccessToken = (user) => {
    // Data we store inside the token (never put the password here)
    const data = {
        id: user._id,
        email: user.email
    };

    // Token expires after 1 day, then the user must sign in again
    return jwt.sign(data, secret, { expiresIn: '1d' });
};

// VERIFY TOKEN: Middleware that protects routes
// Postman / browser must send the header -> Authorization: Bearer <token>
module.exports.verify = (req, res, next) => {
    let token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ code: 401, message: "ERROR: No token provided. Please sign in first." });
    }

    // Remove the "Bearer " part so only the token is left
    token = token.slice(7);

    jwt.verify(token, secret, (err, decodedToken) => {
        if (err) {
            return res.status(401).send({ code: 401, message: "ERROR: Invalid or expired token. Please sign in again." });
        }

        // Save the user's data so the next function can use it
        req.user = decodedToken;
        next();
    });
};
