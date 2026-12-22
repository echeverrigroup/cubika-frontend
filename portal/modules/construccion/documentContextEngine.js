import { evolucionContractualService } from "../../services/evolucionContractualService.js";

const TIPOS_DOCUMENTO_VALIDOS = new Set([
    "CONTRATO",
    "ANEXO",
    "COMPLEMENTO",
    "FINIQUITO",
    "CERTIFICADO"
]);

const CAMPOS_CONTRACTUALES = [
    "obra_id",
    "cargo_id",
    "sueldo",
    "jornada_id",
    "distribucion_horaria",
    "tipo_contrato_id",
    "fecha_inicio",
    "fecha_termino",
    "causal_termino"
];

const COLECCIONES_ENTIDADES = {
    obra: ["obras"],
    cargo: ["cargos"],
    jornada: ["jornadas", "tiposJornada"],
    tipoContrato: ["tiposContrato", "tipos_contrato"],
    constructora: ["constructoras"]
};

function esObjeto(valor) {
    return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

function normalizarTipoDocumento(tipoDocumento) {
    const tipo = String(tipoDocumento ?? "").trim().toUpperCase();

    if (!TIPOS_DOCUMENTO_VALIDOS.has(tipo)) {
        throw new Error(`Tipo de documento no válido: ${tipo || "no especificado"}.`);
    }

    return tipo;
}

function obtenerFechaChile() {
    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map(parte => [parte.type, parte.value])
    );

    return `${valores.year}-${valores.month}-${valores.day}`;
}

function esFechaISOValida(valor) {
    if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return false;
    }

    const [anio, mes, dia] = valor.split("-").map(Number);
    const fecha = new Date(Date.UTC(anio, mes - 1, dia));

    return fecha.getUTCFullYear() === anio &&
        fecha.getUTCMonth() === mes - 1 &&
        fecha.getUTCDate() === dia;
}

function normalizarFechaReferencia(valor, tipoDocumento, documento) {
    const candidatos = [
        valor,
        tipoDocumento === "ANEXO" ? documento?.fecha_vigencia : null,
        tipoDocumento === "FINIQUITO"
            ? documento?.fecha_termino_efectiva ?? documento?.fecha_termino ?? documento?.fecha_fin
            : null
    ];

    const fecha = candidatos.find(candidato => candidato != null && candidato !== "")
        ?? obtenerFechaChile();

    if (!esFechaISOValida(fecha)) {
        throw new Error(
            "La fecha de referencia debe ser válida y tener formato YYYY-MM-DD."
        );
    }

    return fecha;
}

function obtenerPorRuta(objeto, ruta) {
    if (!ruta) return undefined;

    return ruta.split(".").reduce((actual, propiedad) => {
        if (actual === null || actual === undefined) return undefined;
        return actual[propiedad];
    }, objeto);
}

function obtenerIdEntidad(entidad) {
    if (!esObjeto(entidad)) return entidad ?? null;
    return entidad.id ?? entidad.value ?? entidad.codigo ?? null;
}

function buscarEntidadPorId(tipo, id, catalogos = {}) {
    if (id == null || id === "") return null;

    const colecciones = COLECCIONES_ENTIDADES[tipo] ?? [];

    for (const nombreColeccion of colecciones) {
        const lista = catalogos[nombreColeccion];
        if (!Array.isArray(lista)) continue;

        const encontrada = lista.find(item =>
            String(obtenerIdEntidad(item)) === String(id)
        );

        if (encontrada) return encontrada;
    }

    return null;
}

function resolverEntidad(tipo, id, relacionExistente, catalogos) {
    if (esObjeto(relacionExistente)) {
        const idRelacion = obtenerIdEntidad(relacionExistente);

        if (id == null || idRelacion == null || String(idRelacion) === String(id)) {
            return relacionExistente;
        }
    }

    return buscarEntidadPorId(tipo, id, catalogos) ?? null;
}

function obtenerCondicionesIniciales(contrato) {
    return {
        obra_id: contrato.obra_id ?? contrato.obra?.id ?? null,
        cargo_id: contrato.cargo_id ?? contrato.cargo?.id ?? null,
        sueldo: contrato.sueldo != null ? Number(contrato.sueldo) : null,
        jornada_id: contrato.jornada_id ?? contrato.jornada?.id ?? null,
        distribucion_horaria: contrato.distribucion_horaria ?? null,
        tipo_contrato_id: contrato.tipo_contrato_id ?? contrato.tipo_contrato?.id ?? null,
        fecha_inicio: contrato.fecha_inicio ?? null,
        fecha_termino: contrato.fecha_termino ?? null,
        causal_termino: contrato.causal_termino ?? null
    };
}

function construirCondicionesDesdeModificaciones(base, modificaciones = {}) {
    const resultado = { ...base };

    for (const campo of CAMPOS_CONTRACTUALES) {
        const cambio = modificaciones[campo];

        if (esObjeto(cambio) && Object.prototype.hasOwnProperty.call(cambio, "nuevo")) {
            resultado[campo] = cambio.nuevo;
        }
    }

    return resultado;
}

function extraerCondicionesPropuestas(documento, condicionesVigentes) {
    const evolucion = documento?.variables?._evolucion_contractual
        ?? documento?._evolucion_contractual
        ?? {};

    const contextoNuevo = documento?.contextoContractual?.nuevo
        ?? documento?.contexto_contractual?.nuevo
        ?? documento?.nuevo;

    if (esObjeto(contextoNuevo)) {
        const contratoNuevo = contextoNuevo.contrato ?? contextoNuevo;
        return {
            ...condicionesVigentes,
            ...Object.fromEntries(
                CAMPOS_CONTRACTUALES
                    .filter(campo => Object.prototype.hasOwnProperty.call(contratoNuevo, campo))
                    .map(campo => [campo, contratoNuevo[campo]])
            )
        };
    }

    return construirCondicionesDesdeModificaciones(
        condicionesVigentes,
        evolucion.modificaciones ?? {}
    );
}

function normalizarCondiciones(condiciones = {}, contrato, catalogos = {}) {
    const obraRelacion = condiciones.obra ?? (
        condiciones.obra_id != null && String(condiciones.obra_id) === String(contrato.obra_id)
            ? contrato.obra
            : null
    );
    const cargoRelacion = condiciones.cargo ?? (
        condiciones.cargo_id != null && String(condiciones.cargo_id) === String(contrato.cargo_id)
            ? contrato.cargo
            : null
    );
    const jornadaRelacion = condiciones.jornada ?? (
        condiciones.jornada_id != null && String(condiciones.jornada_id) === String(contrato.jornada_id)
            ? contrato.jornada
            : null
    );
    const tipoContratoRelacion = condiciones.tipo_contrato ?? (
        condiciones.tipo_contrato_id != null && String(condiciones.tipo_contrato_id) === String(contrato.tipo_contrato_id)
            ? contrato.tipo_contrato
            : null
    );

    const obra = resolverEntidad("obra", condiciones.obra_id, obraRelacion, catalogos);
    const cargo = resolverEntidad("cargo", condiciones.cargo_id, cargoRelacion, catalogos);
    const jornada = resolverEntidad("jornada", condiciones.jornada_id, jornadaRelacion, catalogos);
    const tipoContrato = resolverEntidad(
        "tipoContrato",
        condiciones.tipo_contrato_id,
        tipoContratoRelacion,
        catalogos
    );

    const constructora = obra?.constructora
        ?? obra?.empresa_constructora
        ?? buscarEntidadPorId("constructora", obra?.constructora_id, catalogos)
        ?? null;

    return {
        obra: obra ?? {},
        constructora: constructora ?? {},
        cargo: cargo ?? {},
        jornada: jornada ?? {},
        tipoContrato: tipoContrato ?? {},
        contrato: {
            ...condiciones,
            jornada: jornada?.nombre ?? jornada?.descripcion ?? condiciones.jornada ?? "",
            tipo_contrato: tipoContrato?.nombre ?? tipoContrato?.descripcion ?? condiciones.tipo_contrato ?? ""
        }
    };
}

function crearContextoVacio() {
    return {
        obra: {},
        constructora: {},
        cargo: {},
        jornada: {},
        tipoContrato: {},
        contrato: {}
    };
}

function obtenerDatosEntidad(contrato, entidades = {}) {
    return {
        empresa: entidades.empresa ?? contrato.empresa ?? {},
        trabajador: entidades.trabajador ?? contrato.trabajador ?? {},
        constructora: entidades.constructora ?? contrato.constructora ?? {},
        obra: entidades.obra ?? contrato.obra ?? {},
        cargo: entidades.cargo ?? contrato.cargo ?? {}
    };
}

function obtenerContextoDocumento(documento = {}) {
    return documento.contexto ?? documento.datos ?? documento;
}

/**
 * Construye un contexto documental normalizado sin modificar datos de entrada,
 * persistir información ni realizar consultas a Supabase.
 *
 * `catalogos` es opcional y permite hidratar relaciones contractuales a partir
 * de sus identificadores. Ejemplo: { obras: [], cargos: [], jornadas: [] }.
 */
export function construirContextoDocumento({
    tipoDocumento,
    contrato,
    anexos = [],
    documento = {},
    fechaReferencia,
    entidades = {},
    catalogos = {}
} = {}) {
    const tipo = normalizarTipoDocumento(tipoDocumento);

    if (!esObjeto(contrato) || !contrato.id) {
        throw new Error("Se requiere el registro del contrato madre para construir el contexto documental.");
    }

    if (!Array.isArray(anexos)) {
        throw new Error("Los anexos asociados deben entregarse como un arreglo.");
    }

    const fecha = normalizarFechaReferencia(fechaReferencia, tipo, documento);
    const contextoDocumento = obtenerContextoDocumento(documento);
    const datosEntidad = obtenerDatosEntidad(contrato, entidades);
    const condicionesOriginales = obtenerCondicionesIniciales(contrato);

    let condicionesAnteriores = { ...condicionesOriginales };
    let condicionesVigentes = { ...condicionesOriginales };

    if (tipo !== "CONTRATO") {
        const resultadoAnterior = evolucionContractualService.calcularCondicionesAnteriores(
            contrato,
            anexos,
            fecha
        );
        const resultadoVigente = evolucionContractualService.calcularCondicionesVigentes(
            contrato,
            anexos,
            fecha
        );

        condicionesAnteriores = resultadoAnterior.condiciones_actuales;
        condicionesVigentes = resultadoVigente.condiciones_actuales;
    }

    const condicionesNuevas = tipo === "ANEXO"
        ? extraerCondicionesPropuestas(contextoDocumento, condicionesVigentes)
        : null;

    const original = normalizarCondiciones(condicionesOriginales, contrato, catalogos);
    const anterior = tipo === "CONTRATO"
        ? crearContextoVacio()
        : normalizarCondiciones(condicionesAnteriores, contrato, catalogos);
    // En FINIQUITO, CURRENT representa las condiciones inmediatamente
    // anteriores al término laboral. Los anexos con vigencia en la fecha
    // efectiva de término no forman parte de esas condiciones previas.
    const condicionesContextoActual = tipo === "FINIQUITO"
        ? condicionesAnteriores
        : condicionesVigentes;

    const current = normalizarCondiciones(
        condicionesContextoActual,
        contrato,
        catalogos
    );
    const nuevo = condicionesNuevas
        ? normalizarCondiciones(condicionesNuevas, contrato, catalogos)
        : crearContextoVacio();

    const contextoContractual = {
        original,
        anterior,
        current,
        vigente: current,
        nuevo
    };

    // Las rutas directas históricas siguen encontrando sus objetos raíz.
    // Para variables generales se utiliza el contexto vigente reconstruido.
    const resultado = {
        tipoDocumento: tipo,
        fechaReferencia: fecha,
        sistema: {
            fechaActual: obtenerFechaChile()
        },
        entidades: datosEntidad,
        contextoContractual,
        documento: contextoDocumento,
        empresa: datosEntidad.empresa,
        trabajador: datosEntidad.trabajador,
        constructora: current.constructora.nombre
            ? current.constructora
            : datosEntidad.constructora,
        obra: current.obra,
        cargo: current.cargo,
        contrato: {
            ...contrato,
            ...current.contrato,
            // Estos datos identifican al contrato madre y no evolucionan.
            id: contrato.id,
            numero_contrato: contrato.numero_contrato,
            fecha_inicio: contrato.fecha_inicio
        }
    };

    // Las condiciones específicas del documento se mantienen separadas
    // y no se mezclan con el registro del contrato madre.
    return resultado;
}

export default construirContextoDocumento;
