const baseJobs = window.jobData || [];
const userJobs = JSON.parse(localStorage.getItem('user_posted_jobs') || '[]');
const jobs = [...userJobs, ...baseJobs];

document.addEventListener('DOMContentLoaded', () => {
    const jobsGrid = document.getElementById('jobs-grid');
    const searchBtn = document.getElementById('search-btn');
    const keywordInput = document.getElementById('keyword');
    const locationInput = document.getElementById('location');

    // Intersection Observer for reveal animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Initial reveal elements
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // Function to render jobs
    function renderJobs(jobsToRender) {
        jobsGrid.innerHTML = '';
        
        if (jobsToRender.length === 0) {
            jobsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                    <i data-lucide="search-x" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>No jobs found matching your criteria.</p>
                </div>
            `;
            lucide.createIcons();
            return;
        }

        jobsToRender.forEach((job, index) => {
            const card = document.createElement('div');
            card.className = 'job-card';
            // Stagger the animation of cards
            card.style.animationDelay = `${index * 0.1}s`;
            
            const badgeClass = job.type === 'Full-time' ? 'badge-full-time' : 
                                job.type === 'Remote' ? 'badge-remote' : 'badge-contract';

            card.innerHTML = `
                <div class="job-card-header">
                    <div class="company-logo" style="background: white;">
                        <img src="${job.logo}" alt="${job.company}" style="width: 100%; height: 100%; object-fit: contain;">
                    </div>
                    <span class="job-badge ${badgeClass}">${job.type}</span>
                </div>
                <h3 class="job-title" onclick="window.location.href='job-details.html'">${job.title}</h3>
                <span class="company-name">${job.company}</span>
                <div class="job-info">
                    <span><i data-lucide="map-pin" style="width: 14px;"></i> ${job.location}</span>
                    <span><i data-lucide="clock" style="width: 14px;"></i> ${job.postedAt}</span>
                </div>
                <div class="job-footer">
                    <span class="salary">${job.salary}</span>
                    <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.875rem;">Apply Now</button>
                </div>
            `;
            
            jobsGrid.appendChild(card);
        });

        // Re-initialize icons for dynamic content
        lucide.createIcons();
    }

    // Initial render
    renderJobs(jobs);

    // Filter jobs
    function filterJobs() {
        const keyword = keywordInput.value.toLowerCase();
        const location = locationInput.value.toLowerCase();

        const filtered = jobs.filter(job => {
            const matchKeyword = job.title.toLowerCase().includes(keyword) || 
                                 job.company.toLowerCase().includes(keyword) ||
                                 job.category.toLowerCase().includes(keyword);
            const matchLocation = job.location.toLowerCase().includes(location);
            return matchKeyword && matchLocation;
        });

        renderJobs(filtered);
    }

    searchBtn.addEventListener('click', filterJobs);

    // Allow search on Enter key
    [keywordInput, locationInput].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') filterJobs();
        });
    });

    // Simple scroll animation for navbar
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 20) {
            navbar.style.boxShadow = 'var(--shadow-md)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    });

    // Auto-scroll for Jobs Slider (only on home page where #jobs-grid is the track)
    if (jobsGrid && jobsGrid.classList.contains('jobs-track')) {
        let jobPaused = false;
        jobsGrid.addEventListener('mouseenter', () => jobPaused = true);
        jobsGrid.addEventListener('mouseleave', () => jobPaused = false);

        function autoScrollJobs() {
            if (jobPaused) return;
            const maxScroll = jobsGrid.scrollWidth - jobsGrid.clientWidth;
            if (jobsGrid.scrollLeft >= maxScroll - 1) {
                jobsGrid.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                jobsGrid.scrollBy({ left: 352, behavior: 'smooth' }); // card width + gap
            }
        }
        setInterval(autoScrollJobs, 4500);
    }
});
