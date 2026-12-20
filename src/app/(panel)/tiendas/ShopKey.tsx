import Alert from "@/components/ui/Alert";
import CopyField from "@/components/ui/CopyField";
import styles from "./tiendas.module.css";

/** Clave recién creada, con el aviso de que no se volverá a ver. */
export default function ShopKey({ value }: { value: string }) {
  return (
    <div className={styles.full}>
      <div className={styles.stack}>
        <Alert tone="warning">
          Copia la clave ahora y pégala en el módulo de la tienda: por seguridad no se volverá a mostrar. Si la
          pierdes, tendrás que renovarla.
        </Alert>
        <div className={styles.full}>
          <CopyField label="Clave de la tienda" value={value} />
        </div>
      </div>
    </div>
  );
}
