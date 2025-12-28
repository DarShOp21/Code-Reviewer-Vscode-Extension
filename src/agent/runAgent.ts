import { GoogleGenAI, Type } from '@google/genai';
import { systemInstructions } from './instructions.js';
import * as vscode from 'vscode';
import { toolsDeclaration } from './toolsDeclaration.js';
import { toolRegistry } from './toolsRegistry.js';

type Mode = keyof typeof systemInstructions;

export async function runAgent(directory: string, mode: Mode) {
    
    // ✅ Get API key from VS Code settings
    const config = vscode.workspace.getConfiguration('aiCodeToolkit');
    const apiKey = config.get<string>('geminiApiKey');

    if (!apiKey) {
        vscode.window.showErrorMessage(
            'API key not configured. Please run "AI Code Toolkit: Set API Key" command.'
        );
        return;
    }

    // ✅ Initialize AI with user's API key
    const ai = new GoogleGenAI({
        apiKey: apiKey
    });

    // Validate mode
    if (!systemInstructions[mode]) {
        vscode.window.showErrorMessage(
            `Invalid mode "${mode}". Available modes: ${Object.keys(systemInstructions).join(', ')}`
        );
        return;
    }

    console.log('MODE:', mode);
    console.log('Starting agent for directory:', directory);

    const history: any[] = [
        {
            role: 'user',
            parts: [{ text: `Process project at ${directory}` }]
        }
    ];

    try {
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: `Running ${mode} analysis...`,
                cancellable: false
            },
            async (progress) => {
                progress.report({ message: 'Initializing...' });

                for (let iteration = 0; iteration < 20; iteration++) {
                    progress.report({ 
                        message: `Processing... (step ${iteration + 1}/20)`,
                        increment: 5 
                    });

                    const result = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: history,
                        config: {
                            systemInstruction: systemInstructions[mode],
                            tools: [{ functionDeclarations: toolsDeclaration }]
                        }
                    });

                    if (result.functionCalls?.length) {
                        for (const call of result.functionCalls) {
                            if (!call.name) {
                                throw new Error('Tool call missing name');
                            }

                            console.log(`Executing tool: ${call.name}`);

                            const fn = toolRegistry[call.name as keyof typeof toolRegistry];
                            if (!fn) {
                                throw new Error(`Unknown tool: ${call.name}`);
                            }

                            const toolResult = await fn(call.args ?? {});
                            
                            if (toolResult === undefined) {
                                throw new Error(`Tool ${call.name} returned undefined`);
                            }

                            history.push({
                                role: 'model',
                                parts: [{ functionCall: call }]
                            });

                            history.push({
                                role: 'user',
                                parts: [
                                    {
                                        functionResponse: {
                                            name: call.name,
                                            response: {
                                                result: toolResult
                                            }
                                        }
                                    }
                                ]
                            });
                        }

                        continue;
                    } else {
                        progress.report({ message: 'Generating report...' });

                        const doc = await vscode.workspace.openTextDocument({
                            content: result.text ?? 'No output generated',
                            language: 'markdown'
                        });

                        await vscode.window.showTextDocument(doc, { preview: false });
                        
                        vscode.window.showInformationMessage(
                            `✅ ${mode.toUpperCase()} analysis completed!`
                        );
                        
                        return;
                    }
                }

                throw new Error('Agent stopped: exceeded maximum iterations (20)');
            }
        );

    } catch (error: any) {
        console.error('Agent error:', error);
        
        // Check if it's an API key error
        if (error.message?.includes('API key') || error.message?.includes('401')) {
            vscode.window.showErrorMessage(
                'Invalid API Key. Please update it via "AI Code Toolkit: Set API Key"',
                'Update API Key'
            ).then(choice => {
                if (choice === 'Update API Key') {
                    vscode.commands.executeCommand('code-ai-toolkit.setApiKey');
                }
            });
        } else {
            vscode.window.showErrorMessage(
                `Analysis failed: ${error.message || 'Unknown error'}`
            );
        }
    }
}


// ## 🎯 User Experience Flow

// ### **First Time Installation:**

// 1. **User installs extension**
// 2. **Extension activates** → Shows welcome message:
// ```
//    🤖 Welcome to AI Code Toolkit! 
//    Please set your Google Gemini API Key to get started.
   
//    [Set API Key]  [Later]
// ```

// 3. **User clicks "Set API Key"** → Input box appears:
// ```
//    Enter your Google Gemini API Key
//    Password: ••••••••••••••••••
// ```

// 4. **User enters key** → Validation happens:
//    - ✅ Must not be empty
//    - ✅ Must start with "AIzaSy"

// 5. **Key saved** → Success message:
// ```
//    ✅ API Key saved successfully! 
//    You can now use AI Code Toolkit.
   
//    [Open Settings]