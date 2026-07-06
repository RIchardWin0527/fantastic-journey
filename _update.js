const fs = require('fs');
const path = require('path');
const dir = 'C:\\\\Users\\\\ROG\\\\Desktop\\\\新建文件夹';

let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf-8');

// Add modal video player before </body>
const modalHTML = \
<div id="video-modal">
<button class="modal-close" id="modal-close"></button>
<div class="modal-video-wrap">
<video id="modal-player" controls></video>
</div>
<div class="modal-title" id="modal-title"></div>
</div>
\;

html = html.replace('</body>', modalHTML + '</body>');

// Add modal CSS
const modalCSS = \
#video-modal{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.97);display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:all .4s ease;backdrop-filter:blur(30px)}
#video-modal.active{opacity:1;visibility:visible}
.modal-close{position:absolute;top:20px;right:20px;width:36px;height:36px;border:1px solid rgba(212,175,55,.4);border-radius:50%;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .3s ease;z-index:2}
.modal-close:hover{background:var(--gold);border-color:var(--gold)}
.modal-close::before,.modal-close::after{content:"";position:absolute;width:14px;height:1.5px;background:var(--gold)}
.modal-close:hover::before,.modal-close:hover::after{background:var(--black)}
.modal-close::before{transform:rotate(45deg)}
.modal-close::after{transform:rotate(-45deg)}
.modal-video-wrap{max-width:90vw;max-height:80vh;width:900px;border:1px solid rgba(212,175,55,.2);border-radius:12px;overflow:hidden;box-shadow:0 0 60px rgba(212,175,55,.15)}
.modal-video-wrap video{width:100%;display:block;background:#000}
.modal-title{text-align:center;margin-top:16px;font-family:"Noto Serif SC",serif;font-size:18px;color:var(--gold-light);letter-spacing:2px}
\;

html = html.replace('</style>', modalCSS + '</style>');

// Replace JS: change window.location.href to modal play
const oldClickHandler = 'cards.forEach(function(card) { card.addEventListener("click", function() { window.location.href = card.dataset.video; }); });';
const newClickHandler = \cards.forEach(function(card) {
    card.addEventListener("click", function() {
        var modal = document.getElementById("video-modal");
        var player = document.getElementById("modal-player");
        var title = document.getElementById("modal-title");
        player.src = card.dataset.video;
        title.textContent = card.dataset.title;
        modal.classList.add("active");
        player.play().catch(function(){});
    });
});
var modalClose = document.getElementById("modal-close");
var modal = document.getElementById("video-modal");
function closeModal() { modal.classList.remove("active"); var p = document.getElementById("modal-player"); p.pause(); p.src = ""; }
modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", function(e) { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", function(e) { if (e.key === "Escape") closeModal(); });\;

html = html.replace(oldClickHandler, newClickHandler);

fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
console.log('Updated: ' + html.length + ' chars');
