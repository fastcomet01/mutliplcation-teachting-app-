document.addEventListener('DOMContentLoaded', () => {
    // Game State
    let state = {
        score: 0,
        streak: 0,
        currentProblem: {
            factor1: 0,
            factor2: 0,
            answer: 0
        },
        difficulty: 1
    };

    // DOM Elements
    const factor1El = document.getElementById('factor1');
    const factor2El = document.getElementById('factor2');
    const inputEl = document.getElementById('answer-input');
    const submitBtn = document.getElementById('submit-btn');
    const explainBtn = document.getElementById('explain-btn');
    const scoreEl = document.getElementById('score');
    const streakEl = document.getElementById('streak');
    const feedbackEl = document.getElementById('feedback');
    const explanationEl = document.getElementById('explanation');
    const gameArea = document.getElementById('game-area');

    // Init
    generateProblem();
    inputEl.focus();

    // Event Listeners
    submitBtn.addEventListener('click', handleSubmission);
    explainBtn.addEventListener('click', showExplanation);
    
    inputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSubmission();
        }
    });

    // Functions
    function generateProblem() {
        // Logic for "hard numbers" like 2x2 or 3x3 as requested
        // We'll start simple and scale slightly based on streak
        
        let min = 2;
        let max = 9;

        // Increase difficulty after streak of 10
        if (state.streak > 10) max = 12;
        if (state.streak > 20) max = 15;

        const f1 = Math.floor(Math.random() * (max - min + 1)) + min;
        const f2 = Math.floor(Math.random() * (max - min + 1)) + min;

        state.currentProblem = {
            factor1: f1,
            factor2: f2,
            answer: f1 * f2
        };

        updateDisplay();
    }

    function updateDisplay() {
        factor1El.textContent = state.currentProblem.factor1;
        factor2El.textContent = state.currentProblem.factor2;
        inputEl.value = '';
        inputEl.focus();
        hideExplanation();
    }

    function handleSubmission() {
        const userAnswer = parseInt(inputEl.value);

        if (isNaN(userAnswer)) {
            showFeedback('Please enter a number', 'incorrect');
            return;
        }

        if (userAnswer === state.currentProblem.answer) {
            handleCorrect();
        } else {
            handleIncorrect();
        }
    }

    function handleCorrect() {
        state.score += 10 + (state.streak * 2); // Bonus for streak
        state.streak++;
        
        showFeedback('Correct! 🎉', 'correct');
        updateStats();

        // Small delay before next question
        setTimeout(() => {
            clearFeedback();
            generateProblem();
        }, 1000);
    }

    function handleIncorrect() {
        state.streak = 0;
        showFeedback('Try again!', 'incorrect');
        updateStats();
        
        // Show explanation automatically on wrong answer
        showExplanation();

        // Shake animation
        gameArea.classList.add('shake');
        setTimeout(() => {
            gameArea.classList.remove('shake');
        }, 300);

        inputEl.value = '';
        inputEl.focus();
    }

    function showExplanation() {
        const { factor1, factor2, answer } = state.currentProblem;
        let explanationText = `<strong>${factor1} × ${factor2} = ${answer}</strong>\n\n`;

        // Strategy selection
        if (factor1 <= 5 && factor2 <= 5) {
            // Repeated addition for small numbers
            explanationText += `Think of ${factor1} groups of ${factor2}:\n`;
            const addition = Array(factor1).fill(factor2).join(' + ');
            explanationText += `${addition} = ${answer}`;
        } else if (factor1 === 10 || factor2 === 10) {
            explanationText += `To multiply by 10, just add a zero to the end!`;
        } else if (factor1 === 11 || factor2 === 11) {
             const other = factor1 === 11 ? factor2 : factor1;
             if(other < 10) {
                 explanationText += `For 11 × ${other}, just write ${other} twice: ${other}${other}`;
             } else {
                 explanationText += `Break it down:\n10 × ${other} = ${other * 10}\n1 × ${other} = ${other}\n${other * 10} + ${other} = ${answer}`;
             }
        } else if (factor1 > 10 || factor2 > 10) {
            // Decomposition for larger numbers
            // Always decompose the larger number
            let big = factor1 > factor2 ? factor1 : factor2;
            let small = factor1 > factor2 ? factor2 : factor1;
            
            let tens = Math.floor(big / 10) * 10;
            let ones = big % 10;

            explanationText += `Break ${big} into ${tens} + ${ones}:\n`;
            explanationText += `1) ${tens} × ${small} = ${tens * small}\n`;
            explanationText += `2) ${ones} × ${small} = ${ones * small}\n`;
            explanationText += `3) Add them up: ${tens * small} + ${ones * small} = ${answer}`;
        } else {
             // General case for 6x7 etc. - maybe repeated addition is too long
             explanationText += `Think of ${factor1} groups of ${factor2}:\n`;
             // If array is too long, just show decomposition anyway
             explanationText += `You can break it down:\n`;
             let half = Math.floor(factor1 / 2);
             let other = factor1 - half;
             explanationText += `${half} × ${factor2} = ${half * factor2}\n`;
             explanationText += `${other} × ${factor2} = ${other * factor2}\n`;
             explanationText += `${half * factor2} + ${other * factor2} = ${answer}`;
        }

        explanationEl.innerHTML = explanationText;
        explanationEl.classList.remove('hidden');
    }

    function hideExplanation() {
        explanationEl.classList.add('hidden');
        explanationEl.innerHTML = '';
    }

    function updateStats() {
        scoreEl.textContent = `Score: ${state.score}`;
        streakEl.textContent = `Streak: ${state.streak}`;
    }

    function showFeedback(msg, type) {
        feedbackEl.textContent = msg;
        feedbackEl.className = 'feedback ' + type;
    }

    function clearFeedback() {
        feedbackEl.textContent = '';
        feedbackEl.className = 'feedback';
    }
});
