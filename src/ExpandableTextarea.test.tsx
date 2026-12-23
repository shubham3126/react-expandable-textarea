import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState, type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { ExpandableTextarea } from "./ExpandableTextarea";

type FormProps = Partial<ComponentProps<typeof ExpandableTextarea>> & { initial?: string };

function Form({ initial = "", ...props }: FormProps) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <ExpandableTextarea label="Description" {...props} value={value} onChange={setValue} />
      <button>Save</button>
    </>
  );
}

const field = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Description" });
const isExpanded = () => field().closest("[data-expanded]") !== null;

test("expands on Tab focus and collapses when focus leaves", async () => {
  const user = userEvent.setup();
  render(<Form />);
  expect(isExpanded()).toBe(false);
  await user.tab();
  expect(isExpanded()).toBe(true);
  await user.tab();
  expect(isExpanded()).toBe(false);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }));
});

test("expands only after the mouse button is released", async () => {
  const user = userEvent.setup();
  render(<Form />);
  await user.pointer({ keys: "[MouseLeft>]", target: field() });
  expect(isExpanded()).toBe(false);
  await user.pointer({ keys: "[/MouseLeft]", target: field() });
  expect(isExpanded()).toBe(true);
});

test("Esc collapses but keeps focus and text, and typing expands again", async () => {
  const user = userEvent.setup();
  render(<Form />);
  await user.tab();
  await user.keyboard("abc{Escape}");
  expect(isExpanded()).toBe(false);
  expect(document.activeElement).toBe(field());
  await user.keyboard("d");
  expect(isExpanded()).toBe(true);
  expect(field().value).toBe("abcd");
});

test("Esc reaches the page only when already collapsed", async () => {
  const user = userEvent.setup();
  const onEscape = vi.fn();
  render(<div onKeyDown={(e) => e.key === "Escape" && onEscape()}><Form /></div>);
  await user.tab();
  await user.keyboard("{Escape}");
  expect(onEscape).not.toHaveBeenCalled();
  await user.keyboard("{Escape}");
  expect(onEscape).toHaveBeenCalledTimes(1);
});

test("Enter opens a collapsed field without adding a line", async () => {
  const user = userEvent.setup();
  render(<Form />);
  await user.tab();
  await user.keyboard("a{Escape}{Enter}");
  expect(isExpanded()).toBe(true);
  expect(field().value).toBe("a");
  await user.keyboard("{Enter}");
  expect(field().value).toBe("a\n");
});

test("shows a counter and enforces maxLength", async () => {
  const user = userEvent.setup();
  render(<Form maxLength={5} />);
  await user.tab();
  await user.keyboard("abcdefg");
  expect(field().value).toBe("abcde");
  expect(screen.getByText("5 / 5")).toBeTruthy();
});

test("forwards ref, native props and handlers", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLTextAreaElement>();
  const onBlur = vi.fn();
  render(<Form ref={ref} name="description" required onBlur={onBlur} />);
  expect(ref.current).toBe(field());
  expect(field().name).toBe("description");
  expect(field().required).toBe(true);
  await user.tab();
  await user.tab();
  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("renders on the server", () => {
  expect(renderToString(<Form initial="hello" />)).toContain("hello");
});
