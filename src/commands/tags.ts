import { Command, Option } from '@commander-js/extra-typings';
import type { IUpdateTagPayload } from '../api';
import { requireAccountId } from '../lib/client';
import { addListOptions, idempotencyKeyOption, tagCountsOption } from '../lib/options';
import { printData, printSuccess } from '../lib/output';
import { listParams } from '../lib/pagination';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { renderKeyValue, renderTagTable } from '../lib/table';

const listCommand = addListOptions(
	new Command('list').description('List workspace tags, 20 per page by default'),
	'Sort by name, created_at or updated_at (prefix with - for descending)',
)
	.addOption(tagCountsOption())
	.action(async (opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const tags = await withSpinner('Fetching tags', config, () =>
				client.tags.list({ ...listParams(opts), expand: opts.expand }, accountId),
			);
			printData(tags, config, (rows) => renderTagTable(rows, opts.expand));
		});
	});

const createCommand = new Command('create')
	.description('Create a tag')
	.requiredOption('--name <name>', 'Tag name (unique per workspace)')
	.option('--color <hex>', '6-char hex color, with or without leading #')
	.addOption(idempotencyKeyOption())
	.action(async (opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const tag = await withSpinner('Creating tag', config, () =>
				client.tags.create({ name: opts.name, color: opts.color }, accountId, {
					idempotencyKey: opts.idempotencyKey,
				}),
			);
			printSuccess(`Created tag ${tag.id}`, config);
			printData(tag, config, (t) => renderKeyValue({ id: t.id, name: t.name, color: t.color }));
		});
	});

const updateCommand = new Command('update')
	.description('Update a tag name and/or color')
	.argument('<id>', 'Tag ID')
	.option('--name <name>', 'New name')
	.addOption(new Option('--color <hex>', '6-char hex color').conflicts('clearColor'))
	.addOption(new Option('--clear-color', 'Clear the color').conflicts('color'))
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const payload: IUpdateTagPayload = {};
			if (opts.name) payload.name = opts.name;
			if (opts.clearColor) payload.color = null;
			else if (opts.color !== undefined) payload.color = opts.color;
			const tag = await withSpinner('Updating tag', config, () =>
				client.tags.update(id, payload, accountId),
			);
			printSuccess(`Updated tag ${tag.id}`, config);
			printData(tag, config, (t) => renderKeyValue({ id: t.id, name: t.name, color: t.color }));
		});
	});

const deleteCommand = new Command('delete')
	.alias('rm')
	.description('Delete a tag')
	.argument('<id>', 'Tag ID')
	.option('--force', 'Detach the tag from everything first')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			if (!(await confirmDestructive(`Delete tag ${id}?`, Boolean(opts.yes)))) return;
			const result = await withSpinner('Deleting tag', config, () =>
				client.tags.delete(id, { force: opts.force, accountId }),
			);
			printSuccess(`Deleted tag ${id}`, config);
			printData(result, config);
		});
	});

export const tagsCommand = new Command('tags')
	.description('Manage workspace tags')
	.addCommand(listCommand)
	.addCommand(createCommand)
	.addCommand(updateCommand)
	.addCommand(deleteCommand);
