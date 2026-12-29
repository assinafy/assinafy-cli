import { Command, Option } from '@commander-js/extra-typings';
import type { ICreateFieldPayload, IFieldValidateMultipleEntry, IUpdateFieldPayload } from '../api';
import { requireAccountId } from '../lib/client';
import { parseJsonArray } from '../lib/json';
import { idempotencyKeyOption } from '../lib/options';
import { printData, printSuccess } from '../lib/output';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient, runWithPublicClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { renderKeyValue, renderTable } from '../lib/table';

const fieldColumns = [
	{ header: 'ID', value: (r: { id: string }) => r.id },
	{ header: 'NAME', value: (r: { name: string }) => r.name },
	{ header: 'TYPE', value: (r: { type: string }) => r.type },
	{ header: 'REQUIRED', value: (r: { is_required?: boolean }) => r.is_required },
	{ header: 'ACTIVE', value: (r: { is_active: boolean }) => r.is_active },
];

const signerAccessCodeOption = () =>
	new Option('--signer-access-code <code>', 'Signer access code (for signer-side validation)').env(
		'ASSINAFY_SIGNER_ACCESS_CODE',
	);

const choicesOption = () => new Option('--choices <json>', 'JSON array of 2–20 distinct choices');
function fieldOptions(opts: {
	choices?: string;
	display?: 'menu' | 'radio';
	required?: boolean;
	optional?: boolean;
	inactive?: boolean;
}) {
	const payload: Pick<ICreateFieldPayload, 'choices' | 'display' | 'is_required' | 'is_active'> =
		{};
	if (opts.choices !== undefined)
		payload.choices = parseJsonArray(opts.choices, '--choices') as string[];
	if (opts.display) payload.display = opts.display;
	if (opts.required || opts.optional) payload.is_required = Boolean(opts.required);
	if (opts.inactive) payload.is_active = false;
	return payload;
}
const displayOption = () =>
	new Option('--display <style>', 'Choice presentation').choices(['menu', 'radio'] as const);
const requiredOption = () => new Option('--required', 'Require a value').conflicts('optional');
const optionalOption = () => new Option('--optional', 'Allow an empty value').conflicts('required');

const createCommand = new Command('create')
	.description('Create a custom field definition')
	.requiredOption('--type <type>', 'Field type (see `fields types`)')
	.requiredOption('--name <name>', 'Field name')
	.option('--regex <regex>', 'Validation regex')
	.addOption(requiredOption())
	.addOption(optionalOption())
	.addOption(choicesOption())
	.addOption(displayOption())
	.option('--inactive', 'Create the field inactive')
	.addOption(idempotencyKeyOption())
	.action(async (opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const payload: ICreateFieldPayload = {
				type: opts.type,
				name: opts.name,
				...fieldOptions(opts),
			};
			if (opts.regex) payload.regex = opts.regex;
			const field = await withSpinner('Creating field', config, () =>
				client.fields.create(payload, accountId, { idempotencyKey: opts.idempotencyKey }),
			);
			printSuccess(`Created field ${field.id}`, config);
			printData(field, config, (f) => renderKeyValue({ id: f.id, name: f.name, type: f.type }));
		});
	});

const listCommand = new Command('list')
	.description('List field definitions')
	.option('--include-inactive', 'Include inactive fields')
	.option('--include-standard', 'Include standard fields (signature, initial, …)')
	.action(async (opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const fields = await withSpinner('Fetching fields', config, () =>
				client.fields.list(
					{ include_inactive: opts.includeInactive, include_standard: opts.includeStandard },
					accountId,
				),
			);
			printData(fields, config, (rows) => renderTable(rows, fieldColumns));
		});
	});

const getCommand = new Command('get')
	.description('Show a field definition by ID')
	.argument('<id>', 'Field ID')
	.action(async (id, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const field = await withSpinner('Fetching field', config, () =>
				client.fields.get(id, accountId),
			);
			printData(field, config, (f) => renderKeyValue(f as unknown as Record<string, unknown>));
		});
	});

const updateCommand = new Command('update')
	.description('Update a field definition')
	.argument('<id>', 'Field ID')
	.option('--type <type>', 'Change the field type')
	.option('--name <name>', 'Field name')
	.addOption(new Option('--regex <regex>', 'Validation regex').conflicts('clearRegex'))
	.addOption(new Option('--clear-regex', 'Remove the existing validation regex').conflicts('regex'))
	.addOption(requiredOption())
	.addOption(optionalOption())
	.addOption(choicesOption())
	.addOption(displayOption())
	.addOption(new Option('--active', 'Activate the field').conflicts('inactive'))
	.addOption(new Option('--inactive', 'Deactivate the field').conflicts('active'))
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const payload: IUpdateFieldPayload = fieldOptions(opts);
			if (opts.type) payload.type = opts.type;
			if (opts.name) payload.name = opts.name;
			if (opts.clearRegex) payload.regex = null;
			else if (opts.regex !== undefined) payload.regex = opts.regex;
			if (opts.active) payload.is_active = true;
			const field = await withSpinner('Updating field', config, () =>
				client.fields.update(id, payload, accountId),
			);
			printSuccess(`Updated field ${field.id}`, config);
			printData(field, config, (f) => renderKeyValue({ id: f.id, name: f.name, type: f.type }));
		});
	});

const deleteCommand = new Command('delete')
	.alias('rm')
	.description('Delete a field definition')
	.argument('<id>', 'Field ID')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			if (!(await confirmDestructive(`Delete field ${id}?`, Boolean(opts.yes)))) return;
			await withSpinner('Deleting field', config, () => client.fields.delete(id, accountId));
			printSuccess(`Deleted field ${id}`, config);
			printData({ deleted: id }, config);
		});
	});

const validateCommand = new Command('validate')
	.description('Validate a value against a field definition')
	.argument('<id>', 'Field ID')
	.argument('<value>', 'Value to validate')
	.addOption(signerAccessCodeOption())
	.action(async (id, value, opts, command) => {
		const run = opts.signerAccessCode ? runWithPublicClient : runWithClient;
		await run(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const result = await withSpinner('Validating', config, () =>
				client.fields.validate(id, value, { signerAccessCode: opts.signerAccessCode, accountId }),
			);
			printData(result, config, (r) =>
				renderKeyValue({ success: r.success, error_message: r.error_message }),
			);
		});
	});

const validateMultipleCommand = new Command('validate-multiple')
	.description('Validate multiple field values at once')
	.requiredOption('--entries <json>', 'JSON array of { field_id, value } entries')
	.addOption(signerAccessCodeOption())
	.action(async (opts, command) => {
		const run = opts.signerAccessCode ? runWithPublicClient : runWithClient;
		await run(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const entries = parseJsonArray(opts.entries, '--entries') as IFieldValidateMultipleEntry[];
			const result = await withSpinner('Validating', config, () =>
				client.fields.validateMultiple(entries, {
					signerAccessCode: opts.signerAccessCode,
					accountId,
				}),
			);
			printData(result, config, (rows) =>
				renderTable(rows, [
					{ header: 'FIELD', value: (r) => r.field_id },
					{ header: 'SUCCESS', value: (r) => r.success },
					{ header: 'ERROR', value: (r) => r.error_message },
				]),
			);
		});
	});

const typesCommand = new Command('types')
	.description("List the platform's supported field types")
	.action(async (_opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const types = await withSpinner('Fetching field types', config, () =>
				client.fields.listTypes(),
			);
			printData(types, config, (rows) =>
				renderTable(rows, [
					{ header: 'TYPE', value: (r) => r.type },
					{ header: 'NAME', value: (r) => r.name },
				]),
			);
		});
	});

export const fieldsCommand = new Command('fields')
	.description('Manage custom field definitions used by collect assignments')
	.addCommand(createCommand)
	.addCommand(listCommand)
	.addCommand(getCommand)
	.addCommand(updateCommand)
	.addCommand(deleteCommand)
	.addCommand(validateCommand)
	.addCommand(validateMultipleCommand)
	.addCommand(typesCommand);
