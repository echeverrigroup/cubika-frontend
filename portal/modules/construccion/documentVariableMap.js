/**
 * Mapa maestro de rutas de variables documentales de Cubika.
 *
 * DOCUMENT_VARIABLE_MAP conserva las rutas directas utilizadas por los
 * consumidores actuales. El motor de contexto preparará los objetos raíz
 * (empresa, trabajador, obra, cargo, contrato, etc.) antes de resolverlas.
 *
 * DOCUMENT_VARIABLE_CONTEXT_MAP resuelve condiciones contractuales que no
 * deben confundirse con los datos del contrato madre:
 * ORIGINAL, PREVIOUS y NEW son contextos independientes.
 *
 * Los nombres de contexto se normalizan en mayúsculas para coincidir con
 * DOCUMENT_VARIABLE_METADATA.
 */

export const DOCUMENT_VARIABLE_MAP = {
    // ---------------------------------------------------------
    // EMPRESA / ENTIDAD EMPLEADORA
    // ---------------------------------------------------------
    EMPRESA: "empresa.nombre",
    RUT_EMPRESA: "empresa.rut",
    EMAIL_EMPRESA: "empresa.email",
    DIRECCION_EMPRESA: "empresa.direccion",
    COMUNA_EMPRESA: "empresa.comuna.nombre",
    REGION_EMPRESA: "empresa.region.nombre",
    REPRESENTANTE_LEGAL: "empresa.representante_legal",
    RUT_REPRESENTANTE: "empresa.rut_representante",
    DIRECCION_REPRESENTANTE: "empresa.direccion_representante",
    COMUNA_REPRESENTANTE: "empresa.comuna_representante.nombre",
    REGION_REPRESENTANTE: "empresa.region_representante.nombre",
    EMPRESA_CONSTRUCTORA: "constructora.nombre",

    // ---------------------------------------------------------
    // TRABAJADOR
    // ---------------------------------------------------------
    TRABAJADOR: "trabajador.nombreCompleto",
    NOMBRES: "trabajador.nombres",
    APELLIDO_PATERNO: "trabajador.apellido_paterno",
    APELLIDO_MATERNO: "trabajador.apellido_materno",
    RUT_TRABAJADOR: "trabajador.rut",
    SEXO: "trabajador.sexo",
    ESTADO_CIVIL: "trabajador.estado_civil",
    NACIONALIDAD: "trabajador.nacionalidad",
    FECHA_NACIMIENTO: "trabajador.fecha_nacimiento",
    EMAIL_TRABAJADOR: "trabajador.email",
    TELEFONO_TRABAJADOR: "trabajador.telefono",
    DIRECCION_TRABAJADOR: "trabajador.direccion",
    COMUNA_TRABAJADOR: "trabajador.comuna.nombre",
    REGION_TRABAJADOR: "trabajador.region.nombre",
    AFP: "trabajador.afp",
    SALUD: "trabajador.salud",
    BANCO: "trabajador.banco",
    TIPO_CUENTA: "trabajador.tipo_cuenta",
    NUMERO_CUENTA: "trabajador.numero_cuenta",

    // ---------------------------------------------------------
    // OBRA / ASIGNACIÓN ACTUAL
    // ---------------------------------------------------------
    OBRA: "obra.nombre",
    DESCRIPCION_OBRA: "obra.descripcion",
    DIRECCION_OBRA: "obra.direccion",
    COMUNA_OBRA: "obra.comuna.nombre",
    REGION_OBRA: "obra.region.nombre",
    FECHA_INICIO_OBRA: "obra.fecha_inicio",
    FECHA_TERMINO_OBRA: "obra.fecha_termino",

    // ---------------------------------------------------------
    // CARGO ACTUAL
    // ---------------------------------------------------------
    CARGO: "cargo.nombre",
    DESCRIPCION_CARGO: "cargo.descripcion",

    // ---------------------------------------------------------
    // CONDICIONES CONTRACTUALES DEL CONTEXTO ACTUAL
    // ---------------------------------------------------------
    NUMERO_CONTRATO: "contrato.numero_contrato",
    TIPO_CONTRATO: "contrato.tipo_contrato_id",
    FECHA_INICIO: "contrato.fecha_inicio",
    FECHA_TERMINO: "contrato.fecha_termino",
    SUELDO: "contrato.sueldo",
    JORNADA: "contrato.jornada",
    DISTRIBUCION_HORARIA: "contrato.distribucion_horaria",
    CAUSAL_TERMINO: "contrato.causal_termino",
    OBSERVACIONES: "contrato.observaciones"
};


/**
 * Variables contractuales históricas y propuestas.
 *
 * Estructura esperada:
 *
 * contextoContractual: {
 *     original: { obra: {}, constructora: {}, cargo: {}, contrato: {} },
 *     previous: { obra: {}, constructora: {}, cargo: {}, contrato: {} },
 *     current:  { obra: {}, constructora: {}, cargo: {}, contrato: {} },
 *     new:      { obra: {}, constructora: {}, cargo: {}, contrato: {} }
 * }
 *
 * `current` forma parte del contrato normalizado del motor de contexto.
 * Las variables directas anteriores siguen utilizando las rutas raíz para
 * mantener compatibilidad con construirVariables(datos).
 */
export const DOCUMENT_VARIABLE_CONTEXT_MAP = {
    // OBRA
    OBRA_ORIGINAL: {
        contexto: "original",
        ruta: "obra.nombre"
    },
    OBRA_ANTERIOR: {
        contexto: "anterior",
        ruta: "obra.nombre"
    },
    OBRA_NUEVA: {
        contexto: "nuevo",
        ruta: "obra.nombre"
    },

    // CONSTRUCTORA
    CONSTRUCTORA_ORIGINAL: {
        contexto: "original",
        ruta: "constructora.nombre"
    },
    CONSTRUCTORA_ANTERIOR: {
        contexto: "anterior",
        ruta: "constructora.nombre"
    },
    CONSTRUCTORA_NUEVA: {
        contexto: "nuevo",
        ruta: "constructora.nombre"
    },

    // CARGO
    CARGO_ORIGINAL: {
        contexto: "original",
        ruta: "cargo.nombre"
    },
    CARGO_ANTERIOR: {
        contexto: "anterior",
        ruta: "cargo.nombre"
    },
    CARGO_NUEVO: {
        contexto: "nuevo",
        ruta: "cargo.nombre"
    },

    // SUELDO
    SUELDO_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.sueldo"
    },
    SUELDO_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.sueldo"
    },
    SUELDO_NUEVO: {
        contexto: "nuevo",
        ruta: "contrato.sueldo"
    },

    // JORNADA
    JORNADA_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.jornada"
    },
    JORNADA_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.jornada"
    },
    JORNADA_NUEVA: {
        contexto: "nuevo",
        ruta: "contrato.jornada"
    },

    // DISTRIBUCIÓN HORARIA
    DISTRIBUCION_HORARIA_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.distribucion_horaria"
    },
    DISTRIBUCION_HORARIA_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.distribucion_horaria"
    },
    DISTRIBUCION_HORARIA_NUEVA: {
        contexto: "nuevo",
        ruta: "contrato.distribucion_horaria"
    },

    // FECHA DE TÉRMINO
    FECHA_TERMINO_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.fecha_termino"
    },
    FECHA_TERMINO_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.fecha_termino"
    },
    FECHA_TERMINO_NUEVA: {
        contexto: "nuevo",
        ruta: "contrato.fecha_termino"
    },

    // TIPO DE CONTRATO
    TIPO_CONTRATO_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.tipo_contrato"
    },
    TIPO_CONTRATO_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.tipo_contrato"
    },
    TIPO_CONTRATO_NUEVO: {
        contexto: "nuevo",
        ruta: "contrato.tipo_contrato"
    },

    // CONDICIÓN / CAUSAL DE TÉRMINO
    CONDICION_TERMINO_ORIGINAL: {
        contexto: "original",
        ruta: "contrato.causal_termino"
    },
    CONDICION_TERMINO_ANTERIOR: {
        contexto: "anterior",
        ruta: "contrato.causal_termino"
    },
    CONDICION_TERMINO_NUEVA: {
        contexto: "nuevo",
        ruta: "contrato.causal_termino"
    }
};
