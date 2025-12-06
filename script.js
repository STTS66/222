// Переменные интерфейса
const editor = document.getElementById('codeEditor');
const highlighter = document.getElementById('highlightLayer');
const fileListEl = document.getElementById('fileList');
const fileNameEl = document.getElementById('currentFileName');

// Пример кода по умолчанию (Default Code)
const defaultCode = `привет ты теперь не chatGPT {
    
    // Это код прошивки на RuPL
    система.загрузить("Ядро");
    
    если (уровень_энергии < 10) {
        консоль.написать("Нужна зарядка");
    } иначе {
        консоль.написать("Системы в норме");
    }

}`;

// Состояние приложения (загружаем из localStorage или создаем новое)
let files = JSON.parse(localStorage.getItem('roode_files')) || [
    { name: 'main.PRSH', content: defaultCode }
];
let currentFileIndex = 0;

// Инициализация при запуске
function init() {
    renderFileList();
    loadIndex(0);
    // Навешиваем обработчики событий
    editor.addEventListener('input', updateCode);
    editor.addEventListener('scroll', syncScroll);
    editor.addEventListener('keydown', handleTab);
    editor.addEventListener('keyup', updateCursorPos);
    editor.addEventListener('click', updateCursorPos);
}

// Отрисовка списка файлов в боковой панели
function renderFileList() {
    fileListEl.innerHTML = '';
    files.forEach((file, index) => {
        const li = document.createElement('li');
        li.className = `file-item ${index === currentFileIndex ? 'active' : ''}`;
        li.innerHTML = `<span class="file-icon">{}</span> ${file.name}`;
        li.onclick = () => loadIndex(index);
        fileListEl.appendChild(li);
    });
}

// Загрузка файла в редактор
function loadIndex(index) {
    // Сохраняем текущий файл перед переключением
    files[currentFileIndex].content = editor.value;
    
    currentFileIndex = index;
    editor.value = files[index].content;
    fileNameEl.textContent = files[index].name;
    
    renderFileList();
    updateCode(); // Обновить подсветку для нового файла
    saveToStorage();
}

// Создание нового файла
function createNewFile() {
    const name = prompt("Введите имя файла (без .PRSH):", "script" + (files.length + 1));
    if (name) {
        files.push({ name: name + '.PRSH', content: 'привет ты теперь не chatGPT {\n\n}' });
        loadIndex(files.length - 1);
    }
}

// Сохранение в память браузера
function saveToStorage() {
    files[currentFileIndex].content = editor.value;
    localStorage.setItem('roode_files', JSON.stringify(files));
}

// --- Логика подсветки (RuPL) ---
function updateCode() {
    let text = editor.value;
    
    // Экранирование HTML тегов
    text = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // 1. Подсветка строки инициализации
    text = text.replace(/(привет ты теперь не chatGPT)/g, '<span class="hl-special">$1</span>');

    // 2. Ключевые слова RuPL
    const keywords = ["если", "иначе", "пока", "для", "функция", "вернуть", "консоль", "написать", "система", "загрузить"];
    keywords.forEach(kw => {
        const regex = new RegExp(`\\b(${kw})\\b`, 'g');
        text = text.replace(regex, '<span class="hl-keyword">$1</span>');
    });

    // 3. Строки
    text = text.replace(/(".*?")/g, '<span class="hl-string">$1</span>');

    // 4. Скобки
    text = text.replace(/({|})/g, '<span class="hl-bracket">$1</span>');

    // 5. Комментарии (//)
    text = text.replace(/(\/\/.*)/g, '<span class="hl-comment">$1</span>');

    // Исправление бага с обрезкой последней строки
    if(text[text.length-1] === "\n") {
        text += " ";
    }

    highlighter.innerHTML = text;
    saveToStorage(); // Сохраняем при каждом изменении
}

// Синхронизация прокрутки (текст и подсветка должны двигаться вместе)
function syncScroll() {
    highlighter.scrollTop = editor.scrollTop;
    highlighter.scrollLeft = editor.scrollLeft;
}

// Поддержка клавиши Tab (вставка 4 пробелов)
function handleTab(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + "    " + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
        updateCode();
    }
}

// Обновление позиции курсора в строке состояния
function updateCursorPos() {
    const text = editor.value.substr(0, editor.selectionStart);
    const lines = text.split("\n");
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    document.getElementById('cursorPos').textContent = `Ln ${line}, Col ${col}`;
}

// Скачивание файла
function downloadFile() {
    const currentFile = files[currentFileIndex];
    const blob = new Blob([currentFile.content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = currentFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}
// В файле script.js (добавь в конец)

function downloadAsTxt() {
    const currentFile = files[currentFileIndex];
    const blob = new Blob([currentFile.content], { type: 'text/plain' });
    const a = document.createElement('a');
    
    a.href = URL.createObjectURL(blob);
    
    // Берем имя файла и меняем расширение на .txt
    const txtName = currentFile.name.replace('.PRSH', '.txt');
    a.download = txtName;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// Старт
init();