import React, {useState} from 'react';
import {Box, Text, useInput} from 'ink';
import SelectInput from 'ink-select-input';
import TextInputWrapper from './TextInputWrapper.js';
import {ProjectConfigurationManager} from '../services/projectConfigurationManager.js';
import {shortcutManager} from '../services/shortcutManager.js';
import {WorktreeService} from '../services/worktreeService.js';

interface ConfigureWorktreeProps {
	onComplete: () => void;
}

type EditMode = 'menu' | 'pattern' | 'root';

interface MenuItem {
	label: string;
	value: string;
}

const ConfigureWorktree: React.FC<ConfigureWorktreeProps> = ({onComplete}) => {
	const worktreeService = new WorktreeService();
	const projectConfig = new ProjectConfigurationManager(
		worktreeService.getGitRootPath(),
	);
	const worktreeConfig = projectConfig.getWorktreeConfig();
	const [autoDirectory, setAutoDirectory] = useState(
		worktreeConfig.autoDirectory,
	);
	const [pattern, setPattern] = useState(
		worktreeConfig.autoDirectoryPattern || '../{branch}',
	);
	const [root, setRoot] = useState(worktreeConfig.root || '');
	const [copySessionData, setCopySessionData] = useState(
		worktreeConfig.copySessionData ?? true,
	);
	const [editMode, setEditMode] = useState<EditMode>('menu');
	const [tempPattern, setTempPattern] = useState(pattern);
	const [tempRoot, setTempRoot] = useState(root);

	useInput((input, key) => {
		if (
			editMode === 'menu' &&
			shortcutManager.matchesShortcut('cancel', input, key)
		) {
			onComplete();
		}
	});

	const menuItems: MenuItem[] = [
		{
			label: `Auto Directory: ${autoDirectory ? '✅ Enabled' : '❌ Disabled'}`,
			value: 'toggle',
		},
		{
			label: `Pattern: ${pattern}`,
			value: 'pattern',
		},
		{
			label: `Root Directory: ${root || 'Not set'}`,
			value: 'root',
		},
		{
			label: `Copy Session Data: ${copySessionData ? '✅ Enabled' : '❌ Disabled'}`,
			value: 'toggleCopy',
		},
		{
			label: '💾 Save Changes',
			value: 'save',
		},
		{
			label: '← Cancel',
			value: 'cancel',
		},
	];

	const handleMenuSelect = (item: MenuItem) => {
		switch (item.value) {
			case 'toggle':
				setAutoDirectory(!autoDirectory);
				break;
			case 'pattern':
				setTempPattern(pattern);
				setEditMode('pattern');
				break;
			case 'root':
				setTempRoot(root);
				setEditMode('root');
				break;
			case 'toggleCopy':
				setCopySessionData(!copySessionData);
				break;
			case 'save':
				// Save the configuration
				projectConfig.setWorktreeConfig({
					autoDirectory,
					autoDirectoryPattern: pattern,
					copySessionData,
					root,
				});
				onComplete();
				break;
			case 'cancel':
				onComplete();
				break;
		}
	};

	const handlePatternSubmit = (value: string) => {
		if (value.trim()) {
			setPattern(value.trim());
		}
		setEditMode('menu');
	};

	const handleRootSubmit = (value: string) => {
		setRoot(value.trim());
		setEditMode('menu');
	};

	if (editMode === 'pattern') {
		return (
			<Box flexDirection="column">
				<Box marginBottom={1}>
					<Text bold color="green">
						Configure Directory Pattern
					</Text>
				</Box>

				<Box marginBottom={1}>
					<Text>Enter the pattern for automatic directory generation:</Text>
				</Box>

				<Box marginBottom={1}>
					<Text dimColor>
						Available placeholders: {'{branch}'} - full branch name
					</Text>
				</Box>

				<Box>
					<Text color="cyan">{'> '}</Text>
					<TextInputWrapper
						value={tempPattern}
						onChange={setTempPattern}
						onSubmit={handlePatternSubmit}
						placeholder="../{branch}"
					/>
				</Box>

				<Box marginTop={1}>
					<Text dimColor>Press Enter to save or Escape to cancel</Text>
				</Box>
			</Box>
		);
	}

	if (editMode === 'root') {
		return (
			<Box flexDirection="column">
				<Box marginBottom={1}>
					<Text bold color="green">
						Configure Worktree Root Directory
					</Text>
				</Box>

				<Box marginBottom={1}>
					<Text>
						Enter the absolute path for the worktree root directory:
					</Text>
				</Box>

				<Box>
					<Text color="cyan">{'> '}</Text>
					<TextInputWrapper
						value={tempRoot}
						onChange={setTempRoot}
						onSubmit={handleRootSubmit}
						placeholder="/path/to/worktrees"
					/>
				</Box>

				<Box marginTop={1}>
					<Text dimColor>Press Enter to save or Escape to cancel</Text>
				</Box>
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			<Box marginBottom={1}>
				<Text bold color="green">
					Configure Worktree Settings
				</Text>
			</Box>

			<Box marginBottom={1}>
				<Text dimColor>Configure worktree creation settings</Text>
			</Box>

			{autoDirectory && (
				<Box marginBottom={1}>
					<Text>
						Example: branch &quot;feature/my-feature&quot; → directory &quot;
						{pattern.replace('{branch}', 'feature-my-feature')}&quot;
					</Text>
				</Box>
			)}

			<SelectInput
				items={menuItems}
				onSelect={handleMenuSelect}
				isFocused={true}
			/>

			<Box marginTop={1}>
				<Text dimColor>
					Press {shortcutManager.getShortcutDisplay('cancel')} to cancel without
					saving
				</Text>
			</Box>
		</Box>
	);
};

export default ConfigureWorktree;
