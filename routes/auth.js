const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');
const User = require('../modles/user');

// register page
router.get('/register', (req, res) => {
    res.render('register', { title: 'Register' });
});

// register POST
router.post('/register', async (req, res) => {
    const { username, password, confirmPassword, email, fullname } = req.body;

    // Check if passwords match
    if (password !== confirmPassword) {
        return res.send("Passwords do not match");
    }

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
        return res.send("Username already exists. Choose another one.");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
        username,
        password: hashedPassword,
        email,
        fullname
    });

    await user.save();
    res.redirect('/login');
});

// login page
router.get('/login', (req, res) => {
    res.render('login', { title: 'Login' });
});

// login POST
router.post('/login',
    passport.authenticate('local', {
        successRedirect: '/blogs',
        failureRedirect: '/login'
    })
);

// logout
router.get('/logout', (req, res, next) => {
    req.logout(err => {
      if (err) return next(err);
      res.redirect('/login');
    });
  });
  

module.exports = router;
