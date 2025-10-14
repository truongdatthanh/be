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


////////////////////////////////////////////////////////////////////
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

const PORT = process.env.PORT || 3000;
const COOKIE = process.env.SECRET_KEY_COOKIE;

var app = express();

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  tls: true,  // bật SSL/TLS
  tlsAllowInvalidCertificates: false, // chỉ test có thể set true
})
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));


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
app.use("/device", require('./routes/device'));
app.get("/", (req, res) => {
  res.send("✅ Backend is running");
});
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


const httpServer = http.createServer(app);
console.log("httpServer", httpServer)
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

const jwt = require("jsonwebtoken");


// Middleware xác thực
io.use((socket, next) => {
  const token = socket.handshake.auth?.accessToken;
  if (!token) return next(new Error("No token provided"));

  try {
    const payload = jwt.verify(token, process.env.SECRET_KEY_ACCESS_TOKEN);
    console.log("Info user:", payload);

    // gắn userId vào socket.data thay vì socket.userId
    socket.data.userId = payload.id;
    next();
  } catch (err) {
    return next(new Error("Invalid token"));
  }
});

// Socket events
io.on("connection", (socket) => {
  const userId = socket.data.userId;
  console.log("⚡ Client connected:", socket.id, "User:", userId);

  // join user vào room
  socket.join(userId);
  console.log(`👤 Socket ${socket.id} joined room ${userId}`);

  socket.on("ping-server", (data, callback) => {
    console.log("Ping from client:", data, "User:", userId);
    callback({ status: "ok", time: Date.now() });
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

app.set("io", io);

// Start server
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});