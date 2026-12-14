const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const auth = require("../auth.js");

// SIGN UP: Register a new user with an encrypted (hashed) password
module.exports.registerUser = (reqBody) => {
    // Check that all fields are filled in
    if (!reqBody.firstName || !reqBody.lastName || !reqBody.email || !reqBody.password) {
        return Promise.resolve({ code: 400, message: "ERROR: Please fill in all fields." });
    }

    // Password rule: at least 8 characters
    if (reqBody.password.length < 8) {
        return Promise.resolve({ code: 400, message: "ERROR: Password must be at least 8 characters." });
    }

    return User.findOne({ email: reqBody.email.toLowerCase() })
        .then((result) => {
            if (result != null) {
                return { code: 400, message: "Oops! That email is already registered." };
            } else {
                let newUser = new User({
                    firstName: reqBody.firstName,
                    lastName: reqBody.lastName,
                    email: reqBody.email,
                    // bcrypt turns the password into a hash. 10 = salt rounds (how strong)
                    password: bcrypt.hashSync(reqBody.password, 10)
                });

                return newUser.save().then((savedUser) => {
                    return {
                        code: 201,
                        message: `Welcome, ${savedUser.firstName}! Your account has been created.`,
                        data: {
                            id: savedUser._id,
                            firstName: savedUser.firstName,
                            lastName: savedUser.lastName,
                            email: savedUser.email
                        }
                    };
                });
            }
        })
        .catch(err => {
            return { code: 500, message: "Internal Server Error." };
        });
};

// SIGN IN: Check email + password, then give back a JSON Web Token
module.exports.loginUser = (reqBody) => {
    if (!reqBody.email || !reqBody.password) {
        return Promise.resolve({ code: 400, message: "ERROR: Please enter your email and password." });
    }

    return User.findOne({ email: reqBody.email.toLowerCase() })
        .then((user) => {
            // Same message for wrong email OR wrong password, so attackers can't guess emails
            if (user == null) {
                return { code: 401, message: "ERROR: Incorrect email or password." };
            }

            // Compare the typed password with the saved hash
            const isPasswordCorrect = bcrypt.compareSync(reqBody.password, user.password);

            if (!isPasswordCorrect) {
                return { code: 401, message: "ERROR: Incorrect email or password." };
            }

            return {
                code: 200,
                message: "SUCCESS: You are now signed in.",
                access: auth.createAccessToken(user)
            };
        })
        .catch(err => {
            return { code: 500, message: "Internal Server Error." };
        });
};

// PROFILE: Get the signed-in user's details (needs a valid token)
module.exports.getProfile = (userId) => {
    return User.findById(userId)
        .select('-password') // Never send the password hash back
        .then((result) => {
            if (!result) {
                return { code: 404, message: "ERROR: User not found." };
            } else {
                return { code: 200, message: "SUCCESS: User details found.", data: result };
            }
        })
        .catch(err => {
            return { code: 500, message: "Internal Server Error." };
        });
};
