/**
 * Catálogo maestro de variables documentales de Cubika.
 *
 * DOCUMENT_VARIABLES conserva la estructura histórica de categorías y
 * arreglos de strings para mantener compatibilidad con los consumidores.
 * DOCUMENT_VARIABLE_METADATA define contexto, disponibilidad y formato.
 *
 * Los formatos "fecha" y "moneda" permiten que documentEngine genere
 * automáticamente sus equivalentes *_TEXTO. Los equivalentes textuales se
 * declaran también en el catálogo para que estén disponibles en el editor.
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
        "FECHA_INICIO_OBRA_TEXTO",
        "FECHA_TERMINO_OBRA",
        "FECHA_TERMINO_OBRA_TEXTO",
        "OBRA_ORIGINAL",
        "OBRA_ANTERIOR",
        "OBRA_NUEVA",
        "CAUSAL_TERMINO_ASIGNACION"
    ],

    CARGO: [
        "CARGO",
        "DESCRIPCION_CARGO",
        "CARGO_ORIGINAL",
        "CARGO_ANTERIOR",
        "CARGO_NUEVO"
    ],

    CONTRATO: [
        "NUMERO_CONTRATO",
        "TIPO_CONTRATO",
        "FECHA_INICIO",
        "FECHA_INICIO_TEXTO",
        "FECHA_VIGENCIA_TEXTO",
        "FECHA_TERMINO",
        "FECHA_TERMINO_TEXTO",
        "SUELDO",
        "SUELDO_FORMATO",
        "SUELDO_TEXTO",
        "SUELDO_ORIGINAL",
        "SUELDO_ORIGINAL_FORMATO",
        "SUELDO_ORIGINAL_TEXTO",
        "SUELDO_ANTERIOR",
        "SUELDO_ANTERIOR_FORMATO",
        "SUELDO_ANTERIOR_TEXTO",
        "SUELDO_NUEVO",
        "SUELDO_NUEVO_FORMATO",
        "SUELDO_NUEVO_TEXTO",
        "JORNADA",
        "JORNADA_ORIGINAL",
        "JORNADA_ANTERIOR",
        "JORNADA_NUEVA",
        "DISTRIBUCION_HORARIA",
        "DISTRIBUCION_HORARIA_ORIGINAL",
        "DISTRIBUCION_HORARIA_ANTERIOR",
        "DISTRIBUCION_HORARIA_NUEVA",
        "FECHA_TERMINO_ORIGINAL",
        "FECHA_TERMINO_ORIGINAL_TEXTO",
        "FECHA_TERMINO_ANTERIOR",
        "FECHA_TERMINO_ANTERIOR_TEXTO",
        "FECHA_TERMINO_NUEVA",
        "FECHA_TERMINO_NUEVA_TEXTO",
        "TIPO_CONTRATO_ORIGINAL",
        "TIPO_CONTRATO_ANTERIOR",
        "TIPO_CONTRATO_NUEVO",
        "CONDICION_TERMINO_ORIGINAL",
        "CONDICION_TERMINO_ANTERIOR",
        "CONDICION_TERMINO_NUEVA",
        "CAUSAL_TERMINO",
        "OBSERVACIONES"
    ],

    CERTIFICADOS: [
        "VALOR_PAGADO",
        "VALOR_PAGADO_FORMATO",
        "VALOR_PAGADO_TEXTO",
        "PERIODO_REMUNERACION"
    ],

    FINIQUITO: [
        "CAUSAL_FINIQUITO",
        "CONCEPTOS_FINIQUITO",
        "FINAL_FINIQUITO",
        "FINAL_FINIQUITO_TEXTO",
        "TEXTO_LIBRE_FINIQUITO"
    ],

    // ---------------------------------------------------------
    // CERTIFICADOS: variables propias de los certificados
    // ---------------------------------------------------------
    definirVariables(DOCUMENT_VARIABLES.CERTIFICADOS, {
        categoria: "CERTIFICADOS",
        contexto: "DOCUMENT",
        documentos: ["CERTIFICADO"],
        descripcion: {
            VALOR_PAGADO: "Monto de remuneración pagado al trabajador",
            VALOR_PAGADO_FORMATO: "Monto pagado con separador de miles",
            VALOR_PAGADO_TEXTO: "Monto pagado expresado en palabras",
            PERIODO_REMUNERACION: "Mes y año al que corresponde la remuneración pagada"
        }
    });
    
    metadata.VALOR_PAGADO.formato = "moneda";
    metadata.VALOR_PAGADO_FORMATO.derivadoDe = "VALOR_PAGADO";
    metadata.VALOR_PAGADO_FORMATO.formato = "moneda";
    metadata.VALOR_PAGADO_TEXTO.aliasDe = "VALOR_PAGADO";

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

function definirVariables(nombres, configuracion = {}) {
    for (const nombre of nombres) {
        metadata[nombre] = {
            categoria: configuracion.categoria,
            descripcion:
                configuracion.descripcion?.[nombre] ??
                configuracion.descripcion ??
                nombre,
            contexto: configuracion.contexto ?? "CURRENT",
            documentos: [
                ...(configuracion.documentos ?? DOCUMENTOS_GENERALES)
            ],
            modalidades: configuracion.modalidades
                ? [...configuracion.modalidades]
                : [],
            formato: configuracion.formato ?? "texto",
            interna: false,
            ...(configuracion.aliasDe
                ? { aliasDe: configuracion.aliasDe }
                : {}),
            ...(configuracion.derivadoDe
                ? { derivadoDe: configuracion.derivadoDe }
                : {})
        };
    }
}

// ---------------------------------------------------------
// SISTEMA
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.SISTEMA, {
    categoria: "SISTEMA",
    contexto: "SYSTEM",
    descripcion: {
        FECHA_ACTUAL: "Fecha actual de generación del documento",
        FECHA_ACTUAL_TEXTO: "Fecha actual expresada en palabras",
        DIA_ACTUAL: "Día actual de generación",
        MES_ACTUAL: "Mes actual de generación",
        ANIO_ACTUAL: "Año actual de generación",
        USUARIO_GENERADOR: "Nombre del usuario que genera el documento"
    }
});

metadata.FECHA_ACTUAL.formato = "fecha";
metadata.FECHA_ACTUAL_TEXTO.aliasDe = "FECHA_ACTUAL";

// ---------------------------------------------------------
// EMPRESA / ENTIDAD EMPLEADORA
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.EMPRESA, {
    categoria: "EMPRESA",
    contexto: "ENTITY",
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

for (const nombre of ["RUT_EMPRESA", "RUT_REPRESENTANTE"]) {
    metadata[nombre].formato = "identificador";
}

// ---------------------------------------------------------
// TRABAJADOR
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.TRABAJADOR, {
    categoria: "TRABAJADOR",
    contexto: "ENTITY",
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

metadata.FECHA_NACIMIENTO.formato = "fecha";
metadata.FECHA_NACIMIENTO_TEXTO.aliasDe = "FECHA_NACIMIENTO";
metadata.RUT_TRABAJADOR.formato = "identificador";
metadata.NUMERO_CUENTA.formato = "identificador";

// ---------------------------------------------------------
// CONSTRUCTORA: condiciones originales y evolutivas
// ---------------------------------------------------------
definirVariables(["CONSTRUCTORA_ORIGINAL"], {
    categoria: "CONSTRUCTORA",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// OBRA: contexto vigente y condiciones históricas
// ---------------------------------------------------------
definirVariables([
    "OBRA",
    "DESCRIPCION_OBRA",
    "DIRECCION_OBRA",
    "COMUNA_OBRA",
    "REGION_OBRA",
    "FECHA_INICIO_OBRA",
    "FECHA_INICIO_OBRA_TEXTO",
    "FECHA_TERMINO_OBRA",
    "FECHA_TERMINO_OBRA_TEXTO"
], {
    categoria: "OBRA",
    contexto: "CURRENT",
    descripcion: {
        OBRA: "Nombre de la obra correspondiente al contexto vigente del documento",
        DESCRIPCION_OBRA: "Descripción de la obra",
        DIRECCION_OBRA: "Dirección de la obra",
        COMUNA_OBRA: "Comuna donde se ubica la obra",
        REGION_OBRA: "Región donde se ubica la obra",
        FECHA_INICIO_OBRA: "Fecha de inicio de la obra",
        FECHA_INICIO_OBRA_TEXTO: "Fecha de inicio de la obra expresada en palabras",
        FECHA_TERMINO_OBRA: "Fecha de término de la obra",
        FECHA_TERMINO_OBRA_TEXTO: "Fecha de término de la obra expresada en palabras"
    }
});

metadata.FECHA_INICIO_OBRA.formato = "fecha";
metadata.FECHA_INICIO_OBRA_TEXTO.aliasDe = "FECHA_INICIO_OBRA";
metadata.FECHA_TERMINO_OBRA.formato = "fecha";
metadata.FECHA_TERMINO_OBRA_TEXTO.aliasDe = "FECHA_TERMINO_OBRA";

definirVariables(["OBRA_ORIGINAL"], {
    categoria: "OBRA",
    contexto: "ORIGINAL",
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

definirVariables(["CAUSAL_TERMINO_ASIGNACION"], {
    categoria: "OBRA",
    contexto: "DOCUMENT",
    documentos: ["ANEXO"],
    modalidades: ["TRASLADO"],
    descripcion: "Motivo del término de la asignación del trabajador a la obra anterior"
});

// ---------------------------------------------------------
// CARGO: contexto vigente y condiciones históricas
// ---------------------------------------------------------
definirVariables(["CARGO", "DESCRIPCION_CARGO"], {
    categoria: "CARGO",
    contexto: "CURRENT",
    descripcion: {
        CARGO: "Cargo correspondiente al contexto vigente del documento",
        DESCRIPCION_CARGO: "Descripción del cargo"
    }
});

definirVariables(["CARGO_ORIGINAL"], {
    categoria: "CARGO",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// CONTRATO: variables generales del contexto vigente
// ---------------------------------------------------------
definirVariables([
    "NUMERO_CONTRATO",
    "TIPO_CONTRATO",
    "FECHA_INICIO",
    "FECHA_INICIO_TEXTO",
    "FECHA_VIGENCIA_TEXTO",
    "FECHA_TERMINO",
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
    contexto: "CURRENT",
    descripcion: {
        NUMERO_CONTRATO: "Número del contrato madre asociado al documento",
        TIPO_CONTRATO: "Tipo de contrato asociado al registro contractual; el contexto normalizado deberá proporcionar su nombre legible",
        FECHA_INICIO: "Fecha de inicio del contrato",
        FECHA_INICIO_TEXTO: "Fecha de inicio del contrato expresada en palabras",
        FECHA_VIGENCIA_TEXTO: "Fecha de vigencia del documento expresada en palabras",
        FECHA_TERMINO: "Fecha de término del contrato",
        FECHA_TERMINO_TEXTO: "Fecha de término del contrato expresada en palabras",
        SUELDO: "Sueldo correspondiente al contexto vigente del documento",
        SUELDO_FORMATO: "Sueldo con separador de miles",
        SUELDO_TEXTO: "Sueldo expresado en palabras",
        JORNADA: "Jornada correspondiente al contexto vigente del documento",
        DISTRIBUCION_HORARIA: "Distribución horaria correspondiente al contexto vigente del documento",
        CAUSAL_TERMINO: "Causal de término del contrato, cuando corresponda",
        OBSERVACIONES: "Observaciones del contrato o documento"
    }
});

metadata.NUMERO_CONTRATO.formato = "identificador";
metadata.FECHA_INICIO.formato = "fecha";
metadata.FECHA_INICIO_TEXTO.aliasDe = "FECHA_INICIO";
metadata.FECHA_VIGENCIA_TEXTO.contexto = "DOCUMENT";
metadata.FECHA_TERMINO.formato = "fecha";
metadata.FECHA_TERMINO_TEXTO.aliasDe = "FECHA_TERMINO";
metadata.SUELDO.formato = "moneda";
metadata.SUELDO_TEXTO.aliasDe = "SUELDO";
metadata.SUELDO_FORMATO.derivadoDe = "SUELDO";

// ---------------------------------------------------------
// SUELDO: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["SUELDO_ORIGINAL", "SUELDO_ORIGINAL_FORMATO", "SUELDO_ORIGINAL_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    descripcion: {
        SUELDO_ORIGINAL: "Sueldo base establecido en el contrato madre",
        SUELDO_ORIGINAL_FORMATO: "Sueldo del contrato madre con separador de miles",
        SUELDO_ORIGINAL_TEXTO: "Sueldo establecido en el contrato madre expresado en palabras"
    }
});
metadata.SUELDO_ORIGINAL.formato = "moneda";
metadata.SUELDO_ORIGINAL_FORMATO.derivadoDe = "SUELDO_ORIGINAL";
metadata.SUELDO_ORIGINAL_FORMATO.formato = "moneda";
metadata.SUELDO_ORIGINAL_TEXTO.aliasDe = "SUELDO_ORIGINAL";

definirVariables(["SUELDO_ANTERIOR", "SUELDO_ANTERIOR_FORMATO", "SUELDO_ANTERIOR_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    descripcion: {
        SUELDO_ANTERIOR: "Sueldo vigente inmediatamente antes del anexo",
        SUELDO_ANTERIOR_FORMATO: "Sueldo anterior con separador de miles",
        SUELDO_ANTERIOR_TEXTO: "Sueldo vigente inmediatamente antes del anexo expresado en palabras"
    }
});
metadata.SUELDO_ANTERIOR.formato = "moneda";
metadata.SUELDO_ANTERIOR_FORMATO.derivadoDe = "SUELDO_ANTERIOR";
metadata.SUELDO_ANTERIOR_FORMATO.formato = "moneda";
metadata.SUELDO_ANTERIOR_TEXTO.aliasDe = "SUELDO_ANTERIOR";

definirVariables(["SUELDO_NUEVO", "SUELDO_NUEVO_FORMATO", "SUELDO_NUEVO_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["CAMBIO_SUELDO"],
    descripcion: {
        SUELDO_NUEVO: "Nuevo sueldo establecido mediante el anexo",
        SUELDO_NUEVO_FORMATO: "Nuevo sueldo con separador de miles",
        SUELDO_NUEVO_TEXTO: "Nuevo sueldo establecido mediante el anexo expresado en palabras"
    }
});
metadata.SUELDO_NUEVO.formato = "moneda";
metadata.SUELDO_NUEVO_FORMATO.derivadoDe = "SUELDO_NUEVO";
metadata.SUELDO_NUEVO_FORMATO.formato = "moneda";
metadata.SUELDO_NUEVO_TEXTO.aliasDe = "SUELDO_NUEVO";

// ---------------------------------------------------------
// JORNADA: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["JORNADA_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// DISTRIBUCIÓN HORARIA: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["DISTRIBUCION_HORARIA_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// FECHA DE TÉRMINO: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["FECHA_TERMINO_ORIGINAL", "FECHA_TERMINO_ORIGINAL_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: {
        FECHA_TERMINO_ORIGINAL: "Fecha de término establecida en el contrato madre",
        FECHA_TERMINO_ORIGINAL_TEXTO: "Fecha de término del contrato madre expresada en palabras"
    }
});
metadata.FECHA_TERMINO_ORIGINAL.formato = "fecha";
metadata.FECHA_TERMINO_ORIGINAL_TEXTO.aliasDe = "FECHA_TERMINO_ORIGINAL";

definirVariables(["FECHA_TERMINO_ANTERIOR", "FECHA_TERMINO_ANTERIOR_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "PREVIOUS",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: {
        FECHA_TERMINO_ANTERIOR: "Fecha de término vigente inmediatamente antes de la renovación",
        FECHA_TERMINO_ANTERIOR_TEXTO: "Fecha de término anterior expresada en palabras"
    }
});
metadata.FECHA_TERMINO_ANTERIOR.formato = "fecha";
metadata.FECHA_TERMINO_ANTERIOR_TEXTO.aliasDe = "FECHA_TERMINO_ANTERIOR";

definirVariables(["FECHA_TERMINO_NUEVA", "FECHA_TERMINO_NUEVA_TEXTO"], {
    categoria: "CONTRATO",
    contexto: "NEW",
    documentos: ["ANEXO"],
    modalidades: ["RENOVACION"],
    descripcion: {
        FECHA_TERMINO_NUEVA: "Nueva fecha de término establecida mediante la renovación",
        FECHA_TERMINO_NUEVA_TEXTO: "Nueva fecha de término expresada en palabras"
    }
});
metadata.FECHA_TERMINO_NUEVA.formato = "fecha";
metadata.FECHA_TERMINO_NUEVA_TEXTO.aliasDe = "FECHA_TERMINO_NUEVA";

// ---------------------------------------------------------
// TIPO DE CONTRATO: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["TIPO_CONTRATO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// CONDICIÓN DE TÉRMINO: valores original, anterior y nuevo
// ---------------------------------------------------------
definirVariables(["CONDICION_TERMINO_ORIGINAL"], {
    categoria: "CONTRATO",
    contexto: "ORIGINAL",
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

// ---------------------------------------------------------
// FINIQUITO: datos propios del documento
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.FINIQUITO, {
    categoria: "FINIQUITO",
    contexto: "DOCUMENT",
    documentos: ["FINIQUITO"],
    formato: "texto",
    descripcion: {
        CAUSAL_FINIQUITO: "Causal legal y subcausal de término laboral",
        CONCEPTOS_FINIQUITO: "Detalle de conceptos, descuentos y total del finiquito",
        FINAL_FINIQUITO: "Fecha efectiva de término laboral en formato dd/mm/aaaa",
        FINAL_FINIQUITO_TEXTO: "Fecha efectiva de término laboral expresada en palabras",
        TEXTO_LIBRE_FINIQUITO: "Texto adicional ingresado por el usuario para el finiquito"
    }
});
metadata.CONCEPTOS_FINIQUITO.formato = "html";

// ---------------------------------------------------------
// CERTIFICADOS: datos propios del documento
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.CERTIFICADOS, {
    categoria: "CERTIFICADOS",
    contexto: "DOCUMENT",
    documentos: ["CERTIFICADO"],
    formato: "texto",
    descripcion: {
        VALOR_PAGADO: "Monto pagado que se certifica",
        VALOR_PAGADO_FORMATO: "Monto pagado con separador de miles",
        VALOR_PAGADO_TEXTO: "Monto pagado expresado en palabras"
    }
});

metadata.VALOR_PAGADO.formato = "moneda";
metadata.VALOR_PAGADO_FORMATO.derivadoDe = "VALOR_PAGADO";
metadata.VALOR_PAGADO_FORMATO.formato = "moneda";
metadata.VALOR_PAGADO_TEXTO.aliasDe = "VALOR_PAGADO";

// ---------------------------------------------------------
// FIRMAS: marcadores procesados por el flujo de firmas actual
// ---------------------------------------------------------
definirVariables(DOCUMENT_VARIABLES.FIRMAS, {
    categoria: "FIRMAS",
    contexto: "SYSTEM",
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
    documentos: [...DOCUMENTOS_GENERALES],
    modalidades: [...MODALIDADES_ANEXO],
    formato: "identificador",
    interna: true
};

// Congela también las listas internas para evitar mutaciones accidentales.
for (const definicion of Object.values(metadata)) {
    Object.freeze(definicion.documentos);
    Object.freeze(definicion.modalidades);
    Object.freeze(definicion);
}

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
