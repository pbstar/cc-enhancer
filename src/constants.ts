/**
 * 官方 Claude Code 扩展注入上下文的命令 ID。
 *
 * 这两个命令是官方扩展注册的内部命令（非公开承诺的稳定 API），
 * 但已在本机 2.1.224~2.1.228 各版本验证存在。升级可能改名/改签名，
 * 因此通过 getCommands 动态检测 + 双命令回退抵御（见 commands.ts）。
 */
export const CLAUDE_CMD = {
  /** 原生 UI 模式：读 activeTextEditor 当前文件 + 选区，注入 @路径 或 @路径#行-行 */
  native: "claude-vscode.insertAtMention",
  /** 终端模式（claudeCode.useTerminal: true） */
  terminal: "claude-code.insertAtMentioned",
} as const;

/** 本扩展注册的命令 ID */
export const CMD = {
  addFile: "ccEnhance.addFile",
  addSelection: "ccEnhance.addSelection",
} as const;