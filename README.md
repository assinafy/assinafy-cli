# @assinafy/cli

_Português · [Read in English](README.en.md)_

CLI e SDK TypeScript para a [API Assinafy](https://api.assinafy.com.br/v1/docs): documentos, signatários, assinaturas, templates, contratos, equipes, envelopes, assinatura incorporada, OAuth, envios agendados e webhooks. A referência HTTP inclui as 175 operações de produção publicadas.

## Instalação

Use Node.js 26 LTS. O pacote mantém compatibilidade com Node `>=22.12.0` e funciona em Linux, macOS e Windows.

```bash
npm install -g @assinafy/cli
assinafy --help
```

Para usar o SDK: `npm install @assinafy/cli` e importe de `@assinafy/cli/api`. Os endereços `example.com` e identificadores abaixo são sintéticos.

## Autenticação e configuração

Integrações próprias podem usar `X-Api-Key`; aplicativos de marketplace usam OAuth 2.0 com PKCE e `Authorization: Bearer`. Operações do signatário recebem o código privado em `signer-access-code` e nunca reutilizam a credencial do proprietário.

```bash
# Chave de API: prompt protegido e perfil local
assinafy login
assinafy whoami

# OAuth: aplicação pública oficial, PKCE S256 e callback automático
umask 077
assinafy oauth connect --json > tokens.json
export ASSINAFY_TOKEN="$(jq -er '.access_token' tokens.json)"
unset ASSINAFY_API_KEY
export ASSINAFY_ACCOUNT_ID="$(assinafy workspaces list --json | jq -er '.data[0].id')"
```

`oauth connect` solicita `account:read documents:read documents:write templates:read templates:write webhooks:write offline_access`. Não usa segredo de cliente, não salva tokens no perfil e não renova automaticamente. Serialize cada refresh, salve o novo refresh token atomicamente e nunca repita um refresh depois de uma falha ambígua. Aplicações próprias podem substituir o client ID, callback e escopos. Veja o [guia OAuth](docs/oauth-guide.md).

A precedência da CLI é flag → ambiente → perfil → padrão. As credenciais são escolhidas juntas no primeiro nível preenchido; a chave de API vence o token quando ambos são informados no mesmo nível.

| Valor        | Variável              |
| ------------ | --------------------- |
| Chave de API | `ASSINAFY_API_KEY`    |
| Bearer token | `ASSINAFY_TOKEN`      |
| Workspace    | `ASSINAFY_ACCOUNT_ID` |
| URL base     | `ASSINAFY_BASE_URL`   |
| Perfil       | `ASSINAFY_PROFILE`    |

Produção usa `https://api.assinafy.com.br/v1`; sandbox usa `https://sandbox.assinafy.com.br/v1` e credenciais próprias. HTTPS/TLS 1.2+ é obrigatório. Consulte [.env.example](.env.example) para as demais variáveis seguras.

## Fluxo completo de um documento

### 1. Criar ou localizar o signatário

```bash
SIGNER_ID=$(assinafy signers create \
  --name 'Ana Lima' --email ana@example.com --json | jq -er '.id')
```

Nome é obrigatório. E-mail e WhatsApp dependem do método escolhido. A criação reutiliza uma correspondência exata de e-mail; atualize `government_id` explicitamente antes de usar certificado ou biometria.

### 2. Enviar e aguardar o PDF

```bash
DOCUMENT_ID=$(assinafy documents upload contrato.pdf \
  --name 'Contrato de serviços' --metadata '{"external_id":"order-example"}' \
  --json | jq -er '.id')
assinafy documents wait "$DOCUMENT_ID" --json
```

O arquivo deve ser não vazio e ter no máximo 25 MiB. A API converte DOC, DOCX e ODT em PDF. Persista o ID antes de aguardar. `wait` confirma o processamento inicial, não a conclusão das assinaturas.

### 3. Estimar e solicitar assinaturas

```bash
assinafy assignments estimate-cost "$DOCUMENT_ID" --signer-ids "$SIGNER_ID" --json
assinafy assignments create "$DOCUMENT_ID" \
  --signer-ids "$SIGNER_ID" --message 'Revise e assine' \
  --reminder weekly --max-total-credits 0 --json
```

Leia custo, saldo e bloqueios antes da escrita. A operação pode consumir créditos e enviar convites. Com `notification_methods: []`, a API deduz o canal pelo método de verificação e usa Email por padrão. A lista vazia também envia convite.

| Verificação                | Notificação válida    | Requisitos adicionais                                         |
| -------------------------- | --------------------- | ------------------------------------------------------------- |
| `Email`                    | `Email`               | E-mail do signatário                                          |
| `Whatsapp`                 | `Whatsapp`            | Telefone e créditos                                           |
| `IdDocumentFaceMatchBasic` | `Email` ou `Whatsapp` | CPF, recurso biométrico, consentimento e créditos             |
| `DigitalCertificate`       | `Email` ou `Whatsapp` | CPF/CNPJ correspondente, recurso, créditos e passo individual |

Passos explícitos são contíguos a partir de 1. Um signatário com certificado fica sozinho no passo. Assignments `collect` usam as páginas e entradas reais. Sem lista explícita, a CLI identifica os signatários pelos campos de `--entries`. O modo `virtual` assina com `entries: []`. Os formatos completos estão em [assignments](docs/assignments.md).

Se a resposta de `assignments create` se perder, repita o comando com a mesma `--idempotency-key` para recuperar a solicitação original sem novo envio ou cobrança. A opção também existe em `documents upload`, `documents create-from-template` e nos comandos `create` de envelopes, signatários, tags, equipes, campos e workspaces. Em planos pagos, `--hide-signers` oculta os signatários uns dos outros e `--hide-signer-count` oculta também a quantidade. Para exigir a imagem da assinatura, use `--require-signature-image`. Para exigir a rolagem até o fim, use `--require-scroll-to-end` em `assignments create` ou `send`. Para uma pessoa assinar em duas qualidades, informe o mesmo ID duas vezes em `--signers` com valores distintos de `sign_as` e os mesmos métodos e passo. Em `collect`, indique também `sign_as` em cada campo dessa pessoa.

Em planos pagos, use `--approvers '[{"id":"example_revisor","verification_method":"Email"}]'` e, se quiser permitir uma transferência, `--allow-handoff`. Use as mesmas opções em `assignments estimate-cost` e `assignments create`. Todos os revisores precisam aprovar antes do primeiro passo. Cada revisor deve ser um contato distinto dos signatários.

O remetente original pode consultar `assignments preview-replacement <documentId> <signerId>` e trocar um signatário pendente com `assignments replace-signer`. Confira a ordem dos documentos, os canais e o custo antes de confirmar. Veja [payloads e exemplos](docs/sdk-reference.md#approvals-and-recipient-changes).

O atalho abaixo combina criação/reutilização do signatário, upload, espera e assignment virtual:

```bash
assinafy send contrato.pdf --signer 'Ana Lima <ana@example.com>' --json
```

Se uma etapa posterior falhar, preserve `documentId` e `signerIds`, consulte o estado remoto e retome somente o que falta. IDs de signatários podem ter sido reutilizados; não os exclua automaticamente. Escritas e trocas OAuth não são repetidas pelo SDK.

### 4. Fluxo da pessoa signatária

Defina `ASSINAFY_SIGNER_ACCESS_CODE` de forma privada, apresente documento, dados e termos, e então execute as ações autorizadas:

```bash
assinafy signer self --json
assinafy signer verify-code --json
assinafy signer workflow --json
```

Se o papel for `approver`, revise o documento e use `signer approve` ou `signer decline` com o motivo. A aprovação dispensa assinatura. Para o papel `signer`, um `handoff` disponível permite transferir os documentos pendentes com `signer handoff`. A transferência invalida os links antigos e exige nova verificação pelo destinatário.

Para assinar pessoalmente, confirme os termos e os dados antes de enviar a assinatura.

```bash
assinafy signer accept-terms --json
assinafy signer confirm-data "$DOCUMENT_ID" --email ana@example.com
assinafy signer upload-signature --file assinatura.png
ASSIGNMENT_ID=$(assinafy signer assignment --document-id "$DOCUMENT_ID" --json | jq -er '.assignment.id')
assinafy signer sign "$DOCUMENT_ID" "$ASSIGNMENT_ID" --entries '[]' --json
```

Consulte `signer assignment --expand require_scroll_to_end`. Se a solicitação exigir rolagem, use `--scrolled-to-end` ao assinar somente depois que a pessoa percorrer o documento inteiro. Essa declaração fica registrada no certificado.

`signer language en` ou `signer language pt-BR` salva o idioma da página e das mensagens antes da verificação. A escolha vale para futuros pedidos no mesmo workspace.

`signer stop-reminders` interrompe somente os lembretes automáticos desse pedido; avisos manuais e de prazo continuam. O comando é idempotente e usa o mesmo código privado.

Email e WhatsApp usam `verify-code`; mantenha o OTP em `ASSINAFY_VERIFICATION_CODE`. A confirmação, assinatura e recusa simples verificam se documento e assignment pertencem ao código antes da escrita. Campos coletados devem usar as entradas reais do assignment. Veja [fluxos e payloads do signatário](docs/sdk-reference.md#signer-side-flows-clientsignerdocuments).

Para biometria, a própria pessoa precisa consentir e abrir a URL privada exatamente como recebida:

```bash
assinafy signer identity-status --json
assinafy signer identity-start --consent --json
```

`Approved` e `InReview` permitem assinar; `InReview` segura a certificação. A conta revisora usa `assignments identity-verification`, `identity-image` e `review-identity`. Veja o [fluxo biométrico](docs/sdk-reference.md#biometric-identity-verification).

Certificados A1 e A3 usam `DigitalCertificate`: `signer certificate-start`, assinatura local pelo Web PKI e `signer certificate-complete` com `ASSINAFY_CERTIFICATE_TOKEN`. Chave privada, PFX, senha e PIN nunca são enviados à Assinafy. Veja a [sequência ICP-Brasil](docs/sdk-reference.md#icp-brasil-a1a3-certificates).

### 5. Acompanhar e baixar

```bash
unset ASSINAFY_SIGNER_ACCESS_CODE ASSINAFY_VERIFICATION_CODE
assinafy documents get "$DOCUMENT_ID" --json
assinafy documents progress "$DOCUMENT_ID" --json
assinafy documents activities "$DOCUMENT_ID" --json
assinafy documents download "$DOCUMENT_ID" --artifact certificated -o contrato-assinado.pdf
assinafy documents download "$DOCUMENT_ID" --artifact bundle -o artefatos.zip
```

Confirme a disponibilidade do artefato; `document_ready` significa a última assinatura, não o processamento inicial. Downloads não sobrescrevem sem `--force` e recebem permissão POSIX `0600`.

### 6. Consultar a certificação e a retenção

Use `assinafy documents search --expand awaiting_certification --json` para identificar documentos já assinados por todos que aguardam certificação. Após a exclusão definitiva por retenção, `documents verify <hash>` ainda pode retornar `is_valid: true` e a data `erased_at`. Os arquivos deixam de estar disponíveis.

O proprietário pode consultar o prazo com `workspaces retention get <id>` e a situação de um documento com `documents retention <documentId>`. O prazo também se aplica aos documentos já finalizados. Consulte `workspaces retention hidden <id>` antes da exclusão definitiva, prevista para 30 dias após a ocultação. Desativar a política mantém as exclusões de documentos já ocultos. Veja como [preservar ou restaurar um documento](docs/sdk-reference.md#document-retention).

## SDK

```ts
import { AssinafyClient } from '@assinafy/cli/api';

const client = new AssinafyClient({
	token: process.env.ASSINAFY_TOKEN!,
	accountId: process.env.ASSINAFY_ACCOUNT_ID!,
});

const result = await client.uploadAndRequestSignatures({
	source: { filePath: './contrato.pdf' },
	signers: [
		{
			name: 'Ana Lima',
			email: 'ana@example.com',
			verification_method: 'Email',
			notification_methods: ['Email'],
		},
	],
	waitForReady: true,
	reminder: 'weekly',
});
console.log(result.document.id, result.assignment.id, result.signer_ids);
```

Respostas envelopadas resolvem para `data`; listas paginadas retornam `{ data, meta? }`; binários retornam `Buffer`. `ValidationError`, `ApiError`, `NetworkError` e `PartialWorkflowError` preservam dados úteis sem carregar a configuração Axios com segredos. A [referência do SDK](docs/sdk-reference.md) descreve todos os recursos, aliases, tipos, payloads e erros.

## Equipes e dados do workspace

Use `teams list` e informe `--team-id` em `documents upload`, `documents create-from-template` ou `send` para restringir a visibilidade desde a criação. Documentos gerados de um template com equipe herdam essa equipe. Para mudar o acesso, use `documents set-team`, `envelopes set-team` ou `templates set-team`. Mover um template afeta apenas documentos futuros. A opção `--unfile` torna o conteúdo visível para todo o workspace.

O proprietário gerencia membros e visibilidade em [teams](docs/teams.md). Aplicações OAuth precisam de `teams:read` ou `teams:write` e novo consentimento. Somente o proprietário com chave de API ou token próprio da plataforma pode consultar ou editar o cadastro com `workspaces customer` e `workspaces update-customer`.

## Envelopes, assinatura incorporada e notificações

`envelopes estimate-cost` calcula o custo sem enviar. `envelopes create` envia até 20 documentos para até 20 signatários. Faça upload e aguarde cada PDF primeiro; use `max_total_credits`, `reminder` quando quiser lembretes automáticos por email, e uma chave de idempotência na criação. Cada documento mantém sua própria assinatura e certificado. Veja o [fluxo completo de envelopes](docs/sdk-reference.md#envelopes-clientenvelopes).

`embed origins` cadastra a origem HTTPS da aplicação; `embed session` gera a URL privada de uso único para um signatário `embedded: true`. Email e WhatsApp continuam exigindo OTP. Integre o iframe no frontend e mantenha a chave de API no backend. Veja [assinatura incorporada](docs/sdk-reference.md#embedded-signing-clientembed).

`workspaces usage` informa saldo e plano; `workspaces notification-policy` controla alertas da conta e `users push-preferences` controla push no celular. `signer certified-copy` reenvia a cópia certificada ao contato original; `signer download-copy --artifact pades` baixa a versão PAdES, quando disponível, com `ASSINAFY_DOWNLOAD_TOKEN`.

Cada proprietário configura os avisos de uso do plano gratuito com `users notification-preferences update --set '{"PlanLimitNear":true,"PlanLimitReached":true}'`.

## Templates, contratos e webhooks

- Filtre templates com `templates list --status Ready --sort=-updated_at`. Use `documents create-from-template` com IDs existentes ou descritores por papel.
- Crie um campo de escolha com `fields create --type choice --name Plano --choices '["Mensal","Anual"]' --display radio`.
- O proprietário pode exigir dois fatores no acesso ao workspace com `workspaces update <id> --require-mfa true` após ativá-los na própria conta.
- Contratos: upload primeiro, depois `contracts set|get|list|related|renew|terminate`; envie o `updated_at` mais recente em escritas concorrentes. Veja [CLM](docs/contracts.md).
- Webhooks: `webhooks endpoints create|list|get|update|delete|rotate-secret`. URLs novas ou alteradas exigem HTTPS; consulta e exclusão exatas preservam URLs HTTP legadas. Valide o corpo bruto com `WebhookVerifier.verifyDelivery` e deduplique por `webhook-id`. Veja [webhooks](docs/webhooks.md).

## Referências e desenvolvimento

- [Referência HTTP](docs/api-reference.md): parâmetros e requisições/respostas de todas as 175 operações publicadas.
- [Referência do SDK](docs/sdk-reference.md): métodos, helpers, compatibilidade e fluxos adicionais.
- [Comandos](docs/README.md): documentos, signatários, assignments, signer, OAuth, auth, workspaces, usuários, templates, contratos, equipes, tags, fields, webhooks e configuração.
- [Segurança](SECURITY.md), [contribuição](CONTRIBUTING.md) e [releases](docs/releasing.md).

```bash
nvm use
npm ci
npm run typecheck && npm run lint && npm test
npm run build && npm run verify:bundle && npm run verify:api-docs
```

`--json` mantém dados em stdout e status/erros em stderr. Códigos de saída: 0 sucesso, 1 erro e 130 cancelamento. Comandos destrutivos pedem confirmação; use `--yes` somente em automações autorizadas.

## Licença

[MIT](LICENSE). Dependências e licenças: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
