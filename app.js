const express = require('express');
const morgan = require('morgan');
const mongoose = require('mongoose');
const blogRoutes = require('./routes/blogRoutes');
const session = require('express-session');
const passport = require('passport');

//express app
const app = express();




// connect to mongodb
//const dbURI = 'mongodb+srv://mudash:muda1407@cluster0.ceal01s.mongodb.net/?appName=Cluster0';
 //mongoose.connect(dbURI, { userNewUrlParser: true, useUnifiedTopology: true}) 
 //.then((result) => console.log('server connected db'))
// .catch((err) => console.log(err, 'not connected'));
//const dbURI = "mongodb+srv://mudash:muda1407@cluster0.ceal01s.mongodb.net/?appName=Cluster0";
 // mongoose.connect('mongodb+srv://mudash:muda1407@cluster0.ceal01s.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0')
 // .then((result) => app.listen(3000))
 // .catch(err => console.error('❌ Connection Error:', err));

//mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
 // .then((result) => app.listen(3000))
 // .catch((err) => console.log("❌ Connection Error:", err));

 console.log('Starting server...');

 mongoose.connect('mongodb+srv://mudash:muda1407@cluster0.ceal01s.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0')
 .then((result) => {
     console.log('✅ Connected to MongoDB, starting server...');
     app.listen(3000, () => console.log('Server running on port 3000'));
 })
 .catch(err => console.error('❌ Connection Error:', err));
 
//uploads folder
app.use('/uploads', express.static('uploads'));


//rgister view engine

app.set('view engine', 'ejs');




//middleware & static files
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));


// session middleware
app.use(session({
    secret: 'secret key',
    resave: false,
    saveUninitialized: false
}));

// passport middleware
app.use(passport.session());
app.use(passport.initialize());


require('./config/passport')(passport);

app.use((req, res, next) => {
    res.locals.user = req.user || null;
    next();
  });
  


   //routes
app.get('/', (req, res) => {
    res.redirect('/blogs');
});



app.get('/about', (req, res) => {
    res.render('about', { title: 'About' });
});


//autho
const authRoutes = require('./routes/auth');

app.use(authRoutes);






//blog routes
app.use('/blogs', blogRoutes);

//404 page
app.use((req, res) => {
    
   res.status(404).render('404', {title: '404'} );
});