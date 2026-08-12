import * as vscode from "vscode";
import { registerCommands } from "./commands";

/** 插件入口：本扩展无状态，仅注册右键菜单命令 */
export function activate(context: vscode.ExtensionContext): void {
  registerCommands(context);
}

export function deactivate(): void {}