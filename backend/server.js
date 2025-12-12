const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json()); // IMPORTANT – bodyParser is not needed
app.use(express.urlencoded({ extended: true }));

// Static frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// MongoDB Connection
mongoose.connect('mongodb+srv://areeb30987_db_user:brrdPe4zEWe7N2nw@cluster0.yhp0e.mongodb.net/socialmedia')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
