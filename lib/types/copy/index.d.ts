/**
 * Los textos que se repiten en la interfaz: `import { copy } from "humanist/copy"`.
 *
 * El nombre dice la función del texto, no sus palabras. La lista, con cuándo se usa cada uno, está en
 * Foundations/Copy. Un test comprueba que la página coincide con este archivo.
 */
export declare const copy: {
    readonly action: {
        readonly create: "Nuevo";
        readonly save: "Guardar";
        readonly saveChanges: "Guardar cambios";
        readonly cancel: "Cancelar";
        readonly export: "Exportar";
        readonly remove: "Quitar";
        readonly back: "Volver";
        readonly previousStep: "Atrás";
        readonly previousPage: "Anterior";
        readonly next: "Siguiente";
    };
    readonly status: {
        readonly loading: "Cargando…";
        readonly saving: "Guardando…";
        readonly saved: "Guardado";
    };
    readonly field: {
        readonly required: "obligatorio";
    };
    readonly error: {
        readonly required: "Este campo es obligatorio";
        readonly loadFailed: "No se pudo cargar la información. Intenta de nuevo";
        readonly saveFailed: "No se guardaron los cambios. Intenta de nuevo";
        readonly offline: "Sin conexión. Revisa tu red e intenta de nuevo";
    };
    readonly toast: {
        readonly changesSaved: "Cambios guardados";
    };
    readonly confirm: {
        readonly irreversible: "Esta acción no se puede deshacer.";
    };
    readonly empty: {
        readonly noResultsTitle: "No hay resultados";
        readonly noResultsDescription: "Prueba con otra búsqueda o cambia los filtros.";
    };
};
