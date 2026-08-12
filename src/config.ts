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
};