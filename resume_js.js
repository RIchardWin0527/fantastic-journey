window.addEventListener("load", function() {
    try {
        initAll();
    } catch(e) {
        console.error("Init error:", e);
        document.getElementById("loader").classList.add("hidden");
    }
});

function initAll() {
    // Particles
    var canvas = document.getElementById("particles-canvas");
    var ctx = canvas.getContext("2d");
    var particles = [];
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    
    function Particle() { this.reset(); }
    Particle.prototype.reset = function() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.3 + 0.1;
    };
    Particle.prototype.update = function() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    };
    Particle.prototype.draw = function() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(212,175,55," + this.opacity + ")";
        ctx.fill();
    };
    
    for (var i = 0; i < 60; i++) particles.push(new Particle());
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(function(p) { p.update(); p.draw(); });
        for (var i = 0; i < particles.length; i++) {
            for (var j = i + 1; j < particles.length; j++) {
                var dx = particles[i].x - particles[j].x;
                var dy = particles[i].y - particles[j].y;
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = "rgba(212,175,55," + (0.03 * (1 - dist / 120)) + ")";
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();
    
    // Nav hide/show
    var lastScroll = 0;
    var navbar = document.getElementById("navbar");
    window.addEventListener("scroll", function() {
        var c = window.pageYOffset;
        if (c > lastScroll && c > 100) navbar.classList.add("hidden-nav");
        else navbar.classList.remove("hidden-nav");
        lastScroll = c;
    });
    
    // Scroll reveal
    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                if (entry.target.classList.contains("skill-row")) {
                    var bar = entry.target.querySelector(".skill-bar");
                    var w = entry.target.dataset.width;
                    setTimeout(function() { bar.style.width = w + "%"; }, 200);
                }
                if (entry.target.classList.contains("stat-item")) {
                    var numEl = entry.target.querySelector(".stat-num");
                    if (numEl) {
                        var target = parseInt(numEl.dataset.count);
                        var current = 0;
                        var step = Math.ceil(target / 40);
                        var timer = setInterval(function() {
                            current += step;
                            if (current >= target) { current = target; clearInterval(timer); }
                            numEl.textContent = current + "+";
                        }, 30);
                    }
                }
            }
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });
    
    document.querySelectorAll(".reveal, .skill-row, .timeline-item, .portfolio-card").forEach(function(el) {
        observer.observe(el);
    });
    
    // Portfolio cards - click to open video
    var cards = document.querySelectorAll(".portfolio-card");
    cards.forEach(function(card) {
        card.addEventListener("click", function() {
            var vs = card.dataset.video;
            window.location.href = vs;
        });
    });
    
    // Tab filter
    var tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach(function(btn) {
        btn.addEventListener("click", function() {
            tabBtns.forEach(function(b) { b.classList.remove("active"); });
            btn.classList.add("active");
            var tab = btn.dataset.tab;
            cards.forEach(function(card) {
                if (tab === "all" || card.dataset.category === tab) {
                    card.style.display = "";
                    setTimeout(function() { card.classList.add("visible"); }, 50);
                } else {
                    card.style.display = "none";
                    card.classList.remove("visible");
                }
            });
        });
    });
    
    // Smooth scroll
    document.querySelectorAll("a[href^='#']").forEach(function(a) {
        a.addEventListener("click", function(e) {
            e.preventDefault();
            var t = document.querySelector(this.getAttribute("href"));
            if (t) t.scrollIntoView({ behavior: "smooth" });
        });
    });
    
    // Parallax hero
    window.addEventListener("scroll", function() {
        var h = document.getElementById("hero");
        var s = window.pageYOffset;
        if (s < h.offsetHeight) {
            h.style.transform = "translateY(" + s * 0.2 + "px)";
            h.style.opacity = 1 - s / h.offsetHeight;
        }
    });
    
    // Side nav
    var sections = document.querySelectorAll("section[id]");
    var sideLinks = document.querySelectorAll(".side-number a");
    window.addEventListener("scroll", function() {
        var scrollPos = window.pageYOffset + window.innerHeight / 3;
        sections.forEach(function(sec) {
            var top = sec.offsetTop;
            var bottom = top + sec.offsetHeight;
            var id = sec.getAttribute("id");
            if (scrollPos >= top && scrollPos < bottom) {
                sideLinks.forEach(function(link) {
                    link.classList.remove("active");
                    if (link.dataset.section === id) link.classList.add("active");
                });
            }
        });
    });
    
    // Hide loader
    document.getElementById("loader").classList.add("hidden");
    console.log("Resume loaded successfully!");
}