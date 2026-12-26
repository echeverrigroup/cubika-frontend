import {
    DOCUMENT_VARIABLE_MAP,
    DOCUMENT_VARIABLE_CONTEXT_MAP
} from "./documentVariableMap.js";

import {
    DOCUMENT_VARIABLE_SET,
    DOCUMENT_VARIABLE_METADATA
} from "./documentVariables.js";


const MESES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];

const MESES_MAYUSCULA = [
    "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
    "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
];

const ZONA_HORARIA = "America/Santiago";


/* =========================================================
   FECHAS
========================================================= */

function obtenerPartesFechaChile(fecha = new Date()) {
    const date = fecha instanceof Date ? fecha : new Date(fecha);

    if (Number.isNaN(date.getTime())) return null;

    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: ZONA_HORARIA,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);

    const valores = Object.fromEntries(
        partes.map(parte => [parte.type, parte.value])
    );

    return {
        anio: Number(valores.year),
        mes: Number(valores.month),
        dia: Number(valores.day)
    };
}

function obtenerFechaChile() {
    const partes = obtenerPartesFechaChile();

    if (!partes) return "";

    return [
        String(partes.anio).padStart(4, "0"),
        String(partes.mes).padStart(2, "0"),
        String(partes.dia).padStart(2, "0")
    ].join("-");
}

function obtenerPartesFecha(valor) {
    if (valor === null || valor === undefined || valor === "") return null;

    // Las fechas ISO sin hora representan una fecha calendario, no un instante.
    if (typeof valor === "string") {
        const coincidencia = valor.match(/^(\d{4})-(\d{2})-(\d{2})$/);

        if (coincidencia) {
            const [, anio, mes, dia] = coincidencia.map(Number);
            const fechaUTC = new Date(Date.UTC(anio, mes - 1, dia));

            
            if (
                fechaUTC.getUTCFullYear() !== anio ||
                fechaUTC.getUTCMonth() !== mes - 1 ||
                fechaUTC.getUTCDate() !== dia
            ) {
                return null;
            }

            return { anio, mes, dia };
        }
    }

    // Los timestamps se interpretan en la zona horaria de Chile.
    return obtenerPartesFechaChile(valor);
}

export function formatearFechaTexto(fecha) {
    const partes = obtenerPartesFecha(fecha);

    if (!partes || partes.mes < 1 || partes.mes > 12) return "";

    return `${partes.dia} de ${MESES[partes.mes - 1]} de ${partes.anio}`;
}


/* =========================================================
   ENTIDADES Y FORMATO DE VALORES
========================================================= */

function formatearPeriodoRemuneracion(periodo) {

    if (!periodo) return "";

    const coincidencia = String(periodo).match(
        /^(\d{4})-(\d{2})$/
    );

    if (!coincidencia) return "";

    const anio = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]);

    if (mes < 1 || mes > 12) return "";

    return `${MESES[mes - 1]} de ${anio}`;
}



export function obtenerNombreCompleto(trabajador) {
    if (!trabajador) return "";

    return [
        trabajador.nombres,
        trabajador.apellido_paterno,
        trabajador.apellido_materno
    ]
        .filter(valor => valor !== null && valor !== undefined && String(valor).trim())
        .map(valor => String(valor).trim())
        .join(" ");
}

export function formatearMoneda(valor) {
    if (valor === null || valor === undefined || valor === "") return "";

    const numero = Number(valor);

    if (!Number.isFinite(numero)) return "";

    return numero.toLocaleString("es-CL", {
        maximumFractionDigits: 2
    });
}


/* =========================================================
   NÚMEROS A LETRAS
========================================================= */

const UNIDADES = [
    "", "uno", "dos", "tres", "cuatro",
    "cinco", "seis", "siete", "ocho", "nueve"
];

const DECENAS = [
    "", "diez", "veinte", "treinta", "cuarenta",
    "cincuenta", "sesenta", "setenta", "ochenta", "noventa"
];

const CENTENAS = [
    "", "ciento", "doscientos", "trescientos", "cuatrocientos",
    "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"
];

function convertirMenor100(numero) {
    const especiales = {
        0: "",
        10: "diez", 11: "once", 12: "doce", 13: "trece", 14: "catorce",
        15: "quince", 16: "dieciséis", 17: "diecisiete", 18: "dieciocho",
        19: "diecinueve", 20: "veinte", 21: "veintiuno", 22: "veintidós",
        23: "veintitrés", 24: "veinticuatro", 25: "veinticinco",
        26: "veintiséis", 27: "veintisiete", 28: "veintiocho",
        29: "veintinueve"
    };

    if (Object.prototype.hasOwnProperty.call(especiales, numero)) {
        return especiales[numero];
    }

    const decena = Math.floor(numero / 10);
    const unidad = numero % 10;

    if (!unidad) return DECENAS[decena];

    return `${DECENAS[decena]} y ${UNIDADES[unidad]}`;
}

function convertirMenor1000(numero) {
    if (numero === 0) return "";
    if (numero === 100) return "cien";

    const centenas = Math.floor(numero / 100);
    const resto = numero % 100;

    let texto = centenas ? CENTENAS[centenas] : "";

    if (resto) {
        if (texto) texto += " ";
        texto += convertirMenor100(resto);
    }

    return texto;
}

function convertirGrupo(numero, singular, plural) {
    if (!numero) return "";

    if (numero === 1) return singular;

    return `${convertirMenor1000(numero)} ${plural}`;
}

export function numeroALetras(valor) {
    if (valor === null || valor === undefined || valor === "") return "";

    const numero = Number(valor);

    if (!Number.isFinite(numero)) return "";

    if (numero === 0) return "Cero pesos";

    if (!Number.isInteger(numero)) {
        // Los montos documentales se expresan en pesos enteros.
        // No se inventa una representación para decimales.
        return "";
    }

    if (numero < 0) {
        return `Menos ${numeroALetras(Math.abs(numero)).toLowerCase()}`;
    }

    if (numero > 999999999) return "";

    const millones = Math.floor(numero / 1000000);
    const miles = Math.floor((numero % 1000000) / 1000);
    const resto = numero % 1000;

    const partes = [];

    if (millones) {
        partes.push(convertirGrupo(millones, "un millón", "millones"));
    }

    if (miles) {
        partes.push(miles === 1 ? "mil" : `${convertirMenor1000(miles)} mil`);
    }

    if (resto) {
        partes.push(convertirMenor1000(resto));
    }

    const texto = partes.join(" ").trim();
    return `${texto.charAt(0).toUpperCase()}${texto.slice(1)} pesos`;
}


/* =========================================================
   RESOLUCIÓN DE RUTAS Y CONTEXTOS
========================================================= */

export function obtenerValorRuta(objeto, ruta) {
    if (!objeto || !ruta) return null;

    return ruta.split(".").reduce((actual, propiedad) => {
        if (actual === null || actual === undefined) return null;
        return actual[propiedad];
    }, objeto);
}

function normalizarClaveContexto(contexto) {
    const clave = String(contexto ?? "").trim();

    const equivalencias = {
        ORIGINAL: "original",
        PREVIOUS: "anterior",
        ANTERIOR: "anterior",
        CURRENT: "current",
        VIGENTE: "vigente",
        NEW: "nuevo",
        NUEVO: "nuevo",
        DOCUMENT: "documento",
        DOCUMENTO: "documento",
        ENTITY: "entidades",
        ENTIDAD: "entidades",
        SYSTEM: "sistema",
        SISTEMA: "sistema"
    };

    return equivalencias[clave.toUpperCase()] ?? clave;
}

function obtenerContexto(contextos, nombre) {
    const clave = normalizarClaveContexto(nombre);

    if (clave === "current") {
        return contextos.current ?? contextos.vigente ?? {};
    }

    if (clave === "vigente") {
        return contextos.vigente ?? contextos.current ?? {};
    }

    return contextos[clave] ?? {};
}

function construirVariablesContextuales(datos) {
    const variables = {};
    const contextos = datos?.contextoContractual ?? {};

    Object.entries(DOCUMENT_VARIABLE_CONTEXT_MAP).forEach(
        ([variable, configuracion]) => {
            const contexto = obtenerContexto(
                contextos,
                configuracion.contexto
            );

            variables[variable] =
                obtenerValorRuta(contexto, configuracion.ruta) ?? "";
        }
    );

    return variables;
}


/* =========================================================
   VARIABLES DERIVADAS DESDE METADATA
========================================================= */

function generarVariablesDerivadas(variables) {
    for (const [nombre, metadata] of Object.entries(DOCUMENT_VARIABLE_METADATA)) {
        if (!metadata?.derivadoDe) continue;

        const origen = variables[metadata.derivadoDe];

        if (metadata.formato === "moneda") {
            variables[nombre] = formatearMoneda(origen);
        }
    }

    for (const [nombre, metadata] of Object.entries(DOCUMENT_VARIABLE_METADATA)) {
        if (!metadata?.aliasDe) continue;

        const origen = variables[metadata.aliasDe];

        if (origen === null || origen === undefined || origen === "") {
            variables[nombre] = "";
            continue;
        }

        const formatoOrigen =
            DOCUMENT_VARIABLE_METADATA[metadata.aliasDe]?.formato;

        if (formatoOrigen === "fecha") {
            variables[nombre] = formatearFechaTexto(origen);
        } else if (formatoOrigen === "moneda") {
            variables[nombre] = numeroALetras(origen);
        } else {
            variables[nombre] = origen;
        }
    }
}


/* =========================================================
   DISTRIBUCIÓN HORARIA
========================================================= */

function construirDistribucionHoraria(distribuciones = []) {
    if (!Array.isArray(distribuciones)) return "";

    const TEXTO_COLACION =
        "La jornada de trabajo será interrumpida por un descanso de colación de 1 hora.";

    return distribuciones
        .filter(distribucion => distribucion?.texto?.trim())
        .map(distribucion => {
            const texto = distribucion.texto.trim();

            if (distribucion.colacion) {
                return `&nbsp;&nbsp;&nbsp;&nbsp;• ${texto}, <span style="font-weight:normal;">${TEXTO_COLACION}</span>`;
            }

            return `&nbsp;&nbsp;&nbsp;&nbsp;• ${texto}.`;
        })
        .join("\n");
}

function normalizarDistribucionAnexo(distribucion) {
    if (typeof distribucion === "string") return distribucion.trim();

    if (Array.isArray(distribucion)) {
        return distribucion
            .map(item => item?.texto?.trim())
            .filter(Boolean)
            .join("\n");
    }

    return "";
}


/* =========================================================
   NORMALIZACIÓN DE ENTRADA
========================================================= */

function obtenerTipoDocumento(datos) {
    return String(
        datos?.tipoDocumento ??
        datos?.tipo_documento ??
        datos?.documento?.tipoDocumento ??
        datos?.documento?.tipo_documento ??
        ""
    ).trim().toUpperCase();
}

function obtenerFechaVigencia(datos) {
    return (
        datos?.fechaVigencia ??
        datos?.fecha_vigencia ??
        datos?.documento?.fechaVigencia ??
        datos?.documento?.fecha_vigencia ??
        datos?.fechaReferencia ??
        ""
    );
}

function resolverTipoContrato(datos, valorActual) {
    const contrato = datos?.contrato ?? {};

    const nombre =
        contrato.tipo_contrato?.nombre ??
        contrato.tipo_contrato?.descripcion ??
        (typeof contrato.tipo_contrato === "string"
            ? contrato.tipo_contrato
            : null) ??
        contrato.tipoContrato?.nombre ??
        contrato.tipoContrato?.descripcion ??
        contrato.tipoContrato ??
        datos?.contextoContractual?.current?.contrato?.tipo_contrato ??
        datos?.contextoContractual?.vigente?.contrato?.tipo_contrato ??
        "";

    // No exponer el identificador como si fuera el nombre del tipo.
    if (nombre) return nombre;

    if (typeof valorActual === "string" && !/^\d+$/.test(valorActual)) {
        return valorActual;
    }

    return "";
}

function construirVariablesSistema(datos, variables) {
    const fechaActual =
        datos?.sistema?.fechaActual ??
        datos?.fechaActual ??
        obtenerFechaChile();

    const partes = obtenerPartesFecha(fechaActual);

    variables.FECHA_ACTUAL = fechaActual;

    if (partes) {
        variables.DIA_ACTUAL = String(partes.dia);
        variables.MES_ACTUAL = MESES_MAYUSCULA[partes.mes - 1];
        variables.ANIO_ACTUAL = String(partes.anio);
    } else {
        variables.DIA_ACTUAL = "";
        variables.MES_ACTUAL = "";
        variables.ANIO_ACTUAL = "";
    }

    variables.FECHA_ACTUAL_TEXTO = formatearFechaTexto(fechaActual);

    if (datos?.usuarioGenerador !== undefined) {
        variables.USUARIO_GENERADOR = datos.usuarioGenerador ?? "";
    } else if (datos?.sistema?.usuarioGenerador !== undefined) {
        variables.USUARIO_GENERADOR = datos.sistema.usuarioGenerador ?? "";
    }
}


/* =========================================================
   CONSTRUIR VARIABLES DOCUMENTALES
========================================================= */

export function construirVariables(datos = {}) {
    const variables = {};

    // 1. Variables directas: las rutas raíz del contexto documental
    // representan las condiciones vigentes cuando se usa el Context Engine.
    Object.entries(DOCUMENT_VARIABLE_MAP).forEach(([variable, ruta]) => {
        variables[variable] = obtenerValorRuta(datos, ruta) ?? "";
    });

    // 2. Valores calculados y reglas de compatibilidad.
    variables.TRABAJADOR = obtenerNombreCompleto(datos.trabajador);

    // El tipo de contrato debe ser un nombre legible, nunca un ID.
    variables.TIPO_CONTRATO = resolverTipoContrato(
        datos,
        variables.TIPO_CONTRATO
    );

    construirVariablesSistema(datos, variables);

    // 3. Variables contextuales históricas y propuestas.
    Object.assign(variables, construirVariablesContextuales(datos));

    // Variables propias del documento.
    const documento = datos?.documento ?? {};
    
    variables.VALOR_PAGADO =
        documento.valor_pagado ?? "";
    
    variables.PERIODO_REMUNERACION =
        formatearPeriodoRemuneracion(
            documento.periodo_remuneracion
        );

    // 4. Datos especiales del documento.
    const fechaVigencia = obtenerFechaVigencia(datos);
    variables.FECHA_VIGENCIA_TEXTO = formatearFechaTexto(fechaVigencia);

    const tipoDocumento = obtenerTipoDocumento(datos);
    const distribucionHoraria = datos?.contrato?.distribucion_horaria;

    if (tipoDocumento === "ANEXO") {
        variables.DISTRIBUCION_HORARIA =
            normalizarDistribucionAnexo(distribucionHoraria);
    } else {
        variables.DISTRIBUCION_HORARIA =
            construirDistribucionHoraria(distribucionHoraria);
    }

    // 5. Las variables derivadas se generan desde la metadata del catálogo.
    // Esto incluye fechas y montos de contextos ORIGINAL, PREVIOUS y NEW.
    generarVariablesDerivadas(variables);

    // 6. Representación documental de fecha indefinida.
    // No se modifica el valor contractual original (null).
    const contratoNuevo = datos?.contextoContractual?.nuevo?.contrato;

    if (
        tipoDocumento === "ANEXO" &&
        contratoNuevo &&
        !contratoNuevo.fecha_termino &&
        !contratoNuevo.requiere_fecha_termino &&
        !contratoNuevo.requiere_condicion_termino
    ) {
        variables.FECHA_TERMINO_NUEVA = "Sin fecha de término";
        variables.FECHA_TERMINO_NUEVA_TEXTO = "Sin fecha de término";
    }

    // 7. Garantizar que las variables declaradas en el catálogo existan.
    // No se reemplazan valores ya resueltos ni se inventan datos ausentes.
    for (const nombre of DOCUMENT_VARIABLE_SET) {
        if (!Object.prototype.hasOwnProperty.call(variables, nombre)) {
            variables[nombre] = "";
        }
    }

    return variables;
}


/* =========================================================
   OBTENER VARIABLES UTILIZADAS EN UNA PLANTILLA
========================================================= */

export function obtenerVariablesPlantilla(contenido) {
    if (!contenido) return [];

    const matches = contenido.match(/{{(.*?)}}/g);

    if (!matches) return [];

    return [
        ...new Set(
            matches.map(item =>
                item
                    .replace("{{", "")
                    .replace("}}", "")
                    .trim()
            )
        )
    ];
}


/* =========================================================
   REEMPLAZAR VARIABLES
========================================================= */

export function reemplazarVariables(contenido, variables = {}) {
    if (!contenido) return "";

    let resultado = contenido;

    Object.entries(variables).forEach(([variable, valor]) => {
        // Escapar el nombre antes de incorporarlo a una expresión regular.
        const variableEscapada = variable.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`{{\\s*${variableEscapada}\\s*}}`, "g");

        resultado = resultado.replace(
            regex,
            `<strong>${valor ?? ""}</strong>`
        );
    });

    return resultado;
}


/* =========================================================
   VALIDACIÓN DE PLANTILLAS
========================================================= */

export function validarPlantilla(contenido = "") {
    const variables = obtenerVariablesPlantilla(contenido);
    const errores = [];

    variables.forEach(variable => {
        if (!DOCUMENT_VARIABLE_SET.has(variable)) {
            errores.push({
                variable,
                mensaje: `❌ {{${variable}}} no es una variable válida.`
            });
        }
    });

    return {
        valido: errores.length === 0,
        variables,
        errores,
        variablesInvalidas: errores.map(error => error.variable),
        cantidadVariables: variables.length
    };
}
