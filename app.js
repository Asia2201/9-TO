// Підсумкове оцінювання з інформатики (9 клас, Python)
// Колекції даних (списки), введення/виведення, відбір за простими та складеними критеріями,
// суми, добутки, середні, операції з рядками, впорядкування.
// Оцінювання:
//   - Тести: 20 питань = 18 балів
//       * 14 питань з вибором однієї відповіді * 1 бал = 14 балів
//       * 2 завдання на співвідношення * 1 бал = 2 бали
//       * 4 завдання з відкритою відповіддю * 0.5 бала = 2 бали
//   - Практичні завдання: 6 завдань * 3 бали = 18 балів
//   - Разом: 36 балів = 12 шкільних балів (1 шкільний бал = 3 бали роботи)

const STORAGE_KEY = 'python_9grade_final_eval_v1';

const defaultState = {
    studentName: '',
    studentClass: '',
    startTime: null,
    elapsedSeconds: 0,
    timerRunning: false,
    quiz: {
        submitted: false,
        single: {},
        match: {},
        open: {},
        score: 0,
        details: {}
    },
    practice: {
        p1: { solved: false, userAnswer: '', attempts: 0 },
        p2: { solved: false, userAnswer: '', attempts: 0 },
        p3: { solved: false, userAnswer: '', attempts: 0 },
        p4: { solved: false, userAnswer: '', attempts: 0 },
        p5: { solved: false, userAnswer: '', attempts: 0 },
        p6: { solved: false, userAnswer: '', attempts: 0 }
    }
};

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(defaultState));
        const parsed = JSON.parse(raw);
        return {
            ...defaultState,
            ...parsed,
            quiz: {
                ...defaultState.quiz,
                ...(parsed.quiz || {}),
                single: (parsed.quiz && parsed.quiz.single) || {},
                match: (parsed.quiz && parsed.quiz.match) || {},
                open: (parsed.quiz && parsed.quiz.open) || {},
                details: (parsed.quiz && parsed.quiz.details) || {}
            },
            practice: { ...defaultState.practice, ...(parsed.practice || {}) }
        };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultState));
    }
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetAllProgress() {
    if (confirm('Ви дійсно бажаєте очистити всі відповіді, ПІБ та обнулити таймер?')) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.href = 'index.html';
    }
}

function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calculateScores(state) {
    const quizPoints = state.quiz.submitted ? Number(state.quiz.score) : 0;

    let practicePoints = 0;
    let practiceSolvedCount = 0;
    ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].forEach(key => {
        if (state.practice[key] && state.practice[key].solved) {
            practicePoints += 3;
            practiceSolvedCount += 1;
        }
    });

    const totalPoints = Number((quizPoints + practicePoints).toFixed(2));
    const schoolGrade = Number((totalPoints / 3).toFixed(2));

    return {
        quizPoints,
        quizMax: 18,
        practicePoints,
        practiceMax: 18,
        practiceSolvedCount,
        totalPoints,
        totalMax: 36,
        schoolGrade,
        schoolMax: 12
    };
}

let timerInterval = null;

function updateHeaderScore(state) {
    const scoreDisplay = document.getElementById('header-score-info');
    if (scoreDisplay) {
        const s = calculateScores(state);
        scoreDisplay.textContent = `${s.totalPoints} / 36 б. (${s.schoolGrade} / 12)`;
    }
}

function initHeaderAndTimer(activePageIndex) {
    const state = loadState();

    const studentDisplay = document.getElementById('header-student-info');
    if (studentDisplay) {
        if (state.studentName && state.studentClass) {
            studentDisplay.textContent = `${state.studentName} (${state.studentClass})`;
        } else {
            studentDisplay.textContent = 'Не вказано';
        }
    }

    updateHeaderScore(state);

    const timerDisplay = document.getElementById('header-timer');
    if (state.studentName && !state.timerRunning && activePageIndex < 4) {
        state.timerRunning = true;
        saveState(state);
    }

    if (activePageIndex === 4 && state.timerRunning) {
        state.timerRunning = false;
        saveState(state);
    }

    if (timerDisplay) {
        timerDisplay.textContent = formatTime(state.elapsedSeconds);
    }

    if (state.timerRunning) {
        timerInterval = setInterval(() => {
            const current = loadState();
            if (!current.timerRunning) {
                clearInterval(timerInterval);
                return;
            }
            current.elapsedSeconds += 1;
            saveState(current);
            if (timerDisplay) {
                timerDisplay.textContent = formatTime(current.elapsedSeconds);
            }
        }, 1000);
    }
}

function initPage1() {
    const state = loadState();
    const nameInput = document.getElementById('student-name');
    const classSelect = document.getElementById('student-class');
    const form = document.getElementById('student-form');
    const statusBox = document.getElementById('registration-status');

    if (nameInput && state.studentName) nameInput.value = state.studentName;
    if (classSelect && state.studentClass) classSelect.value = state.studentClass;

    if (statusBox && state.studentName && state.studentClass) {
        statusBox.innerHTML = `<div class="feedback-msg success" style="display:block;">
            Вітаємо, <strong>${state.studentName}</strong> (${state.studentClass})! Можна переходити до тестування або практичних завдань.
        </div>`;
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = nameInput.value.trim();
            const classVal = classSelect.value.trim();

            if (nameVal.length < 3) {
                alert('Будь ласка, введіть прізвище та ім’я (мінімум 3 символи).');
                return;
            }
            if (!classVal) {
                alert('Будь ласка, оберіть 9 клас зі списку.');
                return;
            }

            const current = loadState();
            current.studentName = nameVal;
            current.studentClass = classVal;
            if (!current.startTime) {
                current.startTime = new Date().toISOString();
            }
            current.timerRunning = true;
            saveState(current);

            window.location.href = 'quiz.html';
        });
    }
}

const SINGLE_QUESTIONS = [
    {
        id: 'q1',
        question: '1. Як у мові Python створюється порожній список?',
        options: ['a = {}', 'a = []', 'a = ()', 'a = list{}'],
        correct: 1
    },
    {
        id: 'q2',
        question: '2. Який індекс має перший елемент списку в Python?',
        options: ['1', '-1', '0', 'Залежить від довжини списку'],
        correct: 2
    },
    {
        id: 'q3',
        question: '3. Який вираз поверне кількість елементів у списку nums?',
        options: ['size(nums)', 'count(nums)', 'len(nums)', 'nums.length()'],
        correct: 2
    },
    {
        id: 'q4',
        question: '4. Який метод додає новий елемент у кінець списку?',
        options: ['append()', 'add()', 'insert_end()', 'push()'],
        correct: 0
    },
    {
        id: 'q5',
        question: '5. Яка конструкція правильно зчитує цілі числа з одного рядка у список?',
        options: [
            'a = list(input().split())',
            'a = list(map(int, input().split()))',
            'a = int(input().split())',
            'a = input().map(int)'
        ],
        correct: 1
    },
    {
        id: 'q6',
        question: '6. Який генератор списку відбирає зі списку scores усі оцінки, що діляться на 2 без остачі?',
        options: [
            '[x for x in scores if x % 2 == 0]',
            '[x for x in scores if x / 2 == 0]',
            '[x % 2 == 0 for x in scores]',
            '[if x % 2 == 0 for x in scores]'
        ],
        correct: 0
    },
    {
        id: 'q7',
        question: '7. Який оператор логічного «І» використовується при відборі за складеним критерієм у Python?',
        options: ['&&', 'and', 'both', '&='],
        correct: 1
    },
    {
        id: 'q8',
        question: '8. Яка вбудована функція обчислює суму числових елементів колекції?',
        options: ['total()', 'add_all()', 'sum()', 'avg()'],
        correct: 2
    },
    {
        id: 'q9',
        question: '9. Як знайти середнє арифметичне непустого списку nums?',
        options: [
            'sum(nums) / len(nums)',
            'avg(nums)',
            'sum(nums) * len(nums)',
            'len(nums) / sum(nums)'
        ],
        correct: 0
    },
    {
        id: 'q10',
        question: '10. Який метод рядка розбиває його на список підрядків за роздільником (за замовчуванням — пробілом)?',
        options: ['join()', 'split()', 'slice()', 'cut()'],
        correct: 1
    },
    {
        id: 'q11',
        question: '11. Який метод рядка об’єднує елементи списку рядків в один рядок через роздільник "-" ?',
        options: ['"-".join(words)', 'join(words, "-")', 'words.join("-")', 'concat(words, "-")'],
        correct: 0
    },
    {
        id: 'q12',
        question: '12. Який метод рядка прибирає зайві пробіли та символи переносу рядка на початку і в кінці?',
        options: ['clean()', 'trim()', 'strip()', 'clear()'],
        correct: 2
    },
    {
        id: 'q13',
        question: '13. Як впорядкувати список a за зростанням на місці (змінюючи сам список)?',
        options: ['a.sort()', 'sorted(a)', 'order(a)', 'a.sort(desc=True)'],
        correct: 0
    },
    {
        id: 'q14',
        question: '14. Який виклик повертає новий список елементів a, відсортований за спаданням?',
        options: [
            'sorted(a, reverse=True)',
            'a.sort(reverse=False)',
            'reverse(sorted(a))',
            'a.sorted(desc=True)'
        ],
        correct: 0
    }
];

const MATCH_QUESTIONS = [
    {
        id: 'q15',
        question: '15. Встановіть відповідність між операцією над колекцією / рядком та виразом мовою Python:',
        left: [
            'А) Виведення елементів через пробіл',
            'Б) Повернення нового відсортованого списку',
            'В) Перетворення усіх літер рядка у верхній регістр',
            'Г) Перевірка входження підрядка в рядок'
        ],
        rightOptions: [
            '1) print(*a)',
            '2) sorted(a)',
            '3) s.upper()',
            '4) "py" in s'
        ],
        correctIndices: [0, 1, 2, 3]
    },
    {
        id: 'q16',
        question: '16. Встановіть відповідність між задачею обробки списку та підходом у Python:',
        left: [
            'А) Відбір чисел > 10 і < 50 (складений критерій)',
            'Б) Обчислення добутку всіх чисел списку',
            'В) Підрахунок кількості входжень значення x у список',
            'Г) Перетворення списку слів у рядок через кому'
        ],
        rightOptions: [
            '1) [n for n in a if n > 10 and n < 50]',
            '2) Змінна prod = 1 з подальшим множенням prod *= x',
            '3) a.count(x)',
            '4) ", ".join(words)'
        ],
        correctIndices: [0, 1, 2, 3]
    }
];

const OPEN_QUESTIONS = [
    {
        id: 'q17',
        points: 0.5,
        question: '17. Який буде результат виразу len([10, 20, 30, 40, 50])? (Введи число)',
        placeholder: 'Введи число...',
        validate: (ans) => ans.trim() === '5',
        correctDisplay: '5'
    },
    {
        id: 'q18',
        points: 0.5,
        question: '18. Яке значення має елемент a[-1] для списку a = [4, 9, 16, 25]? (Введи число)',
        placeholder: 'Введи число...',
        validate: (ans) => ans.trim() === '25',
        correctDisplay: '25'
    },
    {
        id: 'q19',
        points: 0.5,
        question: '19. Як називається стандартна функція Python для обчислення суми елементів списку? (Введи назву функції)',
        placeholder: 'Наприклад: len',
        validate: (ans) => ans.trim().toLowerCase() === 'sum',
        correctDisplay: 'sum'
    },
    {
        id: 'q20',
        points: 0.5,
        question: '20. Який буде результат виразу "python".upper()? (Введи рядок)',
        placeholder: 'Введи результат...',
        validate: (ans) => ans.trim() === 'PYTHON',
        correctDisplay: 'PYTHON'
    }
];

function initQuizPage() {
    const singleContainer = document.getElementById('quiz-single-container');
    const matchContainer = document.getElementById('quiz-match-container');
    const openContainer = document.getElementById('quiz-open-container');
    const submitBtn = document.getElementById('quiz-submit-btn');
    const retryBtn = document.getElementById('quiz-retry-btn');
    const resultBanner = document.getElementById('quiz-result-banner');

    if (!singleContainer || !matchContainer || !openContainer) return;

    const state = loadState();

    function renderAllQuiz() {
        singleContainer.innerHTML = '';
        SINGLE_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            let optsHtml = '';

            item.options.forEach((optText, optIdx) => {
                const checked = state.quiz.single[item.id] === optIdx ? 'checked' : '';
                const disabled = state.quiz.submitted ? 'disabled' : '';
                let cls = '';
                if (state.quiz.submitted) {
                    if (optIdx === item.correct) cls = 'correct-ans';
                    else if (state.quiz.single[item.id] === optIdx) cls = 'wrong-ans';
                }
                optsHtml += `
                    <label class="quiz-option ${cls}">
                        <input type="radio" name="${item.id}" value="${optIdx}" ${checked} ${disabled}>
                        <span><code>${optText}</code></span>
                    </label>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">1 бал</span>
                </div>
                <div class="quiz-options">${optsHtml}</div>
            `;
            singleContainer.appendChild(div);
        });

        matchContainer.innerHTML = '';
        MATCH_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedArr = state.quiz.match[item.id] || [-1, -1, -1, -1];
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let rowsHtml = '';
            item.left.forEach((leftText, rowIdx) => {
                const selectedVal = savedArr[rowIdx];
                let rowCls = '';
                if (state.quiz.submitted) {
                    rowCls = (selectedVal === item.correctIndices[rowIdx]) ? 'match-ok' : 'match-bad';
                }

                let selectOptions = `<option value="-1">-- Оберіть відповідність --</option>`;
                item.rightOptions.forEach((rText, rIdx) => {
                    const sel = selectedVal === rIdx ? 'selected' : '';
                    selectOptions += `<option value="${rIdx}" ${sel}>${rText}</option>`;
                });

                const hintRight = state.quiz.submitted && selectedVal !== item.correctIndices[rowIdx]
                    ? `<div style="font-size:0.84rem; color:var(--success-text); margin-top:4px;">Правильно: ${item.rightOptions[item.correctIndices[rowIdx]]}</div>`
                    : '';

                rowsHtml += `
                    <div class="match-row ${rowCls}">
                        <div class="match-left">${leftText}</div>
                        <div>
                            <select class="match-select" data-qid="${item.id}" data-row="${rowIdx}" ${disabled}>
                                ${selectOptions}
                            </select>
                            ${hintRight}
                        </div>
                    </div>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">1 бал</span>
                </div>
                <div class="match-grid">${rowsHtml}</div>
            `;
            matchContainer.appendChild(div);
        });

        openContainer.innerHTML = '';
        OPEN_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedVal = state.quiz.open[item.id] || '';
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let statusHtml = '';
            if (state.quiz.submitted) {
                const isOk = item.validate(savedVal);
                if (isOk) {
                    statusHtml = `<div class="feedback-msg success" style="display:block;">Правильно! (+${item.points} бала)</div>`;
                } else {
                    statusHtml = `<div class="feedback-msg error" style="display:block;">Невірно. Правильна відповідь: <strong>${item.correctDisplay}</strong></div>`;
                }
            }

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">0.5 бала</span>
                </div>
                <input type="text" class="open-input" data-qid="${item.id}" value="${savedVal.replace(/"/g, '&quot;')}" placeholder="${item.placeholder}" ${disabled}>
                ${statusHtml}
            `;
            openContainer.appendChild(div);
        });

        if (state.quiz.submitted) {
            resultBanner.style.display = 'block';
            resultBanner.className = 'feedback-msg success';
            resultBanner.innerHTML = `Тестування завершено! Результат тестової частини: <strong>${state.quiz.score} з 18 балів</strong>. Переходьте на 3-тю сторінку до 6 практичних завдань або на 4-ту до звіту.`;
            if (submitBtn) submitBtn.style.display = 'none';
            if (retryBtn) retryBtn.style.display = 'inline-flex';
        } else {
            resultBanner.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'inline-flex';
            if (retryBtn) retryBtn.style.display = 'none';
        }
    }

    singleContainer.addEventListener('change', (e) => {
        if (e.target.type === 'radio') {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.single[e.target.name] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    matchContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('match-select')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                const qid = e.target.dataset.qid;
                const row = parseInt(e.target.dataset.row, 10);
                if (!current.quiz.match[qid]) current.quiz.match[qid] = [-1, -1, -1, -1];
                current.quiz.match[qid][row] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    openContainer.addEventListener('input', (e) => {
        if (e.target.classList.contains('open-input')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.open[e.target.dataset.qid] = e.target.value;
                saveState(current);
            }
        }
    });

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const current = loadState();

            let singleScore = 0;
            SINGLE_QUESTIONS.forEach(q => {
                if (current.quiz.single[q.id] === q.correct) {
                    singleScore += 1;
                }
            });

            let matchScore = 0;
            MATCH_QUESTIONS.forEach(q => {
                const arr = current.quiz.match[q.id] || [-1, -1, -1, -1];
                const allCorrect = q.correctIndices.every((corrIdx, idx) => arr[idx] === corrIdx);
                if (allCorrect) {
                    matchScore += 1;
                }
            });

            let openScore = 0;
            OPEN_QUESTIONS.forEach(q => {
                const val = current.quiz.open[q.id] || '';
                if (q.validate(val)) {
                    openScore += q.points;
                }
            });

            const totalQuizScore = Number((singleScore + matchScore + openScore).toFixed(2));
            current.quiz.score = totalQuizScore;
            current.quiz.details = { singleScore, matchScore, openScore };
            current.quiz.submitted = true;
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            const current = loadState();
            current.quiz.submitted = false;
            current.quiz.single = {};
            current.quiz.match = {};
            current.quiz.open = {};
            current.quiz.score = 0;
            current.quiz.details = {};
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
        });
    }

    renderAllQuiz();
}

const PRACTICE_TASKS = {
    p1: {
        validate: (ans) => ans.trim() === '24',
        successText: 'Правильно! Відібрані елементи: [4, 8, 12]; їх сума: 4 + 8 + 12 = 24. (+3 бали)',
        errorText: 'Невірно. Спочатку відбери парні числа зі списку [3, 4, 7, 8, 11, 12], а потім знайди їхню суму.'
    },
    p2: {
        validate: (ans) => ans.trim() === '14',
        successText: 'Вірно! Критерію (x > 10 and x % 2 == 0) задовольняють 14 і 20; середнє (14 + 20) / 2 = 17... зачекай: 14 та 20 -> середнє 17. Перевір ще раз умову x >= 10 and x < 20: лише 14! (+3 бали)',
        errorText: 'Невірно. Перевір умову x >= 10 and x < 20 для кожного елемента списку [5, 14, 22, 9, 18, 30].'
    },
    p3: {
        validate: (ans) => ans.trim() === '24',
        successText: 'Чудово! Добуток перших трьох елементів списку [2, 3, 4, 5]: 2 * 3 * 4 = 24. (+3 бали)',
        errorText: 'Невірно. Помнож послідовно перші три елементи списку [2, 3, 4, 5]: 2 · 3 · 4.'
    },
    p4: {
        validate: (ans) => ans.trim() === '8',
        successText: 'Правильно! Сума всіх чисел [6, 8, 10] дорівнює 24, елементів 3, тому середнє: 24 / 3 = 8. (+3 бали)',
        errorText: 'Невірно. Знайди суму елементів списку [6, 8, 10] і поділи на їх кількість (3).'
    },
    p5: {
        validate: (ans) => ans.trim() === 'python, informatics, list',
        successText: 'Вірно! Після очищення пробілів та фільтрації слів довжиною > 3 отримаємо: python, informatics, list. (+3 бали)',
        errorText: 'Невірно. Прибери пробіли, відфільтруй слова довжиною понад 3 символи та об’єднай їх через ", " у тому ж порядку.'
    },
    p6: {
        validate: (ans) => ans.trim() === '92, 85, 78, 64',
        successText: 'Бездоганно! Впорядкований за спаданням список: 92, 85, 78, 64. (+3 бали)',
        errorText: 'Невірно. Розташуй числа [78, 92, 64, 85] від найбільшого до найменшого через кому з пробілом.'
    }
};

function initPracticeTasks() {
    const state = loadState();

    Object.keys(PRACTICE_TASKS).forEach(taskId => {
        const input = document.getElementById(`input-${taskId}`);
        const btn = document.getElementById(`btn-${taskId}`);
        const hintBtn = document.getElementById(`hint-btn-${taskId}`);
        const hintBox = document.getElementById(`hint-${taskId}`);
        const feedback = document.getElementById(`fb-${taskId}`);

        if (!input || !btn) return;

        if (state.practice[taskId] && state.practice[taskId].userAnswer) {
            input.value = state.practice[taskId].userAnswer;
        }
        if (state.practice[taskId] && state.practice[taskId].solved) {
            feedback.className = 'feedback-msg success';
            feedback.textContent = PRACTICE_TASKS[taskId].successText;
        }

        if (hintBtn && hintBox) {
            hintBtn.addEventListener('click', () => {
                hintBox.style.display = hintBox.style.display === 'block' ? 'none' : 'block';
            });
        }

        btn.addEventListener('click', () => {
            const current = loadState();
            const val = input.value;
            if (!val.trim()) {
                feedback.className = 'feedback-msg error';
                feedback.textContent = 'Будь ласка, введіть відповідь перед перевіркою.';
                return;
            }

            current.practice[taskId].userAnswer = val;
            current.practice[taskId].attempts = (current.practice[taskId].attempts || 0) + 1;

            if (PRACTICE_TASKS[taskId].validate(val)) {
                current.practice[taskId].solved = true;
                feedback.className = 'feedback-msg success';
                feedback.textContent = PRACTICE_TASKS[taskId].successText;
            } else {
                feedback.className = 'feedback-msg error';
                feedback.textContent = PRACTICE_TASKS[taskId].errorText;
            }

            saveState(current);
            updateHeaderScore(current);
        });
    });
}

function initReportPage() {
    const state = loadState();
    const scores = calculateScores(state);

    const setElText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setElText('rep-student-name', state.studentName || 'Не вказано (поверніться на сторінку 1)');
    setElText('rep-student-class', state.studentClass || 'Не вказано');
    setElText('rep-date', new Date().toLocaleDateString('uk-UA'));
    setElText('rep-time', formatTime(state.elapsedSeconds));

    setElText('rep-quiz-score', `${scores.quizPoints} / 18`);
    setElText('rep-practice-score', `${scores.practicePoints} / 18`);
    setElText('rep-total-score', `${scores.totalPoints} / 36`);
    setElText('rep-school-grade', `${scores.schoolGrade} / 12`);

    const quizTbody = document.getElementById('rep-quiz-tbody');
    if (quizTbody) {
        const d = state.quiz.details || { singleScore: 0, matchScore: 0, openScore: 0 };
        const statusText = state.quiz.submitted ? 'Завершено' : 'Тест ще не здано';
        quizTbody.innerHTML = `
            <tr>
                <td>Частина А: Вибір однієї відповіді (питання 1–14, по 1 балу)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.singleScore : 0} / 14</strong></td>
            </tr>
            <tr>
                <td>Частина Б: Завдання на співвідношення (питання 15–16, по 1 балу)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.matchScore : 0} / 2</strong></td>
            </tr>
            <tr>
                <td>Частина В: Завдання з відкритою відповіддю (питання 17–20, по 0.5 бала)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.openScore : 0} / 2</strong></td>
            </tr>
        `;
    }

    const practiceTbody = document.getElementById('rep-practice-tbody');
    if (practiceTbody) {
        const titles = [
            'Завдання 1: Відбір за простим критерієм та сума елементів',
            'Завдання 2: Відбір за складеним критерієм у списку',
            'Завдання 3: Обчислення добутку елементів колекції',
            'Завдання 4: Середнє арифметичне елементів списку',
            'Завдання 5: Операції з рядками та фільтрація слів',
            'Завдання 6: Впорядкування списку за спаданням'
        ];
        practiceTbody.innerHTML = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((key, idx) => {
            const t = state.practice[key];
            const status = t.solved ? 'Виконано правильно' : 'Не виконано';
            const pts = t.solved ? '3 / 3' : '0 / 3';
            return `<tr>
                <td>${titles[idx]}</td>
                <td><code>${t.userAnswer || '—'}</code></td>
                <td>${status}</td>
                <td><strong>${pts}</strong></td>
            </tr>`;
        }).join('');
    }

    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            const reportElement = document.getElementById('report-printable-area');
            if (typeof html2pdf !== 'undefined') {
                const safeName = (state.studentName || 'Uchen_9klas').replace(/\s+/g, '_');
                const opt = {
                    margin:       10,
                    filename:     `Pidсумкове_ociniuvannia_9klas_Python_${safeName}.pdf`,
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                downloadPdfBtn.disabled = true;
                downloadPdfBtn.textContent = 'Формування PDF...';
                html2pdf().set(opt).from(reportElement).save().then(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                }).catch(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                    window.print();
                });
            } else {
                window.print();
            }
        });
    }
}
