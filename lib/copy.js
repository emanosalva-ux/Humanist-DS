// Generado por `npm run build:components` desde src/. No lo edites a mano.
// src/copy/index.ts
/**
* Los textos que se repiten en la interfaz: `import { copy } from "humanist/copy"`.
*
* El nombre dice la función del texto, no sus palabras. La lista, con cuándo se usa cada uno, está en
* Foundations/Copy. Un test comprueba que la página coincide con este archivo.
*/
var copy = {
	action: {
		create: "Nuevo",
		save: "Guardar",
		saveChanges: "Guardar cambios",
		cancel: "Cancelar",
		export: "Exportar",
		remove: "Quitar",
		back: "Volver",
		previousStep: "Atrás",
		previousPage: "Anterior",
		next: "Siguiente"
	},
	status: {
		loading: "Cargando…",
		saving: "Guardando…",
		saved: "Guardado"
	},
	field: { required: "obligatorio" },
	error: {
		required: "Este campo es obligatorio",
		loadFailed: "No se pudo cargar la información. Intenta de nuevo",
		saveFailed: "No se guardaron los cambios. Intenta de nuevo",
		offline: "Sin conexión. Revisa tu red e intenta de nuevo"
	},
	toast: { changesSaved: "Cambios guardados" },
	confirm: { irreversible: "Esta acción no se puede deshacer." },
	empty: {
		noResultsTitle: "No hay resultados",
		noResultsDescription: "Prueba con otra búsqueda o cambia los filtros."
	}
};
export { copy };
