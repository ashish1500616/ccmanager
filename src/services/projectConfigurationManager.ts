import {join} from 'path';
import {existsSync, readFileSync, writeFileSync} from 'fs';
import {WorktreeConfig} from '../types/index.js';

export interface ProjectConfigurationData {
	worktree?: WorktreeConfig;
}

export class ProjectConfigurationManager {
	private configPath: string;
	private config: ProjectConfigurationData = {};

	constructor(private projectRoot: string) {
		this.configPath = join(this.projectRoot, '.ccmanager.json');
		this.loadConfig();
	}

	private loadConfig(): void {
		if (existsSync(this.configPath)) {
			try {
				const configData = readFileSync(this.configPath, 'utf-8');
				this.config = JSON.parse(configData);
			} catch (error) {
				console.error('Failed to load project configuration:', error);
				this.config = {};
			}
		}
	}

	private saveConfig(): void {
		try {
			writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
		} catch (error) {
			console.error('Failed to save project configuration:', error);
		}
	}

	getWorktreeConfig(): WorktreeConfig {
		return (
			this.config.worktree || {
				autoDirectory: false,
			}
		);
	}

	setWorktreeConfig(worktreeConfig: WorktreeConfig): void {
		this.config.worktree = worktreeConfig;
		this.saveConfig();
	}
}