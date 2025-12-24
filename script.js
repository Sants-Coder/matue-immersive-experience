
//Musica

(function () {
    const toggle = document.getElementById('musicToggle');
    const menu = document.getElementById('musicMenu');
    const closeBtn = document.getElementById('musicClose');
    const tracks = Array.from(document.querySelectorAll('.music-track'));
    const vol = document.getElementById('musicVolume');
    const stopBtn = document.getElementById('musicStop');
    const fadeTime = 400; // ms fade in/out

    // Cria o elemento de áudio
    const audio = new Audio();
    audio.loop = true;
    audio.volume = parseFloat(vol.value || 0.35);

    let currentKey = null;
    let isPlaying = false;
    let fadeInterval = null; // Variável para controlar o efeito de fade

    // helpers: fade in/out
    function fadeTo(targetVolume, time = fadeTime) {
        if (fadeInterval) clearInterval(fadeInterval);
        const stepTime = 40;
        const steps = Math.max(1, Math.round(time / stepTime));
        const start = audio.volume;
        const delta = (targetVolume - start);
        let i = 0;
        fadeInterval = setInterval(() => {
            i++;
            const v = Math.min(1, Math.max(0, start + (delta * (i / steps))));
            audio.volume = v;
            if (i >= steps) {
                clearInterval(fadeInterval);
                fadeInterval = null;
                audio.volume = targetVolume;
            }
        }, stepTime);
    }

    function playTrack(src, key) {
        if (currentKey === key && isPlaying) return;
        // Se outra música já estiver tocando, diminui o volume antes de trocar
        if (isPlaying) {
            // Diminui o volume até 0, troca a música e aumenta o volume de novo
            fadeTo(0, 200);
            setTimeout(() => {
                audio.src = src;
                audio.play().then(() => {
                    isPlaying = true;
                    currentKey = key;
                    fadeTo(parseFloat(vol.value), 300);
                    updateUI();
                }).catch(() => {
                    /* play prevented */
                });
            }, 220);
            return;
        }
        // Se nada estiver tocando, apenas define a música e toca com fade
        audio.src = src;
        audio.play().then(() => {
            isPlaying = true;
            currentKey = key;
            audio.volume = 0;
            fadeTo(parseFloat(vol.value), 400);
            updateUI();
        }).catch((err) => {
            // Navegadores podem bloquear o play automático, mas como foi um clique do usuário, o navegador entende e tende a funciona
            console.warn('play prevented', err);
        });
    }

    function stopMusic() {
        if (!isPlaying) return;
        fadeTo(0, 250);
        setTimeout(() => {
            try { audio.pause(); } catch (e) { }
            isPlaying = false;
            currentKey = null;
            updateUI();
        }, 260);
    }

    function updateUI() {
        tracks.forEach(t => {
            const key = t.dataset.key;
            const action = t.querySelector('.track-action');
            if (key === currentKey && isPlaying) {
                t.setAttribute('aria-pressed', 'true');
                action.textContent = '⏸';
            } else {
                t.setAttribute('aria-pressed', 'false');
                action.textContent = '▶';
            }
        });
    }

    // Funções para abrir e fechar o modal/menu de músicas
    function openMenu() {
        menu.classList.add('open');
        menu.setAttribute('aria-hidden', 'false');
    }
    function closeMenu() {
        menu.classList.remove('open');
        menu.setAttribute('aria-hidden', 'true');
    }

    // Evento para abrir/fechar o menu ao clicar no ícone de música
    toggle.addEventListener('click', (e) => {
        if (menu.classList.contains('open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    closeBtn.addEventListener('click', closeMenu);

    // Eventos para os botões de cada música
    tracks.forEach(btn => {
        btn.addEventListener('click', () => {
            const src = btn.dataset.src;
            const key = btn.dataset.key;
            // Se a música clicada já está tocando, pausa ela
            if (currentKey === key && isPlaying) {
                // Pausa
                audio.pause();
                isPlaying = false;
                updateUI();
            } else if (currentKey === key && !isPlaying) { // Se está pausada, continua a tocar
                // resume
                audio.play().then(() => {
                    isPlaying = true;
                    fadeTo(parseFloat(vol.value), 240);
                    updateUI();
                }).catch(() => { });
            } else {
                playTrack(src, key); // Se for uma nova música, toca ela
            }
        });
    });

    // Controle de volume
    vol.addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        audio.volume = v;
    });

    // Botão para parar a música
    stopBtn.addEventListener('click', () => {
        stopMusic();
    });

    // Fecha o menu se o usuário clicar fora dele
    document.addEventListener('click', (e) => {
        if (!menu.classList.contains('open')) return;
        if (e.target.closest('.music-wrapper')) return;
        closeMenu();
    });

    // Tecla "Esc" também fecha o menu
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });

    // Atualiza os ícones de play/pause caso a música seja controlada por outros meios
    audio.addEventListener('pause', () => {
        isPlaying = false;
        updateUI();
    });
    audio.addEventListener('play', () => {
        isPlaying = true;
        updateUI();
    });

    // Acessibilidade: prende o foco do Tab dentro do menu quando ele está aberto
    menu.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const focusable = menu.querySelectorAll('button, input');
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });

    // Define o estado inicial dos botões
    updateUI();

})();

//header termina ao descer a pagina 
const header = document.querySelector('.header');

let lastScroll = 0;
const hideAt = 120; // altura onde ele desaparece

window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    // descendo e passou do limite → esconde
    if (currentScroll > lastScroll && currentScroll > hideAt) {
        header.classList.add('is-hidden');
    }
    // subindo → mostra
    else {
        header.classList.remove('is-hidden');
    }

    lastScroll = currentScroll;
});


// ATO 3 — ATIVAÇÃO CINEMATOGRÁFICA

const items = document.querySelectorAll('.cinema-item');

const observer = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-active');
            } else {
                entry.target.classList.remove('is-active');
            }
        });
    },
    {
        threshold: 0.6
    }
);

items.forEach(item => observer.observe(item));


//ato 3

const archiveItems = document.querySelectorAll('.archive-item');
const archiveSection = document.querySelector('.act-4-archive');

window.addEventListener('scroll', () => {
    const rect = archiveSection.getBoundingClientRect();
    const progress = Math.min(
        Math.max(-rect.top / (archiveSection.offsetHeight - window.innerHeight), 0),
        1
    );

    const index = Math.floor(progress * archiveItems.length);

    archiveItems.forEach((item, i) => {
        item.classList.toggle('is-active', i === index);
    });
});


//footer

 const footer = document.querySelector('.footer-cinema');
  const light = document.querySelector('.footer-light');

  footer.addEventListener('mousemove', (e) => {
    const rect = footer.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    light.style.background = `
      radial-gradient(
        circle at ${x}% ${y}%,
        rgba(255,255,255,0.14),
        rgba(0,0,0,0.9) 55%
      )
    `;
  });

  footer.addEventListener('mouseleave', () => {
    light.style.background = `
      radial-gradient(
        circle at center,
        rgba(255,255,255,0.1),
        rgba(0,0,0,0.9) 55%
      )
    `;
  });