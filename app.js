// var createError = require('http-errors');
// var express = require('express');
// var path = require('path');
// var cookieParser = require('cookie-parser');
// var logger = require('morgan');
// var mongoose = require('mongoose')
// let { CreateErrorResponse } = require('./utils/responseHandler')
// let cors = require('cors')
// require('dotenv').config({ path: './.env' });
// const PORT = process.env.PORT;
// const COOKIE = process.env.SECRET_KEY_COOKIE;

// var app = express();

// app.use(cors({
//   origin: '*'
// }))

// mongoose.connect("mongodb://127.0.0.1/auto-pay");
// mongoose.connection.on('connected', () => {
//   console.log("connected");
// })


// // view engine setup
// app.set('views', path.join(__dirname, 'views'));
// app.set('view engine', 'pug');

// app.use(logger('dev'));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser(COOKIE));
// app.use(express.static(path.join(__dirname, 'public')));

// app.use('/auth', require('./routes/auth'));
// app.use('/roles', require('./routes/roles'));
// app.use('/bank-card', require('./routes/bank_card'));
// app.use('/transaction', require('./routes/transaction'));
// app.use('/user', require('./routes/users'));



// // catch 404 and forward to error handler
// app.use(function (req, res, next) {
//   next(createError(404));
// });



// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });

// // error handler
// app.use((err, req, res, next) => {
//   console.error("🔥 Error:", err.message);

//   const status = err.status || 500;
//   const message = err.message || "Internal Server Error";

//   CreateErrorResponse(res, status, message);
// });

// module.exports = app;
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
let { CreateErrorResponse } = require('./utils/responseHandler');
let cors = require('cors');
require('dotenv').config({ path: './.env' });

const http = require('http');
const { Server } = require('socket.io');

const PORT = process.env.PORT;
const COOKIE = process.env.SECRET_KEY_COOKIE;

var app = express();

app.use(cors({ origin: '*' }));

mongoose.connect("mongodb://127.0.0.1/auto-pay");
mongoose.connection.on('connected', () => {
  console.log("connected");
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser(COOKIE));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/roles', require('./routes/roles'));
app.use('/bank-card', require('./routes/bank_card'));
app.use('/transaction', require('./routes/transaction'));
app.use('/user', require('./routes/users'));
app.use("/statistics", require('./routes/statistic'));
app.use("/notification", require('./routes/notification'));

// catch 404
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use((err, req, res, next) => {
  console.error("🔥 Error:", err.message);
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  CreateErrorResponse(res, status, message);
});

// ---------------- Socket.IO setup ----------------
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

// Socket events
io.on("connection", (socket) => {
  console.log("⚡ Client connected:", socket.id);

  socket.on("ping-server", (data, callback) => {
    console.log("Ping from client:", data);
    callback({ status: "ok", time: Date.now() });
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});


app.set("io", io);

// Start server
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
