import { Loader2 } from "lucide-react";

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>
): string {
  const path = typeof args.path === "string" ? args.path : null;

  if (toolName === "str_replace_editor" && path) {
    switch (args.command) {
      case "create":
        return `Creating ${path}`;
      case "str_replace":
      case "insert":
        return `Editing ${path}`;
      case "view":
        return `Reading ${path}`;
    }
  }

  if (toolName === "file_manager" && path) {
    switch (args.command) {
      case "delete":
        return `Deleting ${path}`;
      case "rename": {
        const newPath = typeof args.new_path === "string" ? args.new_path : null;
        return newPath ? `Renaming ${path} → ${newPath}` : `Renaming ${path}`;
      }
    }
  }

  return toolName;
}

interface ToolCallStatusProps {
  toolInvocation: {
    state: string;
    toolName: string;
    args: Record<string, unknown>;
    result?: unknown;
  };
}

export function ToolCallStatus({ toolInvocation }: ToolCallStatusProps) {
  const label = getToolLabel(toolInvocation.toolName, toolInvocation.args);
  const isComplete =
    toolInvocation.state === "result" && toolInvocation.result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isComplete ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
