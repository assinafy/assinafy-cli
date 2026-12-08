import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Command } from '@commander-js/extra-typings';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DocumentResource } from '../api/resources/documents';
import * as prompts from '../lib/prompts';
import { documentsCommand } from './documents';

let directory: string;
let stdout: string;

beforeEach(() => {
	directory = mkdtempSync(path.join(tmpdir(), 'assinafy-documents-'));
	vi.stubEnv('ASSINAFY_CONFIG_DIR', directory);
	vi.stubEnv('ASSINAFY_API_KEY', 'example-owner');
	vi.stubEnv('ASSINAFY_TOKEN', undefined);
	vi.stubEnv('ASSINAFY_BASE_URL', 'https://api.example.com/v1');
	stdout = '';
	vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
		stdout += String(chunk);
		return true;
	});
	vi.spyOn(process.stderr, 'write').mockReturnValue(true);
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(directory, { recursive: true, force: true });
});

async function run(args: string[]) {
	await new Command()
		.option('--json')
		.addCommand(documentsCommand)
		.parseAsync(['--json', 'documents', ...args], { from: 'user' });
}

it('forwards activity pagination and sort while keeping JSON output an array', async () => {
	const activities = vi.spyOn(DocumentResource.prototype, 'activities').mockResolvedValue([]);
	await run(['activities', 'document', '--page', '2', '--per-page', '5', '--sort', 'id']);
	expect(activities).toHaveBeenCalledWith('document', { page: 2, 'per-page': 5, sort: 'id' });
	expect(JSON.parse(stdout)).toEqual([]);
});

it('confirms document cancellation and supports the explicit --yes bypass', async () => {
	const cancel = vi
		.spyOn(DocumentResource.prototype, 'cancel')
		.mockResolvedValue({ id: 'document', status: 'rejected_by_user' } as never);
	const confirm = vi.spyOn(prompts, 'confirmDestructive').mockResolvedValue(false);
	await run(['cancel', 'document']);
	expect(cancel).not.toHaveBeenCalled();
	confirm.mockResolvedValue(true);
	await run(['cancel', 'document', '--yes']);
	expect(confirm).toHaveBeenLastCalledWith('Cancel document document?', true);
	expect(cancel).toHaveBeenCalledWith('document');
});

it('forwards atomic unassigned-only deletion after confirmation', async () => {
	const remove = vi.spyOn(DocumentResource.prototype, 'delete').mockResolvedValue([]);
	vi.spyOn(prompts, 'confirmDestructive').mockResolvedValue(true);
	await run(['delete', 'document', '--unassigned-only', '--yes']);
	expect(remove).toHaveBeenCalledWith('document', { unassignedOnly: true });
});
