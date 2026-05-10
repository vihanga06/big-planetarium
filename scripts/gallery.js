/* ============================================================
   SLIDE DATA
   Each slide has a file path, a description for screen readers,
   and a display name shown in the caption at the bottom.
   ============================================================ */
const SLIDES = [
    { src: '/Gallery/Pillars_of_creation.jpg',  alt: 'The Pillars of Creation — towering columns of gas and dust inside the Eagle Nebula',           name: 'Pillars of Creation' },
    { src: '/Gallery/Hubble_field.jpg',          alt: 'The Hubble Deep Field — thousands of galaxies visible in a tiny patch of sky',                 name: 'Hubble Deep Field'   },
    { src: '/Gallery/Bug_nebula.jpg',            alt: 'The Bug Nebula — a dying star shedding its outer layers in a butterfly shape',                  name: 'Bug Nebula'          },
    { src: '/Gallery/Eagle_nebula.jpg',          alt: 'The Eagle Nebula — a star-forming region in the constellation Serpens',                         name: 'Eagle Nebula'        },
    { src: '/Gallery/Carina_nebula.jpg',         alt: 'The Carina Nebula — one of the largest nebulae visible to the naked eye from Earth',            name: 'Carina Nebula'       },
    { src: '/Gallery/Cat_Eye_nebula.jpg',        alt: "The Cat's Eye Nebula — a complex planetary nebula with concentric gas shells",                   name: "Cat's Eye Nebula"    },
    { src: '/Gallery/Horsehead_nebula.jpg',      alt: 'The Horsehead Nebula — a dark pillar of dust silhouetted against a glowing background',         name: 'Horsehead Nebula'    },
    { src: '/Gallery/Whirlpool_Galaxy.jpg',      alt: 'The Whirlpool Galaxy — a spiral galaxy interacting with a smaller companion galaxy',            name: 'Whirlpool Galaxy'    },
    { src: '/Gallery/Dumbbell_nebula.jpg',       alt: 'The Dumbbell Nebula — one of the brightest planetary nebulae in the night sky',                 name: 'Dumbbell Nebula'     },
    { src: '/Gallery/Ring_nebula.jpg',           alt: 'The Ring Nebula — a shell of glowing gas expelled by a dying star in Lyra',                     name: 'Ring Nebula'         },
    { src: '/Gallery/Andreomeda_galaxy.jpg',     alt: 'The Andromeda Galaxy — our nearest large galactic neighbour, 2.5 million light-years away',     name: 'Andromeda Galaxy'    },
    { src: '/Gallery/Helix_nebula.jpg',          alt: 'The Helix Nebula — nicknamed the Eye of God, a planetary nebula in Aquarius',                   name: 'Helix Nebula'        },
];

/* Tracks which slide is currently showing */
let current  = 0;

/* Prevents rapid clicking from breaking the transition */
let busy     = false;

/* Holds the setInterval reference so we can stop autoplay when needed */
let autoplay = null;

/* ============================================================
   INIT
   Runs once the page has loaded. Builds the slides and dots,
   then sets up all the controls and event listeners.
   ============================================================ */
function initGallery() {
    const strip    = document.getElementById('gallerySlider');
    const dotsWrap = document.getElementById('dotsContainer');

    /* If there's no gallery on this page, stop here */
    if (!strip) return;

    /* Build each slide as a div and add it to the strip.
       All slides sit on top of each other — CSS controls which
       one is visible using opacity on the .is-active class. */
    SLIDES.forEach((slide, i) => {
        const el = document.createElement('div');
        el.className = 'gallery-slide' + (i === 0 ? ' is-active' : '');
        el.innerHTML = `
            <img src="${slide.src}" alt="${slide.alt}" loading="${i < 3 ? 'eager' : 'lazy'}">
            <div class="slide-caption">
                <span class="slide-caption-name">${slide.name}</span>
                <span class="slide-caption-num">${pad(i + 1)} / ${pad(SLIDES.length)}</span>
            </div>`;
        strip.appendChild(el);
    });

    // preload slide 2 so the first switch is instant
    new Image().src = SLIDES[1].src;

    /* Build one dot button per slide and add it to the dots row */
    SLIDES.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'gdot' + (i === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', `Go to image ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
    });

    /* Set initial state and start the autoplay timer */
    render();
    startAutoplay();

    /* Keyboard support — left and right arrow keys change the slide */
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft')  prev();
    });

    /* Touch/swipe support — store where the finger started,
       then check direction when it lifts off */
    let touchX = null;
    strip.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    strip.addEventListener('touchend', e => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        /* Only count it as a swipe if the finger moved more than 40px */
        if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
        touchX = null;
    });

    /* Pause autoplay while the mouse is over the gallery,
       resume when it leaves */
    const wrap = document.querySelector('.gallery-track-wrap');
    if (wrap) {
        wrap.addEventListener('mouseenter', stopAutoplay);
        wrap.addEventListener('mouseleave', startAutoplay);
    }
}

/* ============================================================
   GOTO
   Jumps to a specific slide by index. Ignores the call if
   a transition is already in progress, or if the requested
   slide is already the current one.
   ============================================================ */
function goTo(n) {
    if (busy || n === current) return;
    busy = true;

    // preload the slide after the one we're jumping to
    new Image().src = SLIDES[(n + 1) % SLIDES.length].src;

    current = Math.max(0, Math.min(n, SLIDES.length - 1));
    render();

    // unlock after CSS transition finishes (0.5s)
    setTimeout(() => { busy = false; }, 520);
}

/* Move forward one slide — wraps back to the first from the last */
function next() { goTo(current + 1 < SLIDES.length ? current + 1 : 0); }

/* Move back one slide — wraps to the last from the first */
function prev() { goTo(current - 1 >= 0 ? current - 1 : SLIDES.length - 1); }

/* These are called by the onclick attributes in the HTML */
function nextImage()     { next(); }
function previousImage() { prev(); }

/* ============================================================
   RENDER
   Updates the page to reflect the current slide index.
   Swaps the active class on slides and dots, updates the
   counter text, and enables/disables the prev/next buttons.
   ============================================================ */
function render() {
    const counter = document.getElementById('currentImage');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    /* Show only the current slide, hide all others */
    document.querySelectorAll('.gallery-slide').forEach((el, i) => el.classList.toggle('is-active', i === current));

    /* Highlight only the current dot */
    document.querySelectorAll('.gdot').forEach((dot, i) => dot.classList.toggle('is-active', i === current));

    /* Update the "3 / 12" counter */
    counter.textContent = current + 1;

    /* Disable prev on the first slide, next on the last */
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === SLIDES.length - 1;
}

/* ============================================================
   AUTOPLAY
   Advances the gallery every 6 seconds. Stopping clears the
   interval and resets the reference to null.
   ============================================================ */
function startAutoplay() {
    stopAutoplay(); /* clear any existing timer first */
    autoplay = setInterval(next, 6000);
}

function stopAutoplay() {
    clearInterval(autoplay);
    autoplay = null;
}

/* ============================================================
   HELPERS
   ============================================================ */

/* Pads a number to two digits, e.g. 3 becomes "03" */
function pad(n) {
    return String(n).padStart(2, '0');
}

/* Kick everything off once the HTML is fully loaded */
window.addEventListener('DOMContentLoaded', initGallery);