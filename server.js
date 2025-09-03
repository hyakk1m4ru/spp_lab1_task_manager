const express = require('express');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 3000;

// Настройка EJS
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

// Настройка хранения загружаемых файлов
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Массив для хранения задач (вместо базы данных)
let tasks = [];

// Главная страница с фильтрацией
app.get('/', (req, res) => {
    const statusFilter = req.query.status || 'all';
    let filteredTasks = tasks;

    if (statusFilter !== 'all') {
        filteredTasks = tasks.filter(task => task.status === statusFilter);
    }

    res.render('index', { tasks: filteredTasks, filter: statusFilter });
});

// Форма добавления задачи
app.get('/add', (req, res) => {
    res.render('task_form');
});

// Обработка формы с загрузкой файла
app.post('/add', upload.single('file'), (req, res) => {
    const { title, status, dueDate } = req.body;
    const file = req.file ? `/uploads/${req.file.filename}` : null;

    tasks.push({
        id: tasks.length + 1,
        title,
        status,
        dueDate,
        file
    });

    res.redirect('/');
});

// Запуск сервера
app.listen(PORT, () => console.log(`Server started on http://localhost:${PORT}`));
