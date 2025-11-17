
(() => {
    'use strict';

    // Utilitários
    const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    // Calcula altura do header dinamicamente
    const getHeaderHeight = () => {
        const h = document.querySelector('header');
        return h ? h.offsetHeight : 70;
    };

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
})();