
/**
 * Mapa de variables documentales.
 *
 * DOCUMENT_VARIABLE_MAP:
 * Variables directas de empresa, trabajador, obra,
 * cargo y contrato. Se conserva para compatibilidad.
 *
 * DOCUMENT_VARIABLE_CONTEXT_MAP:
 * Variables que requieren consultar el contexto
 * contractual original, anterior o nuevo.
 */


export const DOCUMENT_VARIABLE_MAP = {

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

    OBRA: "obra.nombre",
    DESCRIPCION_OBRA: "obra.descripcion",
    DIRECCION_OBRA: "obra.direccion",
    COMUNA_OBRA: "obra.comuna.nombre",
    REGION_OBRA: "obra.region.nombre",
    FECHA_INICIO_OBRA: "obra.fecha_inicio",
    FECHA_TERMINO_OBRA: "obra.fecha_termino",

    CARGO: "cargo.nombre",
    DESCRIPCION_CARGO: "cargo.descripcion",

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
 * Mapa de variables contractuales contextuales.
 *
 * Estructura esperada en los datos entregados al motor:
 *
 * contextoContractual: {
 *
 *     original: {
 *         obra: {},
 *         cargo: {},
 *         contrato: {}
 *     },
 *
 *     anterior: {
 *         obra: {},
 *         cargo: {},
 *         contrato: {}
 *     },
 *
 *     nuevo: {
 *         obra: {},
 *         cargo: {},
 *         contrato: {}
 *     }
 *
 * }
 *
 * Los tres contextos son independientes.
 * Ninguno debe sobrescribir los datos del contrato madre.
 */


export const DOCUMENT_VARIABLE_CONTEXT_MAP = {

    // =========================================
    // OBRA
    // =========================================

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


    // =========================================
    // CONSTRUCTORA
    // =========================================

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


    // =========================================
    // CARGO
    // =========================================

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


    // =========================================
    // SUELDO
    // =========================================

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


    // =========================================
    // JORNADA
    // =========================================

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


    // =========================================
    // DISTRIBUCIÓN HORARIA
    // =========================================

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


    // =========================================
    // FECHA DE TÉRMINO
    // =========================================
    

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


    // =========================================
    // TIPO DE CONTRATO
    // =========================================
    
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
    
    
    // =========================================
    // CONDICIÓN DE TÉRMINO
    // =========================================
    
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
