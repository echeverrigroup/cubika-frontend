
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
 * Vincula el formato a un input y, opcionalmente,
 * a un selector de tipo de documento.
 *
 * - Si existe selector: solo aplica formato cuando el código es RUT.
 * - Si no existe selector: aplica formato siempre.
 */
export function vincularFormatoRut(input, selectorTipoDocumento = null) {

    if (!input) return;

    const tieneSelector = Boolean(selectorTipoDocumento);

    const esRut = () => {

        // Sin selector, el campo siempre corresponde a un RUT.
        if (!tieneSelector) return true;

        return selectorTipoDocumento
            .selectedOptions[0]
            ?.dataset.codigo === "RUT";
    };

    let formatoAnterior = esRut();

    // Formatea también los valores que ya vienen cargados.
    if (formatoAnterior) {
        actualizarFormatoInput(input);
    }

    input.addEventListener("input", () => {

        if (!esRut()) return;

        actualizarFormatoInput(input);

    });

    // El cambio de tipo de documento solo aplica
    // cuando existe un selector asociado.
    if (tieneSelector) {

        selectorTipoDocumento.addEventListener("change", () => {

            const formatoActual = esRut();

            if (formatoActual) {

                actualizarFormatoInput(input);

            } else if (formatoAnterior) {

                input.value = normalizarRut(input.value);

            }

            formatoAnterior = formatoActual;

        });

    }
}
