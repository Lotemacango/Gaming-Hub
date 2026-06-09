// Módulo principal do dashboard — migrado de jogos9.html.lote-by
const STORAGE = {
    players: 'levelup_players',
    devs: 'levelup_devs',
    moderators: 'levelup_moderators',
    support: 'levelup_support',
    staff: 'levelup_staff',
    users: 'levelup_auth_users',
    games: 'levelup_games'
};
const DEMO_MODE = true; // alterar para false em ambiente não-demo

function maskSalary(s) {
    try { if(!s) return '';
        // Mantém a moeda e mascara os dígitos, mantendo últimos 3 caracteres
        const parts = s.split(' ');
        const last = parts.slice(-1)[0];
        const masked = last.length > 3 ? last.slice(0, -3).replace(/./g, '*') + last.slice(-3) : '***';
        return parts.slice(0, -1).join(' ') + ' ' + masked;
    } catch (e) { return '***'; }
}

function initData() {
    if (!localStorage.getItem(STORAGE.players)) localStorage.setItem(STORAGE.players, JSON.stringify([
        { id: 'p1', nome: "Lucas Gamer", nickname: "ShadowBlade", nivel: "Ouro", email: "lucas@levelup.ao", telefone: "923111222" },
        { id: 'p2', nome: "Ana Play", nickname: "QueenArrow", nivel: "Platina", email: "ana@levelup.ao", telefone: "923444555" }
    ]));
    if (!localStorage.getItem(STORAGE.devs)) localStorage.setItem(STORAGE.devs, JSON.stringify([
        { id: 'd1', nome: "Dev Master", devId: "DEV-01", especialidade: "Unreal Engine", email: "dev@levelup.ao" }
    ]));
    if (!localStorage.getItem(STORAGE.moderators)) localStorage.setItem(STORAGE.moderators, JSON.stringify([
        { id: 'm1', nome: "Moderadora Lúcia", funcao: "Moderadora de Chat", turno: "Noite", telefone: "923777888" }
    ]));
    if (!localStorage.getItem(STORAGE.support)) localStorage.setItem(STORAGE.support, JSON.stringify([
        { id: 's1', nome: "Carlos Suporte", especialidade: "Suporte Técnico", disponibilidade: "24/7", telefone: "923999000" }
    ]));
    if (!localStorage.getItem(STORAGE.staff)) localStorage.setItem(STORAGE.staff, JSON.stringify([
        { id: 'st1', nome: "João Diretor", cargo: "Diretor de E-sports", departamento: "Gestão", dataAdmissao: "2023-01-10", salario: DEMO_MODE ? maskSalary("850000 Kz") : "850000 Kz" }
    ]));
}
function getCollection(key) { return JSON.parse(localStorage.getItem(key)) || []; }
function saveCollection(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

function getAuthUsers() { return JSON.parse(localStorage.getItem(STORAGE.users)) || []; }
function saveAuthUsers(list) { localStorage.setItem(STORAGE.users, JSON.stringify(list)); }

const USERS = {
    admin: { senha: "admin", perfil: "Super Administrador", permissoes: ["players","devs","moderators","support","staff"] },
    diretor: { senha: "diretor", perfil: "Diretor de E-sports", permissoes: ["players","devs","moderators","support","staff"] },
    rh: { senha: "rh", perfil: "Gestor de Staff", permissoes: ["devs","moderators","support","staff"] },
    gm: { senha: "gm", perfil: "Game Master", permissoes: ["players","moderators"] },
    player: { senha: "player", perfil: "Jogador", permissoes: ["players_readonly"] }
};
let currentUser = null;

function sanitizeInput(str) {
    if(!str) return '';
    return String(str).replace(/[<>"'`;]/g, '');
}

function submitContactForm() {
    const nome = sanitizeInput(document.getElementById('contactNome')?.value);
    const email = sanitizeInput(document.getElementById('contactEmail')?.value);
    const assunto = sanitizeInput(document.getElementById('contactAssunto')?.value);
    const mensagem = sanitizeInput(document.getElementById('contactMsg')?.value);
    if(!nome || !email || !assunto || !mensagem) return alert('Por favor preencha todos os campos.');
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRe.test(email)) return alert('Email inválido.');
    alert(`Obrigado, ${nome}! A sua mensagem foi recebida e entraremos em contacto em breve.`);
    document.getElementById('contactForm')?.reset();
}

const HEADER_HTML = `
<header class="header">
    <div class="container">
        <div class="navbar">
            <div class="logo"><h1>🎮Gaming Hub</h1><p>Sua plataforma definitiva de jogos e e-sports</p></div>
            <div class="menu-toggle" id="mobile-menu"><i class="fas fa-bars"></i></div>
            <ul class="nav-links" id="nav-links">
                <li><a href="index.html">Início</a></li>
                <li><a href="jogos.html">Jogos</a></li>
                <li><a href="sobre.html">Sobre</a></li>
                <li><a href="noticias.html">Notícias</a></li>
                <li><a href="gestao.html">Gestão</a></li>
                <li><a href="contacto.html">Contacto</a></li>
            </ul>
            <div><a class="btn-login" href="login.html"><i class="fas fa-lock"></i> Área Restrita</a></div>
        </div>
    </div>
</header>
`;
const FOOTER_HTML = `
<footer class="footer"><div class="container"><p>&copy; 2026 LevelUp Gaming Hub - A revolução dos e-sports em Angola</p></div></footer>
`;

function loadInclude(path, target) {
    const targetEl = document.querySelector(target);
    if(!targetEl) return;
    if(path.includes('header.html')) {
        targetEl.innerHTML = HEADER_HTML;
        setActiveNavLink();
        return;
    }
    if(path.includes('footer.html')) {
        targetEl.innerHTML = FOOTER_HTML;
        return;
    }
    fetch(path).then(r=>r.text()).then(html=>{ targetEl.innerHTML = html; setActiveNavLink(); }).catch(()=>{});
}

function setActiveNavLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('#nav-links a').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === path);
    });
}

// Renderização (apenas dom manipulation, elementos ainda existem no HTML)
function renderPlayers(readonly = false) {
    const data = getCollection(STORAGE.players).map(p => ({ ...p, nome: sanitizeInput(p.nome), nickname: sanitizeInput(p.nickname), nivel: sanitizeInput(p.nivel), email: sanitizeInput(p.email), telefone: sanitizeInput(p.telefone) }));
    const tbody = document.getElementById('playersTableBody'); if(tbody) tbody.innerHTML = data.map(p => `<tr><td>${p.nome}</td><td>${p.nickname}</td><td>${p.nivel}</td><td>${p.email}</td><td>${p.telefone}</td><td class="action-icons">${!readonly ? `<i class="fas fa-edit edit-icon" data-id="${p.id}" data-type="players"></i> <i class="fas fa-trash-alt delete-icon" data-id="${p.id}" data-type="players"></i>` : '--'}</td></tr>`).join('');
    atualizarContadores();
}
function renderDevs(readonly = false) { const data = getCollection(STORAGE.devs).map(d => ({ ...d, nome: sanitizeInput(d.nome), devId: sanitizeInput(d.devId), especialidade: sanitizeInput(d.especialidade), email: sanitizeInput(d.email) })); const tbody = document.getElementById('devsTableBody'); if(tbody) tbody.innerHTML = data.map(d => `<tr><td>${d.nome}</td><td>${d.devId}</td><td>${d.especialidade}</td><td>${d.email}</td><td class="action-icons">${!readonly ? `<i class="fas fa-edit edit-icon" data-id="${d.id}" data-type="devs"></i> <i class="fas fa-trash-alt delete-icon" data-id="${d.id}" data-type="devs"></i>` : '--'}</td></tr>`).join(''); atualizarContadores(); }
function renderModerators(readonly = false) { const data = getCollection(STORAGE.moderators).map(m => ({ ...m, nome: sanitizeInput(m.nome), funcao: sanitizeInput(m.funcao), turno: sanitizeInput(m.turno), telefone: sanitizeInput(m.telefone) })); const tbody = document.getElementById('moderatorsTableBody'); if(tbody) tbody.innerHTML = data.map(m => `<tr><td>${m.nome}</td><td>${m.funcao}</td><td>${m.turno}</td><td>${m.telefone}</td><td class="action-icons">${!readonly ? `<i class="fas fa-edit edit-icon" data-id="${m.id}" data-type="moderators"></i> <i class="fas fa-trash-alt delete-icon" data-id="${m.id}" data-type="moderators"></i>` : '--'}</td></tr>`).join(''); atualizarContadores(); }
function renderSupport(readonly = false) { const data = getCollection(STORAGE.support).map(s => ({ ...s, nome: sanitizeInput(s.nome), especialidade: sanitizeInput(s.especialidade), disponibilidade: sanitizeInput(s.disponibilidade), telefone: sanitizeInput(s.telefone) })); const tbody = document.getElementById('supportTableBody'); if(tbody) tbody.innerHTML = data.map(s => `<tr><td>${s.nome}</td><td>${s.especialidade}</td><td>${s.disponibilidade}</td><td>${s.telefone}</td><td class="action-icons">${!readonly ? `<i class="fas fa-edit edit-icon" data-id="${s.id}" data-type="support"></i> <i class="fas fa-trash-alt delete-icon" data-id="${s.id}" data-type="support"></i>` : '--'}</td></tr>`).join(''); atualizarContadores(); }
function renderStaff(readonly = false) { const data = getCollection(STORAGE.staff).map(st => ({ ...st, nome: sanitizeInput(st.nome), cargo: sanitizeInput(st.cargo), departamento: sanitizeInput(st.departamento), dataAdmissao: sanitizeInput(st.dataAdmissao), salario: sanitizeInput(st.salario) })); const tbody = document.getElementById('staffTableBody'); if(tbody) tbody.innerHTML = data.map(st => `<tr><td>${st.nome}</td><td>${st.cargo}</td><td>${st.departamento}</td><td>${st.dataAdmissao}</td><td>${DEMO_MODE ? maskSalary(st.salario) : st.salario}</td><td class="action-icons">${!readonly ? `<i class="fas fa-edit edit-icon" data-id="${st.id}" data-type="staff"></i> <i class="fas fa-trash-alt delete-icon" data-id="${st.id}" data-type="staff"></i>` : '--'}</td></tr>`).join(''); atualizarContadores(); }

function atualizarContadores() {
    const totalPlayers = getCollection(STORAGE.players).length;
    const totalStaff = getCollection(STORAGE.devs).length + getCollection(STORAGE.moderators).length + getCollection(STORAGE.support).length + getCollection(STORAGE.staff).length;
    const spanJog = document.getElementById('totalJogadoresCount'); if(spanJog) spanJog.innerText = totalPlayers;
    const spanStaff = document.getElementById('totalStaffCount'); if(spanStaff) spanStaff.innerText = totalStaff;
}

// CRUD com sanitização
function addPlayer() { const nome=sanitizeInput(document.getElementById('playerNome')?.value), nick=sanitizeInput(document.getElementById('playerNick')?.value), nivel=sanitizeInput(document.getElementById('playerNivel')?.value), email=sanitizeInput(document.getElementById('playerEmail')?.value), tel=sanitizeInput(document.getElementById('playerTel')?.value); if(!nome) return alert("Nome obrigatório"); const list=getCollection(STORAGE.players); list.push({id:'p'+Date.now(), nome, nickname:nick, nivel, email, telefone:tel}); saveCollection(STORAGE.players, list); renderPlayers(currentUser.permissoes.includes('players_readonly')); limparPlayer(); }
function addDev() { const nome=sanitizeInput(document.getElementById('devNome')?.value), idDev=sanitizeInput(document.getElementById('devId')?.value), esp=sanitizeInput(document.getElementById('devEsp')?.value), email=sanitizeInput(document.getElementById('devEmail')?.value); if(!nome) return; const list=getCollection(STORAGE.devs); list.push({id:'d'+Date.now(), nome, devId:idDev, especialidade:esp, email}); saveCollection(STORAGE.devs, list); renderDevs(false); limparDev(); }
function addModerator() { const nome=sanitizeInput(document.getElementById('modNome')?.value), funcao=sanitizeInput(document.getElementById('modFuncao')?.value), turno=sanitizeInput(document.getElementById('modTurno')?.value), tel=sanitizeInput(document.getElementById('modTel')?.value); if(!nome) return; const list=getCollection(STORAGE.moderators); list.push({id:'m'+Date.now(), nome, funcao, turno, telefone:tel}); saveCollection(STORAGE.moderators, list); renderModerators(false); limparMod(); }
function addSupport() { const nome=sanitizeInput(document.getElementById('supportNome')?.value), esp=sanitizeInput(document.getElementById('supportEsp')?.value), disp=sanitizeInput(document.getElementById('supportDisp')?.value), tel=sanitizeInput(document.getElementById('supportTel')?.value); if(!nome) return; const list=getCollection(STORAGE.support); list.push({id:'s'+Date.now(), nome, especialidade:esp, disponibilidade:disp, telefone:tel}); saveCollection(STORAGE.support, list); renderSupport(false); limparSupport(); }
function addStaff() { const nome=sanitizeInput(document.getElementById('staffNome')?.value), cargo=sanitizeInput(document.getElementById('staffCargo')?.value), depto=sanitizeInput(document.getElementById('staffDepto')?.value), data=sanitizeInput(document.getElementById('staffData')?.value), salario=sanitizeInput(document.getElementById('staffSalario')?.value); if(!nome) return; const list=getCollection(STORAGE.staff); list.push({id:'st'+Date.now(), nome, cargo, departamento:depto, dataAdmissao:data, salario: DEMO_MODE ? maskSalary(salario) : salario}); saveCollection(STORAGE.staff, list); renderStaff(false); limparStaff(); }

function deleteItem(type, id) { let collection = getCollection(STORAGE[type]); const newCol = collection.filter(item => item.id !== id); saveCollection(STORAGE[type], newCol); if(type==='players') renderPlayers(currentUser?.permissoes.includes('players_readonly')); else if(type==='devs') renderDevs(false); else if(type==='moderators') renderModerators(false); else if(type==='support') renderSupport(false); else if(type==='staff') renderStaff(false); }
function editItem(type, id) { let collection = getCollection(STORAGE[type]); const item = collection.find(i => i.id === id); if(!item) return; const novoNome = prompt("Editar nome:", item.nome); if(novoNome) { item.nome = sanitizeInput(novoNome); saveCollection(STORAGE[type], collection); if(type==='players') renderPlayers(currentUser?.permissoes.includes('players_readonly')); else if(type==='devs') renderDevs(false); else if(type==='moderators') renderModerators(false); else if(type==='support') renderSupport(false); else if(type==='staff') renderStaff(false); } }

function limparPlayer() { ['playerNome','playerNick','playerNivel','playerEmail','playerTel'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';}); }
function limparDev() { ['devNome','devId','devEsp','devEmail'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';}); }
function limparMod() { ['modNome','modFuncao','modTurno','modTel'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';}); }
function limparSupport() { ['supportNome','supportEsp','supportDisp','supportTel'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';}); }
function limparStaff() { ['staffNome','staffCargo','staffDepto','staffData','staffSalario'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';}); }

function getTableHeaders(perm) {
    if(perm === 'players') return '<th>Nome</th><th>Nickname</th><th>Nível</th><th>Email</th><th>Telefone</th><th>Ações</th>';
    if(perm === 'devs') return '<th>Nome</th><th>ID Dev</th><th>Especialidade</th><th>Email</th><th>Ações</th>';
    if(perm === 'moderators') return '<th>Nome</th><th>Função</th><th>Turno</th><th>Telefone</th><th>Ações</th>';
    if(perm === 'support') return '<th>Nome</th><th>Especialidade</th><th>Disponibilidade</th><th>Telefone</th><th>Ações</th>';
    if(perm === 'staff') return '<th>Nome</th><th>Cargo</th><th>Departamento</th><th>Admissão</th><th>Salário</th><th>Ações</th>';
    return '';
}

// ----------------- GAMES CRUD -----------------
function initGamesFromStorage() {
    if(!localStorage.getItem(STORAGE.games)) localStorage.setItem(STORAGE.games, JSON.stringify([
        { id: 'g1', title: 'Cyber Arena', img: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=400&fit=crop', desc: 'FPS futurista com gráficos de última geração.' },
        { id: 'g2', title: 'Speed Legends', img: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&h=400&fit=crop', desc: 'Corridas radicais em cenários urbanos.' },
        { id: 'g3', title: 'Royale Island', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop', desc: 'Battle Royale com 100 jogadores online.' },
        { id: 'g4', title: 'Shadow Ops', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=400&fit=crop', desc: 'Stealth tactical shooter.' },
        { id: 'g5', title: 'Neon Drift', img: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=400&fit=crop', desc: 'Corridas neon em cidades futuristas.' }
    ]));
}

function getGames() { return JSON.parse(localStorage.getItem(STORAGE.games)) || []; }
function saveGames(list) { localStorage.setItem(STORAGE.games, JSON.stringify(list)); }

function renderFeaturedGames() {
    const container = document.getElementById('featuredGames');
    if(!container) return;
    const list = getGames();
    container.innerHTML = list.map(g => `<div class="card"><div class="card-img"><img src="${g.img}" alt="${g.title}"></div><div class="card-content"><h3>${g.title}</h3><p>${g.desc}</p></div></div>`).join('');
}

// expose deleteGame to global for inline onclick from generated HTML
window.deleteGame = deleteGame;

function addGameFromDashboard() {
    const title = sanitizeInput(document.getElementById('gameTitle')?.value);
    const img = sanitizeInput(document.getElementById('gameImage')?.value);
    const desc = sanitizeInput(document.getElementById('gameDesc')?.value);
    if(!title || !img) return alert('Título e URL da imagem são obrigatórios');
    const list = getGames();
    const id = 'g'+Date.now();
    list.push({ id, title, img, desc });
    saveGames(list);
    renderFeaturedGames();
    alert('Jogo adicionado');
    ['gameTitle','gameImage','gameDesc'].forEach(idn=>{const el=document.getElementById(idn); if(el) el.value='';});
}

function deleteGame(id) {
    if(!confirm('Remover jogo?')) return;
    const list = getGames().filter(g=>g.id!==id);
    saveGames(list);
    renderFeaturedGames();
}

// função para renderizar jogos com botões de remoção no dashboard
function renderGamesInDashboard() {
    const tab = document.getElementById('tab-games');
    if(!tab) {
        // criar aba de jogos
        const tabsDiv = document.getElementById('dashboardTabs');
        if(!tabsDiv) return;
        const btn = document.createElement('button'); btn.className='tab-btn'; btn.dataset.tab='games'; btn.innerText='🎮 Jogos';
        btn.addEventListener('click', ()=>{ document.querySelectorAll('#dashboardContents .tab-content').forEach(tc=>tc.classList.remove('active')); document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); document.getElementById('tab-games').classList.add('active'); });
        tabsDiv.appendChild(btn);
        const contentDiv = document.createElement('div'); contentDiv.id='tab-games'; contentDiv.className='tab-content';
        contentDiv.innerHTML = `<div class="data-table"><table><thead><tr><th>Imagem</th><th>Título</th><th>Descrição</th><th>Ações</th></tr></thead><tbody id="gamesTableBody"></tbody></table></div>`;
        document.getElementById('dashboardContents').appendChild(contentDiv);
    }
    const tbody = document.getElementById('gamesTableBody');
    if(!tbody) return;
    tbody.innerHTML = getGames().map(g=>`<tr><td style="width:120px"><img src="${g.img}" style="width:110px;height:60px;object-fit:cover;border-radius:8px"></td><td>${g.title}</td><td>${g.desc}</td><td><button class="danger-btn" onclick="deleteGame('${g.id}')">Remover</button></td></tr>`).join('');
}


function buildDashboard() {
    const perms = currentUser.permissoes;
    const isReadOnlyPlayers = perms.includes('players_readonly');
    const tabsDiv = document.getElementById('dashboardTabs');
    const contentsDiv = document.getElementById('dashboardContents');
    tabsDiv.innerHTML = ''; contentsDiv.innerHTML = '';
    const modules = {
        players: { nome: "👥 Jogadores", render: () => renderPlayers(isReadOnlyPlayers), form: `<div class="crud-form"><input id="playerNome" placeholder="Nome"><input id="playerNick" placeholder="Nickname"><input id="playerNivel" placeholder="Nível (Ouro/Platina)"><input id="playerEmail" placeholder="Email"><input id="playerTel" placeholder="Telefone"><button id="addPlayerBtn">Adicionar</button></div>`, tableId: "playersTable" },
        devs: { nome: "💻 Desenvolvedores", render: () => renderDevs(false), form: `<div class="crud-form"><input id="devNome" placeholder="Nome"><input id="devId" placeholder="ID Dev"><input id="devEsp" placeholder="Especialidade"><input id="devEmail" placeholder="Email"><button id="addDevBtn">Adicionar</button></div>`, tableId: "devsTable" },
        moderators: { nome: "🛡️ Moderadores", render: () => renderModerators(false), form: `<div class="crud-form"><input id="modNome" placeholder="Nome"><input id="modFuncao" placeholder="Função"><input id="modTurno" placeholder="Turno"><input id="modTel" placeholder="Telefone"><button id="addModBtn">Adicionar</button></div>`, tableId: "moderatorsTable" },
        support: { nome: "🎧 Suporte Técnico", render: () => renderSupport(false), form: `<div class="crud-form"><input id="supportNome" placeholder="Nome"><input id="supportEsp" placeholder="Especialidade"><input id="supportDisp" placeholder="Disponibilidade"><input id="supportTel" placeholder="Telefone"><button id="addSupportBtn">Adicionar</button></div>`, tableId: "supportTable" },
        staff: { nome: "🏢 Staff Administrativo", render: () => renderStaff(false), form: `<div class="crud-form"><input id="staffNome" placeholder="Nome"><input id="staffCargo" placeholder="Cargo"><input id="staffDepto" placeholder="Departamento"><input id="staffData" type="date" placeholder="Admissão"><input id="staffSalario" placeholder="Salário"><button id="addStaffBtn">Adicionar</button></div>`, tableId: "staffTable" }
    };
    let activeTab = null;
    perms.forEach(perm => {
        if(perm === 'players_readonly') perm = 'players';
        if(!modules[perm]) return;
        const mod = modules[perm];
        const btn = document.createElement('button'); btn.className = 'tab-btn'; btn.innerText = mod.nome; btn.dataset.tab = perm;
        btn.addEventListener('click', () => { document.querySelectorAll('#dashboardContents .tab-content').forEach(tc => tc.classList.remove('active')); document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); document.getElementById(`tab-${perm}`).classList.add('active'); });
        tabsDiv.appendChild(btn);
        const contentDiv = document.createElement('div'); contentDiv.id = `tab-${perm}`; contentDiv.className = 'tab-content';
        contentDiv.innerHTML = (mod.form ? mod.form : '') + `<div class="data-table"><table><thead><tr>${getTableHeaders(perm)}</tr></thead><tbody id="${mod.tableId}Body"></tbody></table></div>`;
        contentsDiv.appendChild(contentDiv);
        if(!activeTab) activeTab = perm;
    });
    if(activeTab) { document.querySelector(`.tab-btn[data-tab="${activeTab}"]`).classList.add('active'); document.getElementById(`tab-${activeTab}`).classList.add('active'); }
    setTimeout(() => {
        if(document.getElementById('addPlayerBtn')) document.getElementById('addPlayerBtn').addEventListener('click', addPlayer);
        if(document.getElementById('addDevBtn')) document.getElementById('addDevBtn').addEventListener('click', addDev);
        if(document.getElementById('addModBtn')) document.getElementById('addModBtn').addEventListener('click', addModerator);
        if(document.getElementById('addSupportBtn')) document.getElementById('addSupportBtn').addEventListener('click', addSupport);
        if(document.getElementById('addStaffBtn')) document.getElementById('addStaffBtn').addEventListener('click', addStaff);
        document.body.addEventListener('click', (e) => { if(e.target.classList.contains('delete-icon')) { const id = e.target.getAttribute('data-id'); const type = e.target.getAttribute('data-type'); if(confirm("Remover?")) deleteItem(type, id); } if(e.target.classList.contains('edit-icon')) { const id = e.target.getAttribute('data-id'); const type = e.target.getAttribute('data-type'); editItem(type, id); } });
    }, 100);
    perms.forEach(perm => { if(modules[perm]) modules[perm].render(); });
}

function resetSystem() { if(confirm("⚠️ ATENÇÃO: Isso irá APAGAR TODOS os registros (jogadores, devs, moderadores, suporte, staff). Ação irreversível. Deseja continuar?")) { localStorage.clear(); initData(); if(currentUser) { renderPlayers(currentUser.permissoes.includes('players_readonly')); renderDevs(false); renderModerators(false); renderSupport(false); renderStaff(false); } alert("Todos os dados foram reiniciados."); } }

function hasAdminAccess(user) {
    if (!user || !user.permissoes) return false;
    return user.permissoes.some(p => p !== 'players_readonly');
}

function login(username, password) {
    // tenta usuário interno (USERS)
    const user = USERS[username];
    if (user && user.senha === password) {
        currentUser = { ...user, username };
        sessionStorage.setItem('loggedUser', JSON.stringify({ username, perfil: user.perfil, permissoes: user.permissoes, nome: user.nome || username }));
        if (hasAdminAccess(currentUser)) {
            window.location.href = 'gestao.html';
        } else {
            window.location.href = 'index.html';
        }
        return true;
    }
    // tenta usuários registados em localStorage (por email ou nickname)
    const authUsers = getAuthUsers();
    const found = authUsers.find(u => (u.email === username || u.nickname === username) && u.senha === password);
    if (found) {
        const displayName = found.nome || found.nickname || found.email;
        currentUser = { username: found.email, perfil: 'Jogador', permissoes: ['players_readonly'], nome: displayName };
        sessionStorage.setItem('loggedUser', JSON.stringify({ username: found.email, perfil: currentUser.perfil, permissoes: currentUser.permissoes, nome: displayName }));
        window.location.href = 'index.html';
        return true;
    }
    return false;
}
function logout() { sessionStorage.removeItem('loggedUser'); currentUser = null; alert("Sessão encerrada."); // volta para a homepage
        window.location.href = 'index.html'; }

function isOnDashboardPage() {
    return window.location.pathname.split('/').pop() === 'gestao.html';
}

function renderLoggedUserHeader() {
    const savedUser = sessionStorage.getItem('loggedUser');
    if (!savedUser) return;
    try {
        const u = JSON.parse(savedUser);
        currentUser = { ...u, permissoes: USERS[u.username]?.permissoes || u.permissoes || [] };
        const loginBtn = document.querySelector('.btn-login');
        if (!loginBtn) return;
        const displayName = sanitizeInput(u.nome || u.username || u.perfil || 'Usuário');
        const initial = (displayName || 'U').charAt(0).toUpperCase();
        const adminLink = hasAdminAccess(currentUser) && !isOnDashboardPage() ? `<a href="gestao.html" class="btn-dashboard">Dashboard</a>` : '';
        loginBtn.outerHTML = `<div class="user-area"><span class="avatar">${initial}</span><strong>${displayName}</strong>${adminLink}<button id="logoutBtn" class="btn-logout">Sair</button></div>`;
        if (!hasAdminAccess(currentUser)) {
            const gestãoLink = document.querySelector('a[href="gestao.html"]');
            if (gestãoLink) gestãoLink.style.display = 'none';
        }
        document.getElementById('logoutBtn')?.addEventListener('click', logout);
    } catch (e) { }
}

window.addEventListener('DOMContentLoaded', () => { initData(); atualizarContadores(); const saved = sessionStorage.getItem('loggedUser'); if(saved) { const u = JSON.parse(saved); currentUser = { ...u, permissoes: USERS[u.username]?.permissoes || [] }; if(currentUser.permissoes.length) {
            if(document.getElementById('dashboardTabs')) {
                if (!hasAdminAccess(currentUser)) {
                    alert('Acesso apenas para gestores. Você será redirecionado para a página inicial.');
                    window.location.href = 'index.html';
                    return;
                }
                document.getElementById('userRoleDisplay').innerText = currentUser.perfil;
                buildDashboard();
                if(currentUser.perfil === 'Super Administrador' || currentUser.perfil === 'Diretor de E-sports') { const specialDiv = document.getElementById('adminSpecial'); if(specialDiv) { specialDiv.innerHTML = '<button id="resetAllBtn" class="danger-btn">Remover TODOS os registos</button>'; document.getElementById('resetAllBtn')?.addEventListener('click', resetSystem); } }
            }
        }
    }

    renderLoggedUserHeader();

    // inicializa jogos e renderiza no site
    initGamesFromStorage();
    renderFeaturedGames();

    // Login page handler
    if(document.getElementById('doLoginBtn')) {
        document.getElementById('doLoginBtn').addEventListener('click', (e) => {
            const u = document.getElementById('loginUser').value; const p = document.getElementById('loginPass').value;
            if(!u || !p) return alert('Preencha usuário e senha');
            if(!login(u,p)) return alert('Credenciais inválidas');
        });
    }

    // Register page handler
    if(document.getElementById('doRegisterBtn')) {
        document.getElementById('doRegisterBtn').addEventListener('click', (e) => {
            const nome = sanitizeInput(document.getElementById('regNome').value);
            const nick = sanitizeInput(document.getElementById('regNick').value);
            const email = sanitizeInput(document.getElementById('regEmail').value);
            const pass = document.getElementById('regPass').value;
            if(!nome || !nick || !email || !pass) return alert('Preencha todos os campos');
            // valida email
            const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if(!emailRe.test(email)) return alert('Email inválido');
            // valida senha minima
            if(pass.length < 6) return alert('Senha deve ter pelo menos 6 caracteres');
            // verifica email existente nos players e auth users
            const players = getCollection(STORAGE.players);
            if(players.find(p=>p.email === email)) return alert('Email já registado');
            const authUsers = getAuthUsers();
            if(authUsers.find(u=>u.email === email)) return alert('Email já registado');
            // cria usuário jogador e credenciais
            players.push({ id: 'p' + Date.now(), nome, nickname: nick, nivel: 'Iniciante', email, telefone: '' });
            saveCollection(STORAGE.players, players);
            authUsers.push({ email, nickname: nick, nome, senha: pass, perfil: 'Jogador' });
            saveAuthUsers(authUsers);
            alert('Registo concluído. Faça login agora.');
            window.location.href = 'login.html';
        });
    }

    // handlers para dashboard jogos
    if(document.getElementById('addGameBtn')) {
        document.getElementById('addGameBtn').addEventListener('click', (e)=>{ addGameFromDashboard(); renderGamesInDashboard(); });
    }
    // render games table if in dashboard
    if(document.getElementById('dashboardTabs')) {
        renderGamesInDashboard();
    }

    // Logout handler
    if(document.getElementById('logoutBtn')) document.getElementById('logoutBtn').addEventListener('click', logout);

    // Mobile menu
    if(document.getElementById('mobile-menu')) document.getElementById('mobile-menu').addEventListener('click', () => document.getElementById('nav-links').classList.toggle('active'));
});
