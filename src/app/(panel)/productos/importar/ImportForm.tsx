"use client";
/**
 * Importación de fichas desde ficheros del ordenador.
 *
 * Los ficheros se envían de uno en uno: así se ve el progreso, ninguna
 * petición tarda demasiado y un fichero con errores no detiene el resto.
 */

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import Button, { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import ProgressBar from "@/components/ui/ProgressBar";
import SelectField, { type SelectOption } from "@/components/ui/SelectField";
import { importFileProblem } from "@/lib/import";
import { IMPORT_ACCEPT } from "@/lib/limits";
import { readAsBase64 } from "@/lib/read-file";
import { RESOURCES, editHref } from "@/lib/resources";
import type { ImportResult } from "@/lib/types";
import { importProductFile } from "./actions";
import styles from "./importar.module.css";

type RowState = "invalid" | "pending" | "running" | ImportResult["status"];

type Row = {
  key: string;
  file: File;
  state: RowState;
  /** Motivo si no es válido o si falló. */
  message?: string;
  result?: ImportResult;
};

const STATE_INFO: Record<RowState, { label: string; tone: BadgeTone }> = {
  invalid: { label: "No válido", tone: "danger" },
  pending: { label: "Pendiente", tone: "muted" },
  running: { label: "Importando…", tone: "warning" },
  created: { label: "Creado", tone: "success" },
  updated: { label: "Actualizado", tone: "success" },
  error: { label: "Error", tone: "danger" },
};

const products = RESOURCES.products.path;

export default function ImportForm({ brands }: { brands: SelectOption[] }) {
  const [brandId, setBrandId] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [running, setRunning] = useState(false);
  // Se lee dentro del bucle: un ref no espera a que React vuelva a pintar.
  const stopRequested = useRef(false);

  const valid = rows.filter((row) => row.state !== "invalid");
  const done = valid.filter((row) => !["pending", "running"].includes(row.state));
  const count = (state: RowState) => rows.filter((row) => row.state === state).length;
  const finished = valid.length > 0 && done.length === valid.length;

  // Avisar si se intenta cerrar la página en mitad de la importación.
  useEffect(() => {
    if (!running) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])].sort((a, b) => a.name.localeCompare(b.name, "es"));
    setRows(
      files.map((file, index) => {
        const problem = importFileProblem(file);
        return { key: `${index}-${file.name}`, file, state: problem ? "invalid" : "pending", message: problem ?? undefined };
      }),
    );
  }

  const updateRow = (key: string, changes: Partial<Row>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...changes } : row)));

  async function start() {
    setRunning(true);
    stopRequested.current = false;

    for (const row of rows) {
      if (row.state !== "pending") continue;
      if (stopRequested.current) break;
      updateRow(row.key, { state: "running" });
      try {
        const content = await readAsBase64(row.file);
        const { result, error } = await importProductFile(Number(brandId), row.file.name, content);
        if (result) {
          updateRow(row.key, { state: result.status, result, message: result.error ?? undefined });
        } else {
          updateRow(row.key, { state: "error", message: error });
        }
      } catch {
        updateRow(row.key, { state: "error", message: "No se pudo enviar el fichero. Revisa la conexión con la API." });
      }
    }

    setRunning(false);
  }

  const columns: Column<Row>[] = [
    { header: "Fichero", cell: (row) => <span className={styles.fileName}>{row.file.name}</span> },
    {
      header: "Estado",
      cell: (row) => <Badge tone={STATE_INFO[row.state].tone}>{STATE_INFO[row.state].label}</Badge>,
    },
    {
      header: "Producto",
      cell: (row) =>
        row.result?.sku && row.result.status !== "error" ? (
          <Link href={editHref(products, row.result.sku)}>{row.result.name ?? row.result.sku}</Link>
        ) : (
          <span className={styles.message}>{row.message ?? "—"}</span>
        ),
    },
    {
      header: "Imágenes",
      cell: (row) => {
        const r = row.result;
        if (!r || r.status === "error" || r.images_total === undefined) return "—";
        return r.images_failed ? (
          <span className={styles.warning}>
            {r.images_ok} de {r.images_total} ({r.images_failed} sin descargar)
          </span>
        ) : (
          `${r.images_ok} de ${r.images_total}`
        );
      },
    },
  ];

  return (
    <div className={styles.importer}>
      <div className={styles.controls}>
        <SelectField
          label="Marca"
          options={brands}
          placeholder="Elige la marca de los productos"
          value={brandId}
          onChange={(event) => setBrandId(event.target.value)}
          disabled={running}
          required
        />
        <Field
          label="Ficheros"
          type="file"
          accept={IMPORT_ACCEPT}
          multiple
          onChange={chooseFiles}
          disabled={running}
          hint="Puedes elegir varios a la vez (p. ej. todos los de la carpeta por_procesar)."
        />
      </div>

      {rows.length > 0 && (
        <>
          <div className={styles.status}>
            <ProgressBar value={valid.length ? (done.length / valid.length) * 100 : 0} label="Progreso de la importación" />
            <p className={styles.summary}>
              {done.length} de {valid.length} importados · {count("created")} creados · {count("updated")} actualizados ·{" "}
              {count("error")} con error
              {count("invalid") > 0 && ` · ${count("invalid")} no válidos (se omiten)`}
            </p>
          </div>

          <div className={styles.actions}>
            {running ? (
              <Button variant="secondary" onClick={() => (stopRequested.current = true)}>
                Detener tras el fichero actual
              </Button>
            ) : finished ? (
              <LinkButton href={products}>Ir al listado de productos</LinkButton>
            ) : (
              <Button onClick={start} disabled={!brandId || valid.length === 0}>
                Importar {valid.length - done.length} {valid.length - done.length === 1 ? "fichero" : "ficheros"}
              </Button>
            )}
            {!brandId && !running && !finished && <span className={styles.message}>Elige primero la marca.</span>}
          </div>

          <DataTable columns={columns} rows={rows} rowKey={(row) => row.key} />
        </>
      )}
    </div>
  );
}
