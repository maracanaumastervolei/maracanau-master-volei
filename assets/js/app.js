    const EXACT_TEAM_LOGO = './assets/img/logo-maracanau-master.jpg';
    const EXACT_ANTERO_LOGO = './assets/img/logo-antero-consultoria.jpg';

    let isAdminAuthenticated = false;
    let pendingSponsorLogoData = null;

    const HERO_BENEFITS = {
      saude: [
        { num: '01', title: 'Condicionamento & Prevenção Articular', desc: 'Aquecimento dirigido e ritmo adequado para atletas Master (40+, 45+ e 50+), fortalecendo joelhos, ombros e sistema cardiovascular.' },
        { num: '02', title: 'Agilidade, Reflexo e Vigor Físico', desc: 'O voleibol exige tomada rápida de decisão e explosão controlada, mantendo o corpo ativo e competitivo.' }
      ],
      mente: [
        { num: '01', title: 'Alívio Imediato do Estresse Diário', desc: 'Duas horas de foco total na bola e na quadra desconectam você das pressões profissionais.' },
        { num: '02', title: 'Resenha & Camaradagem Master', desc: 'Uma família unida pela paixão pelo voleibol em Maracanaú que celebra cada conquista dentro e fora de quadra.' }
      ],
      gestao: [
        { num: '01', title: 'Horários Respeitados & Organização', desc: 'Chegada antecipada, divisão equilibrada de equipes por posição e controle transparente de mensalidades.' },
        { num: '02', title: 'Segurança Jurídica & LGPD', desc: 'Código de Ética claro, proteção de dados pessoais e representação oficial de Maracanaú em torneios.' }
      ]
    };

    function selectBenefit(key) {
      ['saude', 'mente', 'gestao'].forEach(k => {
        const btn = document.getElementById(`benBtn-${k}`);
        if (!btn) return;
        btn.className = (k === key)
          ? "py-2 px-2 rounded-xl bg-white text-sapphire-900 font-extrabold text-xs shadow-sm transition cursor-pointer"
          : "py-2 px-2 rounded-xl text-ink-500 hover:text-sapphire-900 font-bold text-xs transition cursor-pointer";
      });
      const container = document.getElementById('benefitContent');
      if (!container) return;
      container.innerHTML = HERO_BENEFITS[key].map((item, i) => `
        <div class="p-4 rounded-2xl ${i === 0 ? 'bg-cyanbrand-50 border border-cyanbrand-100' : 'bg-trophy-50 border border-trophy-400/40'} flex gap-4 items-start">
          <div class="w-10 h-10 rounded-xl ${i === 0 ? 'bg-cyanbrand-600 text-white' : 'bg-trophy-500 text-white'} font-display text-xl font-extrabold flex items-center justify-center shrink-0 shadow-sm">
            ${item.num}
          </div>
          <div>
            <h3 class="font-extrabold text-sapphire-950 text-sm sm:text-base">${item.title}</h3>
            <p class="text-xs sm:text-sm text-ink-700 mt-1 leading-relaxed">${item.desc}</p>
          </div>
        </div>
      `).join('');
    }

    const DEFAULT_ATHLETES = [
      {
        id: 1,
        nome: "Tiago Antero Batista",
        cpf: "***.458.913-**",
        categoria: "Master 40+",
        posicao: "Ponteiro",
        telefone: "(85) 99812-3401",
        emergencia: "Luciana Antero - (85) 99744-1120",
        saude: "Nenhuma",
        status: "Aprovado",
        protocolo: "MM-2026-001"
      },
      {
        id: 2,
        nome: "Marcos Vinícius Almeida",
        cpf: "***.712.304-**",
        categoria: "Master 45+",
        posicao: "Levantador",
        telefone: "(85) 98845-2219",
        emergencia: "Patrícia Almeida - (85) 98711-0932",
        saude: "Nenhuma",
        status: "Aprovado",
        protocolo: "MM-2026-002"
      }
    ];

    const DEFAULT_PAYMENTS = [
      {
        id: 101,
        atleta: "Tiago Antero Batista",
        mes: "Dezembro / 2026",
        valor: "R$ 50,00",
        comprovanteNome: "Comprovante_PIX_Dez2026.pdf",
        status: "Confirmado",
        dataEnvio: "09/12/2026"
      }
    ];

    const DEFAULT_SPONSORS = [
      {
        id: 'sp-master-1',
        nome: 'Antero Consultoria de Aceleração e Internacionalização de Marcas',
        tier: 'PATROCINADOR MASTER',
        descricao: 'Especialista em registro de marcas junto ao INPI, proteção jurídica de ativos intelectuais e expansão empresarial Brasil–Paraguai. Apoiadora oficial da identidade e governança do Maracanaú Master Vôlei Masculino.',
        tags: ['Registro de Marcas INPI', 'Internacionalização de Negócios', 'Assessoria Extrajudicial'],
        logo: EXACT_ANTERO_LOGO
      },
      {
        id: 'sp-2',
        nome: 'Clínica FisioMaster CE',
        tier: 'PATROCINADOR OURO',
        descricao: 'Fisioterapia Esportiva & Prevenção Articular Master',
        logo: null
      },
      {
        id: 'sp-3',
        nome: 'Arena Sport Maracanaú',
        tier: 'APOIADOR OFICIAL',
        descricao: 'Material Esportivo, Bolas Oficiais & Uniformes',
        logo: null
      },
      {
        id: 'sp-4',
        nome: 'Cota Ouro Disponível',
        tier: 'SEJA PARCEIRO',
        descricao: 'Sua marca nas mangas e costas dos uniformes oficiais',
        logo: null,
        available: true
      },
      {
        id: 'sp-5',
        nome: 'Cota Apoiador',
        tier: 'SEJA PARCEIRO',
        descricao: 'Divulgação nos banners de ginásio e redes sociais',
        logo: null,
        available: true
      }
    ];

    const DEFAULT_MATERIALS = [
      {
        id: 'mat-1',
        titulo: 'Código de Ética, LGPD e Termo de Adesão (Editável)',
        categoria: 'Regulamento & LGPD',
        descricao: 'Documento oficial em papel timbrado com a logomarca da equipe, tabela de penalidades disciplinares e ficha editável para assinatura.',
        formato: 'DOCX / WORD',
        data: 'Atualizado • 2026',
        fileData: './docs/Codigo_Etica_e_Termo_Adesao_Maracanau_Master_Volei.docx',
        fileName: 'Codigo_Etica_e_Termo_Adesao_Maracanau_Master_Volei.docx'
      },
      {
        id: 'mat-midia-kit',
        titulo: 'Mídia Kit Oficial & Cotas de Patrocínio (Editável)',
        categoria: 'Patrocínios & Parcerias',
        descricao: 'Apresentação comercial timbrada com histórico institucional, cotas Master, Ouro e Apoiador Oficial e ficha de adesão.',
        formato: 'DOCX / WORD',
        data: 'Temporada 2026/2027',
        fileData: './docs/Midia_Kit_e_Cotas_Patrocinio_Maracanau_Master.docx',
        fileName: 'Midia_Kit_e_Cotas_Patrocinio_Maracanau_Master.docx'
      },
      {
        id: 'mat-2',
        titulo: 'Calendário de Treinos, Rachas e Torneios Master',
        categoria: 'Calendário & Jogos',
        descricao: 'Cronograma mensal de atividades nos ginásios de Maracanaú, horários de aquecimento e datas de competições municipais, estaduais e nacionais.',
        formato: 'PDF / TXT',
        data: 'Temporada 2026/2027',
        type: 'calendar_doc'
      },
      {
        id: 'mat-3',
        titulo: 'Guia de Uniformes Oficiais & Identidade Visual',
        categoria: 'Uniformes & Identidade',
        descricao: 'Especificações dos padrões de jogo (Azul Royal, Amarelo Ouro e Branco), numeração oficial e regras de uso da marca.',
        formato: 'GUIA OFICIAL',
        data: 'Padrão Oficial',
        type: 'uniform_doc'
      }
    ];

    function safeLoad(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function safeSave(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.warn('Storage quota exceeded:', e);
      }
    }

    let athletes = safeLoad('mm_master_athletes_v1', DEFAULT_ATHLETES);
    let payments = safeLoad('mm_master_payments_v1', DEFAULT_PAYMENTS);
    let sponsors = safeLoad('mm_master_sponsors_v1', DEFAULT_SPONSORS);
    let materials = safeLoad('mm_master_materials_v1', DEFAULT_MATERIALS);
    let disciplinaryLogs = safeLoad('mm_master_disciplinary_v1', []);
    let pixConfig = safeLoad('mm_master_pix_v1', {
      key: 'tesouraria@maracanaumastervolei.com.br',
      value: 'R$ 50,00',
      holder: 'Maracanaú Master Vôlei Masculino'
    });
    let integrationConfig = safeLoad('mm_master_int_v1', {
      whatsapp: '5585999990000',
      webhookUrl: ''
    });

    // Garante que a logo da Antero Consultoria sempre apareça nítida caso o cache antigo estivesse vazio
    sponsors = sponsors.map(s => (s.id === 'sp-master-1' && !s.logo) ? { ...s, logo: EXACT_ANTERO_LOGO } : s);

    function saveAll() {
      safeSave('mm_master_athletes_v1', athletes);
      safeSave('mm_master_payments_v1', payments);
      safeSave('mm_master_sponsors_v1', sponsors);
      safeSave('mm_master_materials_v1', materials);
      safeSave('mm_master_disciplinary_v1', disciplinaryLogs);
      safeSave('mm_master_pix_v1', pixConfig);
      safeSave('mm_master_int_v1', integrationConfig);
    }

    function applyIntegrationConfigUI() {
      const waEl = document.getElementById('cfgAdminWhatsapp');
      const whEl = document.getElementById('cfgWebhookUrl');
      if (waEl) waEl.value = integrationConfig.whatsapp || '';
      if (whEl) whEl.value = integrationConfig.webhookUrl || '';
    }

    function saveIntegrationConfig() {
      const rawWa = document.getElementById('cfgAdminWhatsapp').value.replace(/\D/g, '');
      const rawWh = document.getElementById('cfgWebhookUrl').value.trim();
      integrationConfig = {
        whatsapp: rawWa || '5585999990000',
        webhookUrl: rawWh
      };
      saveAll();
      const fb = document.getElementById('intSaveFeedback');
      fb.classList.remove('hidden');
      setTimeout(() => fb.classList.add('hidden'), 3000);
    }

    function copyAppsScriptCode() {
      const ta = document.getElementById('appsScriptSnippet');
      ta.select();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(ta.value).catch(() => document.execCommand('copy'));
      } else {
        document.execCommand('copy');
      }
      alert('Código Google Apps Script copiado!');
    }

    function sendToGoogleSheets(payload) {
      if (!integrationConfig.webhookUrl) return;
      try {
        fetch(integrationConfig.webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(err => console.warn('Webhook error:', err));
      } catch (e) {
        console.warn('Webhook exception:', e);
      }
    }

    function buildWhatsAppLink(messageText) {
      const phone = (integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '');
      return `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
    }

    function applyPixConfigUI() {
      document.getElementById('pixKeyField').value = pixConfig.key;
      document.getElementById('displayMonthlyFee').textContent = pixConfig.value;
      document.getElementById('payValor').value = pixConfig.value;
      document.getElementById('displayPixBeneficiary').textContent = pixConfig.holder;
      document.getElementById('cfgPixKey').value = pixConfig.key;
      document.getElementById('cfgPixValue').value = pixConfig.value;
      document.getElementById('cfgPixHolder').value = pixConfig.holder;
    }

    function copyPixKey() {
      const input = document.getElementById('pixKeyField');
      input.select();
      input.setSelectionRange(0, 99999);
      if (navigator.clipboard) {
        navigator.clipboard.writeText(input.value).catch(() => document.execCommand('copy'));
      } else {
        document.execCommand('copy');
      }
      const alertEl = document.getElementById('pixCopyAlert');
      alertEl.classList.remove('hidden');
      setTimeout(() => alertEl.classList.add('hidden'), 3000);
    }

    function savePixConfig() {
      pixConfig = {
        key: document.getElementById('cfgPixKey').value.trim() || pixConfig.key,
        value: document.getElementById('cfgPixValue').value.trim() || pixConfig.value,
        holder: document.getElementById('cfgPixHolder').value.trim() || pixConfig.holder
      };
      saveAll();
      applyPixConfigUI();
      alert('Dados de cobrança PIX atualizados no site!');
    }

    function maskCPF(input) {
      let v = input.value.replace(/\D/g, '');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      input.value = v;
    }

    function maskPhone(input) {
      let v = input.value.replace(/\D/g, '');
      v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
      v = v.replace(/(\d)(\d{4})$/, '$1-$2');
      input.value = v;
    }

    function renderSponsors() {
      const masterContainer = document.getElementById('masterSponsorsContainer');
      const grid = document.getElementById('sponsorsGrid');

      const masters = sponsors.filter(s => s.tier === 'PATROCINADOR MASTER' && !s.available);
      const others = sponsors.filter(s => s.tier !== 'PATROCINADOR MASTER' || s.available);

      masterContainer.innerHTML = masters.map(sp => `
        <div class="rounded-3xl bg-white border-2 border-cyanbrand-600/30 shadow-xl shadow-cyanbrand-600/10 p-6 sm:p-10 relative overflow-hidden">
          <div class="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-cyanbrand-500 to-sapphire-800"></div>
          <div class="grid lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-5 flex flex-col items-center justify-center bg-white rounded-2xl p-6 border border-slate-100 shadow-inner">
              <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[10px] font-extrabold uppercase tracking-widest mb-4">
                Patrocinador Master Oficial
              </span>
              ${sp.logo
                ? `<img src="${sp.logo}" alt="${sp.nome}" class="max-h-28 sm:max-h-32 w-auto object-contain" />`
                : `<div class="px-6 py-4 rounded-2xl bg-sapphire-50 border border-sapphire-100 font-display text-3xl font-extrabold uppercase text-sapphire-900 text-center">${sp.nome}</div>`
              }
            </div>
            <div class="lg:col-span-7 space-y-3 text-center lg:text-left">
              <div class="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-trophy-600">
                <span>Parceiro Oficial • Maracanaú Master Vôlei Masculino</span>
              </div>
              <h3 class="font-display text-3xl sm:text-4xl font-extrabold uppercase text-sapphire-950">
                ${sp.nome}
              </h3>
              <p class="text-sm sm:text-base text-ink-700 leading-relaxed">
                ${sp.descricao}
              </p>
              ${sp.tags ? `
                <div class="pt-2 flex flex-wrap justify-center lg:justify-start gap-2.5">
                  ${sp.tags.map(t => `<span class="px-3 py-1 rounded-lg bg-slate-100 text-ink-700 text-xs font-bold">${t}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('');

      grid.innerHTML = others.map(sp => {
        if (sp.available) {
          return `
            <div onclick="openSponsorModal()" class="cursor-pointer rounded-2xl p-6 border-2 border-dashed border-trophy-500/60 bg-white hover:bg-trophy-50 hover:border-trophy-500 transition flex flex-col items-center justify-center text-center min-h-[215px] shadow-sm">
              <div class="w-12 h-12 rounded-2xl bg-trophy-100 text-trophy-600 flex items-center justify-center mb-3">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
              </div>
              <span class="text-[10px] font-extrabold uppercase tracking-widest text-trophy-600">${sp.tier}</span>
              <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 mt-1">${sp.nome}</h3>
              <p class="text-xs text-ink-500 mt-1.5">${sp.descricao}</p>
            </div>
          `;
        }
        return `
          <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between text-center min-h-[215px]">
            <div>
              <span class="inline-block px-3 py-1 rounded-full bg-sapphire-100 text-sapphire-800 text-[10px] font-extrabold uppercase tracking-wider">
                ${sp.tier}
              </span>
              <div class="mt-4 mb-3 flex items-center justify-center h-20">
                ${sp.logo
                  ? `<img src="${sp.logo}" alt="${sp.nome}" class="max-h-20 max-w-full object-contain rounded-lg" />`
                  : `<div class="px-4 py-2.5 rounded-xl bg-sapphire-50 border border-sapphire-100 font-display text-2xl font-extrabold uppercase tracking-wide text-sapphire-900">${sp.nome}</div>`
                }
              </div>
            </div>
            <p class="text-xs text-ink-700 font-medium leading-relaxed border-t border-slate-100 pt-3">
              ${sp.descricao}
            </p>
          </div>
        `;
      }).join('');
    }

    // Cadastro de Atleta
    document.getElementById('athleteForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const feedback = document.getElementById('formFeedback');

      const novoAtleta = {
        id: Date.now(),
        nome: document.getElementById('nome').value.trim(),
        cpf: document.getElementById('cpf').value.trim(),
        categoria: document.getElementById('categoriaMaster').value,
        posicao: document.getElementById('posicao').value,
        telefone: document.getElementById('telefone').value.trim(),
        emergencia: document.getElementById('emergencia').value.trim(),
        saude: document.getElementById('saude').value.trim() || "Nenhuma",
        imagemAutorizada: document.getElementById('aceiteImagem').checked,
        status: "Pendente",
        protocolo: `MM-2026-${String(athletes.length + 1).padStart(3, '0')}`
      };

      athletes.unshift(novoAtleta);
      saveAll();
      renderAdminAthletes();

      sendToGoogleSheets({
        tipo: 'Atletas_Master',
        dataHora: new Date().toLocaleString('pt-BR'),
        protocolo: novoAtleta.protocolo,
        nome: novoAtleta.nome,
        cpf: novoAtleta.cpf,
        categoria: novoAtleta.categoria,
        posicao: novoAtleta.posicao,
        whatsapp: novoAtleta.telefone,
        emergencia: novoAtleta.emergencia,
        saude: novoAtleta.saude
      });

      const waMsg = `*NOVO CADASTRO - MARACANAÚ MASTER VÔLEI*%0A` +
        `• *Protocolo:* ${novoAtleta.protocolo}%0A` +
        `• *Atleta:* ${novoAtleta.nome}%0A` +
        `• *Categoria:* ${novoAtleta.categoria}%0A` +
        `• *Posição:* ${novoAtleta.posicao}%0A` +
        `• *WhatsApp:* ${novoAtleta.telefone}%0A` +
        `• *Emergência:* ${novoAtleta.emergencia}%0A` +
        `• *Código de Ética & LGPD:* Aceitos`;
      const waHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waMsg}`;

      feedback.className = "p-5 rounded-xl text-sm bg-emerald-50 text-emerald-900 border border-emerald-300 space-y-3";
      feedback.innerHTML = `
        <div>
          <p class="font-extrabold text-base">Cadastro Registrado com Sucesso!</p>
          <p class="mt-1">Protocolo LGPD &amp; Adesão: <strong class="font-mono bg-emerald-200 px-2 py-0.5 rounded">${novoAtleta.protocolo}</strong></p>
          <p class="mt-1 text-xs">Sua ficha foi salva (${novoAtleta.categoria} • ${novoAtleta.posicao}). Clique abaixo para enviar sua confirmação diretamente no WhatsApp da Diretoria:</p>
        </div>
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">
          <span>Enviar Ficha no WhatsApp da Diretoria</span>
        </a>
      `;
      feedback.classList.remove('hidden');
      this.reset();
    });

    // Envio de Comprovante de Taxa Associativa Mensal
    document.getElementById('paymentForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const fb = document.getElementById('paymentFeedback');
      const fileInput = document.getElementById('payReceipt');
      const file = fileInput.files && fileInput.files[0];

      const registrarPagamento = (fileData = null, fileName = 'Comprovante_Anexado') => {
        const novoPagamento = {
          id: Date.now(),
          atleta: document.getElementById('payAtleta').value.trim(),
          mes: document.getElementById('payMes').value,
          valor: document.getElementById('payValor').value.trim(),
          comprovanteNome: fileName,
          comprovanteData: fileData,
          status: 'Em Análise',
          dataEnvio: new Date().toLocaleDateString('pt-BR')
        };

        payments.unshift(novoPagamento);
        saveAll();
        renderAdminPayments();

        sendToGoogleSheets({
          tipo: 'Mensalidades_PIX',
          dataHora: new Date().toLocaleString('pt-BR'),
          atleta: novoPagamento.atleta,
          mesReferencia: novoPagamento.mes,
          valorPago: novoPagamento.valor,
          arquivoComprovante: novoPagamento.comprovanteNome
        });

        const waPayMsg = `*COMPROVANTE TAXA ASSOCIATIVA - MARACANAÚ MASTER*%0A` +
          `• *Atleta:* ${novoPagamento.atleta}%0A` +
          `• *Mês:* ${novoPagamento.mes}%0A` +
          `• *Valor:* ${novoPagamento.valor}%0A` +
          `• *Arquivo:* ${novoPagamento.comprovanteNome}%0A` +
          `_(Estou enviando a imagem/PDF do comprovante PIX em anexo logo abaixo)_`;
        const waPayHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waPayMsg}`;

        fb.className = "p-4 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300 space-y-2.5";
        fb.innerHTML = `
          <p>Comprovante registrado para <strong>${novoPagamento.atleta}</strong> (${novoPagamento.mes} — ${novoPagamento.valor}). Clique abaixo para encaminhar o comprovante no WhatsApp da Tesouraria:</p>
          <a href="${waPayHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">
            <span>Enviar Comprovante no WhatsApp</span>
          </a>
        `;
        fb.classList.remove('hidden');
        document.getElementById('payAtleta').value = '';
        fileInput.value = '';
      };

      if (file) {
        const reader = new FileReader();
        reader.onload = evt => registrarPagamento(evt.target.result, file.name);
        reader.readAsDataURL(file);
      } else {
        registrarPagamento();
      }
    });

    document.getElementById('sponsorInterestForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const empresa = document.getElementById('spEmpresa').value.trim();
      const contato = document.getElementById('spContato').value.trim();
      const cota = document.getElementById('spCota').value;

      sendToGoogleSheets({
        tipo: 'Propostas_Patrocinio',
        dataHora: new Date().toLocaleString('pt-BR'),
        empresa,
        contato,
        cota
      });

      const waSpMsg = `*INTERESSE EM PATROCÍNIO - MARACANAÚ MASTER VÔLEI*%0A` +
        `• *Empresa:* ${empresa}%0A` +
        `• *Contato:* ${contato}%0A` +
        `• *Cota:* ${cota}`;
      const waSpHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waSpMsg}`;

      const fb = document.getElementById('sponsorFeedback');
      fb.innerHTML = `Proposta registrada! <a href="${waSpHref}" target="_blank" rel="noopener noreferrer" class="underline font-extrabold text-sapphire-900 ml-1">Clique aqui para falar agora no WhatsApp da Diretoria &rarr;</a>`;
      fb.classList.remove('hidden');
    });

    function renderMaterials() {
      const grid = document.getElementById('materialsGrid');
      grid.innerHTML = materials.map(mat => `
        <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between group">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[11px] font-extrabold uppercase tracking-wider">
                ${mat.categoria}
              </span>
              <span class="text-[11px] font-extrabold text-trophy-600">${mat.formato}</span>
            </div>
            <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 group-hover:text-cyanbrand-600 transition">
              ${mat.titulo}
            </h3>
            <p class="text-sm text-ink-700 mt-2.5 leading-relaxed">
              ${mat.descricao}
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs font-semibold text-ink-500">${mat.data}</span>
            <button type="button" onclick="handleMaterialDownload('${mat.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sapphire-800 hover:bg-cyanbrand-600 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer">
              <svg class="w-4 h-4 text-trophy-400" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              <span>Baixar</span>
            </button>
          </div>
        </div>
      `).join('');
    }

    function handleMaterialDownload(id) {
      const item = materials.find(m => m.id === id);
      if (!item) return;

      if (item.type === 'word_term') {
        downloadWordTerm();
      } else if (item.fileData) {
        const a = document.createElement('a');
        a.href = item.fileData;
        a.download = item.fileName || `${item.titulo}.pdf`;
        a.click();
      } else {
        const content = `MARACANAÚ MASTER VÔLEI MASCULINO\n========================================\nDOCUMENTO: ${item.titulo}\nCATEGORIA: ${item.categoria}\n\n${item.descricao}\n\nDocumento institucional emitido pela Diretoria - Maracanaú/CE.`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${item.titulo.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
        a.click();
      }
    }

    function downloadWordTerm() {
      const wordHtml = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>Código de Ética e Termo LGPD - Maracanaú Master</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #1f2937; line-height: 1.4; }
          .header-tbl { width: 100%; border-bottom: 3px solid #EAB308; margin-bottom: 16px; padding-bottom: 8px; }
          .title-banner { background-color: #0B4A99; color: #FFFFFF; text-align: center; padding: 12px; font-weight: bold; font-size: 14pt; }
          h2 { color: #0B4A99; border-bottom: 2px solid #EAB308; padding-bottom: 3px; font-size: 12pt; margin-top: 16px; }
          table.pen { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10pt; }
          table.pen th { background-color: #062B5B; color: #FFFFFF; padding: 8px; border: 1px solid #cbd5e1; }
          table.pen td { padding: 8px; border: 1px solid #cbd5e1; }
          table.ficha { width: 100%; border-collapse: collapse; margin-top: 10px; }
          table.ficha td { border: 1px solid #94a3b8; padding: 8px; }
        </style>
        </head>
        <body>
          <table class="header-tbl">
            <tr>
              <td width="90"><img src="${EXACT_TEAM_LOGO}" width="78" height="78" /></td>
              <td>
                <div style="font-size:15pt; font-weight:bold; color:#0B4A99;">MARACANAÚ MASTER VÔLEI MASCULINO</div>
                <div style="font-size:10pt; font-weight:bold; color:#C68A00;">CATEGORIAS MASTER 40+, 45+ E 50+ • MARACANAÚ – CEARÁ</div>
                <div style="font-size:9pt; color:#64748b;">Código de Ética, Conduta Disciplinar e Termo Individual LGPD</div>
              </td>
            </tr>
          </table>
          <div class="title-banner">CÓDIGO DE ÉTICA E CONDUTA DISCIPLINAR</div>
          <h2>CAPÍTULO I – DA IDENTIDADE E ABRANGÊNCIA</h2>
          <p><strong>Cláusula 1ª:</strong> Fundada em 09/12/2026, a equipe MARACANAÚ MASTER VÔLEI MASCULINO congrega atletas das categorias 40+, 45+ e 50+, pautada pela camaradagem, longevidade esportiva, disciplina e respeito mútuo.</p>
          <p><strong>Cláusula 2ª:</strong> Aplica-se a todos os atletas, comissão técnica, diretores e convidados em treinos, rachas, campeonatos e grupos oficiais de WhatsApp.</p>
          <h2>CAPÍTULO II – DEVERES, PONTUALIDADE E TAXA ASSOCIATIVA</h2>
          <p><strong>Cláusula 4ª:</strong> É obrigatório comparecer com antecedência mínima de 15 (quinze) minutos para aquecimento e manter em dia a taxa associativa mensal e rateios de quadra.</p>
          <h2>CAPÍTULO III – PROTEÇÃO DE DADOS (LGPD – LEI Nº 13.709/2018)</h2>
          <p><strong>Cláusula 6ª:</strong> Os dados pessoais coletados destinam-se exclusivamente à inscrição em torneios, controle de frequência, seguros e emergências médicas, sendo proibido o compartilhamento com terceiros.</p>
          <h2>CAPÍTULO IV – PENALIDADES DISCIPLINARES</h2>
          <table class="pen">
            <tr><th>Grau</th><th>Condutas Tipificadas</th><th>Penalidade Aplicável</th></tr>
            <tr><td><strong>LEVE</strong></td><td>Atrasos recorrentes; desistência sem aviso; uniforme incompleto.</td><td>Advertência formal e perda de prioridade na rotação do dia.</td></tr>
            <tr><td><strong>MÉDIA</strong></td><td>Reincidência; discussões acaloradas; inadimplência &gt; 15 dias.</td><td>Suspensão de 1 a 4 semanas sem isenção financeira.</td></tr>
            <tr><td><strong>GRAVE</strong></td><td>Ofensas morais; uso de álcool; vazamento de dados (LGPD).</td><td>Suspensão de 30 a 90 dias ou Desligamento Sumário.</td></tr>
            <tr><td><strong>GRAVÍSSIMA</strong></td><td>Agressão física; preconceito; fraude de categoria etária; dano material.</td><td>Expulsão Definitiva e medidas cíveis/criminais.</td></tr>
          </table>
          <br clear="all" style="page-break-before:always" />
          <h2>TERMO INDIVIDUAL DE CIÊNCIA, ADESÃO E CONSENTIMENTO (LGPD)</h2>
          <table class="ficha">
            <tr><td colspan="2"><strong>Nome Completo:</strong> [Digite aqui]</td></tr>
            <tr><td><strong>CPF:</strong> [000.000.000-00]</td><td><strong>Categoria Master (40+ / 45+ / 50+):</strong> [Especificar]</td></tr>
            <tr><td><strong>WhatsApp:</strong> [(85) 90000-0000]</td><td><strong>Posição:</strong> [Especificar]</td></tr>
            <tr><td colspan="2"><strong>Contato de Emergência e Restrições Médicas:</strong> [Preencher]</td></tr>
          </table>
          <p>Declaro que li, compreendi e aceito integralmente o Código de Ética e Conduta Disciplinar da Equipe Maracanaú Master Vôlei Masculino, autorizando o tratamento dos meus dados pessoais nos termos da Lei nº 13.709/2018.</p>
          <p>[  ] AUTORIZO  |  [  ] NÃO AUTORIZO o uso gratuito da minha imagem em fotos e vídeos oficiais da equipe.</p>
          <p align="right">Maracanaú/CE, ____ de ______________ de 202__.</p>
          <br/><br/>
          <p align="center">______________________________________________________<br/><strong>Assinatura do Atleta</strong></p>
        </body></html>
      `;
      const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Codigo_Etica_e_Termo_LGPD_Maracanau_Master.doc';
      a.click();
    }

    // Modais
    function openSponsorModal() { document.getElementById('sponsorModal').classList.remove('hidden'); }
    function closeSponsorModal() { document.getElementById('sponsorModal').classList.add('hidden'); }
    function openEthicsModal() { document.getElementById('ethicsModal').classList.remove('hidden'); }
    function closeEthicsModal() { document.getElementById('ethicsModal').classList.add('hidden'); }

    function openAdminModal(initialTab = 'atletas') {
      document.getElementById('adminModal').classList.remove('hidden');
      renderAdminAthletes();
      renderAdminPayments();
      renderAdminSponsors();
      renderAdminMaterials();
      renderDisciplinaryList();
      if (isAdminAuthenticated) {
        switchAdminTab(initialTab);
      } else {
        window._desiredAdminTab = initialTab;
      }
    }
    function closeAdminModal() { document.getElementById('adminModal').classList.add('hidden'); }

    function authenticateAdmin() {
      const pass = document.getElementById('adminPassInput').value.trim().toLowerCase();
      if (pass === 'master' || pass === 'master35') {
        isAdminAuthenticated = true;
        document.getElementById('adminLoginView').classList.add('hidden');
        document.getElementById('adminDashboardView').classList.remove('hidden');
        document.getElementById('adminLoginError').classList.add('hidden');
        if (window._desiredAdminTab) {
          switchAdminTab(window._desiredAdminTab);
        }
      } else {
        document.getElementById('adminLoginError').classList.remove('hidden');
      }
    }

    function switchAdminTab(tabName) {
      ['atletas', 'tesouraria', 'patrocinadores', 'arquivos', 'disciplinar', 'integracoes'].forEach(t => {
        const tabEl = document.getElementById(`adminTab-${t}`);
        const btnEl = document.getElementById(`tabBtn-${t}`);
        if (tabEl) tabEl.classList.add('hidden');
        if (btnEl) btnEl.className = "px-4 py-2 rounded-xl bg-white border border-slate-200 text-ink-700 hover:text-cyanbrand-600 text-xs font-extrabold uppercase cursor-pointer";
      });
      const activeTab = document.getElementById(`adminTab-${tabName}`);
      const activeBtn = document.getElementById(`tabBtn-${tabName}`);
      if (activeTab) activeTab.classList.remove('hidden');
      if (activeBtn) activeBtn.className = "px-4 py-2 rounded-xl bg-sapphire-800 text-white text-xs font-extrabold uppercase shadow-sm cursor-pointer";
    }

    function renderAdminAthletes() {
      document.getElementById('countAtletas').textContent = athletes.length;
      const tbody = document.getElementById('adminAthletesTable');
      tbody.innerHTML = athletes.map(a => `
        <tr class="hover:bg-slate-50">
          <td class="p-3">
            <div class="font-bold text-sapphire-950">${a.nome}</div>
            <div class="text-[11px] text-ink-500">${a.protocolo} • CPF: ${a.cpf}</div>
          </td>
          <td class="p-3">
            <span class="font-extrabold text-cyanbrand-600">${a.categoria || 'Master'}</span><br/>
            <span class="text-ink-700">${a.posicao}</span>
          </td>
          <td class="p-3 text-ink-700 font-medium">${a.telefone}</td>
          <td class="p-3">
            <div class="text-ink-700">${a.emergencia}</div>
            <div class="text-[11px] text-amber-700 font-semibold">Saúde: ${a.saude}</div>
          </td>
          <td class="p-3">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${a.status === 'Aprovado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${a.status}
            </span>
          </td>
          <td class="p-3 text-right space-x-1">
            ${a.status !== 'Aprovado' ? `<button type="button" onclick="approveAthlete(${a.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Homologar</button>` : ''}
            <button type="button" onclick="removeAthlete(${a.id})" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Excluir</button>
          </td>
        </tr>
      `).join('');
    }

    function approveAthlete(id) {
      athletes = athletes.map(a => a.id === id ? { ...a, status: 'Aprovado' } : a);
      saveAll();
      renderAdminAthletes();
    }

    function removeAthlete(id) {
      athletes = athletes.filter(a => a.id !== id);
      saveAll();
      renderAdminAthletes();
    }

    function renderAdminPayments() {
      document.getElementById('countPagamentos').textContent = payments.length;
      const tbody = document.getElementById('adminPaymentsTable');
      tbody.innerHTML = payments.map(p => `
        <tr class="hover:bg-slate-50">
          <td class="p-3">
            <div class="font-bold text-sapphire-950">${p.atleta}</div>
            <div class="text-[11px] text-ink-500">Enviado em ${p.dataEnvio}</div>
          </td>
          <td class="p-3">
            <span class="font-extrabold text-sapphire-800">${p.mes}</span><br/>
            <span class="text-emerald-700 font-bold">${p.valor}</span>
          </td>
          <td class="p-3">
            ${p.comprovanteData
              ? `<a href="${p.comprovanteData}" download="${p.comprovanteNome}" class="text-cyanbrand-600 underline font-bold">${p.comprovanteNome}</a>`
              : `<span class="text-ink-500">${p.comprovanteNome}</span>`
            }
          </td>
          <td class="p-3">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${p.status === 'Confirmado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${p.status}
            </span>
          </td>
          <td class="p-3 text-right space-x-1">
            ${p.status !== 'Confirmado' ? `<button type="button" onclick="confirmPayment(${p.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Dar Baixa</button>` : ''}
            <button type="button" onclick="removePayment(${p.id})" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Excluir</button>
          </td>
        </tr>
      `).join('');
    }

    function confirmPayment(id) {
      payments = payments.map(p => p.id === id ? { ...p, status: 'Confirmado' } : p);
      saveAll();
      renderAdminPayments();
    }

    function removePayment(id) {
      payments = payments.filter(p => p.id !== id);
      saveAll();
      renderAdminPayments();
    }

    function previewSponsorLogo(input) {
      const box = document.getElementById('spLogoPreviewBox');
      const img = document.getElementById('spLogoPreviewImg');
      if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
          pendingSponsorLogoData = e.target.result;
          img.src = pendingSponsorLogoData;
          box.classList.remove('hidden');
        };
        reader.readAsDataURL(input.files[0]);
      }
    }

    function editSponsor(id) {
      const sp = sponsors.find(s => s.id === id);
      if (!sp) return;
      document.getElementById('editSpId').value = sp.id;
      document.getElementById('newSpName').value = sp.nome;
      document.getElementById('newSpTier').value = sp.tier === 'SEJA PARCEIRO' ? 'PATROCINADOR OURO' : sp.tier;
      document.getElementById('newSpDesc').value = sp.descricao;
      document.getElementById('spFormTitle').textContent = "Editar Empresa / Trocar Logo";
      document.getElementById('saveSpBtn').textContent = "Atualizar Empresa e Logo";
      document.getElementById('cancelEditSpBtn').classList.remove('hidden');

      pendingSponsorLogoData = sp.logo || null;
      const box = document.getElementById('spLogoPreviewBox');
      const img = document.getElementById('spLogoPreviewImg');
      if (sp.logo) {
        img.src = sp.logo;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function resetSponsorForm() {
      document.getElementById('editSpId').value = '';
      document.getElementById('newSpName').value = '';
      document.getElementById('newSpTier').value = 'PATROCINADOR MASTER';
      document.getElementById('newSpDesc').value = '';
      document.getElementById('newSpLogo').value = '';
      document.getElementById('spFormTitle').textContent = "Cadastrar Empresa & Logo";
      document.getElementById('saveSpBtn').textContent = "Salvar Patrocinador no Site";
      document.getElementById('cancelEditSpBtn').classList.add('hidden');
      document.getElementById('spLogoPreviewBox').classList.add('hidden');
      pendingSponsorLogoData = null;
    }

    function saveSponsorEntry() {
      const editId = document.getElementById('editSpId').value;
      const nome = document.getElementById('newSpName').value.trim();
      const tier = document.getElementById('newSpTier').value;
      const descricao = document.getElementById('newSpDesc').value.trim();

      if (!nome || !descricao) {
        alert('Informe o nome e a descrição da empresa.');
        return;
      }

      if (editId) {
        sponsors = sponsors.map(s => s.id === editId ? {
          ...s,
          nome,
          tier,
          descricao,
          logo: pendingSponsorLogoData,
          available: false
        } : s);
      } else {
        sponsors.unshift({
          id: 'sp-' + Date.now(),
          nome,
          tier,
          descricao,
          logo: pendingSponsorLogoData,
          available: false
        });
      }

      saveAll();
      renderSponsors();
      renderAdminSponsors();
      resetSponsorForm();
    }

    function renderAdminSponsors() {
      const list = document.getElementById('adminSponsorsList');
      list.innerHTML = sponsors.map(s => `
        <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-16 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
              ${s.logo
                ? `<img src="${s.logo}" alt="${s.nome}" class="max-h-full max-w-full object-contain" />`
                : `<span class="text-[9px] font-bold text-slate-400 uppercase text-center leading-tight">Sem Logo</span>`
              }
            </div>
            <div class="min-w-0">
              <span class="text-[10px] font-extrabold uppercase text-trophy-600">${s.tier}</span>
              <p class="font-bold text-sm text-sapphire-950 truncate">${s.nome}</p>
              <p class="text-xs text-ink-500 truncate">${s.descricao}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="editSponsor('${s.id}')" class="px-3 py-1.5 rounded-lg bg-sapphire-800 hover:bg-cyanbrand-600 text-white text-xs font-bold transition cursor-pointer">
              Trocar Logo / Editar
            </button>
            <button type="button" onclick="deleteSponsor('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer">
              Excluir
            </button>
          </div>
        </div>
      `).join('');
    }

    function deleteSponsor(id) {
      sponsors = sponsors.filter(s => s.id !== id);
      saveAll();
      renderSponsors();
      renderAdminSponsors();
    }

    function renderAdminMaterials() {
      const list = document.getElementById('adminMaterialsList');
      list.innerHTML = materials.map(m => `
        <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${m.categoria}</span>
            <p class="font-bold text-sm text-sapphire-950">${m.titulo}</p>
          </div>
          <button type="button" onclick="deleteMaterial('${m.id}')" class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">
            Remover
          </button>
        </div>
      `).join('');
    }

    function publishNewMaterial() {
      const titulo = document.getElementById('newMatTitle').value.trim();
      const categoria = document.getElementById('newMatCat').value;
      const descricao = document.getElementById('newMatDesc').value.trim();
      const fileInput = document.getElementById('newMatFile');

      if (!titulo || !descricao) {
        alert('Preencha o título e a descrição do documento.');
        return;
      }

      const addMat = (fileData = null, fileName = null, ext = 'ARQUIVO') => {
        materials.unshift({
          id: 'mat-' + Date.now(),
          titulo,
          categoria,
          descricao,
          formato: ext.toUpperCase(),
          data: 'Publicado Hoje',
          fileData,
          fileName
        });
        saveAll();
        renderMaterials();
        renderAdminMaterials();
        document.getElementById('newMatTitle').value = '';
        document.getElementById('newMatDesc').value = '';
        fileInput.value = '';
      };

      if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const ext = file.name.split('.').pop();
        const reader = new FileReader();
        reader.onload = function(evt) {
          addMat(evt.target.result, file.name, ext);
        };
        reader.readAsDataURL(file);
      } else {
        addMat(null, null, 'COMUNICADO');
      }
    }

    function deleteMaterial(id) {
      materials = materials.filter(m => m.id !== id);
      saveAll();
      renderMaterials();
      renderAdminMaterials();
    }

    function addDisciplinaryLog() {
      const atleta = document.getElementById('discAtleta').value.trim();
      const grau = document.getElementById('discGrau').value;
      const motivo = document.getElementById('discMotivo').value.trim();
      if (!atleta || !motivo) return;

      disciplinaryLogs.unshift({
        id: Date.now(),
        atleta,
        grau,
        motivo,
        data: new Date().toLocaleDateString('pt-BR')
      });
      saveAll();
      renderDisciplinaryList();
      document.getElementById('discAtleta').value = '';
      document.getElementById('discMotivo').value = '';
    }

    function renderDisciplinaryList() {
      const container = document.getElementById('disciplinaryList');
      if (disciplinaryLogs.length === 0) {
        container.innerHTML = `<p class="text-xs text-ink-500">Nenhuma ocorrência disciplinar registrada até o momento.</p>`;
        return;
      }
      container.innerHTML = disciplinaryLogs.map(log => `
        <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between text-xs">
          <div>
            <span class="font-extrabold text-red-600 uppercase">[${log.grau}]</span>
            <strong class="text-sapphire-950 ml-1">${log.atleta}</strong> — <span class="text-ink-700">${log.motivo}</span>
          </div>
          <span class="text-ink-500 font-semibold">${log.data}</span>
        </div>
      `).join('');
    }

    function exportAthletesCSV() {
      const headers = ['Protocolo', 'Nome', 'CPF', 'Categoria', 'Posicao', 'WhatsApp', 'Emergencia', 'Saude', 'Status'];
      const rows = athletes.map(a => [a.protocolo, a.nome, a.cpf, a.categoria, a.posicao, a.telefone, a.emergencia, a.saude, a.status]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(";")).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "Elenco_Maracanau_Master.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Inicialização segura após DOM pronto
    document.addEventListener('DOMContentLoaded', () => {
      applyPixConfigUI();
      applyIntegrationConfigUI();
      selectBenefit('saude');
      renderSponsors();
      renderMaterials();
    });
