document.addEventListener('DOMContentLoaded', () => {
    // --- DOM要素の取得 ---
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultScreen = document.getElementById('result-screen');

    const categorySelect = document.getElementById('category');
    const difficultySelect = document.getElementById('difficulty');
    const numQuestionsInput = document.getElementById('num-questions');
    const maxMistakesInput = document.getElementById('max-mistakes');

    const startButton = document.getElementById('start-button');
    const retryButton = document.getElementById('retry-button');

    const currentQuestionNumSpan = document.getElementById('current-question-num');
    const totalQuestionNumSpan = document.getElementById('total-question-num');
    const correctCountSpan = document.getElementById('correct-count');
    const incorrectCountSpan = document.getElementById('incorrect-count');
    const questionElement = document.getElementById('question');
    const optionsContainer = document.getElementById('options');
    const feedbackElement = document.getElementById('feedback');

    const finalScoreSpan = document.getElementById('final-score');

    // --- ゲームの状態管理用変数 ---
    let allQuizzes = [];
    let filteredQuizzes = [];
    let currentQuestionIndex = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let gameSettings = {};

    // --- クイズデータの読み込み ---
    async function loadQuizzes() {
        try {
            const response = await fetch('quizzes.json');
            if (!response.ok) {
                throw new Error('クイズデータの読み込みに失敗しました。');
            }
            allQuizzes = await response.json();
            console.log('クイズデータを読み込みました:', allQuizzes);
            startButton.disabled = false;
            startButton.textContent = 'ゲーム開始';
        } catch (error) {
            console.error(error);
            startButton.disabled = true;
            startButton.textContent = '読込失敗';
            questionElement.textContent = 'クイズの読み込みに失敗しました。ページをリロードしてください。';
        }
    }

    // --- イベントリスナー ---
    startButton.addEventListener('click', startGame);
    retryButton.addEventListener('click', retryGame);

    /**
     * ゲームを開始する
     */
    function startGame() {
        gameSettings = {
            category: categorySelect.value,
            difficulty: difficultySelect.value,
            numQuestions: parseInt(numQuestionsInput.value, 10),
            maxMistakes: parseInt(maxMistakesInput.value, 10)
        };

        prepareQuizzes();
        if (filteredQuizzes.length === 0) {
            alert('指定された条件のクイズが見つかりませんでした。設定を変更して再度お試しください。');
            return;
        }

        resetGameState();

        startScreen.classList.add('hidden');
        quizScreen.classList.remove('hidden');

        displayQuestion();
    }

    /**
     * クイズを準備する
     */
    function prepareQuizzes() {
        // フィルタリング
        let tempQuizzes = allQuizzes;
        if (gameSettings.category !== 'all') {
            tempQuizzes = tempQuizzes.filter(q => q.category === gameSettings.category);
        }
        if (gameSettings.difficulty !== 'all') {
            tempQuizzes = tempQuizzes.filter(q => q.difficulty === gameSettings.difficulty);
        }

        // シャッフル (Fisher-Yates)
        for (let i = tempQuizzes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tempQuizzes[i], tempQuizzes[j]] = [tempQuizzes[j], tempQuizzes[i]];
        }

        // 問題数でスライス
        filteredQuizzes = tempQuizzes.slice(0, gameSettings.numQuestions);
    }

    /**
     * ゲームの状態をリセット
     */
    function resetGameState() {
        currentQuestionIndex = 0;
        correctCount = 0;
        incorrectCount = 0;
        totalQuestionNumSpan.textContent = filteredQuizzes.length;
    }

    /**
     * 問題を表示する
     */
    function displayQuestion() {
        // 進捗を更新
        currentQuestionNumSpan.textContent = currentQuestionIndex + 1;
        correctCountSpan.textContent = correctCount;
        incorrectCountSpan.textContent = incorrectCount;
        feedbackElement.textContent = '';
        feedbackElement.className = '';

        const quiz = filteredQuizzes[currentQuestionIndex];
        questionElement.textContent = quiz.question;
        optionsContainer.innerHTML = '';

        // 選択肢をシャッフル
        const options = [...quiz.options];
        const correctAnswer = quiz.answer;

        // シャッフル (Fisher-Yates)
        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }

        options.forEach(option => {
            const button = document.createElement('button');
            button.textContent = option;
            button.classList.add('option-button');
            button.addEventListener('click', () => selectAnswer(option, correctAnswer));
            optionsContainer.appendChild(button);
        });
    }

    /**
     * 回答を選択したときの処理
     * @param {string} selectedOption ユーザーが選んだ選択肢
     * @param {string} correctAnswer 正しい答え
     */
    function selectAnswer(selectedOption, correctAnswer) {
        // すべてのボタンを無効化
        const optionButtons = optionsContainer.querySelectorAll('.option-button');
        optionButtons.forEach(button => button.disabled = true);

        if (selectedOption === correctAnswer) {
            correctCount++;
            feedbackElement.textContent = '正解！';
            feedbackElement.classList.add('correct');
        } else {
            incorrectCount++;
            feedbackElement.textContent = `不正解... 正解は「${correctAnswer}」`;
            feedbackElement.classList.add('incorrect');
        }
        correctCountSpan.textContent = correctCount;
        incorrectCountSpan.textContent = incorrectCount;

        setTimeout(nextTurn, 1500); // 1.5秒後に次のターンへ
    }

    /**
     * 次のターンに進む
     */
    function nextTurn() {
        // ゲームオーバー条件のチェック
        if (incorrectCount >= gameSettings.maxMistakes || currentQuestionIndex === filteredQuizzes.length - 1) {
            endGame();
        } else {
            currentQuestionIndex++;
            displayQuestion();
        }
    }

    /**
     * ゲームを終了する
     */
    function endGame() {
        quizScreen.classList.add('hidden');
        resultScreen.classList.remove('hidden');
        finalScoreSpan.textContent = `${correctCount} / ${filteredQuizzes.length}`;
    }

    /**
     * ゲームをリトライする
     */
    function retryGame() {
        resultScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    }

    // 初期化
    loadQuizzes();
});
