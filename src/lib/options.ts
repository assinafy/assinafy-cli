import { type Command, Option, type OptionValues } from '@commander-js/extra-typings';

/**
 * Attach pagination flags shared by list commands.
 *
 * Written as a generic passthrough so commander's option typing is preserved.
 */
export function addPaginationOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return command
		.option('--page <n>', 'Page number to fetch')
		.option('--per-page <n>', 'Items per page');
}

/** Attach pagination plus search. */
function addSearchListOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return addPaginationOptions(command).option('--search <query>', 'Filter by a search query');
}

/** Attach pagination plus an endpoint-specific sort option. */
export function addSortableListOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>, description: string) {
	return addPaginationOptions(command).option('--sort <field>', description);
}

/** Attach pagination, search, and endpoint-specific sorting. */
export function addListOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>, sortDescription = 'Sort by field') {
	return addSearchListOptions(command).option('--sort <field>', sortDescription);
}

/** Attach the filters shared by workspace and signer document listings. */
export function addDocumentFilterOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return command
		.option('--status <status>', 'Filter by status; separate several with commas')
		.addOption(
			new Option('--method <method>', 'Filter by signature method (virtual or collect)').choices([
				'virtual',
				'collect',
			] as const),
		)
		.option('--tags <ids>', 'Comma-separated tag IDs (AND semantics)')
		.option('--envelope <id>', 'Filter by envelope ID');
}

/** Attach the shared download flags: an explicit output path and an overwrite opt-in. */
export function addDownloadOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return command
		.option('-o, --output <path>', 'Output file path')
		.option('--force', 'Overwrite the output file if it already exists');
}

/** Key for repeating a creation whose response was lost. */
export function idempotencyKeyOption() {
	return new Option('--idempotency-key <key>', 'Creation key for recovering a lost response');
}

/** Usage counts that tag listings can include. */
export function tagCountsOption() {
	return new Option(
		'--expand <csv>',
		'Counts to include: in_use, documents_count, templates_count, default_for_templates_count',
	);
}

/** Attach the privacy flags shared by assignment, template and send commands. */
export function addHiddenSignerOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return command
		.option('--hide-signers', 'Hide the signers from each other (paid plans)')
		.option('--hide-signer-count', 'Also hide how many signers there are; needs --hide-signers');
}

export function addWorkflowOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return addHiddenSignerOptions(command)
		.option('--allow-handoff', 'Permit a verified signer to transfer the request once')
		.option(
			'--approvers <json>',
			'JSON array of {id, verification_method?} contacts who must approve before signing',
		);
}

/**
 * Attach the mutually-exclusive signer reference flags shared by assignment
 * create/estimate commands. Collect can infer signers from placed fields.
 */
export function addSignerRefOptions<
	Args extends unknown[],
	Opts extends OptionValues,
	Globals extends OptionValues,
>(command: Command<Args, Opts, Globals>) {
	return addWorkflowOptions(command)
		.addOption(
			new Option(
				'--signer-ids <csv>',
				'Comma-separated signer IDs (required for virtual unless using --signers)',
			).conflicts('signers'),
		)
		.addOption(
			new Option(
				'--signers <json>',
				'JSON array of signer refs, with verification_method, step, …',
			).conflicts('signerIds'),
		);
}
