/**
 * Interactive Bubble Manager
 * Handles spawning, floating, and interactivity of comment bubbles.
 */

const BubbleManager = {
    container: null,
    maxBubbles: 5,
    displayedTexts: new Set(), // Tracks text of comments currently displayed to prevent duplicates

    // Predefined positions for bubbles to appear
    positions: [
        { top: '10%', left: '25%' },
        { top: '25%', left: '75%' },
        { top: '60%', left: '15%' },
        { top: '50%', left: '80%' },
        { top: '5%', left: '50%' },
        { top: '70%', left: '65%' }
    ],

    init() {
        this.container = document.getElementById('bubbles-container');
        if (!this.container) return;

        // Clear existing static bubbles if any
        this.container.innerHTML = '';

        // Initial Spawn
        this.positions.forEach((pos, index) => {
            if (index < this.maxBubbles) {
                this.spawnBubble(index);
            }
        });
    },

    /**
     * Spawns a bubble at a specific position index
     */
    spawnBubble(posIndex) {
        const commentText = this.getRandomComment();
        if (!commentText) return; // No unique comments available

        const bubble = document.createElement('div');
        bubble.classList.add('comment-bubble');
        bubble.textContent = commentText;

        // Position
        const pos = this.positions[posIndex];
        bubble.style.top = pos.top;
        bubble.style.left = pos.left;

        // Random delay for floating animation
        bubble.style.animationDelay = `${Math.random() * 2}s`;

        // Entrance animation
        bubble.style.animationName = 'floatBubble, scaleIn';
        bubble.style.animationDuration = '6s, 0.3s'; // Faster scaleIn
        bubble.style.animationTimingFunction = 'ease-in-out, ease-out';
        bubble.style.animationIterationCount = 'infinite, 1';

        // Click Handler
        bubble.addEventListener('click', () => {
            this.handleBubbleClick(bubble, posIndex, commentText);
        });

        this.container.appendChild(bubble);
        this.displayedTexts.add(commentText);
    },

    /**
     * Handles click on a bubble: Animate out -> Remove -> Spawn new
     */
    handleBubbleClick(bubble, posIndex, commentText) {
        // Prevent double clicks
        bubble.style.pointerEvents = 'none';

        // Animate Out
        bubble.classList.add('removing');

        // Wait for animation to finish
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
            this.displayedTexts.delete(commentText);

            // Spawn a new one after a short delay
            setTimeout(() => {
                this.spawnBubble(posIndex);
            }, 100); // Faster respawn

        }, 200); // Matches new CSS transition duration (0.2s)
    },

    /**
     * Gets a random comment that is NOT currently displayed
     */
    getRandomComment() {
        // Fetch more comments to increase variety
        const allComments = window.ExhibitionEval.getRecentComments(50);
        if (allComments.length === 0) return null;

        // Filter out comments that are already on screen
        const available = allComments.filter(text => !this.displayedTexts.has(text));

        // If all available comments are already displayed
        if (available.length === 0) {
            // Optional: If we want to strictly avoid duplicates even if it means fewer bubbles, return null.
            // But usually we want to keep bubbles floating.
            // Let's try to pick one that isn't the EXACT same as one of the active ones if possible?
            // If available is 0, it means ALL retrieved comments are currently displayed.
            // We have no choice but to recycle if we want to show a bubble. 
            // However, avoiding "same" usually implies "don't show duplicate content".
            // If we have 3 total unique comments and 5 bubbles, we MUST duplicate.
            // But if the user says "dont show the same", maybe they prefer fewer bubbles than duplicates?
            // Let's assume we try to find *any* comment that isn't in displayedTexts. 
            // If available is empty, it means `displayedTexts` contains ALL unique comments from `allComments`.

            // Strategy: Just pick a random one from allComments to keep the UI alive, 
            // OR return null to show nothing (empty bubble slot). 
            // I'll pick a random one to prevent empty slots, as that looks broken.
            const randomIndex = Math.floor(Math.random() * allComments.length);
            return allComments[randomIndex];
        }

        const randomIndex = Math.floor(Math.random() * available.length);
        return available[randomIndex];
    }
};

// Auto-init when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit to ensure ExibitionEval is loaded
    setTimeout(() => {
        if (window.ExhibitionEval) {
            BubbleManager.init();
        }
    }, 100);
});
