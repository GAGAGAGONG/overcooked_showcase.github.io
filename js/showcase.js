document.addEventListener('DOMContentLoaded', () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.showcase-card');

    // Function to apply filter
    function applyFilter(filterValue) {
        cards.forEach(card => {
            if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                card.classList.remove('hidden');
                card.style.animation = 'none';
                card.offsetHeight; /* trigger reflow */
                card.style.animation = 'fadeIn 0.5s ease-out forwards';
            } else {
                card.classList.add('hidden');
            }
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');
            applyFilter(filterValue);
        });
    });

    // Check URL parameters for filter
    const urlParams = new URLSearchParams(window.location.search);
    const initialFilter = urlParams.get('filter');

    if (initialFilter) {
        const targetBtn = document.querySelector(`.filter-btn[data-filter="${initialFilter}"]`);
        if (targetBtn) {
            targetBtn.click();
        }
    }
});
