class App {
  constructor() {
    this.today = new Date();
    this.todayStr = this.today.toDateString();
    this.currentTab = 'home';
    this.timerInterval = null;
    this.timerSeconds = 0;
    this.currentVocabIndex = 0;

    this.vocabulary = [
      { word: "ubiquitous", def: "present, appearing, or found everywhere", example: "Mobile phones are ubiquitous in modern society." },
      { word: "pragmatic", def: "dealing with things sensibly and realistically", example: "She took a pragmatic approach to solving the problem." },
      { word: "meticulous", def: "showing great attention to detail", example: "The artist was meticulous in her work." },
      { word: "eloquent", def: "fluent or persuasive in speaking or writing", example: "His eloquent speech moved the audience." },
      { word: "resilient", def: "able to recover quickly from difficulties", example: "The community proved resilient after the disaster." },
      { word: "ambiguous", def: "open to more than one interpretation", example: "The message was ambiguous and confusing." },
      { word: "profound", def: "very great or intense; having deep meaning", example: "The book had a profound impact on me." },
      { word: "volatile", def: "liable to change rapidly and unpredictably", example: "The stock market has been volatile recently." },
      { word: "comprehensive", def: "including all elements; complete", example: "We need a comprehensive review of the policy." },
      { word: "innovative", def: "featuring new methods; creative", example: "The company is known for its innovative products." }
    ];

    this.exercises = {
      listening: [
        { q: "In the audio, what was the main topic discussed?", options: ["Climate change", "Economic growth", "Education reform", "Healthcare"], correct: 0 },
        { q: "How many experts were interviewed?", options: ["One", "Two", "Three", "Four"], correct: 1 },
        { q: "What solution was proposed?", options: ["More funding", "New policies", "Public awareness", "All of the above"], correct: 3 }
      ],
      reading: [
        { q: "What is the main idea of the passage?", options: ["Technology is harmful", "Balance is important", "Progress is inevitable", "Change is slow"], correct: 1 },
        { q: "The author's tone is best described as:", options: ["Critical", "Neutral", "Optimistic", "Pessimistic"], correct: 2 }
      ],
      writing: [
        { q: "Which is the best thesis statement?", options: ["I will discuss education.", "Education is important.", "Universal education improves economic outcomes and social mobility.", "Many people think about education."], correct: 2 }
      ],
      speaking: [
        { q: "What should you do first in a Part 2 talk?", options: ["Start speaking immediately", "Take a minute to plan", "Ask for clarification", "Repeat the question"], correct: 1 }
      ]
    };

    this.loadState();
    this.init();
  }

  loadState() {
    const saved = localStorage.getItem('ieltsPrepState');
    this.state = saved ? JSON.parse(saved) : {
      history: {},
      streak: 0,
      longestStreak: 0,
      totalSessions: 0,
      totalMinutes: 0,
      wordsLearned: 0,
      skills: { listening: 0, reading: 0, writing: 0, speaking: 0 }
    };
    this.calculateStreak();
  }

  saveState() {
    localStorage.setItem('ieltsPrepState', JSON.stringify(this.state));
  }

  calculateStreak() {
    let streak = 0;
    let checkDate = new Date(this.today);

    if (this.state.history[this.todayStr]) {
      streak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (this.state.history[checkDate.toDateString()]) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    this.state.streak = streak;
    if (streak > this.state.longestStreak) {
      this.state.longestStreak = streak;
    }
  }

  init() {
    this.updateGreeting();
    this.renderWeekBar();
    this.render();
  }

  updateGreeting() {
    const hour = this.today.getHours();
    let greeting = "Good evening 🌙";
    if (hour < 12) greeting = "Good morning ☀️";
    else if (hour < 18) greeting = "Good afternoon 👋";

    document.getElementById('greeting').textContent = greeting;

    const sub = this.state.history[this.todayStr]
      ? "You've practiced today! Great job!"
      : "Ready for your daily practice?";
    document.getElementById('greeting-sub').textContent = sub;
  }

  renderWeekBar() {
    const bar = document.getElementById('week-bar');
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const startOfWeek = new Date(this.today);
    startOfWeek.setDate(this.today.getDate() - this.today.getDay() + 1);

    bar.innerHTML = days.map((d, i) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      const isDone = this.state.history[day.toDateString()];
      const isToday = day.toDateString() === this.todayStr;
      return `<div class="day ${isDone ? 'done' : ''} ${isToday && !isDone ? 'today' : ''}">${d}</div>`;
    }).join('');
  }

  switchTab(tab) {
    this.currentTab = tab;

    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

    document.querySelectorAll('.content').forEach(c => c.classList.add('hidden'));
    document.getElementById(`tab-${tab}`).classList.remove('hidden');

    this.render();
  }

  startChallenge() {
    if (this.state.history[this.todayStr]) return;
    this.startPractice('listening');
  }

  startPractice(skill) {
    const exercises = this.exercises[skill];
    const exercise = exercises[Math.floor(Math.random() * exercises.length)];

    document.getElementById('modal-title').textContent = `${skill.charAt(0).toUpperCase() + skill.slice(1)} Exercise`;

    const body = document.getElementById('modal-body');
    body.innerHTML = `
            <p class="exercise-question">${exercise.q}</p>
            <div class="exercise-options">
                ${exercise.options.map((opt, i) => `
                    <button class="option-btn" data-index="${i}" onclick="app.selectOption(${i})">${opt}</button>
                `).join('')}
            </div>
        `;

    this.currentExercise = { skill, exercise, selectedOption: null };

    document.getElementById('exercise-modal').classList.remove('hidden');
    this.startTimer();
  }

  selectOption(index) {
    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    document.querySelector(`[data-index="${index}"]`).classList.add('selected');
    this.currentExercise.selectedOption = index;
  }

  handleModalAction() {
    if (this.currentExercise.selectedOption === null) {
      alert('Please select an answer!');
      return;
    }

    const { skill, exercise, selectedOption } = this.currentExercise;
    const isCorrect = selectedOption === exercise.correct;

    // Show result
    document.querySelectorAll('.option-btn').forEach((btn, i) => {
      if (i === exercise.correct) btn.classList.add('correct');
      else if (i === selectedOption && !isCorrect) btn.classList.add('wrong');
    });

    // Update stats
    this.state.skills[skill] = Math.min(100, this.state.skills[skill] + (isCorrect ? 10 : 3));
    this.state.totalSessions++;
    this.state.totalMinutes += Math.floor(this.timerSeconds / 60) + 1;
    this.state.history[this.todayStr] = true;
    this.calculateStreak();
    this.saveState();

    setTimeout(() => {
      this.closeModal();
      this.render();
      this.renderWeekBar();
      this.updateGreeting();
    }, 1500);
  }

  startTimer() {
    this.timerSeconds = 0;
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      this.timerSeconds++;
      this.updateTimerDisplay();
    }, 1000);
  }

  updateTimerDisplay() {
    const mins = Math.floor(this.timerSeconds / 60);
    const secs = this.timerSeconds % 60;
    document.getElementById('timer').textContent = `⏱️ ${mins}:${secs.toString().padStart(2, '0')}`;
  }

  closeModal() {
    document.getElementById('exercise-modal').classList.add('hidden');
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  flipCard() {
    document.getElementById('flashcard').classList.toggle('flipped');
  }

  markWord(difficulty) {
    if (difficulty === 'easy') {
      this.state.wordsLearned++;
    }

    this.currentVocabIndex = (this.currentVocabIndex + 1) % this.vocabulary.length;
    document.getElementById('flashcard').classList.remove('flipped');
    this.renderVocab();
    this.saveState();
    this.render();
  }

  renderVocab() {
    const word = this.vocabulary[this.currentVocabIndex];
    document.getElementById('vocab-word').textContent = word.word;
    document.getElementById('vocab-def').textContent = word.def;
    document.getElementById('vocab-example').textContent = `"${word.example}"`;
    document.getElementById('vocab-progress-text').textContent = `${this.currentVocabIndex + 1} of ${this.vocabulary.length}`;
  }

  resetVocab() {
    this.currentVocabIndex = 0;
    document.getElementById('flashcard').classList.remove('flipped');
    this.renderVocab();
  }

  showStats() {
    this.switchTab('progress');
  }

  render() {
    // Streak
    document.getElementById('streak-count').textContent = this.state.streak;
    document.getElementById('current-streak').textContent = this.state.streak;

    // Quick stats
    document.getElementById('total-sessions').textContent = this.state.totalSessions;
    document.getElementById('words-learned').textContent = this.state.wordsLearned;

    // Challenge card
    const card = document.getElementById('challenge-card');
    const btn = document.getElementById('start-btn');
    if (this.state.history[this.todayStr]) {
      card.classList.add('completed');
      btn.textContent = "Completed ✓";
      document.getElementById('challenge-title').textContent = "Great work!";
      document.getElementById('challenge-desc').textContent = "You've done your daily practice.";
    }

    // Practice counts
    document.getElementById('listening-count').textContent = `${Math.floor(this.state.skills.listening / 10)} done`;
    document.getElementById('reading-count').textContent = `${Math.floor(this.state.skills.reading / 10)} done`;
    document.getElementById('writing-count').textContent = `${Math.floor(this.state.skills.writing / 10)} done`;
    document.getElementById('speaking-count').textContent = `${Math.floor(this.state.skills.speaking / 10)} done`;

    // Vocab
    this.renderVocab();

    // Progress bars
    ['listening', 'reading', 'writing', 'speaking'].forEach(skill => {
      const pct = this.state.skills[skill];
      document.getElementById(`${skill}-bar`).style.width = `${pct}%`;
      document.getElementById(`${skill}-pct`).textContent = `${pct}%`;
    });

    // Summary stats
    document.getElementById('total-time').textContent = this.state.totalMinutes;
    document.getElementById('total-exercises').textContent = this.state.totalSessions;
    document.getElementById('longest-streak').textContent = this.state.longestStreak;
  }
}

const app = new App();
window.app = app;
