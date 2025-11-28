// ============================================
// APLICACIÓN PRINCIPAL - SUPERLATIVES JOURNEY
// ============================================

const app = {
    // Estado de la aplicación
    state: {
        currentLevel: 1,
        currentScreen: 'welcomeScreen',
        totalScore: 0,
        levelScores: [0, 0, 0],
        levelsPassed: [false, false, false],
        
        // Estado de ejercicios
        exercises: {
            1: { current: 0, correct: 0, answers: [] },
            2: { current: 0, correct: 0, answers: [] },
            3: { current: 0, correct: 0, answers: [] }
        },
        
        // Estado de evaluaciones
        evaluations: {
            1: { current: 0, score: 0, answers: [], mistakes: [] },
            2: { current: 0, score: 0, answers: [], mistakes: [] },
            3: { current: 0, score: 0, answers: [], mistakes: [] }
        }
    },

    // Inicialización
    init() {
        this.loadProgress();
        this.updateUI();
        console.log('🎓 Superlatives Journey initialized');
    },

    // Guardar progreso en localStorage
    saveProgress() {
        try {
            localStorage.setItem('superlativesProgress', JSON.stringify(this.state));
            console.log('💾 Progress saved');
        } catch (error) {
            console.error('Error saving progress:', error);
        }
    },

    // Cargar progreso desde localStorage
    loadProgress() {
        try {
            const saved = localStorage.getItem('superlativesProgress');
            if (saved) {
                const parsed = JSON.parse(saved);
                // Solo cargar si tiene sentido
                if (parsed.currentLevel && parsed.currentLevel <= 3) {
                    this.state = { ...this.state, ...parsed };
                    console.log('📂 Progress loaded');
                }
            }
        } catch (error) {
            console.error('Error loading progress:', error);
        }
    },

    // Resetear progreso
    resetProgress() {
        if (confirm('¿Estás seguro de que quieres reiniciar todo tu progreso?')) {
            localStorage.removeItem('superlativesProgress');
            location.reload();
        }
    },

    // Actualizar UI general
    updateUI() {
        // Actualizar badge de nivel
        const levelBadge = document.getElementById('currentLevelBadge');
        if (levelBadge) {
            levelBadge.textContent = `Nivel ${this.state.currentLevel}`;
        }

        // Actualizar puntuación
        const scoreDisplay = document.getElementById('scoreDisplay');
        if (scoreDisplay) {
            scoreDisplay.textContent = `Puntos: ${this.state.totalScore}`;
        }

        // Actualizar barra de progreso
        this.updateProgressBar();
    },

    // Actualizar barra de progreso
    updateProgressBar() {
        const progressBar = document.getElementById('progressBar');
        if (progressBar) {
            let progress = 0;
            
            // Calcular progreso basado en niveles completados
            const levelsCompleted = this.state.levelsPassed.filter(p => p).length;
            progress = (levelsCompleted / 3) * 100;
            
            // Añadir progreso del nivel actual
            if (this.state.currentScreen.includes('exercises')) {
                const level = this.state.currentLevel;
                const exerciseProgress = (this.state.exercises[level].current / 10) * (100 / 3);
                progress += exerciseProgress * 0.5;
            }
            
            progressBar.style.width = `${progress}%`;
        }
    },

    // Navegar entre pantallas
    navigateToScreen(screenId) {
        // Ocultar todas las pantallas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Mostrar la pantalla solicitada
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.state.currentScreen = screenId;
            this.saveProgress();
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    },

    // Comenzar el viaje
    startJourney() {
        this.state.currentLevel = 1;
        this.navigateToScreen('theory1');
        this.updateUI();
    },

    // Ir a ejercicios
    goToExercises(level) {
        this.state.currentLevel = level;
        this.navigateToScreen(`exercises${level}`);
        this.loadExercises(level);
        this.updateUI();
    },

    // Ir a evaluación
    goToEvaluation(level) {
        this.state.currentLevel = level;
        this.navigateToScreen(`evaluation${level}`);
        this.loadEvaluation(level);
        this.updateUI();
    },

    // Cargar ejercicios
    loadExercises(level) {
        const container = document.getElementById(`exerciseContainer${level}`);
        const exercises = this.getExercisesForLevel(level);
        
        // Resetear estado si es necesario
        if (this.state.exercises[level].current === 0) {
            this.state.exercises[level].answers = new Array(10).fill(null);
        }

        this.renderExercise(level, this.state.exercises[level].current);
        this.updateExerciseUI(level);
    },

    // Renderizar ejercicio actual
    renderExercise(level, index) {
        const container = document.getElementById(`exerciseContainer${level}`);
        const exercises = this.getExercisesForLevel(level);
        const exercise = exercises[index];

        if (!exercise) {
            console.error('Exercise not found:', level, index);
            return;
        }

        let html = `
            <div class="question-card">
                <span class="question-type-badge">${exercise.type}</span>
                <div class="question-text">${exercise.question}</div>
        `;

        // Renderizar según el tipo
        if (exercise.type === 'multiple-choice') {
            html += '<div class="options-container">';
            exercise.options.forEach((option, i) => {
                const isSelected = this.state.exercises[level].answers[index] === i;
                const selectedClass = isSelected ? 'selected' : '';
                const disabled = this.state.exercises[level].answers[index] !== null ? 'disabled' : '';
                html += `
                    <button class="option-button ${selectedClass}" ${disabled}
                        onclick="app.selectOption(${level}, ${index}, ${i})">
                        ${option}
                    </button>
                `;
            });
            html += '</div>';
        } else if (exercise.type === 'fill-blank') {
            const answer = this.state.exercises[level].answers[index] || '';
            const disabled = answer ? 'disabled' : '';
            html += `
                <input type="text" 
                    class="input-answer" 
                    id="answer-${level}-${index}"
                    value="${answer}"
                    placeholder="Escribe tu respuesta..."
                    ${disabled}
                    onkeypress="if(event.key==='Enter') app.submitFillBlank(${level}, ${index})">
                <button class="btn btn-primary mt-lg" 
                    onclick="app.submitFillBlank(${level}, ${index})"
                    ${disabled}>
                    Verificar
                </button>
            `;
        }

        // Mostrar feedback si ya respondió
        if (this.state.exercises[level].answers[index] !== null) {
            const isCorrect = this.checkExerciseAnswer(level, index, this.state.exercises[level].answers[index]);
            html += `
                <div class="feedback-message ${isCorrect ? 'correct' : 'incorrect'}">
                    ${isCorrect ? '✅ ¡Correcto!' : '❌ Incorrecto'}
                    <div class="feedback-explanation">
                        ${exercise.explanation || ''}
                    </div>
                </div>
            `;
        }

        html += '</div>';
        container.innerHTML = html;
    },

    // Seleccionar opción (multiple choice)
    selectOption(level, exerciseIndex, optionIndex) {
        if (this.state.exercises[level].answers[exerciseIndex] !== null) return;

        this.state.exercises[level].answers[exerciseIndex] = optionIndex;
        
        // Verificar respuesta
        const isCorrect = this.checkExerciseAnswer(level, exerciseIndex, optionIndex);
        if (isCorrect) {
            this.state.exercises[level].correct++;
        }

        // Renderizar de nuevo para mostrar feedback
        this.renderExercise(level, exerciseIndex);
        this.updateExerciseUI(level);
        this.saveProgress();

        // Habilitar botón siguiente
        document.getElementById(`nextExerciseBtn${level}`).disabled = false;
    },

    // Submit fill in the blank
    submitFillBlank(level, exerciseIndex) {
        const input = document.getElementById(`answer-${level}-${exerciseIndex}`);
        const answer = input.value.trim().toLowerCase();
        
        if (!answer) return;

        this.state.exercises[level].answers[exerciseIndex] = answer;
        
        const isCorrect = this.checkExerciseAnswer(level, exerciseIndex, answer);
        if (isCorrect) {
            this.state.exercises[level].correct++;
        }

        this.renderExercise(level, exerciseIndex);
        this.updateExerciseUI(level);
        this.saveProgress();

        document.getElementById(`nextExerciseBtn${level}`).disabled = false;
    },

    // Verificar respuesta de ejercicio
    checkExerciseAnswer(level, exerciseIndex, answer) {
        const exercises = this.getExercisesForLevel(level);
        const exercise = exercises[exerciseIndex];

        if (exercise.type === 'multiple-choice') {
            return answer === exercise.correct;
        } else if (exercise.type === 'fill-blank') {
            const correctAnswers = Array.isArray(exercise.correct) 
                ? exercise.correct 
                : [exercise.correct];
            return correctAnswers.some(correct => 
                answer.toLowerCase().trim() === correct.toLowerCase().trim()
            );
        }

        return false;
    },

    // Actualizar UI de ejercicios
    updateExerciseUI(level) {
        const current = this.state.exercises[level].current;
        const correct = this.state.exercises[level].correct;

        // Actualizar contador
        document.getElementById(`exerciseCounter${level}`).textContent = 
            `Pregunta ${current + 1} de 10`;
        
        document.getElementById(`exerciseScore${level}`).textContent = 
            `Correcto: ${correct}/10`;

        // Controles de navegación
        const prevBtn = document.getElementById(`prevExerciseBtn${level}`);
        const nextBtn = document.getElementById(`nextExerciseBtn${level}`);
        const evalBtn = document.getElementById(`goToEval${level}`);

        prevBtn.disabled = current === 0;
        
        // El botón siguiente se habilita solo si se respondió
        if (this.state.exercises[level].answers[current] === null) {
            nextBtn.disabled = true;
        } else {
            nextBtn.disabled = false;
        }

        // Mostrar botón de evaluación si terminó los 10 ejercicios
        if (current === 9 && this.state.exercises[level].answers[9] !== null) {
            nextBtn.style.display = 'none';
            evalBtn.style.display = 'block';
        } else {
            evalBtn.style.display = 'none';
        }

        this.updateProgressBar();
    },

    // Siguiente ejercicio
    nextExercise(level) {
        if (this.state.exercises[level].current < 9) {
            this.state.exercises[level].current++;
            this.renderExercise(level, this.state.exercises[level].current);
            this.updateExerciseUI(level);
            this.saveProgress();
        }
    },

    // Ejercicio anterior
    prevExercise(level) {
        if (this.state.exercises[level].current > 0) {
            this.state.exercises[level].current--;
            this.renderExercise(level, this.state.exercises[level].current);
            this.updateExerciseUI(level);
        }
    },

    // Cargar evaluación
    loadEvaluation(level) {
        const questions = this.getEvaluationQuestions(level);
        
        // Resetear estado si es necesario
        if (this.state.evaluations[level].current === 0 && this.state.evaluations[level].answers.length === 0) {
            this.state.evaluations[level].answers = new Array(20).fill(null);
            this.state.evaluations[level].mistakes = [];
        }

        this.renderEvalQuestion(level, this.state.evaluations[level].current);
        this.updateEvaluationUI(level);
    },

    // Renderizar pregunta de evaluación
    renderEvalQuestion(level, index) {
        const container = document.getElementById(`evaluationContainer${level}`);
        const questions = this.getEvaluationQuestions(level);
        const question = questions[index];

        let html = `
            <div class="question-card">
                <div class="question-text">${question.question}</div>
                <div class="options-container">
        `;

        question.options.forEach((option, i) => {
            const isSelected = this.state.evaluations[level].answers[index] === i;
            const selectedClass = isSelected ? 'selected' : '';
            const disabled = this.state.evaluations[level].answers[index] !== null ? 'disabled' : '';
            html += `
                <button class="option-button ${selectedClass}" ${disabled}
                    onclick="app.selectEvalOption(${level}, ${index}, ${i})">
                    ${option}
                </button>
            `;
        });

        html += '</div>';

        // Mostrar feedback si ya respondió
        if (this.state.evaluations[level].answers[index] !== null) {
            const isCorrect = this.state.evaluations[level].answers[index] === question.correct;
            html += `
                <div class="feedback-message ${isCorrect ? 'correct' : 'incorrect'}">
                    ${isCorrect ? '✅ ¡Correcto! +1 punto' : '❌ Incorrecto'}
                    ${!isCorrect ? `<div class="feedback-explanation">Respuesta correcta: ${question.options[question.correct]}</div>` : ''}
                    ${question.explanation ? `<div class="feedback-explanation">${question.explanation}</div>` : ''}
                </div>
            `;
        }

        html += '</div>';
        container.innerHTML = html;
    },

    // Seleccionar opción de evaluación
    selectEvalOption(level, questionIndex, optionIndex) {
        if (this.state.evaluations[level].answers[questionIndex] !== null) return;

        this.state.evaluations[level].answers[questionIndex] = optionIndex;
        
        const questions = this.getEvaluationQuestions(level);
        const question = questions[questionIndex];
        const isCorrect = optionIndex === question.correct;

        if (isCorrect) {
            this.state.evaluations[level].score++;
        } else {
            // Guardar error para revisión
            this.state.evaluations[level].mistakes.push({
                question: question.question,
                yourAnswer: question.options[optionIndex],
                correctAnswer: question.options[question.correct],
                explanation: question.explanation
            });
        }

        this.renderEvalQuestion(level, questionIndex);
        this.updateEvaluationUI(level);
        this.saveProgress();

        document.getElementById(`nextEvalBtn${level}`).disabled = false;
    },

    // Actualizar UI de evaluación
    updateEvaluationUI(level) {
        const current = this.state.evaluations[level].current;
        const score = this.state.evaluations[level].score;

        document.getElementById(`evalCounter${level}`).textContent = 
            `Pregunta ${current + 1} de 20`;
        
        document.getElementById(`evalScore${level}`).textContent = 
            `Puntos: ${score}/20`;

        const prevBtn = document.getElementById(`prevEvalBtn${level}`);
        const nextBtn = document.getElementById(`nextEvalBtn${level}`);
        const finishBtn = document.getElementById(`finishEval${level}`);

        prevBtn.disabled = current === 0;
        
        if (this.state.evaluations[level].answers[current] === null) {
            nextBtn.disabled = true;
        } else {
            nextBtn.disabled = false;
        }

        // Mostrar botón finalizar si terminó las 20 preguntas
        if (current === 19 && this.state.evaluations[level].answers[19] !== null) {
            nextBtn.style.display = 'none';
            finishBtn.style.display = 'block';
        } else {
            finishBtn.style.display = 'none';
        }
    },

    // Siguiente pregunta de evaluación
    nextEvalQuestion(level) {
        if (this.state.evaluations[level].current < 19) {
            this.state.evaluations[level].current++;
            this.renderEvalQuestion(level, this.state.evaluations[level].current);
            this.updateEvaluationUI(level);
            this.saveProgress();
        }
    },

    // Pregunta anterior de evaluación
    prevEvalQuestion(level) {
        if (this.state.evaluations[level].current > 0) {
            this.state.evaluations[level].current--;
            this.renderEvalQuestion(level, this.state.evaluations[level].current);
            this.updateEvaluationUI(level);
        }
    },

    // Finalizar evaluación
    finishEvaluation(level) {
        const score = this.state.evaluations[level].score;
        const passed = score >= 10;

        // Actualizar estado
        this.state.levelsPassed[level - 1] = passed;
        this.state.levelScores[level - 1] = score;
        this.state.totalScore += score;

        // Mostrar resultados
        this.showResults(level, score, passed);
        this.saveProgress();
    },

    // Mostrar resultados
    showResults(level, score, passed) {
        const container = document.querySelector(`#results${level} .results-card`);
        const percentage = (score / 20) * 100;

        let html = `
            <span class="result-icon">${passed ? '🎉' : '😔'}</span>
            <h2 class="title-xl">${passed ? '¡Felicitaciones!' : 'No aprobaste esta vez'}</h2>
            <div class="result-score ${passed ? 'passed' : 'failed'}">
                ${score}/20 puntos
            </div>
            <div class="result-message">
                ${passed 
                    ? 'Has superado la evaluación del Nivel ' + level 
                    : 'Necesitas 10/20 para pasar al siguiente nivel'}
            </div>

            <div class="result-breakdown">
                <div class="breakdown-item">
                    <span class="breakdown-label">Respuestas correctas</span>
                    <span class="breakdown-value">${score}</span>
                </div>
                <div class="breakdown-item">
                    <span class="breakdown-label">Respuestas incorrectas</span>
                    <span class="breakdown-value">${20 - score}</span>
                </div>
                <div class="breakdown-item">
                    <span class="breakdown-label">Porcentaje</span>
                    <span class="breakdown-value">${percentage}%</span>
                </div>
            </div>
        `;

        // Mostrar errores
        if (this.state.evaluations[level].mistakes.length > 0) {
            html += '<div class="mistakes-review"><h3>Revisa tus errores:</h3>';
            this.state.evaluations[level].mistakes.forEach(mistake => {
                html += `
                    <div class="mistake-item">
                        <div class="mistake-question">${mistake.question}</div>
                        <div class="mistake-your-answer">Tu respuesta: ${mistake.yourAnswer}</div>
                        <div class="mistake-correct-answer">Correcta: ${mistake.correctAnswer}</div>
                        ${mistake.explanation ? `<div class="feedback-explanation">${mistake.explanation}</div>` : ''}
                    </div>
                `;
            });
            html += '</div>';
        }

        // Botones de acción
        html += '<div class="action-buttons">';
        if (passed && level < 3) {
            html += `
                <button class="btn btn-accent btn-large" onclick="app.goToNextLevel(${level})">
                    Continuar al Nivel ${level + 1}
                </button>
            `;
        } else if (passed && level === 3) {
            html += `
                <button class="btn btn-accent btn-large" onclick="app.showCongratulations()">
                    Ver Resultados Finales
                </button>
            `;
        } else {
            html += `
                <button class="btn btn-primary btn-large" onclick="app.retryEvaluation(${level})">
                    Reintentar Evaluación
                </button>
                <button class="btn btn-secondary btn-large" onclick="app.goToExercises(${level})">
                    Repasar Ejercicios
                </button>
            `;
        }
        html += '</div>';

        container.innerHTML = html;
        this.navigateToScreen(`results${level}`);
    },

    // Ir al siguiente nivel
    goToNextLevel(currentLevel) {
        const nextLevel = currentLevel + 1;
        this.state.currentLevel = nextLevel;
        
        // Resetear estado del siguiente nivel
        this.state.exercises[nextLevel] = { current: 0, correct: 0, answers: [] };
        this.state.evaluations[nextLevel] = { current: 0, score: 0, answers: [], mistakes: [] };
        
        this.navigateToScreen(`theory${nextLevel}`);
        this.updateUI();
    },

    // Reintentar evaluación
    retryEvaluation(level) {
        this.state.evaluations[level] = { 
            current: 0, 
            score: 0, 
            answers: [], 
            mistakes: [] 
        };
        this.goToEvaluation(level);
    },

    // Mostrar pantalla de felicitaciones
    showCongratulations() {
        const statsContainer = document.getElementById('finalStats');
        const totalScore = this.state.levelScores.reduce((a, b) => a + b, 0);
        const totalQuestions = 60; // 20 por nivel
        const percentage = ((totalScore / totalQuestions) * 100).toFixed(1);

        let html = '';
        
        // Estadísticas por nivel
        for (let i = 1; i <= 3; i++) {
            html += `
                <div class="stat-card">
                    <span class="stat-value">${this.state.levelScores[i-1]}/20</span>
                    <div class="stat-label">Nivel ${i}</div>
                </div>
            `;
        }

        // Estadística total
        html += `
            <div class="stat-card">
                <span class="stat-value">${percentage}%</span>
                <div class="stat-label">Total</div>
            </div>
        `;

        statsContainer.innerHTML = html;
        this.navigateToScreen('congratulations');
        this.updateProgressBar();
    },

    // Revisar errores (funcionalidad extra)
    reviewMistakes() {
        alert('Esta funcionalidad mostraría todos los errores cometidos durante el curso.');
    },

    // ============================================
    // DATOS DE EJERCICIOS Y EVALUACIONES
    // ============================================

    getExercisesForLevel(level) {
        return exercisesData[level] || [];
    },

    getEvaluationQuestions(level) {
        return evaluationData[level] || [];
    }
};

// ============================================
// DATOS DE EJERCICIOS
// ============================================

const exercisesData = {
    // NIVEL 1: Superlativos básicos
    1: [
        {
            type: 'multiple-choice',
            question: 'Completa: "Mount Everest is ___ mountain in the world."',
            options: ['the highest', 'the most high', 'the higher', 'highest'],
            correct: 0,
            explanation: 'Para adjetivos cortos de 1 sílaba, usa "the + adj + est"'
        },
        {
            type: 'fill-blank',
            question: 'Transforma: "fast" → Superlativo: ___',
            correct: ['the fastest', 'fastest'],
            explanation: 'Adjetivo de 1 sílaba: añade -est'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál es el superlativo correcto de "big"?',
            options: ['the bigest', 'the biggest', 'the most big', 'the bigger'],
            correct: 1,
            explanation: 'CVC (consonante-vocal-consonante): duplica la última consonante + est'
        },
        {
            type: 'multiple-choice',
            question: 'Completa: "This is ___ day of my life."',
            options: ['the happiest', 'the most happy', 'the happyest', 'happiest'],
            correct: 0,
            explanation: 'Adjetivos terminados en -y: cambia y por i + est'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "nice": ___',
            correct: ['the nicest', 'nicest'],
            explanation: 'Adjetivos terminados en -e: solo añade -st'
        },
        {
            type: 'multiple-choice',
            question: 'Elige la correcta: "She is ___ student in the class."',
            options: ['the smartest', 'the most smart', 'smartest', 'the smarter'],
            correct: 0,
            explanation: 'Adjetivo de 1 sílaba: the + adj + est'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál está mal escrito?',
            options: ['the coldest', 'the hottest', 'the goodest', 'the oldest'],
            correct: 2,
            explanation: '"Good" es irregular: the best (no the goodest)'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "easy": ___',
            correct: ['the easiest', 'easiest'],
            explanation: 'Consonante + y: cambia y por i + est'
        },
        {
            type: 'multiple-choice',
            question: 'Completa: "This book is ___ than all the others."',
            options: ['the shortest', 'the most short', 'shortest', 'shorter'],
            correct: 0,
            explanation: 'Necesitas el superlativo "the shortest" para comparar con todos'
        },
        {
            type: 'multiple-choice',
            question: '"Thin" → Superlativo:',
            options: ['the thinest', 'the thinnest', 'the most thin', 'thinner'],
            correct: 1,
            explanation: 'CVC: duplica la consonante (n → nn) + est'
        }
    ],

    // NIVEL 2: Superlativos con adjetivos largos
    2: [
        {
            type: 'multiple-choice',
            question: 'Completa: "This is ___ movie I have ever seen."',
            options: ['the most interesting', 'the interestingest', 'the more interesting', 'most interesting'],
            correct: 0,
            explanation: 'Adjetivos de 3+ sílabas usan "the most + adj"'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "expensive": ___',
            correct: ['the most expensive', 'most expensive'],
            explanation: 'Adjetivo largo: the most + expensive'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál es correcta?',
            options: ['the beautifulest', 'the most beautiful', 'the more beautiful', 'beautifulest'],
            correct: 1,
            explanation: 'Beautiful tiene 3 sílabas: usa "the most"'
        },
        {
            type: 'multiple-choice',
            question: 'Completa con preposición: "The tallest building ___ the city."',
            options: ['in', 'of', 'at', 'on'],
            correct: 0,
            explanation: 'Usa "in" para lugares grandes (city, country, world)'
        },
        {
            type: 'multiple-choice',
            question: '"The youngest ___ my siblings."',
            options: ['of', 'in', 'at', 'from'],
            correct: 0,
            explanation: 'Usa "of" para grupos específicos/pequeños'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál adjetivo de 2 sílabas puede usar ambas formas (-est / most)?',
            options: ['happy', 'clever', 'easy', 'funny'],
            correct: 1,
            explanation: 'Clever puede ser: the cleverest o the most clever'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "difficult": ___',
            correct: ['the most difficult', 'most difficult'],
            explanation: 'Adjetivo de 3 sílabas: the most + difficult'
        },
        {
            type: 'multiple-choice',
            question: 'Elige la correcta:',
            options: ['the most narrow', 'the narrowest', 'the more narrow', 'narrowest'],
            correct: 1,
            explanation: 'Adjetivos de 2 sílabas terminados en -ow usan -est'
        },
        {
            type: 'multiple-choice',
            question: '"This is ___ restaurant ___ Europe."',
            options: ['the best, in', 'the most good, in', 'the best, of', 'best, in'],
            correct: 0,
            explanation: 'Best (irregular) + in (para lugares grandes)'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál es INCORRECTA?',
            options: ['the most famous', 'the most gentle', 'the most happiest', 'the most popular'],
            correct: 2,
            explanation: 'No uses "the most" + "-est" juntos. Es the happiest o the most happy'
        }
    ],

    // NIVEL 3: Superlativos irregulares y avanzados
    3: [
        {
            type: 'multiple-choice',
            question: 'Superlativo irregular de "good":',
            options: ['the goodest', 'the most good', 'the best', 'the better'],
            correct: 2,
            explanation: 'good → better → the best (irregular)'
        },
        {
            type: 'multiple-choice',
            question: 'Superlativo de "bad":',
            options: ['the baddest', 'the worst', 'the most bad', 'the badder'],
            correct: 1,
            explanation: 'bad → worse → the worst (irregular)'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "far": ___',
            correct: ['the farthest', 'the furthest', 'farthest', 'furthest'],
            explanation: 'far → farther/further → the farthest/furthest'
        },
        {
            type: 'multiple-choice',
            question: 'Completa: "This is ___ the best pizza in town."',
            options: ['by far', 'by much', 'by most', 'by the'],
            correct: 0,
            explanation: '"By far" enfatiza el superlativo: es MUCHO el mejor'
        },
        {
            type: 'multiple-choice',
            question: '"Paris is one of ___ cities in the world."',
            options: ['the most beautiful', 'the beautifulest', 'most beautiful', 'the beautiful'],
            correct: 0,
            explanation: '"One of the + superlativo + sustantivo PLURAL"'
        },
        {
            type: 'multiple-choice',
            question: '¿Qué está mal en: "He is one of the best player"?',
            options: ['one of', 'the best', 'player', 'Está correcta'],
            correct: 2,
            explanation: 'Debe ser PLURAL: "one of the best players"'
        },
        {
            type: 'multiple-choice',
            question: 'Completa: "She is ___ the smartest in class."',
            options: ['easily', 'easy', 'easier', 'easiest'],
            correct: 0,
            explanation: '"Easily" enfatiza: fácilmente es la más inteligente'
        },
        {
            type: 'fill-blank',
            question: 'Superlativo de "little" (cantidad): ___',
            correct: ['the least', 'least'],
            explanation: 'little → less → the least (irregular)'
        },
        {
            type: 'multiple-choice',
            question: '"This is the best movie that I ___ ever ___."',
            options: ['have, seen', 'has, seen', 'had, saw', 'have, saw'],
            correct: 0,
            explanation: 'Superlativo + that + present perfect: have seen'
        },
        {
            type: 'multiple-choice',
            question: '¿Cuál es CORRECTA?',
            options: ['the most tall', 'the goodest', 'the worst', 'the most best'],
            correct: 2,
            explanation: '"The worst" es el superlativo irregular correcto de bad'
        }
    ]
};

// ============================================
// DATOS DE EVALUACIONES
// ============================================

const evaluationData = {
    // EVALUACIÓN NIVEL 1 - 20 preguntas
    1: [
        {
            question: '"Jupiter is ___ planet in our solar system."',
            options: ['the big', 'the biggest', 'the most big', 'biggest'],
            correct: 1,
            explanation: 'Adjetivo corto: the + biggest'
        },
        {
            question: 'Superlativo de "cold":',
            options: ['the colder', 'the coldest', 'the most cold', 'coldest'],
            correct: 1
        },
        {
            question: '"She is ___ person I know."',
            options: ['the nice', 'the nicest', 'the most nice', 'nicer'],
            correct: 1,
            explanation: 'Nice termina en -e: añade -st'
        },
        {
            question: '¿Cuál es INCORRECTA?',
            options: ['the tallest', 'the fastest', 'the goodest', 'the oldest'],
            correct: 2,
            explanation: 'Good es irregular: the best'
        },
        {
            question: 'Superlativo de "happy":',
            options: ['the happyest', 'the happiest', 'the most happy', 'happiest'],
            correct: 1,
            explanation: 'Y cambia a i + est'
        },
        {
            question: '"This is ___ building in the city."',
            options: ['the tall', 'the taller', 'the tallest', 'tallest'],
            correct: 2
        },
        {
            question: 'Superlativo de "hot":',
            options: ['the hotest', 'the hottest', 'the most hot', 'hotter'],
            correct: 1,
            explanation: 'CVC: duplica t + est'
        },
        {
            question: '"He is ___ student in the class."',
            options: ['the smart', 'the smartest', 'the most smart', 'smarter'],
            correct: 1
        },
        {
            question: 'Superlativo de "large":',
            options: ['the larger', 'the largest', 'the most large', 'largeest'],
            correct: 1,
            explanation: 'Termina en -e: añade -st'
        },
        {
            question: '"This is ___ day of the year."',
            options: ['the short', 'the shortest', 'the most short', 'shorter'],
            correct: 1
        },
        {
            question: 'Superlativo de "funny":',
            options: ['the funnyest', 'the funniest', 'the most funny', 'funnier'],
            correct: 1
        },
        {
            question: '"My dog is ___ in the neighborhood."',
            options: ['the friendly', 'the friendliest', 'the most friendly', 'friendlier'],
            correct: 1,
            explanation: 'Friendly (y → i + est)'
        },
        {
            question: 'Superlativo de "safe":',
            options: ['the safer', 'the safest', 'the most safe', 'safeest'],
            correct: 1
        },
        {
            question: '"This problem is ___."',
            options: ['the easy', 'the easiest', 'the most easy', 'easier'],
            correct: 1
        },
        {
            question: 'Superlativo de "thin":',
            options: ['the thinest', 'the thinnest', 'the most thin', 'thinner'],
            correct: 1,
            explanation: 'CVC: duplica n + est'
        },
        {
            question: '"She has ___ hair."',
            options: ['the long', 'the longest', 'the most long', 'longer'],
            correct: 1
        },
        {
            question: '¿Cuál necesita "the" obligatoriamente?',
            options: ['all superlatives', 'comparatives', 'adjectives', 'none'],
            correct: 0,
            explanation: 'Todos los superlativos usan "the"'
        },
        {
            question: 'Superlativo de "busy":',
            options: ['the busyest', 'the busiest', 'the most busy', 'busier'],
            correct: 1
        },
        {
            question: '"This is ___ car in the lot."',
            options: ['the new', 'the newest', 'the most new', 'newer'],
            correct: 1
        },
        {
            question: 'Superlativo de "strong":',
            options: ['the stronger', 'the strongest', 'the most strong', 'strongestest'],
            correct: 1
        }
    ],

    // EVALUACIÓN NIVEL 2 - 20 preguntas
    2: [
        {
            question: '"This is ___ book I have read."',
            options: ['the interestingest', 'the most interesting', 'the more interesting', 'interesting'],
            correct: 1,
            explanation: 'Adjetivos largos usan "the most"'
        },
        {
            question: 'Superlativo de "beautiful":',
            options: ['the beautifulest', 'the most beautiful', 'the more beautiful', 'beautifuller'],
            correct: 1
        },
        {
            question: '"The tallest building ___ the world."',
            options: ['in', 'of', 'at', 'on'],
            correct: 0,
            explanation: 'Usa "in" para lugares grandes'
        },
        {
            question: '"The youngest ___ my family."',
            options: ['of', 'in', 'at', 'from'],
            correct: 0,
            explanation: 'Usa "of" para grupos específicos'
        },
        {
            question: 'Superlativo de "expensive":',
            options: ['the expensivest', 'the most expensive', 'the more expensive', 'expensiver'],
            correct: 1
        },
        {
            question: '¿Cuál puede usar ambas formas?',
            options: ['beautiful', 'clever', 'expensive', 'difficult'],
            correct: 1,
            explanation: 'Clever: the cleverest o the most clever'
        },
        {
            question: 'Superlativo de "narrow":',
            options: ['the most narrow', 'the narrowest', 'both are correct', 'narrower'],
            correct: 2,
            explanation: 'Narrow puede usar ambas formas'
        },
        {
            question: '"This is ___ restaurant ___ Paris."',
            options: ['the best, in', 'the most good, in', 'the best, of', 'best, at'],
            correct: 0
        },
        {
            question: 'Superlativo de "important":',
            options: ['the importantest', 'the most important', 'the more important', 'importanter'],
            correct: 1
        },
        {
            question: '¿Cuál es INCORRECTA?',
            options: ['the most famous', 'the most popular', 'the most happiest', 'the most difficult'],
            correct: 2,
            explanation: 'No uses "most" + "est" juntos'
        },
        {
            question: '"She is ___ teacher ___ the school."',
            options: ['the best, in', 'the most good, in', 'the best, of', 'best, in'],
            correct: 0
        },
        {
            question: 'Superlativo de "dangerous":',
            options: ['the dangerousest', 'the most dangerous', 'the more dangerous', 'dangerouser'],
            correct: 1
        },
        {
            question: 'Superlativo de "gentle":',
            options: ['the gentlest', 'the most gentle', 'both are correct', 'gentler'],
            correct: 2
        },
        {
            question: '"The best player ___ the team."',
            options: ['of', 'in', 'at', 'on'],
            correct: 0
        },
        {
            question: 'Superlativo de "comfortable":',
            options: ['the comfortablest', 'the most comfortable', 'the more comfortable', 'comfortabler'],
            correct: 1
        },
        {
            question: '"This is ___ solution."',
            options: ['the simplest', 'the most simple', 'both are correct', 'simpler'],
            correct: 2,
            explanation: 'Simple puede usar ambas'
        },
        {
            question: 'Superlativo de "intelligent":',
            options: ['the intelligentest', 'the most intelligent', 'the more intelligent', 'intelligenter'],
            correct: 1
        },
        {
            question: '"The fastest runner ___ the competition."',
            options: ['in', 'of', 'at', 'on'],
            correct: 0
        },
        {
            question: 'Superlativo de "popular":',
            options: ['the popularest', 'the most popular', 'the more popular', 'popularer'],
            correct: 1
        },
        {
            question: '¿Cuál adjetivo de 2 sílabas usa -est?',
            options: ['famous', 'shallow', 'modern', 'careful'],
            correct: 1,
            explanation: 'Shallow termina en -ow: the shallowest'
        }
    ],

    // EVALUACIÓN NIVEL 3 - 20 preguntas
    3: [
        {
            question: 'Superlativo irregular de "good":',
            options: ['the goodest', 'the most good', 'the best', 'the better'],
            correct: 2
        },
        {
            question: 'Superlativo de "bad":',
            options: ['the baddest', 'the worst', 'the most bad', 'the badder'],
            correct: 1
        },
        {
            question: 'Superlativo de "far":',
            options: ['the farest', 'the most far', 'the farthest', 'the farrer'],
            correct: 2
        },
        {
            question: '"This is ___ the best option."',
            options: ['by far', 'by much', 'by most', 'by the'],
            correct: 0,
            explanation: '"By far" enfatiza el superlativo'
        },
        {
            question: '"Paris is one of ___ cities."',
            options: ['the most beautiful', 'the beautifulest', 'most beautiful', 'beautiful'],
            correct: 0
        },
        {
            question: '¿Qué falta?: "One of the best ___"',
            options: ['student', 'students', 'studentes', 'student\'s'],
            correct: 1,
            explanation: 'Después de "one of the" usa PLURAL'
        },
        {
            question: 'Superlativo de "little" (cantidad):',
            options: ['the littlest', 'the least', 'the most little', 'the less'],
            correct: 1
        },
        {
            question: '"She is ___ the smartest."',
            options: ['easily', 'easy', 'easier', 'easiest'],
            correct: 0
        },
        {
            question: 'Superlativo de "many/much":',
            options: ['the maniest', 'the most', 'the more', 'the muchest'],
            correct: 1
        },
        {
            question: '"This is the best movie that I ___ seen."',
            options: ['has', 'have', 'had', 'having'],
            correct: 1,
            explanation: 'Usa present perfect: have seen'
        },
        {
            question: '¿Cuál es CORRECTA?',
            options: ['the most tall', 'the goodest', 'the worst', 'the most best'],
            correct: 2
        },
        {
            question: '"He is ___ player to win the award."',
            options: ['the youngest', 'the most young', 'youngest', 'younger'],
            correct: 0
        },
        {
            question: 'Comparativo y superlativo de "good":',
            options: ['gooder, goodest', 'better, best', 'more good, most good', 'weller, wellest'],
            correct: 1
        },
        {
            question: '"This is ___ one of the best restaurants."',
            options: ['absolutely', 'absolute', 'absoluter', 'absolutest'],
            correct: 0
        },
        {
            question: '¿Cuál NO es irregular?',
            options: ['good', 'bad', 'beautiful', 'far'],
            correct: 2,
            explanation: 'Beautiful es regular: the most beautiful'
        },
        {
            question: '"The ___ distance from Earth to Mars."',
            options: ['farest', 'farthest', 'most far', 'farrer'],
            correct: 1
        },
        {
            question: 'Completa: "She is one of the best ___ I know."',
            options: ['teacher', 'teachers', 'teaches', 'teaching'],
            correct: 1
        },
        {
            question: '¿Qué enfatiza más el superlativo?',
            options: ['very', 'by far', 'so', 'too'],
            correct: 1
        },
        {
            question: 'Superlativo de "well" (adverbio):',
            options: ['the wellest', 'the best', 'the most well', 'the weller'],
            correct: 1,
            explanation: 'Well → better → best (como good)'
        },
        {
            question: '"This is ___ experience I have ever had."',
            options: ['the baddest', 'the worst', 'the most bad', 'the worse'],
            correct: 1
        }
    ]
};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
