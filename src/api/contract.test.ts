import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AssinafyClient } from './client';

type Case = [
	operation: string,
	invoke: (client: AssinafyClient) => Promise<unknown>,
	body?: unknown,
	response?: 'list' | 'array' | 'binary' | 'status' | 'flat' | 'void',
	auth?: 'public' | 'signer',
];
const id = 'example-id';
const code = 'example-access-code';
const email = 'signer@example.com';
const assignment = {
	method: 'virtual' as const,
	signers: [{ id }],
	allow_handoff: false,
	approvers: [{ id: 'reviewer', verification_method: 'Email' as const }],
};
const replacement = {
	document_ids: [id],
	signer_id: 'new-contact',
	reason: 'New contact',
	max_total_credits: 0,
};
const handoff = {
	document_ids: [id],
	full_name: 'Example Recipient',
	email,
	reason: 'New contact',
};
const template = { signers: [{ id, role_id: id }] };
const entries = [{ itemId: id, fieldId: id, pageId: id, value: 'Example' }];
const passwordChange = { email, password: 'example-secret', new_password: 'example-new-secret' };
const refresh = {
	grant_type: 'refresh_token' as const,
	client_id: id,
	refresh_token: 'example-refresh',
};
const webhook = {
	url: 'https://example.com/hook',
	email,
	events: ['document_ready'],
	is_active: true,
};
const webhookEndpoint = {
	url: 'https://example.com/hook-2',
	email,
	events: ['document_ready'],
	name: 'Example',
	signing_enabled: true,
};
const mfaVerify = { mfa_token: 'example-mfa-token', code: '123456' };
const image = Buffer.from('example-image');
const envelope = {
	name: 'Example envelope',
	allow_handoff: true,
	signers: [{ id }],
	documents: [{ id, signer_ids: [id] }],
};
const cases: Case[] = [
	[
		'GET /v1/documents/{documentId}/signers/{signerId}/replacement',
		(c) => c.assignments.previewReplacement(id, id),
	],
	[
		'POST /v1/documents/{documentId}/signers/{signerId}/replacement',
		(c) => c.assignments.replaceSigner(id, id, replacement),
		replacement,
		'array',
	],
	[
		'GET /v1/signers/workflow',
		(c) => c.signerDocuments.getWorkflow(code),
		undefined,
		undefined,
		'signer',
	],
	[
		'POST /v1/signers/handoff',
		(c) => c.signerDocuments.handoff(code, handoff),
		handoff,
		'array',
		'signer',
	],
	[
		'POST /v1/signers/approve',
		(c) => c.signerDocuments.approve(code, { scrolledToEnd: false }),
		{ scrolled_to_end: false },
		'array',
		'signer',
	],
	['GET /v1/accounts/{accountId}/document-retention', (c) => c.workspaces.getDocumentRetention(id)],
	[
		'PUT /v1/accounts/{accountId}/document-retention',
		(c) => c.workspaces.setDocumentRetention(id, null),
		{ period: null },
	],
	[
		'GET /v1/accounts/{accountId}/document-retention/hidden',
		(c) => c.workspaces.listHiddenDocuments(id),
		undefined,
		'list',
	],
	[
		'PUT /v1/accounts/{accountId}/document-retention/hidden/{documentId}/restore',
		(c) => c.workspaces.restoreDocument(id, id),
	],
	['GET /v1/documents/{documentId}/retention', (c) => c.documents.getRetention(id)],
	['PUT /v1/documents/{documentId}/retention/keep', (c) => c.documents.keep(id)],
	['GET /v1/accounts/{accountId}/customer', (c) => c.workspaces.getCustomer(id)],
	[
		'PUT /v1/accounts/{accountId}/customer',
		(c) => c.workspaces.updateCustomer(id, { email }),
		{ email },
	],
	['PUT /v1/documents/{documentId}/team', (c) => c.documents.setTeam(id, null), { team_id: null }],
	[
		'PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/team',
		(c) => c.envelopes.setTeam(id, id),
		{ team_id: id },
	],
	[
		'PUT /v1/signers/language',
		(c) => c.signerDocuments.setLanguage(code, 'en-US'),
		{ language: 'en-US' },
		undefined,
		'signer',
	],
	['GET /v1/accounts/{accountId}/teams', (c) => c.teams.list(), undefined, 'array'],
	[
		'POST /v1/accounts/{accountId}/teams',
		(c) => c.teams.create({ name: 'Legal' }),
		{ name: 'Legal' },
	],
	[
		'PUT /v1/accounts/{accountId}/teams/{teamId}',
		(c) => c.teams.update(id, { visibility: 'sender' }),
		{ visibility: 'sender' },
	],
	['DELETE /v1/accounts/{accountId}/teams/{teamId}', (c) => c.teams.delete(id, { teamId: null })],
	[
		'PUT /v1/accounts/{accountId}/teams/{teamId}/move',
		(c) => c.teams.move(id, null),
		{ team_id: null },
	],
	[
		'POST /v1/accounts/{accountId}/teams/{teamId}/members',
		(c) => c.teams.addMembers(id, [id]),
		{ user_ids: [id] },
	],
	[
		'DELETE /v1/accounts/{accountId}/teams/{teamId}/members/{userId}',
		(c) => c.teams.removeMember(id, id),
	],
	[
		'GET /v1/accounts/{accountId}/members/{userId}/credentials',
		(c) => c.teams.getMemberCredentials(id),
	],
	[
		'PUT /v1/accounts/{accountId}/members/{userId}/credentials',
		(c) => c.teams.updateMemberCredentials(id, { api_key: false, oauth_grants: { [id]: true } }),
		{ api_key: false, oauth_grants: { [id]: true } },
	],
	[
		'GET /v1/documents/{documentId}/watchers',
		(c) => c.documents.listWatchers(id),
		undefined,
		'array',
	],
	[
		'PUT /v1/documents/{documentId}/watchers',
		(c) => c.documents.setWatchers(id, []),
		{ watcher_ids: [] },
		'array',
	],
	[
		'GET /v1/documents/{documentId}/signer-capacities',
		(c) => c.assignments.signerCapacities(id),
		undefined,
		'array',
	],
	[
		'GET /v1/documents/{documentId}/notification-history',
		(c) => c.assignments.notificationHistory(id),
		undefined,
		'array',
	],
	[
		'POST /v1/documents/{documentId}/scheduled-sends',
		(c) => c.assignments.schedule(id, { ...assignment, send_at: '2027-01-01T12:00:00Z' }),
		{ ...assignment, send_at: '2027-01-01T12:00:00Z' },
	],
	[
		'POST /v1/accounts/{accountId}/scheduled-sends',
		(c) => c.envelopes.schedule({ ...envelope, send_at: 1800000000 }),
		{ ...envelope, send_at: 1800000000 },
	],
	[
		'GET /v1/accounts/{accountId}/scheduled-sends',
		(c) => c.scheduledSends.list(),
		undefined,
		'list',
	],
	[
		'PUT /v1/accounts/{accountId}/scheduled-sends/{scheduledSendId}/cancel',
		(c) => c.scheduledSends.cancel(id),
	],
	[
		'PUT /v1/accounts/{accountId}/scheduled-sends/{scheduledSendId}/send',
		(c) => c.scheduledSends.send(id),
	],
	[
		'POST /v1/accounts/{accountId}/envelopes/{envelopeId}/signers/{signerId}/estimate-resend-cost',
		(c) => c.envelopes.estimateResendCost(id, id),
	],
	['GET /v1/accounts/{accountId}/usage', (c) => c.workspaces.usage(id)],
	[
		'GET /v1/accounts/{accountId}/notification-policy',
		(c) => c.workspaces.getNotificationPolicy(id),
	],
	[
		'PUT /v1/accounts/{accountId}/notification-policy',
		(c) => c.workspaces.updateNotificationPolicy(id, { owners_receive_all: false }),
		{ owners_receive_all: false },
	],
	['GET /v1/users/self/push-preferences', (c) => c.users.getPushPreferences()],
	[
		'PUT /v1/users/self/push-preferences',
		(c) => c.users.updatePushPreferences({ SignerViewed: false }),
		{ SignerViewed: false },
	],
	['GET /v1/accounts/{accountId}/embed-origins', (c) => c.embed.listOrigins(), undefined, 'array'],
	[
		'POST /v1/accounts/{accountId}/embed-origins',
		(c) => c.embed.createOrigin('https://example.com'),
		{ origin: 'https://example.com' },
	],
	[
		'PUT /v1/accounts/{accountId}/embed-origins/{originId}',
		(c) => c.embed.updateOrigin(id, 'https://example.com'),
		{ origin: 'https://example.com' },
	],
	[
		'DELETE /v1/accounts/{accountId}/embed-origins/{originId}',
		(c) => c.embed.deleteOrigin(id),
		undefined,
		'array',
	],
	[
		'POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/embed-sessions',
		(c) => c.embed.createSession(id, id, id),
	],
	[
		'POST /v1/embed/sessions/{token}/exchange',
		(c) => c.embed.exchangeSession(id, 'https://example.com'),
		{ parent_origin: 'https://example.com' },
		undefined,
		'public',
	],
	['GET /v1/accounts/{accountId}/envelopes', (c) => c.envelopes.list(), undefined, 'list'],
	['POST /v1/accounts/{accountId}/envelopes', (c) => c.envelopes.create(envelope), envelope],
	[
		'POST /v1/accounts/{accountId}/envelopes/estimate-cost',
		(c) => c.envelopes.estimateCost(envelope),
		envelope,
	],
	['GET /v1/accounts/{accountId}/envelopes/{envelopeId}', (c) => c.envelopes.get(id)],
	[
		'PATCH /v1/accounts/{accountId}/envelopes/{envelopeId}',
		(c) => c.envelopes.update(id, { message: null }),
		{ message: null },
	],
	[
		'DELETE /v1/accounts/{accountId}/envelopes/{envelopeId}',
		(c) => c.envelopes.delete(id),
		undefined,
		'array',
	],
	[
		'GET /v1/accounts/{accountId}/envelopes/{envelopeId}/activities',
		(c) => c.envelopes.activities(id),
		undefined,
		'list',
	],
	[
		'GET /v1/accounts/{accountId}/envelopes/{envelopeId}/download/{artifactName}',
		(c) => c.envelopes.download(id, 'original'),
		undefined,
		'binary',
	],
	[
		'PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/cancel',
		(c) => c.envelopes.cancel(id),
		undefined,
		'array',
	],
	[
		'PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/signers/{signerId}/resend',
		(c) => c.envelopes.resendNotification(id, id),
	],
	[
		'POST /v1/accounts/{accountId}/envelopes/{envelopeId}/documents',
		(c) => c.envelopes.addDocument(id, { id, signer_ids: [id] }),
		{ id, signer_ids: [id] },
	],
	[
		'DELETE /v1/accounts/{accountId}/envelopes/{envelopeId}/documents/{documentId}',
		(c) => c.envelopes.removeDocument(id, id),
	],
	['GET /v1/sign/theme', (c) => c.signerDocuments.getTheme(code), undefined, undefined, 'signer'],
	['GET /v1/sign/logo', (c) => c.signerDocuments.downloadLogo(code), undefined, 'binary', 'signer'],
	[
		'POST /v1/sign/certified-copy',
		(c) => c.signerDocuments.resendCertifiedCopy(code, id),
		{ document_id: id },
		undefined,
		'signer',
	],
	[
		'PUT /v1/signers/stop-reminders',
		(c) => c.signerDocuments.stopReminders(code),
		undefined,
		'array',
		'signer',
	],
	[
		'GET /v1/signers/downloads/{token}',
		(c) => c.signerDocuments.downloadCertifiedCopy(id),
		undefined,
		'binary',
		'public',
	],
	[
		'GET /v1/signers/downloads/{token}/pades',
		(c) => c.signerDocuments.downloadCertifiedCopy(id, 'pades'),
		undefined,
		'binary',
		'public',
	],
	[
		'POST /v1/signers/downloads/{token}/resend',
		(c) => c.signerDocuments.resendDownloadLink(id),
		undefined,
		undefined,
		'public',
	],
	[
		'POST /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/test',
		(c) => c.webhooks.testEndpoint(id),
	],
	['GET /v1/accounts/{accountId}/contracts', (c) => c.contracts.list(), undefined, 'list'],
	['GET /v1/accounts/{accountId}/documents/{documentId}/contract', (c) => c.contracts.get(id)],
	[
		'PUT /v1/accounts/{accountId}/documents/{documentId}/contract',
		(c) => c.contracts.set(id, { value: null }),
		{ value: null },
	],
	[
		'GET /v1/accounts/{accountId}/documents/{documentId}/contract/related',
		(c) => c.contracts.related(id),
	],
	[
		'POST /v1/accounts/{accountId}/documents/{documentId}/contract/renew',
		(c) => c.contracts.renew(id, { term: 1, value: 0 }),
		{ term: 1, value: 0 },
	],
	[
		'POST /v1/accounts/{accountId}/documents/{documentId}/contract/terminate',
		(c) => c.contracts.terminate(id, { reason: 'Example' }),
		{ reason: 'Example' },
	],
	['GET /v1/accounts/{accountId}', (c) => c.workspaces.get(id)],
	[
		'PUT /v1/accounts/{accountId}',
		(c) => c.workspaces.update(id, { name: 'Example' }),
		{ name: 'Example' },
	],
	[
		'DELETE /v1/accounts/{accountId}',
		(c) => c.workspaces.delete(id, { force: true }),
		{ force: true },
		'array',
	],
	['GET /v1/accounts/{accountId}/theme', (c) => c.workspaces.getTheme(id)],
	['GET /v1/accounts/{accountId}/logo', (c) => c.workspaces.downloadLogo(id), undefined, 'binary'],
	[
		'POST /v1/accounts/{accountId}/logo',
		(c) => c.workspaces.uploadLogo(id, image),
		'multipart',
		'status',
	],
	['DELETE /v1/accounts/{accountId}/logo', (c) => c.workspaces.deleteLogo(id), undefined, 'status'],
	['GET /v1/accounts', (c) => c.workspaces.list(), undefined, 'list'],
	['POST /v1/accounts', (c) => c.workspaces.create({ name: 'Example' }), { name: 'Example' }],
	[
		'GET /v1/documents/{documentId}/activities',
		(c) => c.documents.activities(id),
		undefined,
		'array',
	],
	['GET /v1/assignments', (c) => c.assignments.list(), undefined, 'list'],
	[
		'POST /v1/documents/{documentId}/assignments',
		(c) => c.assignments.create(id, assignment),
		assignment,
	],
	[
		'POST /v1/documents/{documentId}/assignments/estimate-cost',
		(c) => c.assignments.estimateCost(id, assignment),
		assignment,
	],
	[
		'PUT /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/resend',
		(c) => c.assignments.resendNotification(id, id, id),
	],
	[
		'POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/estimate-resend-cost',
		(c) => c.assignments.estimateResendCost(id, id, id),
	],
	[
		'PUT /v1/documents/{documentId}/assignments/{assignmentId}/reset-expiration',
		(c) => c.assignments.resetExpiration(id, id, null),
		{ expires_at: null },
	],
	[
		'GET /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification',
		(c) => c.assignments.getIdentityVerification(id, id, id),
	],
	[
		'GET /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification/images/{name}',
		(c) => c.assignments.downloadIdentityVerificationImage(id, id, id, 'face'),
		undefined,
		'binary',
	],
	[
		'POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification/review',
		(c) =>
			c.assignments.reviewIdentityVerification(id, id, id, { decision: 'Approved', note: null }),
		{ decision: 'Approved', note: null },
	],
	[
		'POST /v1/login',
		(c) => c.auth.login(email, 'example-secret'),
		{ email, password: 'example-secret' },
		undefined,
		'public',
	],
	[
		'PUT /v1/authentication/request-password-reset',
		(c) => c.auth.requestPasswordReset(email),
		{ email },
		undefined,
		'public',
	],
	[
		'PUT /v1/authentication/reset-password',
		(c) => c.auth.resetPassword({ email, new_password: 'example-secret' }),
		{ email, new_password: 'example-secret' },
		undefined,
		'public',
	],
	[
		'PUT /v1/authentication/change-password',
		(c) => c.auth.changePassword(passwordChange),
		passwordChange,
	],
	['GET /v1/accounts/{accountId}/documents', (c) => c.documents.list(), undefined, 'list'],
	[
		'POST /v1/accounts/{accountId}/documents',
		(c) => c.documents.upload({ buffer: Buffer.from('%PDF-1.7\n'), fileName: 'example.pdf' }),
		'multipart',
	],
	[
		'GET /v1/accounts/{accountId}/documents/search',
		(c) => c.documents.search({ search: 'Example' }),
		undefined,
		'list',
	],
	['GET /v1/documents/statuses', (c) => c.documents.statuses(), undefined, 'array'],
	['GET /v1/documents/{documentId}', (c) => c.documents.details(id)],
	['PUT /v1/documents/{documentId}/cancel', (c) => c.documents.cancel(id)],
	['DELETE /v1/documents/{documentId}', (c) => c.documents.delete(id), undefined, 'array'],
	[
		'PATCH /v1/documents/{documentId}',
		(c) => c.documents.rename(id, 'Example'),
		{ name: 'Example' },
	],
	[
		'GET /v1/documents/{documentId}/download/{artifactName}',
		(c) => c.documents.download(id, 'original'),
		undefined,
		'binary',
	],
	[
		'GET /v1/documents/{documentSignatureHash}/verify',
		(c) => c.documents.verify(id),
		undefined,
		undefined,
		'public',
	],
	[
		'GET /v1/accounts/{accountId}/documents/{documentId}/tags',
		(c) => c.documents.listTags(id),
		undefined,
		'array',
	],
	[
		'PUT /v1/accounts/{accountId}/documents/{documentId}/tags',
		(c) => c.documents.replaceTags(id, [id]),
		{ tags: [id] },
		'array',
	],
	[
		'POST /v1/accounts/{accountId}/documents/{documentId}/tags',
		(c) => c.documents.addTags(id, [id]),
		{ tags: [id] },
		'array',
	],
	[
		'DELETE /v1/accounts/{accountId}/documents/{documentId}/tags/{tagId}',
		(c) => c.documents.detachTag(id, id),
	],
	['GET /v1/accounts/{accountId}/fields', (c) => c.fields.list(), undefined, 'array'],
	[
		'POST /v1/accounts/{accountId}/fields',
		(c) => c.fields.create({ name: 'Example', type: 'text' }),
		{ name: 'Example', type: 'text' },
	],
	['GET /v1/accounts/{accountId}/fields/{fieldId}', (c) => c.fields.get(id)],
	[
		'PUT /v1/accounts/{accountId}/fields/{fieldId}',
		(c) => c.fields.update(id, { name: 'Example' }),
		{ name: 'Example' },
	],
	[
		'DELETE /v1/accounts/{accountId}/fields/{fieldId}',
		(c) => c.fields.delete(id),
		undefined,
		'array',
	],
	[
		'POST /v1/accounts/{accountId}/fields/{fieldId}/validate',
		(c) => c.fields.validate(id, 'Example', { signerAccessCode: code }),
		{ value: 'Example' },
		undefined,
		'signer',
	],
	[
		'POST /v1/accounts/{accountId}/fields/validate-multiple',
		(c) =>
			c.fields.validateMultiple([{ field_id: id, value: 'Example' }], { signerAccessCode: code }),
		[{ field_id: id, value: 'Example' }],
		undefined,
		'signer',
	],
	['GET /v1/field-types', (c) => c.fields.listTypes(), undefined, 'array'],
	['GET /v1/users/self/notification-preferences', (c) => c.users.getNotificationPreferences()],
	[
		'PUT /v1/users/self/notification-preferences',
		(c) => c.users.updateNotificationPreferences({ DocumentCompleted: true }),
		{ DocumentCompleted: true },
	],
	['POST /v1/oauth/token', (c) => c.oauth.token(refresh), refresh, 'flat', 'public'],
	[
		'POST /v1/oauth/revoke',
		(c) => c.oauth.revoke({ token: 'example-token', client_id: id }),
		{ token: 'example-token', client_id: id },
		'void',
		'public',
	],
	['GET /v1/oauth/userinfo', (c) => c.oauth.userinfo(), undefined, 'flat'],
	[
		'GET /v1/documents/{documentId}/thumbnail',
		(c) => c.documents.thumbnail(id),
		undefined,
		'binary',
	],
	[
		'GET /v1/documents/{documentId}/pages/{pageId}/download',
		(c) => c.documents.downloadPage(id, id),
		undefined,
		'binary',
	],
	[
		'GET /v1/public/documents/{documentId}',
		(c) => c.documents.getPublic(id),
		undefined,
		undefined,
		'public',
	],
	[
		'PUT /v1/public/documents/{documentId}/send-token',
		(c) => c.documents.sendToken(id, email),
		{ channel: 'email', recipient: email },
		undefined,
		'public',
	],
	['GET /v1/accounts/{accountId}/signers', (c) => c.signers.list(), undefined, 'list'],
	[
		'POST /v1/accounts/{accountId}/signers',
		(c) => c.signers.create({ full_name: 'Example User' }),
		{ full_name: 'Example User' },
	],
	['GET /v1/accounts/{accountId}/signers/{signerId}', (c) => c.signers.get(id)],
	[
		'PUT /v1/accounts/{accountId}/signers/{signerId}',
		(c) => c.signers.update(id, { full_name: 'Example User' }),
		{ full_name: 'Example User' },
	],
	[
		'DELETE /v1/accounts/{accountId}/signers/{signerId}',
		(c) => c.signers.delete(id),
		undefined,
		'array',
	],
	['GET /v1/signers/self', (c) => c.signerDocuments.self(code), undefined, undefined, 'signer'],
	[
		'GET /v1/signers/identity-verification',
		(c) => c.signerDocuments.getIdentityVerification(code),
		undefined,
		undefined,
		'signer',
	],
	[
		'POST /v1/signers/identity-verification',
		(c) => c.signerDocuments.startIdentityVerification(code, { consent: true }),
		{ consent: true },
		undefined,
		'signer',
	],
	[
		'GET /v1/signers/{signerId}/document',
		(c) => c.signerDocuments.getCurrent(id, code),
		undefined,
		undefined,
		'signer',
	],
	['GET /v1/sign', (c) => c.signerDocuments.getAssignment(code), undefined, undefined, 'signer'],
	[
		'POST /v1/documents/{documentId}/assignments/{assignmentId}',
		(c) => c.signerDocuments.sign(id, id, code, entries),
		entries,
		undefined,
		'signer',
	],
	[
		'PUT /v1/documents/{documentId}/assignments/{assignmentId}/reject',
		(c) => c.signerDocuments.decline(id, id, code, 'Example'),
		{ decline_reason: 'Example' },
		'array',
		'signer',
	],
	[
		'PUT /v1/signers/documents/sign-multiple',
		(c) => c.signerDocuments.signMultiple([id], code),
		{ document_ids: [id] },
		'array',
		'signer',
	],
	[
		'PUT /v1/signers/documents/decline-multiple',
		(c) => c.signerDocuments.declineMultiple([id], 'Example', code),
		{ document_ids: [id], decline_reason: 'Example' },
		'array',
		'signer',
	],
	[
		'POST /v1/verify',
		(c) => c.signerDocuments.verifyCode({ signerAccessCode: code, verificationCode: '000000' }),
		{ 'verification-code': '000000' },
		'status',
		'signer',
	],
	[
		'PUT /v1/documents/{documentId}/signers/confirm-data',
		(c) => c.signerDocuments.confirmData(id, code, { full_name: 'Example User' }),
		{ full_name: 'Example User' },
		undefined,
		'signer',
	],
	[
		'PUT /v1/signers/accept-terms',
		(c) => c.signerDocuments.acceptTerms(code),
		undefined,
		'status',
		'signer',
	],
	[
		'POST /v1/signature',
		(c) => c.signerDocuments.uploadSignature(code, image),
		image,
		'status',
		'signer',
	],
	[
		'GET /v1/signature/{signatureType}',
		(c) => c.signerDocuments.downloadSignature(code),
		undefined,
		'binary',
		'signer',
	],
	[
		'GET /v1/signers/{signerId}/documents',
		(c) => c.signerDocuments.list(id, code),
		undefined,
		'list',
		'signer',
	],
	[
		'GET /v1/signers/{signerId}/documents/search',
		(c) => c.signerDocuments.search(id, 'Example', code),
		undefined,
		'list',
		'signer',
	],
	[
		'GET /v1/signers/{signerId}/documents/{documentId}/download/{artifactName}',
		(c) => c.signerDocuments.download(id, id, 'original', code),
		undefined,
		'binary',
		'signer',
	],
	[
		'POST /v1/authentication/social-login',
		(c) =>
			c.auth.socialLogin({ provider: 'google', token: 'example-token', has_accepted_terms: true }),
		{ provider: 'google', token: 'example-token', has_accepted_terms: true },
		undefined,
		'public',
	],
	[
		'POST /v1/auth/link-social-login',
		(c) => c.auth.linkSocialLogin({ provider: 'google', token: 'example-token' }),
		{ provider: 'google', token: 'example-token' },
		'status',
	],
	['GET /v1/accounts/{accountId}/stats', (c) => c.workspaces.stats(id), undefined, 'array'],
	['GET /v1/users/self/stats', (c) => c.users.stats(), undefined, 'array'],
	['GET /v1/accounts/{accountId}/tags', (c) => c.tags.list(), undefined, 'array'],
	[
		'POST /v1/accounts/{accountId}/tags',
		(c) => c.tags.create({ name: 'Example' }),
		{ name: 'Example' },
	],
	[
		'PUT /v1/accounts/{accountId}/tags/{tagId}',
		(c) => c.tags.update(id, { color: null }),
		{ color: null },
	],
	['DELETE /v1/accounts/{accountId}/tags/{tagId}', (c) => c.tags.delete(id)],
	['GET /v1/accounts/{accountId}/templates', (c) => c.templates.list(), undefined, 'list'],
	[
		'PUT /v1/accounts/{accountId}/templates/{templateId}/team',
		(c) => c.templates.setTeam(id, id),
		{ team_id: id },
	],
	[
		'POST /v1/accounts/{accountId}/templates/{templateId}/documents',
		(c) => c.documents.createFromTemplate(id, template.signers),
		template,
	],
	[
		'POST /v1/accounts/{accountId}/templates/{templateId}/documents/estimate-cost',
		(c) => c.documents.estimateCostFromTemplate(id, template.signers),
		template,
	],
	['GET /v1/users/self', (c) => c.users.self()],
	['GET /v1/users/api-keys', (c) => c.auth.getApiKey()],
	['DELETE /v1/users/api-keys', (c) => c.auth.deleteApiKey(), undefined, 'array'],
	['GET /v1/accounts/{accountId}/webhooks/subscriptions', (c) => c.webhooks.get()],
	[
		'PUT /v1/accounts/{accountId}/webhooks/subscriptions',
		(c) => c.webhooks.register(webhook),
		webhook,
	],
	['PUT /v1/accounts/{accountId}/webhooks/inactivate', (c) => c.webhooks.inactivate()],
	['GET /v1/webhooks/event-types', (c) => c.webhooks.listEventTypes(), undefined, 'array'],
	['GET /v1/accounts/{accountId}/webhooks', (c) => c.webhooks.listDispatches(), undefined, 'list'],
	['POST /v1/accounts/{accountId}/webhooks/{historyId}/retry', (c) => c.webhooks.retryDispatch(id)],
	[
		'GET /.well-known/oauth-protected-resource',
		(c) => c.oauth.metadata(),
		undefined,
		'flat',
		'public',
	],
	[
		'POST /v1/authentication/mfa/verify',
		(c) => c.auth.verifyMfa(mfaVerify),
		mfaVerify,
		undefined,
		'public',
	],
	['GET /v1/users/self/mfa', (c) => c.auth.listMfaMethods()],
	[
		'POST /v1/users/self/mfa/totp',
		(c) => c.auth.startTotpEnrollment('Example'),
		{ label: 'Example' },
	],
	[
		'PUT /v1/users/self/mfa/totp/confirm',
		(c) => c.auth.confirmTotpEnrollment({ id, code: '123456' }),
		{ id, code: '123456' },
	],
	[
		'POST /v1/users/self/mfa/recovery-codes',
		(c) => c.auth.regenerateRecoveryCodes({ code: '123456' }),
		{ code: '123456' },
	],
	[
		'DELETE /v1/users/self/mfa/{customId}',
		(c) => c.auth.removeMfaMethod(id, { password: 'example-secret' }),
		{ password: 'example-secret' },
	],
	[
		'GET /v1/accounts/{accountId}/webhooks/endpoints',
		(c) => c.webhooks.listEndpoints(),
		undefined,
		'array',
	],
	[
		'POST /v1/accounts/{accountId}/webhooks/endpoints',
		(c) => c.webhooks.createEndpoint(webhookEndpoint),
		webhookEndpoint,
	],
	[
		'GET /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}',
		(c) => c.webhooks.getEndpoint(id),
	],
	[
		'PUT /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}',
		(c) => c.webhooks.updateEndpoint(id, { is_active: false }),
		{ is_active: false },
	],
	[
		'DELETE /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}',
		(c) => c.webhooks.deleteEndpoint(id),
		undefined,
		'array',
	],
	[
		'DELETE /v1/accounts/{accountId}/webhooks/endpoints',
		(c) => c.webhooks.deleteEndpointByUrl('https://example.com/hook'),
		undefined,
		'array',
	],
	[
		'GET /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/secret',
		(c) => c.webhooks.getEndpointSecret(id),
	],
	[
		'POST /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/secret/rotate',
		(c) => c.webhooks.rotateEndpointSecret(id),
	],
	[
		'GET /v1/documents/{documentId}/assignments/{assignmentId}/whatsapp-notifications',
		(c) => c.assignments.listWhatsAppNotifications(id, id),
		undefined,
		'array',
	],
];

// Working routes the published contract does not list.
const unlistedOperations = [
	'DELETE /v1/users/api-keys',
	'DELETE /v1/users/self/mfa/{customId}',
	'GET /v1/users/api-keys',
	'GET /v1/users/self/mfa',
	'POST /v1/auth/link-social-login',
	'POST /v1/authentication/mfa/verify',
	'POST /v1/authentication/social-login',
	'POST /v1/users/self/mfa/recovery-codes',
	'POST /v1/users/self/mfa/totp',
	'PUT /v1/users/self/mfa/totp/confirm',
];

const operations = ['', '-staging'].flatMap((suffix) => {
	const manifest = JSON.parse(
		readFileSync(new URL(`../../docs/api-operations${suffix}.json`, import.meta.url), 'utf8'),
	) as { operations: { method: string; path: string }[] };
	return manifest.operations
		.map(({ method, path }) => `${method} ${path}`)
		.filter((operation) => operation !== 'POST /v1/users/api-keys');
});

it('has a transport case for every supported published operation', () => {
	expect(cases.map(([operation]) => operation).sort()).toEqual(
		[...new Set([...operations, ...unlistedOperations])].sort(),
	);
});

describe('published HTTP contracts', () => {
	for (const [operation, invoke, body, kind, auth] of cases) {
		it(operation, async () => {
			const client = new AssinafyClient({
				token: 'example-owner-token',
				accountId: id,
				baseUrl: 'https://api.example.com/v1',
			});
			const [method, templatePath] = operation.split(' ') as [string, string];
			const expectedPath = templatePath.replace(/\{([^}]+)\}/g, (_match, key) =>
				key === 'artifactName'
					? 'original'
					: key === 'signatureType'
						? 'signature'
						: key === 'name'
							? 'face'
							: id,
			);
			const preflightsSignerDocument =
				auth === 'signer' && /^(POST|PUT) \/v1\/documents\//.test(operation);
			const preflightsSignerIdentity =
				operation === 'GET /v1/signers/{signerId}/documents/{documentId}/download/{artifactName}';
			const payload =
				kind === 'list' || kind === 'array'
					? [{ id }]
					: kind === 'binary'
						? Buffer.from('example-bytes')
						: kind === 'status'
							? { status: 200, message: '' }
							: operation === 'POST /v1/oauth/token'
								? { id, refresh_token: 'example-next-refresh' } // refresh must rotate
								: { id };
			let requests = 0;
			client.getAxiosInstance().defaults.adapter = async (config) => {
				requests++;
				const url = new URL(client.getAxiosInstance().getUri(config));
				expect(url.origin).toBe('https://api.example.com');
				expect(config.headers.get('X-Api-Key')).toBeUndefined();
				expect(config.headers.get('Authorization')).toBe(
					auth ? undefined : 'Bearer example-owner-token',
				);
				if (auth === 'signer') expect(url.searchParams.get('signer-access-code')).toBe(code);
				if ((preflightsSignerDocument || preflightsSignerIdentity) && requests === 1) {
					expect(url.pathname).toBe(
						preflightsSignerIdentity
							? '/v1/signers/self'
							: operation.endsWith('/confirm-data')
								? `/v1/documents/${id}`
								: '/v1/sign',
					);
					expect(config.method).toBe('get');
					expect(config.data).toBeUndefined();
					return {
						config,
						data: { status: 200, data: { id, assignment: { id } } },
						status: 200,
						statusText: 'OK',
						headers: {},
					};
				}
				expect(url.pathname).toBe(expectedPath);
				if (operation === 'DELETE /v1/accounts/{accountId}/teams/{teamId}')
					expect(url.search).toBe('?team_id=');
				if (operation === 'DELETE /v1/accounts/{accountId}/webhooks/endpoints') {
					expect(url.searchParams.get('url')).toBe('https://example.com/hook');
				}
				expect(config.method?.toUpperCase()).toBe(method);
				if (body === 'multipart') {
					expect(config.data).toBeInstanceOf(FormData);
					expect([...config.data.values()].some((value) => value instanceof Blob)).toBe(true);
				} else {
					const sent =
						typeof config.data !== 'string'
							? config.data
							: config.headers.get('Content-Type') === 'application/x-www-form-urlencoded'
								? Object.fromEntries(new URLSearchParams(config.data))
								: JSON.parse(config.data);
					expect(sent).toEqual(body);
				}
				if (kind === 'binary') expect(config.responseType).toBe('arraybuffer');
				const raw = ['binary', 'status', 'flat', 'void'].includes(kind ?? '')
					? payload
					: { status: 200, data: payload };
				return {
					config,
					data: raw,
					status: 200,
					statusText: 'OK',
					headers:
						kind === 'list'
							? {
									'x-pagination-current-page': '1',
									'x-pagination-total-count': '1',
									'x-pagination-page-count': '1',
								}
							: {},
				};
			};
			const result = await invoke(client);
			expect(requests).toBe(preflightsSignerDocument || preflightsSignerIdentity ? 2 : 1);
			expect(result).toEqual(
				kind === 'void'
					? undefined
					: kind === 'list'
						? { data: payload, meta: { current_page: 1, total: 1, last_page: 1 } }
						: payload,
			);
		});
	}
});
