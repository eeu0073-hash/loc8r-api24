require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// Passport 추가
const passport = require('passport');

// Database models
require('./app_api/models/db');

// Passport configuration
require('./app_api/config/passport');

const apiRouter = require('./app_api/routes/index');

var app = express();

// CORS configuration
const cors = require('cors');
const corsOptions = {
  origin: '*',
  optionsSuccessStatus: 200 // For legacy browser support
};
app.use(cors(corsOptions));

app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  next();
});

// View engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(express.static(path.join(__dirname, 'app_public', 'build', 'browser')));
app.use(express.static(path.join(__dirname, 'app_public')));

// Angular frontend
app.get(/^\/(?!api(?:\/|$)).*/, function(req, res) {
  res.sendFile(
    path.join(__dirname, 'app_public', 'build', 'browser', 'index.html')
  );
});

// Passport initialization
app.use(passport.initialize());

// API routes
app.use('/api', apiRouter);

// Error handlers

// Catch unauthorised errors
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res
      .status(401)
      .json({ message: err.name + ': ' + err.message });
  }
  next(err);
});

// Catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// Error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;