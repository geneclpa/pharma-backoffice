"use client";
/**
 * Editor de descripciones en HTML.
 *
 * Es un cuadro de texto con una barra de botones que añaden las etiquetas
 * por ti (negrita, títulos, listas…) y una pestaña de vista previa.
 * Lo que se guarda es el HTML; la API lo limpia antes de guardarlo.
 */

import { useMemo, useRef, useState } from "react";
import { countVisibleChars } from "@/lib/text";
import { useIsClient } from "@/lib/use-is-client";
import CharCounter from "./CharCounter";
import FieldShell, { useFieldIds } from "./FieldShell";
import fieldStyles from "./Field.module.css";
import styles from "./HtmlEditor.module.css";

type Props = {
  label: string;
  name: string;
  defaultValue?: string | null;
  error?: string;
  hint?: string;
  rows?: number;
  /** Máximo de caracteres visibles; muestra un contador debajo. */
  maxLength?: number;
};

type Tool = {
  label: string;
  title: string;
  /** Transforma el texto seleccionado. */
  apply: (selected: string) => string | null;
};

const wrap = (tag: string) => (text: string) => `<${tag}>${text || "texto"}</${tag}>`;

/** Lista: cada línea seleccionada se convierte en un elemento. */
const list = (tag: "ul" | "ol") => (text: string) => {
  const items = (text || "elemento")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => `  <li>${line.trim()}</li>`);
  return `<${tag}>\n${items.join("\n")}\n</${tag}>`;
};

/** Títulos H2–H6 (el H1 lo reserva la tienda para el nombre del producto). */
const HEADINGS: Tool[] = [2, 3, 4, 5, 6].map((level) => ({
  label: `H${level}`,
  title: `Título de nivel ${level}`,
  apply: wrap(`h${level}`),
}));

const TOOLS: Tool[] = [
  { label: "P", title: "Párrafo", apply: wrap("p") },
  ...HEADINGS,
  { label: "B", title: "Negrita", apply: wrap("strong") },
  { label: "I", title: "Cursiva", apply: wrap("em") },
  { label: "• Lista", title: "Lista con viñetas (una línea por elemento)", apply: list("ul") },
  { label: "1. Lista", title: "Lista numerada (una línea por elemento)", apply: list("ol") },
  {
    label: "Enlace",
    title: "Enlace",
    apply: (text) => {
      const url = window.prompt("Dirección del enlace (https://…)");
      if (!url) return null;
      return `<a href="${url.replace(/"/g, "&quot;")}">${text || url}</a>`;
    },
  },
];

export default function HtmlEditor({
  label,
  name,
  defaultValue,
  error,
  hint,
  rows = 8,
  maxLength,
}: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(undefined, error);
  const [value, setValue] = useState(defaultValue ?? "");
  const [preview, setPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // El recuento necesita el navegador; se recalcula solo cuando cambia el texto.
  const isClient = useIsClient();
  const visibleChars = useMemo(
    () => (isClient ? countVisibleChars(value) : null),
    [isClient, value],
  );

  function applyTool(tool: Tool) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { selectionStart: start, selectionEnd: end } = textarea;
    const replacement = tool.apply(value.slice(start, end));
    if (replacement === null) return;

    setValue(value.slice(0, start) + replacement + value.slice(end));

    // Volver a dejar el cursor en el editor, al final de lo insertado.
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    });
  }

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint}>
      <div className={styles.toolbar}>
        <div className={styles.tools}>
          {TOOLS.map((tool) => (
            <button
              key={tool.label}
              type="button"
              title={tool.title}
              className={styles.tool}
              onClick={() => applyTool(tool)}
              disabled={preview}
            >
              {tool.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.tool}
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "Editar" : "Vista previa"}
        </button>
      </div>

      {/* El textarea sigue en el formulario aunque esté oculto: así se envía. */}
      <textarea
        ref={textareaRef}
        id={controlId}
        name={name}
        rows={rows}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`${fieldStyles.control} ${styles.code}`}
        hidden={preview}
        {...a11yProps}
      />

      {preview && (
        <div
          className={styles.preview}
          // El HTML viene de la API, que lo limpia al guardar.
          dangerouslySetInnerHTML={{ __html: value || "<p><em>Sin contenido</em></p>" }}
        />
      )}

      {maxLength !== undefined && visibleChars !== null && (
        <CharCounter count={visibleChars} max={maxLength} />
      )}
    </FieldShell>
  );
}
