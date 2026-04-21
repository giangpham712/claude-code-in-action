import { test, expect, afterEach, describe } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallStatus, getToolLabel } from "../ToolCallStatus";

afterEach(() => {
  cleanup();
});

describe("getToolLabel", () => {
  test("returns 'Creating {path}' for str_replace_editor create", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })
    ).toBe("Creating /App.jsx");
  });

  test("returns 'Editing {path}' for str_replace_editor str_replace", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "str_replace", path: "/Card.jsx" })
    ).toBe("Editing /Card.jsx");
  });

  test("returns 'Editing {path}' for str_replace_editor insert", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "insert", path: "/utils.ts" })
    ).toBe("Editing /utils.ts");
  });

  test("returns 'Reading {path}' for str_replace_editor view", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "view", path: "/index.tsx" })
    ).toBe("Reading /index.tsx");
  });

  test("returns 'Deleting {path}' for file_manager delete", () => {
    expect(
      getToolLabel("file_manager", { command: "delete", path: "/old.jsx" })
    ).toBe("Deleting /old.jsx");
  });

  test("returns 'Renaming {path} → {new_path}' for file_manager rename", () => {
    expect(
      getToolLabel("file_manager", { command: "rename", path: "/a.jsx", new_path: "/b.jsx" })
    ).toBe("Renaming /a.jsx → /b.jsx");
  });

  test("falls back to raw toolName when args has no command", () => {
    expect(getToolLabel("str_replace_editor", {})).toBe("str_replace_editor");
  });

  test("falls back to raw toolName for unknown tools", () => {
    expect(getToolLabel("unknown_tool", { command: "foo" })).toBe("unknown_tool");
  });

  test("falls back to raw toolName when path is missing", () => {
    expect(
      getToolLabel("str_replace_editor", { command: "create" })
    ).toBe("str_replace_editor");
  });
});

describe("ToolCallStatus", () => {
  test("renders spinner for in-progress calls", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          state: "call",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.jsx" },
        }}
      />
    );

    expect(container.querySelector(".animate-spin")).toBeDefined();
    expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  });

  test("renders green dot for completed calls", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          state: "result",
          toolName: "str_replace_editor",
          args: { command: "str_replace", path: "/Card.jsx" },
          result: "ok",
        }}
      />
    );

    expect(container.querySelector(".bg-emerald-500")).toBeDefined();
    expect(screen.getByText("Editing /Card.jsx")).toBeDefined();
  });

  test("renders friendly label for file_manager rename", () => {
    render(
      <ToolCallStatus
        toolInvocation={{
          state: "result",
          toolName: "file_manager",
          args: { command: "rename", path: "/old.jsx", new_path: "/new.jsx" },
          result: "ok",
        }}
      />
    );

    expect(screen.getByText("Renaming /old.jsx → /new.jsx")).toBeDefined();
  });
});
