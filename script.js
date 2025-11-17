
(() => {
    'use strict';

    // Utilitários
    const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const getMenuToggle = () => document.getElementById('menuToggle');
    const getNavMenu = () => document.getElementById('navMenu');

    const openMenu = () => {
        const toggle = getMenuToggle();
        const nav = document.querySelector('nav');
        if (!toggle || !nav) return;
        nav.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
        // colocar foco no primeiro item do menu
        const first = nav.querySelector('[role="menuitem"]');
        if (first) first.focus();
    };

    const closeMenu = () => {
        const toggle = getMenuToggle();
        const nav = document.querySelector('nav');
        if (!toggle || !nav) return;
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
    };

    // toggle público para compatibilidade (se houver onclick inline)
    window.toggleMenu = () => {
        const toggle = getMenuToggle();
        const nav = document.querySelector('nav');
        if (!toggle || !nav) return;
        if (nav.classList.contains('open')) closeMenu(); else openMenu();
    };

    // navegação com setas dentro do menu
    const handleNavArrowKeys = (e) => {
        const nav = getNavMenu();
        if (!nav) return;
        const items = Array.from(nav.querySelectorAll('[role="menuitem"]'));
        if (!items.length) return;

        const active = document.activeElement;
        const idx = items.indexOf(active);

        // apenas processar se foco estiver em um item do menu
        if (idx === -1) return;

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = items[(idx + 1) % items.length];
            next.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = items[(idx - 1 + items.length) % items.length];
            prev.focus();
        } else if (e.key === 'Home') {
            e.preventDefault();
            items[0].focus();
        } else if (e.key === 'End') {
            e.preventDefault();
            items[items.length - 1].focus();
        } else if (e.key === 'Escape') {
            // fecha menu e retorna foco ao toggle
            closeMenu();
        }
    };

    const initMenuToggle = () => {
        const nav = document.querySelector('nav');
        const menuToggle = getMenuToggle();
        const navMenu = getNavMenu();
        if (!menuToggle || !nav) return;

        // garantir estado inicial
        menuToggle.setAttribute('aria-expanded', menuToggle.getAttribute('aria-expanded') || 'false');

        // clique/toggle
        menuToggle.addEventListener('click', () => {
            window.toggleMenu();
        });

        // permitir abrir com Enter / Space
        menuToggle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                window.toggleMenu();
            } else if (e.key === 'Escape') {
                closeMenu();
            }
        });

        // navegação por setas nos itens do menu
        if (navMenu) {
            navMenu.addEventListener('keydown', (e) => {
                handleNavArrowKeys(e);
            });

            // ao pressionar Escape em qualquer item do menu, fecha
            navMenu.querySelectorAll('[role="menuitem"]').forEach(item => {
                item.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') closeMenu();
                    // Enter / Space ativam o link por padrão; para rolar páginas internas poder customizar aqui
                });
            });
        }

        // fechar menu ao clicar fora (mouse) para melhor UX
        document.addEventListener('click', (e) => {
            const target = e.target;
            if (!nav.contains(target) && nav.classList.contains('open')) {
                closeMenu();
            }
        });

        // fechar com Escape globalmente
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const navEl = document.querySelector('nav');
                if (navEl && navEl.classList.contains('open')) closeMenu();
            }
        });
    };

    // Garantir foco do main quando skip-link é usado (ajuda leitores)
    const initSkipLinkFocus = () => {
        const skip = document.querySelector('.skip-link');
        const main = document.getElementById('main');
        if (!skip || !main) return;
        skip.addEventListener('click', (e) => {
            // after click, give focus to main for keyboard users
            setTimeout(() => main.focus(), 0);
        });
    };

    // --- restante das funcionalidades do script (máscara, formulário, exibição, animações) ---
    // Mantive aqui as funções já existentes (phoneMask, setupPhoneMask, saveVolunteer, exibirVoluntarios, handleSubmit, etc.)
    // ...existing code...
    // Para preservar o seu código atual, integre as chamadas abaixo ao final do DOMContentLoaded:

    document.addEventListener('DOMContentLoaded', () => {
        // inicializações de acessibilidade e navegação por teclado
        initMenuToggle();
        initSkipLinkFocus();

        // se você tiver funções existentes, chame-as aqui (por exemplo:)
        if (typeof setupPhoneMask === 'function') setupPhoneMask();
        if (typeof exibirVoluntarios === 'function') exibirVoluntarios();
        if (typeof initCardsAnimation === 'function') initCardsAnimation();

        // associar submit do formulário (se existir)
        const form = document.getElementById('volunteerForm');
        if (form && typeof handleSubmit === 'function') {
            form.addEventListener('submit', handleSubmit);
        }
    });

})();

// Calcula altura do header dinamicamente
function getHeaderHeight() {
    const h = document.querySelector('header');
    return h ? h.offsetHeight : 70;
}

    // Smooth scroll para seção (usa id da seção)
    window.scrollToSection = (sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        const headerHeight = getHeaderHeight();
        const top = section.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top, behavior: 'smooth' });

        // Fecha menu mobile se aberto
        const nav = document.querySelector('nav');
        const toggle = document.querySelector('.menu-toggle');
        if (nav && nav.classList.contains('open')) {
            nav.classList.remove('open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
    };

    // Toggle menu mobile com acessibilidade
    const initMenuToggle = () => {
        const nav = document.querySelector('nav');
        const menuToggle = document.querySelector('.menu-toggle');
        if (!menuToggle || !nav) return;
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', String(!expanded));
            nav.classList.toggle('open');
        });
    };

    // Máscara de telefone simples e resiliente
    const phoneMask = (value) => {
        const digits = String(value).replace(/\D/g, '').slice(0, 11);
        if (digits.length <= 2) return `(${digits}`;
        if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    };

    const setupPhoneMask = () => {
        const input = document.getElementById('telefone');
        if (!input) return;
        input.addEventListener('input', (e) => {
            const pos = input.selectionStart;
            input.value = phoneMask(input.value);
            // tenta manter cursor próximo da posição anterior (simples)
            input.setSelectionRange(pos, pos);
        });
    };

    // Salva voluntário no localStorage
    const saveVolunteer = (data) => {
        try {
            const list = JSON.parse(localStorage.getItem('voluntarios') || '[]');
            list.push(data);
            localStorage.setItem('voluntarios', JSON.stringify(list));
            return true;
        } catch (err) {
            console.error('Erro ao salvar voluntário:', err);
            return false;
        }
    };

    // Remove voluntário por id
    const deleteVolunteer = (id) => {
        try {
            const list = JSON.parse(localStorage.getItem('voluntarios') || '[]');
            const filtered = list.filter(v => v.id !== id);
            localStorage.setItem('voluntarios', JSON.stringify(filtered));
            exibirVoluntarios();
        } catch (err) {
            console.error('Erro ao remover voluntário:', err);
        }
    };

    // Exibe voluntários criando DOM (evita innerHTML inseguro)
    const exibirVoluntarios = () => {
        const container = document.getElementById('tabelaVoluntarios');
        if (!container) return;

        const voluntarios = JSON.parse(localStorage.getItem('voluntarios') || '[]');
        container.innerHTML = '';

        if (!voluntarios.length) {
            container.innerHTML = '<p>Nenhum voluntário cadastrado ainda.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'volunteers-table';
        const thead = document.createElement('thead');
        thead.innerHTML = '<tr><th>Nome</th><th>Email</th><th>Telefone</th><th>Idade</th><th>Disponibilidade</th><th>Área de Interesse</th><th>Data Cadastro</th><th>Ações</th></tr>';
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        voluntarios.forEach(v => {
            const tr = document.createElement('tr');

            const buildCell = (text) => {
                const td = document.createElement('td');
                td.textContent = text ?? '';
                return td;
            };

            tr.appendChild(buildCell(v.nome));
            tr.appendChild(buildCell(v.email));
            tr.appendChild(buildCell(v.telefone));
            tr.appendChild(buildCell(v.idade));
            tr.appendChild(buildCell(v.disponibilidade));
            tr.appendChild(buildCell(v.areaInteresse));
            tr.appendChild(buildCell(new Date(v.dataCadastro).toLocaleString()));

            const actionTd = document.createElement('td');
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'delete-volunteer';
            delBtn.dataset.id = v.id;
            delBtn.textContent = 'Remover';
            delBtn.addEventListener('click', () => {
                if (confirm(`Remover voluntário ${v.nome}?`)) deleteVolunteer(v.id);
            });
            actionTd.appendChild(delBtn);
            tr.appendChild(actionTd);

            tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        container.appendChild(table);
    };

    // Handler do submit com validação
    const handleSubmit = (event) => {
        event.preventDefault();
        const form = event.target;
        if (!form) return;

        const nome = form.nome?.value.trim() || '';
        const email = form.email?.value.trim() || '';

        if (!nome || !email) {
            alert('Por favor, preencha os campos Nome e Email.');
            return;
        }
        if (!validateEmail(email)) {
            alert('Por favor, insira um email válido.');
            return;
        }

        const formData = {
            id: generateId(),
            nome,
            email,
            telefone: form.telefone?.value.trim() || '',
            idade: form.idade?.value.trim() || '',
            disponibilidade: form.disponibilidade?.value.trim() || '',
            areaInteresse: form['area-interesse']?.value.trim() || '',
            experiencia: form.experiencia?.value.trim() || '',
            motivacao: form.motivacao?.value.trim() || '',
            dataCadastro: new Date().toISOString()
        };

        if (!saveVolunteer(formData)) {
            alert('Não foi possível salvar. Verifique o console.');
            return;
        }

        // Mensagem de sucesso e limpeza leve
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.classList.add('show');
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => successMessage.classList.remove('show'), 5000);
        }

        form.reset();
        exibirVoluntarios();
    };

    // Animação de entrada: usa IntersectionObserver quando disponível
    const initCardsAnimation = () => {
        const cards = document.querySelectorAll('.card, .project-card');
        if (!cards.length) return;

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });

            cards.forEach(card => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(30px)';
                card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                obs.observe(card);
            });
        } else {
            // Fallback simples
            cards.forEach(card => {
                card.style.opacity = '1';
                card.style.transform = 'none';
            });
        }
    };

    // Inicialização após DOM pronto
    document.addEventListener('DOMContentLoaded', () => {
        initMenuToggle();
        setupPhoneMask();

        const form = document.getElementById('volunteerForm');
        if (form) form.addEventListener('submit', handleSubmit);

        exibirVoluntarios();
        initCardsAnimation();
    });

    /* === Tema: modo escuro / alto contraste / persistência === */

const THEME_KEY = 'ajudaanimal_theme';

/**
 * Aplica tema: 'light' | 'dark' | 'high-contrast'
 */
function applyTheme(theme) {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-high-contrast');
    if (theme === 'dark') root.classList.add('theme-dark');
    if (theme === 'high-contrast') root.classList.add('theme-high-contrast');
    // salvar preferência
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
}

/**
 * Determinar tema inicial: localStorage > preferência OS > light
 */
function initTheme() {
    let pref = null;
    try { pref = localStorage.getItem(THEME_KEY); } catch (e) { pref = null; }
    if (pref) {
        applyTheme(pref);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }
}

/**
 * Cria controles de tema acessíveis e injeta no DOM.
 */
function createThemeControls() {
    const container = document.createElement('div');
    container.className = 'theme-controls';
    container.setAttribute('aria-hidden', 'false');

    const buttons = [
        { id: 'theme-light', label: 'Claro', value: 'light' },
        { id: 'theme-dark', label: 'Escuro', value: 'dark' },
        { id: 'theme-hc', label: 'Alto Contraste', value: 'high-contrast' }
    ];

    buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.id = b.id;
        btn.type = 'button';
        btn.textContent = b.label;
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
            applyTheme(b.value);
            updateControlsState(b.value);
        });
        container.appendChild(btn);
    });

    document.body.appendChild(container);
    // sincroniza estado visual inicial
    const active = (localStorage && localStorage.getItem(THEME_KEY)) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    updateControlsState(active);
}

function updateControlsState(activeValue) {
    const btns = document.querySelectorAll('.theme-controls button');
    btns.forEach(btn => {
        const val = btn.id === 'theme-light' ? 'light' : (btn.id === 'theme-dark' ? 'dark' : 'high-contrast');
        btn.setAttribute('aria-pressed', String(val === activeValue));
    });
}

/* Escuta mudanças na preferência do sistema e atualiza (se usuário não salvou preferência) */
if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', (e) => {
        try {
            const stored = localStorage.getItem(THEME_KEY);
            if (!stored) {
                applyTheme(e.matches ? 'dark' : 'light');
                updateControlsState(e.matches ? 'dark' : 'light');
            }
        } catch (err) {}
    });
}

/* === Integração: chamar no DOMContentLoaded === */
document.addEventListener('DOMContentLoaded', () => {
    // inicializa tema e controles
    initTheme();
    createThemeControls();

    // ...existing DOMContentLoaded handlers permanecem (já presentes no arquivo)...
});

/**
 * Aplica tema: 'light' | 'dark' | 'high-contrast'*/
function applyTheme(theme) {
    const root = document.documentElement;
    // remove todas as classes de tema
    root.classList.remove('theme-dark', 'theme-high-contrast', 'theme-light');

    // adiciona a classe correspondente (inclui light para forçar override)
    if (theme === 'dark') root.classList.add('theme-dark');
    else if (theme === 'high-contrast') root.classList.add('theme-high-contrast');
    else root.classList.add('theme-light'); // 'light' ou qualquer outro valor -> força tema claro

    // salvar preferência
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
}

/**
 * Determinar tema inicial: localStorage > preferência OS > light
 */
function initTheme() {
    let pref = null;
    try { pref = localStorage.getItem(THEME_KEY); } catch (e) { pref = null; }

    if (pref) {
        applyTheme(pref);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }
}