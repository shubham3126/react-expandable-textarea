import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useExpandedLayer } from "./useExpandedLayer";

type NativeProps = Omit<
  ComponentPropsWithoutRef<"textarea">,
  "value" | "defaultValue" | "onChange" | "rows" | "className" | "style"
>;

export interface ExpandableTextareaProps extends NativeProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Hides the label visually, e.g. in a table with column headers. */
  hideLabel?: boolean;
  /** Visible rows when expanded. Longer text scrolls. */
  expandedRows?: number;
  /** Smallest expanded width in px, so narrow table cells stay usable. */
  expandedMinWidth?: number;
  /** Class for the outer element. */
  className?: string;
}

export const ExpandableTextarea = forwardRef<
  HTMLTextAreaElement,
  ExpandableTextareaProps
>(function ExpandableTextarea(
  {
    label,
    value,
    onChange,
    hideLabel = false,
    expandedRows = 8,
    expandedMinWidth = 280,
    className,
    id,
    maxLength,
    onFocus,
    onBlur,
    onKeyDown,
    onPointerDown,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stopWaiting = useRef<(() => void) | null>(null);
  const autoId = useId();
  const inputId = id ?? autoId;
  const counterId = `${autoId}-counter`;

  useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement, []);
  useExpandedLayer(expanded, fieldRef, surfaceRef, expandedMinWidth);
  useEffect(() => () => stopWaiting.current?.(), []);

  // Expanding between mouse down and mouse up moves the text under the
  // cursor, which selects text by accident. So wait for the release.
  const handlePointerDown = (event: PointerEvent<HTMLTextAreaElement>) => {
    onPointerDown?.(event);
    if (expanded || event.button !== 0) return;
    stopWaiting.current?.();
    const release = () => {
      stopWaiting.current?.();
      if (document.activeElement === textareaRef.current) setExpanded(true);
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    stopWaiting.current = () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      stopWaiting.current = null;
    };
  };

  const handleFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
    onFocus?.(event);
    if (!stopWaiting.current) setExpanded(true);
  };

  const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    onBlur?.(event);
    // Switching to another window also fires blur, but the field stays active.
    if (document.activeElement !== event.currentTarget) setExpanded(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    // Keys pressed while composing (Hindi, Japanese...) belong to the IME.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (expanded && event.key === "Escape") {
      // Otherwise Esc would also close a dialog around the form.
      event.preventDefault();
      event.stopPropagation();
      setExpanded(false);
    } else if (!expanded && (event.key === "Enter" || event.key === "ArrowDown")) {
      event.preventDefault();
      setExpanded(true);
    }
  };

  const showCounter = expanded && maxLength !== undefined;

  return (
    <div className={["ext-root", className].filter(Boolean).join(" ")}>
      <label
        htmlFor={inputId}
        className={hideLabel ? "ext-visually-hidden" : "ext-label"}
      >
        {label}
      </label>
      {/* Keeps its size while the surface is lifted out, so nothing moves. */}
      <div ref={fieldRef} className="ext-field">
        <div
          ref={surfaceRef}
          className="ext-surface"
          data-expanded={expanded || undefined}
        >
          <textarea
            {...rest}
            ref={textareaRef}
            id={inputId}
            className="ext-textarea"
            rows={expanded ? expandedRows : 1}
            value={value}
            maxLength={maxLength}
            aria-describedby={
              [describedBy, showCounter && counterId].filter(Boolean).join(" ") ||
              undefined
            }
            onChange={(event) => {
              onChange(event.target.value);
              setExpanded(true);
            }}
            onPointerDown={handlePointerDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          />
          {/* Textareas can't show "…", so the collapsed text is drawn on top. */}
          {!expanded && value !== "" && (
            <div aria-hidden="true" className="ext-preview">
              {value}
            </div>
          )}
          {showCounter && (
            <div id={counterId} className="ext-counter">
              {value.length} / {maxLength}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
