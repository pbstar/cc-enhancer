import * as vscode from "vscode";
import { CLAUDE_CMD, CMD } from "./constants";
import { config } from "./config";

/** 检测某命令是否已被注册（Claude 扩展可能未安装/未启用） */
async function isRegistered(command: string): Promise<boolean> {
  const all = await vscode.commands.getCommands();
  return all.includes(command);
}

/** 选择当前应使用的官方注入命令：按终端模式优先，缺失时回退到另一个 */
async function resolveInjectCommand(): Promise<string | undefined> {
  const primary = config.useTerminal()
    ? CLAUDE_CMD.terminal
    : CLAUDE_CMD.native;
  const fallback =
    primary === CLAUDE_CMD.native ? CLAUDE_CMD.terminal : CLAUDE_CMD.native;

  if (await isRegistered(primary)) return primary;
  if (await isRegistered(fallback)) return fallback;
  return undefined;
}

/** 复用官方命令，把当前活动编辑器/选区注入 Claude 对话 */
async function inject(): Promise<void> {
  const cmd = await resolveInjectCommand();
  if (!cmd) {
    vscode.window.showWarningMessage(
      "未检测到 Claude Code 扩展，请先安装并启用 Anthropic 的 Claude Code。"
    );
    return;
  }
  await vscode.commands.executeCommand(cmd);
}

/** 统一守卫：命令执行异常转为友好提示，而不是抛给 VS Code */
async function runWithGuard(action: () => Promise<void>): Promise<void> {
  try {
    await action();
  } catch (err) {
    vscode.window.showErrorMessage(
      `加入上下文失败：${err instanceof Error ? err.message : String(err)}`
    );
  }
}

/** 命令统一在此注册 */
export function registerCommands(context: vscode.ExtensionContext): void {
  // 场景 1：编辑器选中代码 → 右键。活动编辑器即选区所在文件，直接注入。
  context.subscriptions.push(
    vscode.commands.registerCommand(CMD.addSelection, () =>
      runWithGuard(inject)
    )
  );

  // 场景 2：资源管理器右键文件 → 先打开为活动编辑器，再注入。
  context.subscriptions.push(
    vscode.commands.registerCommand(CMD.addFile, (uri?: vscode.Uri) =>
      runWithGuard(async () => {
        if (!(uri instanceof vscode.Uri)) return;
        const doc = await vscode.workspace.openTextDocument(uri);
        // preserveFocus: 打开文件但不抢走键盘焦点，让注入后焦点仍在原处
        await vscode.window.showTextDocument(doc, {
          preview: true,
          preserveFocus: true,
        });
        await inject();
      })
    )
  );
}