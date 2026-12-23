(function () {
    'use strict';

    if (document.body.hasAttribute('data-site-home')) {
        const sectionPages = {
            '#about': 'about.html',
            '#vision': 'about.html#vision',
            '#mission': 'about.html#mission',
            '#our-team': 'about.html#our-team',
            '#academics': 'academics.html',
            '#school-life': 'school-life.html',
            '#school-life-photos': 'school-life.html#school-life-photos',
            '#admissions': 'admissions.html',
            '#contact': 'contact.html',
        };
        const page = sectionPages[window.location.hash];
        if (page) {
            window.location.replace(page);
            return;
        }
    }

    const walkthrough = document.querySelector('[data-portal-walkthrough]');
    if (walkthrough) {
        const roles = Array.from(walkthrough.querySelectorAll('[data-portal-role]'));
        const roleLinks = walkthrough.querySelectorAll('[data-portal-role-link]');

        function showPortalRole() {
            const selected = roles.find(role => '#' + role.id === window.location.hash) || roles[0];
            roles.forEach(role => { role.hidden = role !== selected; });
            roleLinks.forEach(link => {
                if (link.hash === '#' + selected.id) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }

        showPortalRole();
        window.addEventListener('hashchange', showPortalRole);
    }

    const feedbackForm = document.querySelector('[data-feedback-form]');
    if (feedbackForm) {
        const feedbackMessage = feedbackForm.elements.namedItem('message');
        const feedbackStatus = feedbackForm.querySelector('[data-feedback-status]');
        feedbackMessage.addEventListener('input', () => feedbackMessage.setCustomValidity(''));
        feedbackForm.addEventListener('submit', event => {
            event.preventDefault();
            const fields = new FormData(feedbackForm);
            const message = fields.get('message').trim();
            if (!message) {
                feedbackMessage.setCustomValidity('Enter a message before continuing.');
                feedbackMessage.reportValidity();
                return;
            }

            const subject = 'Kings Favourite school feedback';
            const name = fields.get('name').trim();
            const lines = [subject, 'Topic: ' + fields.get('topic')];
            if (name) lines.push('Name: ' + name);
            lines.push('', message);
            const draft = encodeURIComponent(lines.join('\n'));
            const byEmail = event.submitter?.value === 'email';
            feedbackStatus.textContent = byEmail ?
                'Review and send the draft in your email app.' :
                'Review and send the draft in WhatsApp.';
            window.location.href = byEmail ?
                'mailto:info@kingsfavoriteschool.com.ng?subject=' + encodeURIComponent(subject) + '&body=' + draft :
                'https://wa.me/2348065084917?text=' + draft;
        });
        feedbackForm.hidden = false;
        document.querySelector('[data-feedback-fallback]').hidden = true;
    }

    const menuToggle = document.querySelector('[data-menu-toggle]');
    const navigation = document.getElementById('site-nav');

    if (menuToggle && navigation) {
        const desktop = window.matchMedia('(min-width: 900px)');

        function setMenuOpen(open) {
            navigation.toggleAttribute('data-open', open);
            menuToggle.setAttribute('aria-expanded', String(open));
        }

        menuToggle.addEventListener('click', () => {
            setMenuOpen(!navigation.hasAttribute('data-open'));
        });

        navigation.addEventListener('click', (event) => {
            if (event.target.closest('a[href]')) setMenuOpen(false);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || event.defaultPrevented || !navigation.hasAttribute('data-open')) return;
            setMenuOpen(false);
            menuToggle.focus();
        });

        desktop.addEventListener('change', (event) => {
            if (event.matches) setMenuOpen(false);
        });

        setMenuOpen(false);
        menuToggle.setAttribute('data-ready', '');
    }

    const heroCarousel = document.querySelector('[data-hero-carousel]');
    const heroSlides = heroCarousel?.querySelector('[data-hero-slides]');
    const heroControls = heroCarousel?.querySelector('[data-hero-controls]');
    const rotationToggle = heroControls?.querySelector('[data-hero-rotation]');

    if (heroSlides?.children.length > 1 && rotationToggle) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let playing = !reducedMotion.matches;
        let inView = false;
        let hovered = false;
        let focused = false;
        let rotationTimer;

        function showHeroPhoto(direction) {
            const width = heroSlides.clientWidth;
            const total = heroSlides.children.length;
            const requested = Math.round(heroSlides.scrollLeft / width) + direction;
            const index = (requested + total) % total;
            heroSlides.scrollTo({
                left: index * width,
                behavior: index !== requested || reducedMotion.matches ? 'instant' : 'smooth',
            });
        }

        function scheduleHeroRotation() {
            window.clearTimeout(rotationTimer);
            if (!playing || !inView || document.hidden || hovered || focused) return;
            rotationTimer = window.setTimeout(() => {
                showHeroPhoto(1);
                scheduleHeroRotation();
            }, 6500);
        }

        function setHeroPlaying(value) {
            playing = value;
            rotationToggle.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
            scheduleHeroRotation();
        }

        rotationToggle.addEventListener('click', () => {
            focused = false;
            setHeroPlaying(!playing);
        });
        heroControls.querySelector('[data-hero-previous]').addEventListener('click', () => {
            setHeroPlaying(false);
            showHeroPhoto(-1);
        });
        heroControls.querySelector('[data-hero-next]').addEventListener('click', () => {
            setHeroPlaying(false);
            showHeroPhoto(1);
        });
        heroSlides.addEventListener('pointerenter', event => {
            hovered = event.pointerType === 'mouse';
            scheduleHeroRotation();
        });
        heroSlides.addEventListener('pointerleave', () => {
            hovered = false;
            scheduleHeroRotation();
        });
        heroSlides.addEventListener('pointerdown', () => setHeroPlaying(false));
        heroCarousel.addEventListener('focusin', event => {
            if (heroCarousel.contains(event.relatedTarget)) return;
            focused = true;
            scheduleHeroRotation();
        });
        heroCarousel.addEventListener('focusout', event => {
            if (heroCarousel.contains(event.relatedTarget)) return;
            focused = false;
            scheduleHeroRotation();
        });
        document.addEventListener('visibilitychange', scheduleHeroRotation);
        reducedMotion.addEventListener('change', event => {
            if (event.matches) setHeroPlaying(false);
        });
        new IntersectionObserver(([entry]) => {
            inView = entry.intersectionRatio >= 0.3;
            scheduleHeroRotation();
        }, { threshold: 0.3 }).observe(heroSlides);

        heroControls.hidden = false;
        heroCarousel.setAttribute('data-ready', '');
        setHeroPlaying(playing);
    }

    const photoTrack = document.querySelector('[data-photo-track]');
    const photoControls = document.querySelector('[data-photo-controls]');
    const previousPhoto = photoControls?.querySelector('[data-previous-photo]');
    const nextPhoto = photoControls?.querySelector('[data-next-photo]');

    if (photoTrack?.children.length > 1 && previousPhoto && nextPhoto) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        function updatePhotoControls() {
            previousPhoto.disabled = photoTrack.scrollLeft < 1;
            nextPhoto.disabled = Math.ceil(photoTrack.scrollLeft + photoTrack.clientWidth) >= photoTrack.scrollWidth;
        }

        function scrollPhotos(direction) {
            const [firstPhoto, secondPhoto] = photoTrack.children;
            const distance = secondPhoto.offsetLeft - firstPhoto.offsetLeft;
            photoTrack.scrollBy({
                left: distance * direction,
                behavior: reducedMotion.matches ? 'instant' : 'smooth',
            });
        }

        previousPhoto.addEventListener('click', () => scrollPhotos(-1));
        nextPhoto.addEventListener('click', () => scrollPhotos(1));
        photoTrack.addEventListener('scroll', updatePhotoControls, { passive: true });
        window.addEventListener('resize', updatePhotoControls);
        photoControls.hidden = false;
        updatePhotoControls();
    }

    const gallery = document.getElementById('gallery-dialog');
    const galleryImage = gallery?.querySelector('[data-gallery-image]');
    const galleryCaption = gallery?.querySelector('[data-gallery-caption]');
    const galleryClose = gallery?.querySelector('[data-gallery-close]');

    if (typeof gallery?.showModal === 'function' && galleryImage && galleryCaption && galleryClose) {
        let galleryTrigger;

        document.querySelectorAll('a[data-gallery-item][href]').forEach((link) => {
            link.addEventListener('click', (event) => {
                if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

                const description = link.querySelector('img')?.alt || link.dataset.caption || '';
                galleryImage.src = link.href;
                galleryImage.alt = description;
                galleryCaption.textContent = link.dataset.caption || link.closest('figure')?.querySelector('figcaption')?.textContent || description;
                galleryTrigger = link;
                gallery.showModal();
                galleryClose.focus();
                event.preventDefault();
            });
        });

        galleryClose.addEventListener('click', () => gallery.close());

        gallery.addEventListener('click', (event) => {
            if (event.target !== gallery) return;
            const bounds = gallery.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
                gallery.close();
            }
        });

        gallery.addEventListener('close', () => {
            galleryTrigger?.focus();
            galleryImage.removeAttribute('src');
        });
    }
}());
