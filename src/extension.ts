import * as vscode from 'vscode';
import { runAgent } from './agent/runAgent.js';

export function activate(context: vscode.ExtensionContext) {
    console.log('AI Code Toolkit extension activated');

    // ✅ Check API key on activation
    checkAndPromptApiKey(context);

    // ✅ Register command to set API key
    context.subscriptions.push(
        vscode.commands.registerCommand(
            'code-ai-toolkit.setApiKey',
            async () => {
                await promptForApiKey();
            }
        )
    );

    // ✅ Register main analysis command
    context.subscriptions.push(
        vscode.commands.registerCommand(
            'code-ai-toolkit.run',
            async () => {
                try {
                    // Check if API key is configured
                    const apiKey = getApiKey();
                    if (!apiKey) {
                        const choice = await vscode.window.showErrorMessage(
                            'Google Gemini API Key not configured',
                            'Set API Key',
                            'Cancel'
                        );

                        if (choice === 'Set API Key') {
                            await promptForApiKey();
                            return;
                        } else {
                            return;
                        }
                    }

                    // Check for workspace
                    const workspace = vscode.workspace.workspaceFolders?.[0];

                    if (!workspace) {
                        vscode.window.showErrorMessage('No workspace folder open. Please open a folder first.');
                        return;
                    }

                    // Define available modes
                    const modes = [
                        { label: '🔍 Code Review & Fix', value: 'review' },
                        { label: '📝 Generate Documentation', value: 'documentation' },
                        { label: '🔄 Both (Review + Docs)', value: 'both' },
                        { label: '💬 Add Comments', value: 'comments' },
                        { label: '⚡ Performance Analysis', value: 'performance' },
                        { label: '📦 Dependency Analysis', value: 'dependencies' },
                        { label: '📊 Complexity Analysis', value: 'complexity' },
                        { label: '✨ Auto-Format Code', value: 'format' }
                    ];

                    // Show quick pick menu
                    const picked = await vscode.window.showQuickPick(
                        modes.map(m => ({
                            label: m.label,
                            description: m.value
                        })),
                        { 
                            placeHolder: 'Select analysis mode',
                            matchOnDescription: true
                        }
                    );

                    if (!picked) {
                        return;
                    }

                    const mode = picked.description as 
                        'review' | 'documentation' | 'both' | 'comments' | 
                        'performance' | 'dependencies' | 'complexity' | 'format';

                    // Run the agent
                    await runAgent(workspace.uri.fsPath, mode);

                } catch (error: any) {
                    console.error('Extension error:', error);
                    vscode.window.showErrorMessage(
                        `Failed to run analysis: ${error.message || 'Unknown error'}`
                    );
                }
            }
        )
    );

    // ✅ Add status bar item
    const statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.text = '$(code) AI Toolkit';
    statusBarItem.command = 'code-ai-toolkit.run';
    statusBarItem.tooltip = 'Run AI Code Analysis';
    statusBarItem.show();

    context.subscriptions.push(statusBarItem);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get API key from VS Code settings
 */
function getApiKey(): string | undefined {
    const config = vscode.workspace.getConfiguration('aiCodeToolkit');
    return config.get<string>('geminiApiKey');
}

/**
 * Check if API key is set, prompt if not
 */
async function checkAndPromptApiKey(context: vscode.ExtensionContext) {
    const apiKey = getApiKey();
    
    // Check if this is first activation (use global state)
    const hasPrompted = context.globalState.get<boolean>('hasPromptedForApiKey');

    if (!apiKey && !hasPrompted) {
        // Wait a bit so user sees the extension activated
        setTimeout(async () => {
            const choice = await vscode.window.showInformationMessage(
                '🤖 Welcome to AI Code Toolkit! Please set your Google Gemini API Key to get started.',
                'Set API Key',
                'Later'
            );

            if (choice === 'Set API Key') {
                await promptForApiKey();
            }

            // Mark as prompted
            context.globalState.update('hasPromptedForApiKey', true);
        }, 1000);
    }
}

/**
 * Prompt user to enter API key
 */
async function promptForApiKey(): Promise<void> {
    const apiKey = await vscode.window.showInputBox({
        prompt: 'Enter your Google Gemini API Key',
        placeHolder: 'AIzaSy...',
        password: true,  // Mask the input
        ignoreFocusOut: true,
        validateInput: (value) => {
            if (!value || value.trim().length === 0) {
                return 'API Key cannot be empty';
            }
            if (!value.startsWith('AIzaSy')) {
                return 'Invalid API Key format. Should start with "AIzaSy"';
            }
            return null;
        }
    });

    if (apiKey) {
        // Save to settings
        const config = vscode.workspace.getConfiguration('aiCodeToolkit');
        await config.update('geminiApiKey', apiKey, vscode.ConfigurationTarget.Global);

        vscode.window.showInformationMessage(
            '✅ API Key saved successfully! You can now use AI Code Toolkit.',
            'Open Settings'
        ).then(choice => {
            if (choice === 'Open Settings') {
                vscode.commands.executeCommand('workbench.action.openSettings', 'aiCodeToolkit');
            }
        });
    } else {
        vscode.window.showWarningMessage(
            'API Key not set. You can set it later via Command Palette: "AI Code Toolkit: Set API Key"'
        );
    }
}

export function deactivate() {
    console.log('AI Code Toolkit extension deactivated');
}