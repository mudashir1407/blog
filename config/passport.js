const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../modles/user');

module.exports = function(passport) {
    passport.use(new LocalStrategy(
        async (username, password, done) => {
            console.log('Attempt login:', username, password); // debug
            try {
                const user = await User.findOne({ username });
                console.log('Found user:', user); // debug
                if (!user) return done(null, false, { message: 'User not found' });

                const isMatch = await bcrypt.compare(password, user.password);
                console.log('Password match:', isMatch); // debug
                if (!isMatch) return done(null, false, { message: 'Incorrect password' });

                return done(null, user);
            } catch (err) {
                return done(err);
            }
        }
    ));

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err);
        }
    });
};

