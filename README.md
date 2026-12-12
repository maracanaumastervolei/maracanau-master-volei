# Portal Maracanaú Master Vôlei

Site do time, sincronizado com Google Planilhas e Google Drive por meio de um Web App do Google Apps Script. A planilha é o único banco de dados: o navegador guarda apenas o token de sessão do painel administrativo (sessionStorage), que expira em 6 horas.

## Estrutura

```
index.html                 página pública e painel administrativo
css/app.css                estilos próprios (o layout usa Tailwind via CDN)
js/tailwind.config.js      cores e fontes do Tailwind
js/core/                   configuração, utilitários, mídia do Drive, cliente da API e estado
js/ui/                     feedback, carrossel, área pública, contato e formulários públicos
js/admin/                  sessão, cadastros, conteúdo e acessos do painel
js/app.js                  inicialização
assets/img/                logomarcas
apps-script/Code.gs        back-end para colar no editor do Apps Script
docs/                      documentos institucionais (.docx) publicados em "Materiais"
```

Os nomes dos campos de dados (`titulo`, `dataHora`, `valorNum` etc.) continuam em português porque correspondem às colunas já existentes na planilha.

## Publicação do back-end

1. Abra o projeto do Apps Script vinculado à planilha e substitua todo o conteúdo do arquivo de código pelo de `apps-script/Code.gs`. Salve.
2. Clique em **Implantar → Gerenciar implantações**, edite a implantação atual (ícone de lápis), escolha **Nova versão**, mantenha **Executar como: Eu** e **Quem pode acessar: Qualquer pessoa** e clique em **Implantar**. O endereço `/exec` continua o mesmo, e `js/core/config.js` já aponta para ele.
3. Autorize o acesso à planilha e ao Drive quando o Google pedir.
4. No editor, execute uma vez, pelo menu de funções:
   - `migrateDriveLinks`: converte links antigos de imagens e documentos para o formato estável e compartilha os arquivos por link.
   - `hashLegacyPasswords`: criptografa as senhas da aba Diretoria_Acessos que ainda estão em texto puro.
   - `seedInstitutionalContent` (opcional): cadastra o patrocinador master, as cotas "Seja parceiro" e os materiais institucionais, se ainda não existirem.
   - `createInitialAdmin` (apenas se não houver nenhum acesso cadastrado): antes, crie em **Configurações do projeto → Propriedades do script** a propriedade `INITIAL_ADMIN_PASSWORD` com a senha desejada. A função cria o login `adm.site` e apaga a propriedade.

## Publicação do front-end

Envie para a hospedagem todos os arquivos desta pasta (exceto `apps-script/`), mantendo a estrutura de pastas. A pasta `docs/` com os arquivos .docx deve continuar no repositório.

## Observações

- `SHARE_RECEIPTS_BY_LINK` (no início do `Code.gs`) controla se os comprovantes financeiros ficam acessíveis por link. Com `true`, quem tiver o link consegue abrir o comprovante; com `false`, só contas com acesso à pasta do Drive conseguem.
- Uploads aceitam até 10 MB por arquivo. Fotos são comprimidas no navegador antes do envio.
- Senhas antigas em texto puro funcionam uma vez e são criptografadas nesse login.
