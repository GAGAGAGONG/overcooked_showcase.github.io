/**
 * Evaluation Flow Manager
 * Handles the step-by-step wizard logic for the evaluation page.
 */

const EvaluationFlow = {
    currentStep: 0,
    answers: [], // Stores answers for 6 questions
    isCommentStep: false,

    questions: [
        // Section 1: Event Rating
        {
            section: "Event Rating",
            text: "How would you rate the overall atmosphere?",
            type: "event",
            labels: { 1: "BAD", 5: "GOOD" }
        },
        {
            section: "Event Rating",
            text: "How organized was the exhibition?",
            type: "event",
            labels: { 1: "BAD", 5: "GOOD" }
        },
        {
            section: "Event Rating",
            text: "How engaging were the creative areas?",
            type: "event",
            labels: { 1: "BAD", 5: "GOOD" }
        },
        // Section 2: Enjoyment Rating
        {
            section: "Enjoyment Rating",
            text: "Did you enjoy the interactive elements?",
            type: "enjoyment",
            labels: { 1: "BAD", 5: "GOOD" }
        },
        {
            section: "Enjoyment Rating",
            text: "How likely are you to recommend this to a friend?",
            type: "enjoyment",
            labels: { 1: "BAD", 5: "GOOD" }
        },
        {
            section: "Enjoyment Rating",
            text: "Overall, how much fun did you have?",
            type: "enjoyment",
            labels: { 1: "BAD", 5: "GOOD" }
        }
    ],

    init() {
        this.wizardContent = document.getElementById('wizard-content');
        this.questionStepDiv = document.getElementById('question-step');
        this.commentStepDiv = document.getElementById('comment-step');
        this.successStepDiv = document.getElementById('success-step');

        this.nextBtn = document.getElementById('next-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.submitBtn = document.getElementById('submit-btn');

        this.progressContainer = document.getElementById('progress-container');
        this.progressIcons = this.progressContainer.querySelectorAll('.progress-icon');

        this.questionText = document.getElementById('question-text');
        this.ratingOptions = document.getElementById('rating-options');

        // Start Screen Elements
        this.startScreen = document.getElementById('start-screen');
        this.startBtn = document.getElementById('start-btn');
        this.evaluationContainer = document.getElementById('evaluation-container');

        if (!this.wizardContent) return;

        this.attachEvents();

        // Initial State
        this.evaluationContainer.style.display = 'none';

        // If debug/dev, maybe skip start? For now, standard flow.
    },

    attachEvents() {
        this.nextBtn.addEventListener('click', () => this.nextStep());
        this.prevBtn.addEventListener('click', () => this.prevStep());
        this.submitBtn.addEventListener('click', () => this.submitAll());
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => {
                this.startScreen.style.opacity = '0';
                setTimeout(() => {
                    this.startScreen.style.display = 'none';
                    this.evaluationContainer.style.display = 'block';
                    this.evaluationContainer.classList.add('animate-fade-up');
                    this.renderStep();
                }, 500);
            });
        }

        // Admin Reset Logic
        const resetLink = document.getElementById('reset-data-link');
        if (resetLink) {
            resetLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Reset all visitor data? This action cannot be undone.')) {
                    if (window.ExhibitionEval && window.ExhibitionEval.resetStats) {
                        window.ExhibitionEval.resetStats();
                        alert('Visitor data has been reset.');
                        location.reload();
                    } else {
                        alert('Error: Reset function not found.');
                    }
                }
            });
        }
    },

    renderStep() {
        // Handle Comment Step View
        if (this.isCommentStep) {
            this.questionStepDiv.style.display = 'none';
            this.commentStepDiv.style.display = 'block';
            this.commentStepDiv.classList.add('animate-fade-up');

            this.nextBtn.style.display = 'none';
            this.submitBtn.style.display = 'flex';
            this.prevBtn.disabled = false;

            this.updateProgressIcons();
            return;
        }

        // Helper to trigger animation
        const triggerAnim = (el) => {
            el.classList.remove('card-enter-active', 'animate-fade-up');
            void el.offsetWidth; // Trigger reflow
            el.classList.add('card-enter-active');
        };

        // Handle Question Step View
        this.commentStepDiv.style.display = 'none';
        this.questionStepDiv.style.display = 'block';
        this.nextBtn.style.display = 'flex';
        this.submitBtn.style.display = 'none';

        triggerAnim(this.questionStepDiv);

        // Logic for Previous Button
        this.prevBtn.disabled = this.currentStep === 0;

        // Reset Next Button state -> Default Disabled until answer
        if (this.answers[this.currentStep]) {
            this.nextBtn.disabled = false;
        } else {
            this.nextBtn.disabled = true;
        }

        const q = this.questions[this.currentStep];
        this.questionText.textContent = q.text;

        // Render Icons
        this.updateProgressIcons();

        // Render Options (1-5)
        this.ratingOptions.innerHTML = '';

        // Define labels for 1 and 5
        const labels = q.labels || { 1: "Poor", 5: "Excellent" }; // Default fallbacks

        for (let i = 1; i <= 5; i++) {
            // Wrapper for alignment
            const wrapper = document.createElement('div');
            wrapper.className = 'rating-wrapper';

            const btn = document.createElement('button');
            btn.className = 'rating-option';
            btn.textContent = i;
            btn.dataset.value = i;
            btn.addEventListener('click', () => this.selectRating(i, btn));

            // Pre-select if already answered
            if (this.answers[this.currentStep] === i) {
                btn.classList.add('selected');
                this.nextBtn.disabled = false;
            }

            wrapper.appendChild(btn);

            // Add Label if 1 or 5
            if (i === 1 || i === 5) {
                const labelFn = document.createElement('span');
                labelFn.className = 'rating-label';
                labelFn.textContent = labels[i] || "";
                wrapper.appendChild(labelFn);
            }

            this.ratingOptions.appendChild(wrapper);
        }
    },

    updateProgressIcons() {
        this.progressIcons.forEach((icon, index) => {
            // Reset base classes/styles if needed
            icon.classList.remove('current', 'completed', 'upcoming');

            // Logic:
            // Index < currentStep: Completed (Logomark3)
            // Index === currentStep: Current (Logomark2)
            // Index > currentStep: Upcoming (Logomark1)

            if (this.isCommentStep) {
                // All 6 Done
                icon.src = 'assets/decoration/logo-stage/Logomark3.svg';
                icon.classList.add('completed');
            } else if (index < this.currentStep) {
                // Done
                icon.src = 'assets/decoration/logo-stage/Logomark3.svg';
                icon.classList.add('completed');
            } else if (index === this.currentStep) {
                // Doing
                icon.src = 'assets/decoration/logo-stage/Logomark2.svg';
                icon.classList.add('current');
            } else {
                // Not Done
                icon.src = 'assets/decoration/logo-stage/Logomark1.svg';
                icon.classList.add('upcoming');
            }
        });
    },

    selectRating(value, btnElement) {
        // Update data
        this.answers[this.currentStep] = value;

        // Visual Update
        const allBtns = this.ratingOptions.querySelectorAll('.rating-option');
        allBtns.forEach(b => b.classList.remove('selected'));
        btnElement.classList.add('selected');

        // Enable Next
        this.nextBtn.disabled = false;

        // Auto-advance logic (optional, maybe wait a bit then go next?)
        // setTimeout(() => this.nextStep(), 300);
    },

    nextStep() {
        if (this.currentStep < this.questions.length - 1) {
            this.currentStep++;
            this.renderStep();
        } else {
            // Go to comment section
            this.isCommentStep = true;
            this.renderStep(); // Will handle switching view
        }
    },

    prevStep() {
        if (this.isCommentStep) {
            this.isCommentStep = false;
            this.renderStep();
        } else if (this.currentStep > 0) {
            this.currentStep--;
            this.renderStep();
        }
    },

    submitAll() {
        const comment = document.getElementById('comment-input').value;

        // Calculate averages
        const eventScores = this.answers.slice(0, 3);
        const enjoymentScores = this.answers.slice(3, 6);

        const avgEvent = eventScores.reduce((a, b) => a + b, 0) / eventScores.length || 0;
        const avgEnjoyment = enjoymentScores.reduce((a, b) => a + b, 0) / enjoymentScores.length || 0;

        // Save
        if (window.ExhibitionEval) {
            window.ExhibitionEval.submitEvaluation(avgEvent, avgEnjoyment, comment);
        }

        // Show success
        this.commentStepDiv.style.display = 'none';
        this.successStepDiv.style.display = 'block'; // Success inside card? Or replace card content?
        // Let's replace card content
        this.questionStepDiv.style.display = 'none';

        // Hide Nav Buttons
        document.querySelector('.evaluation-footer').style.display = 'none';

        // Hide header elements optionally
        document.querySelector('.evaluation-header').style.opacity = '0.5';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    EvaluationFlow.init();
});
