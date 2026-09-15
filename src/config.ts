import * as vscode from "vscode";

/**
 * 统一配置访问入口：业务代码禁止直接调用 vscode.workspace.getConfiguration，
 * 保证配置键与默认值集中管理、便于维护。
 */
export const config = {
  /** 是否使用终端模式（决定调用哪个官方注入命令） */
  useTerminal(): boolean {
    return vscode.workspace
      .getConfiguration("claudeCode")
      .get<boolean>("useTerminal", false);
  },

  /** 复制引用后是否自动把 Claude 桌面端切到前台（便于直接粘贴） */
  focusDesktop(): boolean {
    return vscode.workspace
      .getConfiguration("ccEnhance")
      .get<boolean>("focusDesktop", true);
  },
};