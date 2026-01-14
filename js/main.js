document.addEventListener('DOMContentLoaded', function() {
    initPageLoader();
    initHeader();
    initBurgerMenu();
    initCookieBanner();
    initSmoothScroll();
});

function initPageLoader() {
    const loader = document.getElementById('page-loader');
    if (!loader) return;

    const isNavigating = sessionStorage.getItem('isNavigating');
    
    if (isNavigating === 'true') {
        sessionStorage.removeItem('isNavigating');
        setTimeout(function() {
            hideLoader();
        }, 800);
    } else {
        hideLoader();
    }

    function hideLoader() {
        loader.classList.add('hidden');
        setTimeout(function() {
            loader.style.display = 'none';
        }, 400);
    }

    document.querySelectorAll('a[href]').forEach(function(link) {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href && 
                !href.startsWith('#') && 
                !href.startsWith('mailto:') && 
                !href.startsWith('tel:') && 
                !href.startsWith('http') &&
                !this.hasAttribute('target')) {
                
                e.preventDefault();
                sessionStorage.setItem('isNavigating', 'true');
                
                loader.style.display = 'flex';
                loader.classList.remove('hidden');
                
                setTimeout(function() {
                    window.location.href = href;
                }, 300);
            }
        });
    });

    window.addEventListener('pageshow', function(event) {
        if (event.persisted) {
            sessionStorage.removeItem('isNavigating');
            loader.classList.add('hidden');
            loader.style.display = 'none';
        }
    });
}

function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let lastScroll = 0;

    function handleScroll() {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

function initBurgerMenu() {
    const burgerBtn = document.querySelector('.burger-menu');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    if (!burgerBtn || !mobileMenu) return;

    burgerBtn.addEventListener('click', function() {
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        
        this.setAttribute('aria-expanded', !isExpanded);
        this.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        mobileMenu.setAttribute('aria-hidden', isExpanded);
        
        document.body.style.overflow = !isExpanded ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', function() {
            burgerBtn.classList.remove('active');
            burgerBtn.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('active');
            mobileMenu.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
            burgerBtn.classList.remove('active');
            burgerBtn.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('active');
            mobileMenu.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    });
}

function initCookieBanner() {
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;

    const isHomePage = window.location.pathname === '/' || 
                       window.location.pathname === '/index.html' ||
                       window.location.pathname.endsWith('/index.html') ||
                       window.location.pathname === '' ||
                       window.location.pathname.split('/').pop() === 'index.html' ||
                       window.location.pathname.split('/').pop() === '';

    if (!isHomePage) {
        banner.classList.add('hidden');
        return;
    }

    const cookieConsent = localStorage.getItem('cookieConsent');
    
    if (cookieConsent) {
        banner.classList.add('hidden');
        return;
    }

    setTimeout(function() {
        banner.classList.add('active');
    }, 1000);

    const acceptBtn = document.getElementById('cookie-accept');
    const rejectBtn = document.getElementById('cookie-reject');
    const settingsBtn = document.getElementById('cookie-settings');
    const settingsPanel = document.getElementById('cookie-settings-panel');
    const saveBtn = document.getElementById('cookie-save');

    if (acceptBtn) {
        acceptBtn.addEventListener('click', function() {
            const consent = {
                essential: true,
                analytics: true,
                preferences: true,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('cookieConsent', JSON.stringify(consent));
            hideBanner();
        });
    }

    if (rejectBtn) {
        rejectBtn.addEventListener('click', function() {
            const consent = {
                essential: true,
                analytics: false,
                preferences: false,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('cookieConsent', JSON.stringify(consent));
            hideBanner();
        });
    }

    if (settingsBtn && settingsPanel) {
        settingsBtn.addEventListener('click', function() {
            const isHidden = settingsPanel.hidden;
            settingsPanel.hidden = !isHidden;
            this.textContent = isHidden ? 'Close Settings' : 'Settings';
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const analyticsCheckbox = document.getElementById('cookie-analytics');
            const preferencesCheckbox = document.getElementById('cookie-preferences');
            
            const consent = {
                essential: true,
                analytics: analyticsCheckbox ? analyticsCheckbox.checked : false,
                preferences: preferencesCheckbox ? preferencesCheckbox.checked : false,
                timestamp: new Date().toISOString()
            };
            
            localStorage.setItem('cookieConsent', JSON.stringify(consent));
            hideBanner();
        });
    }

    function hideBanner() {
        banner.classList.remove('active');
        setTimeout(function() {
            banner.classList.add('hidden');
        }, 300);
    }
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                history.pushState(null, null, targetId);
            }
        });
    });
}

window.addEventListener('popstate', function() {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.classList.add('hidden');
        loader.style.display = 'none';
    }
});
