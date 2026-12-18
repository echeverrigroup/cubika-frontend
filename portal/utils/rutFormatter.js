
/**
 * Formateador transversal de RUT chileno.
 *
 * Permite formatear, normalizar y validar RUT.
 * También permite vincular el comportamiento
 * automáticamente a cualquier input.
 */

export function normalizarRut(valor = "") {
    return String(valor)
        .replace(/[^0-9kK]/g, "")
        .toUpperCase()
        .slice(0, 9);
}


export function formatearRut(valor = "") {

    const limpio = normalizarRut(valor);

    if (limpio.length <= 1) {
        return limpio;
    }

    const cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);

    const cuerpoFormateado = cuerpo.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "."
    );

    return `${cuerpoFormateado}-${dv}`;
}


export function validarRut(valor = "") {

    const rut = normalizarRut(valor);

    if (rut.length < 2) return false;

    const cuerpo = rut.slice(0, -1);
    const dvIngresado = rut.slice(-1);

    if (!/^\d+$/.test(cuerpo)) return false;

    let suma = 0;
    let multiplicador = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {

        suma += Number(cuerpo[i]) * multiplicador;

        multiplicador =
            multiplicador === 7
                ? 2
                : multiplicador + 1;
    }

    const resto = 11 - (suma % 11);

    const dvCalculado =
        resto === 11
            ? "0"
            : resto === 10
                ? "K"
                : String(resto);

    return dvIngresado === dvCalculado;
}


/**
 * Aplica formato automático conservando
 * razonablemente la posición del cursor.
 */
function actualizarFormatoInput(input) {

    const posicionOriginal = input.selectionStart ?? input.value.length;

    const caracteresAntes = normalizarRut(
        input.value.slice(0, posicionOriginal)
    ).length;

    const valorFormateado = formatearRut(input.value);

    input.value = valorFormateado;

    let nuevaPosicion = 0;
    let caracteresContados = 0;

    while (
        nuevaPosicion < valorFormateado.length &&
        caracteresContados < caracteresAntes
    ) {

        if (/[0-9K]/.test(valorFormateado[nuevaPosicion])) {
            caracteresContados++;
        }

        nuevaPosicion++;
    }

    input.setSelectionRange(
        nuevaPosicion,
        nuevaPosicion
    );
}


/**
 * Vincula el formato a un input y a un selector
 * de tipo de documento.
 *
 * Solo aplica formato cuando el código es RUT.
 */
export function vincularFormatoRut(input, selectorTipoDocumento) {

    if (!input || !selectorTipoDocumento) return;

    const esRut = () =>
        selectorTipoDocumento
            .selectedOptions[0]
            ?.dataset.codigo === "RUT";

    let formatoAnterior = esRut();

    if (formatoAnterior) {
        actualizarFormatoInput(input);
    }

    input.addEventListener("input", () => {

        if (!esRut()) return;

        actualizarFormatoInput(input);

    });

    selectorTipoDocumento.addEventListener("change", () => {

        const formatoActual = esRut();

        if (formatoActual) {

            actualizarFormatoInput(input);

        } else if (formatoAnterior) {

            // Retira separadores al cambiar de RUT
            // a otro tipo de documento.
            input.value = normalizarRut(input.value);

        }

        formatoAnterior = formatoActual;

    });
}
