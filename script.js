const CATEGORIAS = [
    { id: 'seg', title: 'Segurança e Violência', desc: 'Furtos, roubos, tráfico e agressões físicas ou verbais.', sub: ['Violência doméstica', 'Violência contra vulneráveis', 'Furto/Roubo', 'Tráfico', 'Atividade suspeita'] },
    { id: 'dir', title: 'Direitos e Conduta', desc: 'Assédio, bullying, discriminação e desvios institucionais.', sub: ['Assédio moral ou sexual', 'Bullying/Cyberbullying', 'Discriminação/Racismo', 'Direitos humanos'] },
    { id: 'amb', title: 'Meio Ambiente e Bem-Estar', desc: 'Maus-tratos animais, poluição e crimes ambientais.', sub: ['Maus-tratos a animais', 'Crime ambiental', 'Poluição sonora', 'Área de risco'] },
    { id: 'urb', title: 'Cidade e Serviços', desc: 'Problemas de infraestrutura, transporte e serviços públicos.', sub: ['Iluminação/Vias', 'Serviços municipais', 'Trânsito', 'Escolas'] }
];

let currentStep = 1;

// Garante que o DOM está carregado antes de procurar elementos
document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
});

function renderCategories() {
    const container = document.getElementById('category-container');
    if (!container) return;
    container.innerHTML = CATEGORIAS.map(c => `
        <div class="category-card" onclick="openReport('${c.id}')">
            <div><h3>${c.title}</h3><p>${c.desc}</p></div>
            <div class="btn-link" style="color: var(--primary); font-weight: 800; font-size: 0.8rem; text-transform: uppercase;">Iniciar →</div>
        </div>
    `).join('');
}

function showView(id) {
    const views = document.querySelectorAll('.page-view');
    views.forEach(v => v.classList.remove('active'));
    
    const target = document.getElementById('view-' + id);
    if (target) {
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function scrollToCategories() {
    const el = document.getElementById('categorias-titulo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function updateFilePreview() {
    const input = document.getElementById('file-input');
    const preview = document.getElementById('file-preview');
    if (!input || !preview) return;
    
    const files = Array.from(input.files);
    preview.innerText = files.length > 0 ? `${files.length} ficheiro(s) selecionado(s): ${files.map(f => f.name).join(', ')}` : "";
}

function openReport(catId) {
    const cat = CATEGORIAS.find(c => c.id === catId);
    if (!cat) return;
    
    // Verificações de segurança antes de setar propriedades
    const titleEl = document.getElementById('selected-cat-name');
    const selectEl = document.getElementById('sub-category');
    const previewEl = document.getElementById('file-preview');
    
    if (titleEl) titleEl.innerText = cat.title;
    if (selectEl) {
        selectEl.innerHTML = '<option value="">Escolha uma opção...</option>' + 
                           cat.sub.map(s => `<option value="${s}">${s}</option>`).join('');
    }
    
    currentStep = 1;
    if (previewEl) previewEl.innerText = "";
    updateStepUI();
    showView('report');
}

function nextStep(step) {
    if (step === 2) {
        const subCat = document.getElementById('sub-category');
        if (!subCat || !subCat.value) return alert("Selecione o tipo de ocorrência.");
    }
    if (step === 3) {
        const bairro = document.getElementById('bairro');
        const rua = document.getElementById('rua');
        if (!bairro || !bairro.value || !rua || !rua.value) return alert("Preencha os campos de localização.");
    }
    currentStep = step;
    updateStepUI();
}

function updateStepUI() {
    for (let i = 1; i <= 3; i++) {
        const content = document.getElementById('step-content-' + i);
        const dot = document.getElementById('step-dot-' + i);
        
        if (content) content.classList.toggle('hidden', i !== currentStep);
        if (dot) {
            dot.classList.remove('active', 'completed');
            if (i === currentStep) dot.classList.add('active');
            if (i < currentStep) dot.classList.add('completed');
        }
    }
}

function finishReport() {
    const descEl = document.getElementById('descricao');
    if (!descEl || !descEl.value) return alert("Por favor, descreva os factos.");
    
    const protocol = `PROT-${Math.floor(Math.random()*9000 + 1000)}-${Math.floor(Math.random()*9000 + 1000)}`;
    const report = {
        id: protocol,
        tipo: document.getElementById('sub-category').value,
        data: new Date().toLocaleDateString('pt-PT'),
        status: 'Recebida'
    };
    
    const db = JSON.parse(localStorage.getItem('denuncias_db') || '[]');
    db.push(report);
    localStorage.setItem('denuncias_db', JSON.stringify(db));
    
    const displayEl = document.getElementById('display-protocol');
    if (displayEl) displayEl.innerText = protocol;
    
    showView('success');
    const form = document.getElementById('report-form');
    if (form) form.reset();
}

function searchProtocol() {
    const input = document.getElementById('search-input');
    if (!input) return;
    
    const val = input.value.trim().toUpperCase();
    const db = JSON.parse(localStorage.getItem('denuncias_db') || '[]');
    const found = db.find(d => d.id === val);
    const res = document.getElementById('track-result');
    if (!res) return;
    
    res.classList.remove('hidden');
    
    if (!found) {
        res.innerHTML = `<p style="color: var(--error); text-align: center; margin-top: 20px; font-weight: 700;">Protocolo não localizado.</p>`;
        return;
    }

    const statusWorkflow = [
        { id: 'Recebida', label: 'Denúncia Recebida', desc: 'O seu relato foi registado no sistema.' },
        { id: 'Em análise', label: 'Em Análise', desc: 'A nossa equipa técnica está a verificar os factos.' },
        { id: 'Encaminhada', label: 'Encaminhada', desc: 'O processo foi enviado para o órgão responsável.' },
        { id: 'Concluída', label: 'Concluída', desc: 'A denúncia foi processada e encerrada.' }
    ];

    const currentIdx = statusWorkflow.findIndex(s => s.id === found.status);

    res.innerHTML = `
        <div class="timeline">
            ${statusWorkflow.map((s, i) => `
                <div class="timeline-item ${i <= currentIdx ? 'active' : ''} ${i < currentIdx ? 'done' : ''}">
                    <div class="timeline-node">${i < currentIdx ? '✓' : '●'}</div>
                    <div class="timeline-info">
                        <h4>${s.label}</h4>
                        <p>${s.desc}</p>
                    </div>
                </div>
            `).join('')}
        </div>
        <div style="margin-top: 30px; padding: 20px; background: rgba(255,255,255,0.02); border-radius: 12px; font-size: 0.8rem;">
            <p><strong>Tipo:</strong> ${found.tipo}</p>
            <p><strong>Data de Registo:</strong> ${found.data}</p>
        </div>
    `;
}