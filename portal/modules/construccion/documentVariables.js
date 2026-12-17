/**
 * Catálogo maestro de variables documentales de Cubika.
 *
 * DOCUMENT_VARIABLES conserva la estructura histórica de categorías y arreglos
 * de strings para mantener compatibilidad con los consumidores existentes.
 * DOCUMENT_VARIABLE_METADATA agrega contexto, compatibilidad y formato.
 */

export const DOCUMENT_VARIABLES = {
    SISTEMA: [
        "FECHA_ACTUAL",
        "FECHA_ACTUAL_TEXTO",
        "DIA_ACTUAL",
        "MES_ACTUAL",
        "ANIO_ACTUAL",
        "USUARIO_GENERADOR"
    ],

    EMPRESA: [
        "EMPRESA",
        "RUT_EMPRESA",
        "EMAIL_EMPRESA",
        "DIRECCION_EMPRESA",
        "COMUNA_EMPRESA",
        "REGION_EMPRESA",
        "REPRESENTANTE_LEGAL",
        "RUT_REPRESENTANTE",
        "DIRECCION_REPRESENTANTE",
        "COMUNA_REPRESENTANTE",
        "REGION_REPRESENTANTE",
        "EMPRESA_CONSTRUCTORA"
    ],

    TRABAJADOR: [
        "TRABAJADOR",
        "NOMBRES",
        "APELLIDO_PATERNO",
        "APELLIDO_MATERNO",
        "RUT_TRABAJADOR",
        "SEXO",
        "ESTADO_CIVIL",
        "NACIONALIDAD",
        "FECHA_NACIMIENTO",
        "FECHA_NACIMIENTO_TEXTO",
        "EMAIL_TRABAJADOR",
        "TELEFONO_TRABAJADOR",
        "DIRECCION_TRABAJADOR",
        "COMUNA_TRABAJADOR",
        "REGION_TRABAJADOR",
        "AFP",
        "SALUD",
        "BANCO",
        "TIPO_CUENTA",
        "NUMERO_CUENTA"
    ],

    
    CONSTRUCTORA: [
        "CONSTRUCTORA_ORIGINAL",
        "CONSTRUCTORA_ANTERIOR",
        "CONSTRUCTORA_NUEVA"
    ],

    
    OBRA: [
        "OBRA",
        "DESCRIPCION_OBRA",
        "DIRECCION_OBRA",
        "COMUNA_OBRA",
        "REGION_OBRA",
        "FECHA_INICIO_OBRA",
        "FECHA_TERMINO_OBRA",
        "OBRA_ORIGINAL",
        "OBRA_ANTERIOR",
        "OBRA_NUEVA",

        "CAUSAL_TERMINO_ASIGNACION"
    ],

    CARGO: [
        "CARGO",
        "DESCRIPCION_CARGO",
        "CARGO_ANTERIOR",
        "CARGO_NUEVO",
        "CARGO_ORIGINAL"
    ],

    CONTRATO: [
        "NUMERO_CONTRATO",
        "TIPO_CONTRATO",
        "FECHA_INICIO_TEXTO",
        "FECHA_VIGENCIA_TEXTO",
        "FECHA_TERMINO_TEXTO",
        "SUELDO",
        "SUELDO_FORMATO",
        "SUELDO_TEXTO",
        "SUELDO_ORIGINAL",
        "SUELDO_ANTERIOR",
        "SUELDO_NUEVO",
        "JORNADA",
        "JORNADA_ORIGINAL",
        "JORNADA_ANTERIOR",
        "JORNADA_NUEVA",
        "DISTRIBUCION_HORARIA",
        "DISTRIBUCION_HORARIA_ORIGINAL",
        "DISTRIBUCION_HORARIA_ANTERIOR",
        "DISTRIBUCION_HORARIA_NUEVA",
        "FECHA_TERMINO_ORIGINAL",
        "FECHA_TERMINO_ANTERIOR",
        "FECHA_TERMINO_NUEVA",
        
        "TIPO_CONTRATO_ORIGINAL",
        "TIPO_CONTRATO_ANTERIOR",
        "TIPO_CONTRATO_NUEVO",
        
        "CONDICION_TERMINO_ORIGINAL",
        "CONDICION_TERMINO_ANTERIOR",
        "CONDICION_TERMINO_NUEVA",
        
        "CAUSAL_TERMINO",
        "OBSERVACIONES"
    ],
    

    FINIQUITO: [
        "CAUSAL_FINIQUITO",
        "CONCEPTOS_FINIQUITO",
        "FINAL_FINIQUITO",
        "TEXTO_LIBRE_FINIQUITO"
    ],


    FIRMAS: [
        "FIRMA_EMPLEADOR",
        "FIRMA_TRABAJADOR"
    ]
};

/** Variables técnicas que el motor puede completar, pero que no se ofrecen
 * en la biblioteca normal de variables de las plantillas. */
export const INTERNAL_DOCUMENT_VARIABLES = [
    "NUMERO_DOCUMENTO"
];

const DOCUMENTOS_CONTRACTUALES = ["CONTRATO", "ANEXO"];
const DOCUMENTOS_GENERALES = [
    "CONTRATO",
    "ANEXO",
    "COMPLEMENTO",
    "FINIQUITO",
    "CERTIFICADO"
];
const MODALIDADES_ANEXO = [
    "TRASLADO",
    "CAMBIO_CARGO",
    "CAMBIO_SUELDO",
    "RENOVACION",
    "CAMBIO_JORNADA"
];

const metadata = {};

function definirVariables(nombres, configuracion) {
    for (const nombre of nombres) {
        metadata[nombre] = {
            categoria: configuracion.categoria,
            descripcion: configuracion.descripcion?.[nombre] ?? configuracion.descripcion ?? nombre,
            contexto: configuracion.contexto ?? "CURRENT",
            documentos: [...(configuracion.documentos ?? DOCUMENTOS_GENERALES)],
            modalidades: configuracion.modalidades ? [...configuracion.modalidades] : [],
            formato: configuracion.formato ?? "texto",
            interna: false
        };
    }
}

// SISTEMA

definirVariables(DOCUMENT_VARIABLES.SISTEMA, {
    categoria: "SISTEMA",
    contexto: "SYSTEM",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        FECHA_ACTUAL: "Fecha actual de generación del documento",
        FECHA_ACTUAL_TEXTO: "Fecha actual expresada en palabras",
        DIA_ACTUAL: "Día actual de generación",
        MES_ACTUAL: "Mes actual de generación",
        ANIO_ACTUAL: "Año actual de generación",
        USUARIO_GENERADOR: "Nombre del usuario que genera el documento"
    }
});

// EMPRESA

definirVariables(DOCUMENT_VARIABLES.EMPRESA, {
    categoria: "EMPRESA",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        EMPRESA: "Nombre de la empresa empleadora",
        RUT_EMPRESA: "RUT de la empresa empleadora",
        EMAIL_EMPRESA: "Correo electrónico de la empresa",
        DIRECCION_EMPRESA: "Dirección de la empresa",
        COMUNA_EMPRESA: "Comuna de la empresa",
        REGION_EMPRESA: "Región de la empresa",
        REPRESENTANTE_LEGAL: "Nombre del representante legal",
        RUT_REPRESENTANTE: "RUT del representante legal",
        DIRECCION_REPRESENTANTE: "Dirección del representante legal",
        COMUNA_REPRESENTANTE: "Comuna del representante legal",
        REGION_REPRESENTANTE: "Región del representante legal",
        EMPRESA_CONSTRUCTORA: "Nombre de la empresa constructora"
    }
});

// TRABAJADOR

definirVariables(DOCUMENT_VARIABLES.TRABAJADOR, {
    categoria: "TRABAJADOR",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        TRABAJADOR: "Nombre completo del trabajador",
        NOMBRES: "Nombres del trabajador",
        APELLIDO_PATERNO: "Apellido paterno del trabajador",
        APELLIDO_MATERNO: "Apellido materno del trabajador",
        RUT_TRABAJADOR: "RUT del trabajador",
        SEXO: "Sexo registrado del trabajador",
        ESTADO_CIVIL: "Estado civil del trabajador",
        NACIONALIDAD: "Nacionalidad del trabajador",
        FECHA_NACIMIENTO: "Fecha de nacimiento del trabajador",
        FECHA_NACIMIENTO_TEXTO: "Fecha de nacimiento expresada en palabras",
        EMAIL_TRABAJADOR: "Correo electrónico del trabajador",
        TELEFONO_TRABAJADOR: "Teléfono del trabajador",
        DIRECCION_TRABAJADOR: "Dirección del trabajador",
        COMUNA_TRABAJADOR: "Comuna del trabajador",
        REGION_TRABAJADOR: "Región del trabajador",
        AFP: "Administradora de fondos de pensiones del trabajador",
        SALUD: "Sistema de salud del trabajador",
        BANCO: "Banco del trabajador",
        TIPO_CUENTA: "Tipo de cuenta bancaria del trabajador",
        NUMERO_CUENTA: "Número de cuenta bancaria del trabajador"
    }
});

// OBRA: variables vigentes y variables históricas para anexos.
definirVariables([
    "OBRA",
    "DESCRIPCION_OBRA",
    "DIRECCION_OBRA",
    "COMUNA_OBRA",
    "REGION_OBRA",
    "FECHA_INICIO_OBRA",
    "FECHA_TERMINO_OBRA"
], {
    categoria: "OBRA",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        OBRA: "Nombre de la obra correspondiente al contexto del documento",
        DESCRIPCION_OBRA: "Descripción de la obra",
        DIRECCION_OBRA: "Dirección de la obra",
        COMUNA_OBRA: "Comuna donde se ubica la obra",
        REGION_OBRA: "Región donde se ubica la obra",
        FECHA_INICIO_OBRA: "Fecha de inicio de la obra",
        FECHA_TERMINO_OBRA: "Fecha de término de la obra"
    }
});

definirVariables(["OBRA_ORIGINAL"], {
    categoria: "OBRA",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Obra asignada en el contrato madre"
});

definirVariables(["OBRA_ANTERIOR"], {
    categoria: "OBRA",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Obra vigente inmediatamente antes del anexo"
});

definirVariables(["OBRA_NUEVA"], {
    categoria: "OBRA",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Nueva obra establecida mediante el anexo"
});


// CONSTRUCTORA: original, anterior y nueva.
definirVariables(["CONSTRUCTORA_ORIGINAL"], {
    categoria: "CONSTRUCTORA",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Constructora correspondiente a la obra del contrato madre"
});

definirVariables(["CONSTRUCTORA_ANTERIOR"], {
    categoria: "CONSTRUCTORA",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Constructora correspondiente a la obra vigente inmediatamente antes del anexo"
});

definirVariables(["CONSTRUCTORA_NUEVA"], {
    categoria: "CONSTRUCTORA",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Constructora correspondiente a la nueva obra establecida mediante el anexo"
});


// CAUSAL DE TÉRMINO DE ASIGNACIÓN A OBRA.
// Variable exclusiva de anexos de modalidad TRASLADO.

definirVariables(["CAUSAL_TERMINO_ASIGNACION"], {
    categoria: "CONTRATO",
    contexto: "CURRENT",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    formato: "texto",
    descripcion: "Motivo del término de la asignación del trabajador a la obra anterior"
});



// CARGO

definirVariables(["CARGO", "DESCRIPCION_CARGO"], {
    categoria: "CARGO",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        CARGO: "Cargo correspondiente al contexto del documento",
        DESCRIPCION_CARGO: "Descripción del cargo"
    }
});

definirVariables(["CARGO_ORIGINAL"], {
    categoria: "CARGO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_CARGO"],
    descripcion: "Cargo establecido en el contrato madre"
});

definirVariables(["CARGO_ANTERIOR"], {
    categoria: "CARGO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_CARGO"],
    descripcion: "Cargo vigente inmediatamente antes del anexo"
});

definirVariables(["CARGO_NUEVO"], {
    categoria: "CARGO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_CARGO"],
    descripcion: "Nuevo cargo establecido mediante el anexo"
});



// CONTRATO: variables generales.
definirVariables([
    "NUMERO_CONTRATO",
    "TIPO_CONTRATO",
    "FECHA_INICIO_TEXTO",
    "FECHA_VIGENCIA_TEXTO",
    "FECHA_TERMINO_TEXTO",
    "SUELDO",
    "SUELDO_FORMATO",
    "SUELDO_TEXTO",
    "JORNADA",
    "DISTRIBUCION_HORARIA",
    "CAUSAL_TERMINO",
    "OBSERVACIONES"
], {
    categoria: "CONTRATO",
    documentos: DOCUMENTOS_CONTRACTUALES,
    descripcion: {
        NUMERO_CONTRATO: "Número del contrato madre asociado al documento",
        TIPO_CONTRATO: "Tipo de contrato laboral",
        FECHA_INICIO_TEXTO: "Fecha de inicio del contrato expresada en palabras",
        FECHA_VIGENCIA_TEXTO: "Fecha de vigencia expresada en palabras",
        FECHA_TERMINO_TEXTO: "Fecha de término expresada en palabras",
        SUELDO: "Sueldo correspondiente al contexto del documento",
        SUELDO_FORMATO: "Sueldo con separador de miles",
        SUELDO_TEXTO: "Sueldo expresado en palabras",
        JORNADA: "Jornada correspondiente al contexto del documento",
        DISTRIBUCION_HORARIA: "Distribución horaria correspondiente al contexto del documento",
        CAUSAL_TERMINO: "Causal de término del contrato, cuando corresponda",
        OBSERVACIONES: "Observaciones del documento"
    }
});

// SUELDO: original, anterior y nuevo.
definirVariables(["SUELDO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    formato: "moneda",
    descripcion: "Sueldo base establecido en el contrato madre"
});

definirVariables(["SUELDO_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    formato: "moneda",
    descripcion: "Sueldo vigente inmediatamente antes del anexo"
});

definirVariables(["SUELDO_NUEVO"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    formato: "moneda",
    descripcion: "Nuevo sueldo establecido mediante el anexo"
});

// JORNADA: original, anterior y nuevo.
definirVariables(["JORNADA_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Jornada establecida en el contrato madre"
});

definirVariables(["JORNADA_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Jornada vigente inmediatamente antes del anexo"
});

definirVariables(["JORNADA_NUEVA"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Nueva jornada establecida mediante el anexo"
});

// DISTRIBUCIÓN HORARIA: texto plano en anexos.
definirVariables(["DISTRIBUCION_HORARIA_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Distribución horaria registrada en el contrato madre"
});

definirVariables(["DISTRIBUCION_HORARIA_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Distribución horaria vigente inmediatamente antes del anexo"
});

definirVariables(["DISTRIBUCION_HORARIA_NUEVA"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_JORNADA"],
    descripcion: "Nueva distribución horaria ingresada para el anexo"
});

// FECHA DE TÉRMINO: original, anterior y nueva.
definirVariables(["FECHA_TERMINO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    formato: "fecha",
    descripcion: "Fecha de término establecida en el contrato madre"
});

definirVariables(["FECHA_TERMINO_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    formato: "fecha",
    descripcion: "Fecha de término vigente inmediatamente antes de la renovación"
});

definirVariables(["FECHA_TERMINO_NUEVA"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    formato: "fecha",
    descripcion: "Nueva fecha de término establecida mediante la renovación"
});


// =========================================
// TIPO DE CONTRATO
// Original, anterior y nuevo.
// Exclusivo de anexos de renovación.
// =========================================

definirVariables(["TIPO_CONTRATO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Tipo de contrato establecido originalmente en el contrato madre"
});

definirVariables(["TIPO_CONTRATO_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Tipo de contrato vigente inmediatamente antes de la renovación"
});

definirVariables(["TIPO_CONTRATO_NUEVO"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Nuevo tipo de contrato establecido mediante la renovación"
});


// =========================================
// CONDICIÓN DE TÉRMINO
// Original, anterior y nueva.
// Exclusiva de anexos de renovación.
// =========================================

definirVariables(["CONDICION_TERMINO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "CONTRACT_ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Condición de término establecida originalmente en el contrato madre"
});


definirVariables(["CONDICION_TERMINO_ANTERIOR"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Condición de término vigente inmediatamente antes de la renovación"
});

definirVariables(["CONDICION_TERMINO_NUEVA"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: "Nueva condición de término establecida mediante la renovación"
});


// FINIQUITO: variables exclusivas del documento de término laboral.
definirVariables(DOCUMENT_VARIABLES.FINIQUITO, {
    categoria: "FINIQUITO",
    contexto: "CURRENT",
    documentos: ["FINIQUITO"],
    descripcion: {
        CAUSAL_FINIQUITO: "Causal legal y subcausal de término laboral",
        CONCEPTOS_FINIQUITO: "Detalle de conceptos, descuentos y total del finiquito",
        FINAL_FINIQUITO: "Fecha efectiva de término laboral expresada en palabras",
        TEXTO_LIBRE_FINIQUITO: "Texto adicional ingresado por el usuario para el finiquito"
    },
    formato: "texto"
});

// Los conceptos se reemplazan como HTML.
metadata.CONCEPTOS_FINIQUITO.formato = "html";


// FIRMAS: marcadores procesados por el flujo de firmas existente.
definirVariables(DOCUMENT_VARIABLES.FIRMAS, {
    categoria: "FIRMAS",
    contexto: "SYSTEM",
    documentos: DOCUMENTOS_GENERALES,
    descripcion: {
        FIRMA_EMPLEADOR: "Marcador de firma del empleador",
        FIRMA_TRABAJADOR: "Marcador de firma del trabajador"
    }
});

// Variable interna: no se ofrece en la biblioteca de plantillas.
metadata.NUMERO_DOCUMENTO = {
    categoria: "INTERNA",
    descripcion: "Número propio del documento que se está generando",
    contexto: "SYSTEM",
    documentos: DOCUMENTOS_GENERALES,
    modalidades: [...MODALIDADES_ANEXO],
    formato: "texto",
    interna: true
};

export const DOCUMENT_VARIABLE_METADATA = Object.freeze(metadata);

// Exportación compatible con los consumidores actuales.
export const DOCUMENT_VARIABLE_DESCRIPTIONS = Object.freeze(
    Object.fromEntries(
        Object.entries(DOCUMENT_VARIABLE_METADATA)
            .filter(([nombre]) => !INTERNAL_DOCUMENT_VARIABLES.includes(nombre))
            .map(([nombre, definicion]) => [nombre, definicion.descripcion])
    )
);

export const ALL_DOCUMENT_VARIABLES =
    Object.values(DOCUMENT_VARIABLES).flat();

export const DOCUMENT_VARIABLE_SET =
    new Set(ALL_DOCUMENT_VARIABLES);

export const DOCUMENT_CATEGORIES =
    Object.keys(DOCUMENT_VARIABLES);
