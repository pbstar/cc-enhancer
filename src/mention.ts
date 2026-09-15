import { execFile } from "child_process";
import * as vscode from "vscode";
import { DESKTOP } from "./constants";

/**
 * 生成官方 Claude Code 的 mention 文本。
 *
 * 格式逐字对齐官方实现（CLI 内 `at_mentioned` 的处理逻辑）：
 * 整文件 `@相对路径 `，选区 `@相对路径#L起始-结束 `。
 *
 * 两个容易踩的点：
 * - 行号必须 1-based。VS Code 的 Selection 是 0-based，官方 VS Code 扩展也是把
 *   0-based 行号发给 CLI、再由 CLI 统一 +1，这里同样 +1 以保持逐字一致。
 * - 尾随空格不是装饰。mention 靠空白字符终止，粘贴位置后面紧跟中文或标识符时，
 *   缺空格会让整串被当成普通文本，无法解析成文件引用。
 */
export function buildMention(uri: vscode.Uri, selection?: vscode.Selection): string {
  const rel = vscode.workspace.asRelativePath(uri, false);
  if (!selection || selection.isEmpty) return `@${rel} `;

  const start = selection.start.line + 1;
  const end = selection.end.line + 1;
  return start === end
    ? `@${rel}#L${start} `
    : `@${rel}#L${start}-${end} `;
}

/**
 * 把 Claude 桌面端切到前台，便于紧接着手动粘贴。
 *
 * 此刻引用已经写进剪贴板，切换窗口只是锦上添花，因此失败一律静默——不为了
 * 一个可选动作弹错误打扰用户。仅 macOS 有可靠实现（`open -b` 激活已运行实例，
 * 不会新建窗口）；其它平台直接跳过，宁可不做也不冒"误开新会话"的风险。
 */
export function focusDesktopApp(): void {
  if (process.platform !== "darwin") return;
  execFile("open", ["-b", DESKTOP.macBundleId], () => {
    // 意图忽略失败：应用未安装或未运行时，剪贴板内容依然可用
  });
}
