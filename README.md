# react-expandable-textarea

A text field for React that takes one line in your form and opens into a large editor when focused. The editor opens on top of the page, so nothing else moves.

Useful for descriptions and notes in dense forms and tables.

- Reserves its space, so fields and buttons below never jump
- Isn't clipped by tables or containers with `overflow: hidden`
- Opens upwards near the bottom of the screen
- Works with the keyboard
- No runtime dependencies

## Usage

```tsx
import { useState } from "react";
import { ExpandableTextarea } from "react-expandable-textarea";
import "react-expandable-textarea/styles.css";

function ProductForm() {
  const [description, setDescription] = useState("");

  return (
    <ExpandableTextarea
      label="Product description"
      value={description}
      onChange={setDescription}
      maxLength={500}
    />
  );
}
```

With React Hook Form:

```tsx
<Controller
  name="description"
  control={control}
  render={({ field }) => <ExpandableTextarea label="Description" {...field} />}
/>
```

## Props

| Prop | Type | Default |
|---|---|---|
| `label` | `string` | required |
| `value` | `string` | required |
| `onChange` | `(value: string) => void` | required |
| `hideLabel` | `boolean` | `false` |
| `expandedRows` | `number` | `8` |
| `expandedMinWidth` | `number` (px) | `280` |
| `maxLength` | `number`, also shows a counter | |
| `className` | `string`, for the outer element | |

Other textarea props (`name`, `placeholder`, `required`, `disabled`, `onBlur`, `aria-invalid`...) and `ref` go to the `<textarea>`.

## Keyboard

| Key | Action |
|---|---|
| `Tab` | Moves to the next field and collapses |
| `Esc` | Collapses, keeps focus and text |
| `Enter` or `↓` when collapsed | Expands |

## Styling

```css
.ext-root.my-field {
  --ext-height: 36px;
  --ext-accent: #15803d;
  --ext-radius: 4px;
}
```

## How it works

There is only one `<textarea>`. On focus, its wrapper is lifted into the browser's top layer with the Popover API. The element stays where it is in the DOM, so focus, caret and undo history are kept. Browsers without the Popover API fall back to `position: fixed`, which some parent styles can still clip.

## Development

```bash
npm install
npm run dev
npm test
npm run build
```

## Roadmap

- Open and close animation that respects `prefers-reduced-motion`
- Grow with content between a minimum and maximum number of rows
- `Ctrl/Cmd + Enter` to save

## License

MIT
