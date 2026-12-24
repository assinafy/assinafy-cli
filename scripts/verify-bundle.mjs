#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'dist', 'cli.cjs');
const apiCjs = path.join(root, 'dist', 'api.cjs');
const apiEsm = path.join(root, 'dist', 'api.js');
const apiTypes = path.join(root, 'dist', 'types', 'api', 'index.d.ts');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const npmCli = process.env.npm_execpath;

function fail(message) {
	console.error(`Bundle verification failed: ${message}`);
	process.exit(1);
}

function run(args) {
	return execFileSync('node', [bin, ...args], {
		cwd: root,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
	}).trim();
}

if (!existsSync(bin)) fail('dist/cli.cjs does not exist; run npm run build first');
if (!npmCli) fail('npm_execpath is not set; run npm run verify:bundle');
for (const file of [apiCjs, apiEsm, apiTypes]) {
	if (!existsSync(file))
		fail(`${path.relative(root, file)} does not exist; run npm run build first`);
}

const content = readFileSync(bin, 'utf8');
const size = statSync(bin).size;

if (!content.startsWith('#!/usr/bin/env node')) fail('missing node shebang');
if (size < 10_000) fail(`bundle is unexpectedly small (${size} bytes)`);
if (content.includes('sourceMappingURL')) fail('bundle contains a source map reference');
if (!content.includes('assinafy')) fail('bundle does not contain the CLI command name');

const version = run(['--version']);
const expectedVersion = `${pkg.name} v${pkg.version}`;
if (version !== expectedVersion) {
	fail(`unexpected version output "${version}", expected "${expectedVersion}"`);
}

const help = run(['--help']);
if (!help.includes('Usage: assinafy')) fail('help output is missing usage text');
if (!help.includes('Commands:')) fail('help output is missing command list');

const bare = spawnSync('node', [bin], { cwd: root, encoding: 'utf8' });
if (bare.status !== 1 || !bare.stderr.includes('\nCommands:\n'))
	fail('help without a command must keep its line breaks on stderr');

const emptyCode = spawnSync('node', [bin, '--json', 'documents', 'get', 'example'], {
	cwd: root,
	encoding: 'utf8',
	env: {
		...process.env,
		ASSINAFY_CONFIG_DIR: path.join(tmpdir(), 'assinafy-missing-config'),
		ASSINAFY_API_KEY: '',
		ASSINAFY_TOKEN: '',
		ASSINAFY_SIGNER_ACCESS_CODE: '',
	},
});
if (emptyCode.status !== 1 || emptyCode.stderr.includes('signer-access-code'))
	fail('an empty signer code variable must select owner authentication');

const cjsApi = createRequire(import.meta.url)(`${pkg.name}/api`);
const esmApi = await import(`${pkg.name}/api`);
if (typeof cjsApi.AssinafyClient !== 'function' || typeof esmApi.AssinafyClient !== 'function') {
	fail('SDK entry points do not export AssinafyClient');
}
for (const api of [cjsApi, esmApi]) {
	const client = new api.AssinafyClient({ allowUnauthenticated: true });
	if (!(client.oauth instanceof api.OAuthResource))
		fail('SDK entry point is missing OAuthResource');
	if (!(client.scheduledSends instanceof api.ScheduledSendResource))
		fail('SDK entry point is missing ScheduledSendResource');
	if (!(client.contracts instanceof api.ContractResource))
		fail('SDK entry point is missing ContractResource');
	if (
		!(client.envelopes instanceof api.EnvelopeResource) ||
		!(client.embed instanceof api.EmbedResource)
	)
		fail('SDK entry point is missing envelope or embed resources');
}

const consumer = mkdtempSync(path.join(tmpdir(), 'assinafy-sdk-consumer-'));
let consumerError;
try {
	execFileSync(
		process.execPath,
		[npmCli, 'pack', '--ignore-scripts', '--pack-destination', consumer],
		{
			cwd: root,
			stdio: ['ignore', 'pipe', 'pipe'],
		},
	);
	const archive = readdirSync(consumer).find((file) => file.endsWith('.tgz'));
	if (!archive) throw new Error('npm pack did not create an archive');
	execFileSync(
		process.execPath,
		[
			npmCli,
			'install',
			'--ignore-scripts',
			'--no-audit',
			'--no-fund',
			'--package-lock=false',
			path.join(consumer, archive),
		],
		{ cwd: consumer, stdio: ['ignore', 'pipe', 'pipe'] },
	);
	// Simulate pnpm/non-hoisted dependency placement. The public declaration's
	// explicit Node type reference must resolve from inside the installed package.
	const packageModules = path.join(consumer, 'node_modules', '@assinafy', 'cli', 'node_modules');
	mkdirSync(path.join(packageModules, '@types'), { recursive: true });
	renameSync(
		path.join(consumer, 'node_modules', '@types', 'node'),
		path.join(packageModules, '@types', 'node'),
	);
	if (existsSync(path.join(consumer, 'node_modules', 'undici-types'))) {
		renameSync(
			path.join(consumer, 'node_modules', 'undici-types'),
			path.join(packageModules, 'undici-types'),
		);
	}
	writeFileSync(
		path.join(consumer, 'index.ts'),
		`import { type AssinafyClient, type AutomaticReminder, type IContract, type IContractAmendment, type PaginatedResult, type ISendTokenResponse, type IOAuthTokenResponse, type IOAuthAuthorizationRequest, type ICertificateStartResponse, type ICertificateCompleteResponse, type IVerifySignerCodePayload, type IDocumentEnvelope, type IEmbedSession, type ISigningDocument, type INotificationPolicy } from '@assinafy/cli/api';
declare const client: AssinafyClient;
const reminder: AutomaticReminder = 'weekly';
const envelope: Promise<IDocumentEnvelope> = client.envelopes.create({ name: 'Example', signers: [{ id: 'signer', embedded: true }], documents: [{ id: 'document', signer_ids: ['signer'] }], reminder, max_total_credits: 0 }, { idempotencyKey: 'example-operation' });
const scheduled = client.assignments.schedule('document', { signers: [{ id: 'signer', sign_as: 'Witness' }], send_at: '2027-01-01T12:00:00Z', expires_at: null, copy_receiver_ids: ['copy'], reminder });
void [scheduled, client.scheduledSends.list({ document_id: 'document' }), client.documents.setWatchers('document', []), client.documents.delete('document', { unassignedOnly: true }), client.assignments.notificationHistory('document'), client.envelopes.estimateResendCost('envelope', 'signer')];
const embed: Promise<IEmbedSession> = client.embed.createSession('document', 'assignment', 'signer');
const signing: Promise<ISigningDocument> = client.signerDocuments.getAssignment('example-code', undefined, { document_id: 'document', expand: 'envelope' });
const policy: Promise<INotificationPolicy> = client.workspaces.updateNotificationPolicy('account', { owners_receive_all: false });
const copy: Promise<Buffer> = client.signerDocuments.downloadCertifiedCopy('example-download-token');
void [envelope, embed, signing, policy, copy, client.users.updatePushPreferences({ SignerViewed: false })];
const contract: Promise<IContract | IContractAmendment> = client.contracts.set('document1', { status: 'draft', value: null, auto_renew: false });
const contractList: Promise<PaginatedResult<IContract>> = client.contracts.list({ status: ['active', 'expired'], ending_within_days: 0 });
const renewal: Promise<IContract> = client.contracts.renew('document1', { term: 1 });
const inlineTemplate = client.documents.createFromTemplate('template1', [{ role_id: 'role1', email: 'signer@example.com', name: 'Example Signer' }]);
const enabledSecret: Promise<string | undefined> = client.webhooks.updateEndpoint('endpoint1', { signing_enabled: true }).then(endpoint => endpoint.secret);
void [contract, contractList, renewal, inlineTemplate, enabledSecret];
const biometric = client.signerDocuments.startIdentityVerification('example-code', { consent: true });
const identityStatus = client.signerDocuments.getIdentityVerification('example-code');
const identityReview = client.assignments.reviewIdentityVerification('document1', 'assignment1', 'signer1', { decision: 'Approved', note: null });
const identityImage: Promise<Buffer> = client.assignments.downloadIdentityVerificationImage('document1', 'assignment1', 'signer1', 'face');
const signer = client.signers.create({ full_name: 'Example Signer', government_id: 'AB.CDE.FGH/0001-00' });
const webhookSecret: Promise<string | undefined> = client.webhooks.createEndpoint({ url: 'https://example.com/hook', email: 'ops@example.com', signing_enabled: true }).then(endpoint => endpoint.secret);
void [biometric, identityStatus, identityReview, identityImage, signer, webhookSecret, client.webhooks.listEndpoints(undefined, { url: 'https://example.com/hook' }), client.webhooks.deleteEndpointByUrl('https://example.com/hook')];
const response: Promise<ISendTokenResponse> = client.documents.sendToken('document1', { email: 'signer@example.com' });
const request: Promise<IOAuthAuthorizationRequest> = client.oauth.authorize({ clientId: 'example-app', redirectUri: 'https://example.com/callback', scopes: ['documents:read'] });
const tokens: Promise<IOAuthTokenResponse> = client.oauth.token({ grant_type: 'refresh_token', client_id: 'example-app', refresh_token: 'example-refresh' });
const certificate: Promise<ICertificateStartResponse> = client.signerDocuments.startCertificate('example-code');
const completed: Promise<ICertificateCompleteResponse> = client.signerDocuments.completeCertificate('example-code', 'example-token');
const verification: IVerifySignerCodePayload = { signerAccessCode: 'example-code', verificationCode: '012345' };
void [response, request, tokens, certificate, completed, client.signerDocuments.verifyCode(verification), client.signerDocuments.stopReminders('example-code')];
`,
	);
	writeFileSync(
		path.join(consumer, 'tsconfig.json'),
		JSON.stringify({
			compilerOptions: {
				module: 'NodeNext',
				moduleResolution: 'NodeNext',
				strict: true,
				skipLibCheck: false,
				noEmit: true,
			},
			include: ['index.ts'],
		}),
	);
	execFileSync(
		process.execPath,
		[path.join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', 'tsconfig.json'],
		{ cwd: consumer, stdio: 'pipe' },
	);
	execFileSync(process.execPath, ['--input-type=module', '--eval', "import('@assinafy/cli/api')"], {
		cwd: consumer,
		stdio: 'pipe',
	});
	execFileSync(process.execPath, ['--eval', "require('@assinafy/cli/api')"], {
		cwd: consumer,
		stdio: 'pipe',
	});
} catch (error) {
	consumerError = [error?.stdout, error?.stderr]
		.map((output) => output?.toString().trim())
		.filter(Boolean)
		.join('\n');
	if (!consumerError) consumerError = error?.message || String(error);
} finally {
	rmSync(consumer, { recursive: true, force: true });
}
if (consumerError) fail(`packed SDK failed strict NodeNext typecheck: ${consumerError}`);

console.log(`Verified CLI bundle (${size} bytes) and packed SDK ESM/CJS/NodeNext types`);
