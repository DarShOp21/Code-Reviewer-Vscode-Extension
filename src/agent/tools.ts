import * as vscode from 'vscode';
import * as path from 'path';

export async function listFiles() {
  const files = await vscode.workspace.findFiles(
    '**/*.{js,jsx,ts,tsx,html,css}',
    '**/node_modules/**'
  );
  return files.map(f => f.fsPath);
}

export async function readFile({ filePath }: { filePath: string }) {
  const uri = vscode.Uri.file(filePath);
  return (await vscode.workspace.openTextDocument(uri)).getText();
}

export async function writeFile(
  { filePath, content }: { filePath: string; content: string }
) {
  const uri = vscode.Uri.file(filePath);
  await vscode.workspace.fs.writeFile(uri, Buffer.from(content));
  return { success: true };
}

export async function writeDocumentation(
  { directory, content }: { directory: string; content: string }
) {
  const uri = vscode.Uri.file(path.join(directory, 'DOCUMENTATION.md'));
  await vscode.workspace.fs.writeFile(uri, Buffer.from(content));
  return { success: true };
}

export async function addComments(
  { filePath, content }: { filePath: string; content: string }
) {
  const uri = vscode.Uri.file(filePath);
  await vscode.workspace.fs.writeFile(uri, Buffer.from(content));
  return { success: true };
}
