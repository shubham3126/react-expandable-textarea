import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ExpandableTextarea } from "../src";
import "../src/styles.css";

const LONG =
  "Handle with care. The box contains glass parts packed in foam.\nKeep it upright and store it somewhere dry until it is opened.";

const cell = { padding: 8, borderTop: "1px solid #d1d5db", textAlign: "left" } as const;

function Demo() {
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState([LONG, "", "Reorder in March"]);

  return (
    <main style={{ maxWidth: 640, margin: "32px auto", padding: "0 16px", color: "#1f2937" }}>
      <h1 style={{ fontSize: 24 }}>Expandable textarea</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        <ExpandableTextarea
          label="Product description"
          placeholder="Describe the product"
          value={description}
          onChange={setDescription}
          maxLength={500}
        />
        <p>
          <label htmlFor="sku">SKU</label>
          <br />
          <input id="sku" style={{ font: "inherit", padding: 8 }} />
        </p>
        <button id="save" style={{ font: "inherit", padding: "8px 16px" }}>Save</button>
      </form>

      <h2 style={{ fontSize: 18, marginTop: 32 }}>Inside a table</h2>
      <div id="clip" style={{ overflow: "hidden", border: "1px solid #d1d5db", borderRadius: 8 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
          <thead>
            <tr>
              <th style={{ ...cell, borderTop: 0 }}>Item</th>
              <th style={{ ...cell, borderTop: 0 }}>Quantity</th>
              <th style={{ ...cell, borderTop: 0 }}>Notes</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note, row) => (
              <tr key={row}>
                <td style={cell}>Item {row + 1}</td>
                <td style={cell}>{(row + 1) * 10}</td>
                <td style={cell}>
                  <ExpandableTextarea
                    label={`Notes for item ${row + 1}`}
                    hideLabel
                    expandedRows={5}
                    placeholder="Add notes"
                    value={note}
                    onChange={(next) =>
                      setNotes((all) => all.map((n, i) => (i === row ? next : n)))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
