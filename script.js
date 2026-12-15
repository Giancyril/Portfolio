document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileMenu();
    initProjects();
    initCopyEmail();
    initContactForm();
});

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
function showToast(message, icon = 'fa-solid fa-check') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="${icon}" aria-hidden="true"></i> <span>${message}</span>`;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3200);
}

// ==========================================================================
// NAVIGATION SCROLLSPY
// ==========================================================================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    const sections = document.querySelectorAll('section[id]');

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.getAttribute('id');

                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });

                mobileLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            });
        },
        {
            root: null,
            rootMargin: '-25% 0px -60% 0px',
            threshold: 0
        }
    );

    sections.forEach((section) => observer.observe(section));
}

// ==========================================================================
// MOBILE NAVIGATION DRAWER
// ==========================================================================
function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobileNavDrawer');
    const overlay = document.getElementById('mobileNavOverlay');
    const closeBtn = document.getElementById('mobileDrawerClose');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!toggleBtn || !drawer || !overlay) return;

    function openMenu() {
        drawer.classList.add('open');
        overlay.classList.add('open');
        toggleBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        drawer.classList.remove('open');
        overlay.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    toggleBtn.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);

    mobileLinks.forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
            closeMenu();
        }
    });
}

// ==========================================================================
// SELECTED PROJECTS — EDITORIAL INDEX & CATEGORY FILTER
// ==========================================================================
function initProjects() {
    const tabsContainer = document.getElementById('projectTabs');
    const listContainer = document.getElementById('projectsGrid');
    const showMoreBtn = document.getElementById('projectsShowMore');

    if (!tabsContainer || !listContainer) return;

    const INITIAL_VISIBLE = 8;
    const STEP = 8;
    const categories = window.PROJECT_CATEGORIES || [];
    const projects = window.PROJECTS || [];

    const hasFeatured = projects.some((p) => p.featured);
    const state = {
        category: hasFeatured ? 'featured' : 'all',
        visible: INITIAL_VISIBLE
    };

    const catMap = new Map();
    categories.forEach((c) => catMap.set(c.id, c));

    function getFiltered() {
        if (state.category === 'featured') {
            return projects.filter((p) => p.featured);
        }
        if (state.category === 'all') {
            return projects;
        }
        return projects.filter((p) => p.category === state.category);
    }

    function createThumbFallback(project, cat, indexLabel) {
        const fallback = document.createElement('div');
        fallback.className = 'project-thumb-fallback';

        const top = document.createElement('div');
        top.className = 'project-thumb-fallback-top';
        top.innerHTML = `<span>${indexLabel}</span><span>${project.year || '2026'}</span>`;

        const nameEl = document.createElement('div');
        nameEl.className = 'project-thumb-fallback-name';
        nameEl.textContent = project.displayName || project.name;

        const catEl = document.createElement('div');
        catEl.className = 'project-thumb-fallback-cat';
        catEl.textContent = cat ? cat.label : project.category;

        fallback.appendChild(top);
        fallback.appendChild(nameEl);
        fallback.appendChild(catEl);
        return fallback;
    }

    function renderList() {
        listContainer.innerHTML = '';
        const filtered = getFiltered();
        const visibleList = filtered.slice(0, state.visible);
        const fragment = document.createDocumentFragment();

        visibleList.forEach((project, idx) => {
            const repoUrl = project.repoUrl || `https://github.com/Giancyril/${encodeURIComponent(project.name)}`;
            const titleText = project.displayName || project.name;
            const cat = catMap.get(project.category);
            const indexLabel = `${String(idx + 1).padStart(2, '0')}.`;

            const row = document.createElement('article');
            row.className = 'project-row';

            // 1. Preview Thumbnail (Image or Editorial Serif Tile)
            const thumbLink = document.createElement('a');
            thumbLink.className = 'project-thumb-wrap';
            thumbLink.href = repoUrl;
            thumbLink.target = '_blank';
            thumbLink.rel = 'noopener noreferrer';
            thumbLink.setAttribute('aria-label', `View ${titleText} on GitHub`);

            if (project.image) {
                const img = document.createElement('img');
                img.className = 'project-thumb-img';
                img.src = project.image;
                img.alt = `${titleText} preview`;
                img.loading = 'lazy';
                img.decoding = 'async';
                img.addEventListener(
                    'error',
                    () => {
                        img.replaceWith(createThumbFallback(project, cat, indexLabel));
                    },
                    { once: true }
                );
                thumbLink.appendChild(img);
            } else {
                thumbLink.appendChild(createThumbFallback(project, cat, indexLabel));
            }
            row.appendChild(thumbLink);

            // 2. Editorial Content Column
            const content = document.createElement('div');
            content.className = 'project-content';

            const metaLine = document.createElement('div');
            metaLine.className = 'project-meta-line';
            metaLine.innerHTML = `<span class="mono-idx">${indexLabel}</span><span class="project-cat-eyebrow">${cat ? cat.label : project.category}</span>`;
            content.appendChild(metaLine);

            const title = document.createElement('h3');
            title.className = 'project-title';
            const titleLink = document.createElement('a');
            titleLink.href = repoUrl;
            titleLink.target = '_blank';
            titleLink.rel = 'noopener noreferrer';
            titleLink.textContent = titleText;
            title.appendChild(titleLink);
            content.appendChild(title);

            const desc = document.createElement('p');
            desc.className = 'project-desc';
            desc.textContent = project.description;
            content.appendChild(desc);

            if (project.tags && project.tags.length > 0) {
                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'project-tags';
                project.tags.forEach((tag) => {
                    const tagSpan = document.createElement('span');
                    tagSpan.className = 'tech-tag';
                    tagSpan.textContent = tag;
                    tagsWrap.appendChild(tagSpan);
                });
                content.appendChild(tagsWrap);
            }

            row.appendChild(content);

            // 3. Action Links (Live Demo + GitHub)
            const actions = document.createElement('div');
            actions.className = 'project-actions-col';

            if (project.demoUrl) {
                const demoLink = document.createElement('a');
                demoLink.className = 'project-link project-link--demo';
                demoLink.href = project.demoUrl;
                demoLink.target = '_blank';
                demoLink.rel = 'noopener noreferrer';
                demoLink.innerHTML = '<span>Live Demo</span> <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>';
                actions.appendChild(demoLink);
            }

            const sourceLink = document.createElement('a');
            sourceLink.className = 'project-link';
            sourceLink.href = repoUrl;
            sourceLink.target = '_blank';
            sourceLink.rel = 'noopener noreferrer';
            sourceLink.setAttribute('aria-label', `View ${titleText} source on GitHub`);
            sourceLink.innerHTML = '<i class="fa-brands fa-github" aria-hidden="true"></i> <span>GitHub</span>';
            actions.appendChild(sourceLink);

            row.appendChild(actions);
            fragment.appendChild(row);
        });

        listContainer.appendChild(fragment);
    }

    function updateShowMore() {
        if (!showMoreBtn) return;
        const filtered = getFiltered();
        const remaining = filtered.length - state.visible;
        if (remaining > 0) {
            showMoreBtn.hidden = false;
            showMoreBtn.textContent = `Load more (${remaining} remaining)`;
        } else {
            showMoreBtn.hidden = true;
        }
    }

    function selectTab(categoryId, focusTab = false) {
        state.category = categoryId;
        state.visible = INITIAL_VISIBLE;

        const tabs = tabsContainer.querySelectorAll('.project-tab');
        tabs.forEach((tab) => {
            const match = tab.dataset.category === categoryId;
            tab.setAttribute('aria-selected', match ? 'true' : 'false');
            tab.tabIndex = match ? 0 : -1;
            if (match && focusTab) {
                tab.focus();
            }
        });

        renderList();
        updateShowMore();
    }

    function renderTabs() {
        tabsContainer.innerHTML = '';
        const tabDefs = [];

        if (hasFeatured) {
            tabDefs.push({
                id: 'featured',
                label: 'Featured',
                count: projects.filter((p) => p.featured).length
            });
        }

        tabDefs.push({ id: 'all', label: 'All', count: projects.length });

        categories.forEach((c) => {
            tabDefs.push({
                id: c.id,
                label: c.label,
                count: projects.filter((p) => p.category === c.id).length
            });
        });

        const fragment = document.createDocumentFragment();
        tabDefs.forEach((tab) => {
            const tabBtn = document.createElement('button');
            tabBtn.type = 'button';
            tabBtn.className = 'project-tab';
            tabBtn.setAttribute('role', 'tab');
            tabBtn.setAttribute('id', `tab-${tab.id}`);
            tabBtn.setAttribute('aria-controls', 'projectsGrid');
            tabBtn.dataset.category = tab.id;
            const isActive = tab.id === state.category;
            tabBtn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            tabBtn.tabIndex = isActive ? 0 : -1;
            tabBtn.innerHTML = `${tab.label} <span class="tab-count">${tab.count}</span>`;

            tabBtn.addEventListener('click', () => selectTab(tab.id, false));
            fragment.appendChild(tabBtn);
        });

        tabsContainer.appendChild(fragment);

        tabsContainer.addEventListener('keydown', (e) => {
            const tabs = Array.from(tabsContainer.querySelectorAll('.project-tab'));
            const currentIndex = tabs.findIndex((t) => t === document.activeElement);
            if (currentIndex === -1) return;

            let nextIndex = null;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                nextIndex = (currentIndex + 1) % tabs.length;
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
            } else if (e.key === 'Home') {
                e.preventDefault();
                nextIndex = 0;
            } else if (e.key === 'End') {
                e.preventDefault();
                nextIndex = tabs.length - 1;
            }

            if (nextIndex !== null) {
                selectTab(tabs[nextIndex].dataset.category, true);
            }
        });
    }

    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            state.visible += STEP;
            renderList();
            updateShowMore();
        });
    }

    renderTabs();
    renderList();
    updateShowMore();
}

// ==========================================================================
// ONE-CLICK COPY EMAIL
// ==========================================================================
function legacyCopy(text, onSuccess, onFail) {
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) onSuccess();
        else onFail();
    } catch {
        onFail();
    }
}

function initCopyEmail() {
    const copyBtn = document.getElementById('copyEmailBtn');
    const emailAddress = document.getElementById('emailAddress');
    if (!copyBtn || !emailAddress) return;

    copyBtn.addEventListener('click', () => {
        const textToCopy = emailAddress.textContent.trim();

        function onCopySuccess() {
            showToast('Email copied to clipboard');
            copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> <span>Copied</span>';
            setTimeout(() => {
                copyBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> <span>Copy</span>';
            }, 2400);
        }

        function onCopyFail() {
            showToast(`Copy manually: ${textToCopy}`, 'fa-solid fa-triangle-exclamation');
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(textToCopy).then(onCopySuccess).catch(() => {
                legacyCopy(textToCopy, onCopySuccess, onCopyFail);
            });
        } else {
            legacyCopy(textToCopy, onCopySuccess, onCopyFail);
        }
    });
}

// ==========================================================================
// CONTACT FORM SUBMISSION
// ==========================================================================
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        const subject = `Portfolio Inquiry from ${name}`;
        const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;

        window.open(
            `mailto:mijaresgiancyril@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        );

        showToast('Opening email client...');
        form.reset();
    });
}
