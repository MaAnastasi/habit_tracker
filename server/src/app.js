const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// ... импорты роутов ...
const authRoutes = require('./routes/authRoutes');
const habitsRoutes = require('./routes/habitsRoutes');
const logsRoutes = require('./routes/logsRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');


const filesRoutes = require('./routes/filesRoutes'); 

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/files', filesRoutes); 

const PORT = process.env.PORT || 5000;

const fs = require('fs');
if (!fs.existsSync('./uploads')){
    fs.mkdirSync('./uploads');
}

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));