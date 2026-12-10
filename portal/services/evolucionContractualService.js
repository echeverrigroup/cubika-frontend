
/**
 * Servicio de evolución contractual.
 *
 * Reconstruye las condiciones contractuales a partir
 * del contrato original y sus anexos.
 *
 * No modifica registros ni realiza operaciones en Supabase.
 */

const CAMPOS_EVOLUTIVOS = [
    "obra_id",
    "cargo_id",
    "sueldo",
    "jornada_id",
    "distribucion_horaria",
    "tipo_contrato_id",
    "fecha_termino",
    "causal_termino"
];


function esFechaValida(fecha) {

    if (
        typeof fecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
        return false;
    }

    const [anio, mes, dia] = fecha.split("-").map(Number);

    const fechaDate = new Date(anio, mes - 1, dia);

    return (
        fechaDate.getFullYear() === anio &&
        fechaDate.getMonth() === mes - 1 &&
        fechaDate.getDate() === dia
    );
}



function obtenerCondicionesIniciales(contrato) {

    return {

        obra_id: contrato.obra_id ?? null,

        cargo_id: contrato.cargo_id ?? null,

        sueldo: contrato.sueldo != null
            ? Number(contrato.sueldo)
            : null,

        jornada_id: contrato.jornada_id ?? null,

        distribucion_horaria:
            contrato.distribucion_horaria ?? null,

        tipo_contrato_id:
            contrato.tipo_contrato_id ?? null,

        fecha_inicio:
            contrato.fecha_inicio ?? null,

        fecha_termino:
            contrato.fecha_termino ?? null,

        causal_termino:
            contrato.causal_termino ?? null

    };
}


export const evolucionContractualService = {

    /**
     * Fecha local YYYY-MM-DD.
     */
    obtenerFechaLocal() {

        const fecha = new Date();

        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    },


    /**
     * Condiciones vigentes hasta la fecha indicada,
     * incluyendo los anexos con esa misma fecha.
     */
    calcularCondicionesVigentes(
        contrato,
        anexos = [],
        fechaConsulta = this.obtenerFechaLocal()
    ) {

        return this._calcularCondiciones(
            contrato,
            anexos,
            fechaConsulta,
            true
        );
    },


    /**
     * Condiciones inmediatamente anteriores a la fecha indicada.
     *
     * Excluye los anexos cuya fecha de vigencia sea igual
     * o posterior a la fecha consultada.
     */
    calcularCondicionesAnteriores(
        contrato,
        anexos = [],
        fechaConsulta
    ) {

        return this._calcularCondiciones(
            contrato,
            anexos,
            fechaConsulta,
            false
        );
    },


    /**
     * Reconstrucción centralizada del historial contractual.
     *
     * incluirFecha:
     * true  = fecha <= consulta
     * false = fecha < consulta
     */
    _calcularCondiciones(
        contrato,
        anexos,
        fechaConsulta,
        incluirFecha
    ) {

        if (!contrato?.id) {
            throw new Error(
                "Se requiere un contrato válido para calcular su evolución."
            );
        }

        if (!Array.isArray(anexos)) {
            throw new Error(
                "Los anexos deben entregarse como un arreglo."
            );
        }

        if (!esFechaValida(fechaConsulta)) {
            throw new Error(
                "La fecha de consulta debe ser una fecha válida en formato YYYY-MM-DD."
            );
        }


        // 1. Estado inicial: contrato madre.

        const condiciones =
            obtenerCondicionesIniciales(contrato);


        // 2. Identificar anexos pertenecientes al contrato madre.

        const anexosValidos = anexos.filter(anexo => {

            return (
                String(anexo.contrato_madre_id) === String(contrato.id) &&
                String(anexo.tipo_documento).toUpperCase() === "ANEXO"
            );

        });


        // 3. Extraer las modificaciones contractuales.

        const modificaciones = anexosValidos
            .map(anexo => {

                const evolucion =
                    anexo.variables?._evolucion_contractual;

                if (!evolucion?.fecha_vigencia) {
                    return null;
                }

                return {

                    anexo_id: anexo.id,

                    numero_documento: anexo.numero_contrato,

                    tipo_anexo: evolucion.tipo_anexo,

                    fecha_vigencia: evolucion.fecha_vigencia,

                    modificaciones: evolucion.modificaciones ?? {}

                };

            })
            .filter(Boolean);


        // 4. Validar fechas y seleccionar anexos aplicables.

        const modificacionesVigentes = modificaciones
            .filter(modificacion => {

                const fecha = modificacion.fecha_vigencia;

                const numeroDocumento =
                    modificacion.numero_documento ??
                    modificacion.anexo_id;

                if (!esFechaValida(fecha)) {
                    throw new Error(
                        `El anexo ${numeroDocumento} tiene una fecha de vigencia inválida.`
                    );
                }

                return incluirFecha
                    ? fecha <= fechaConsulta
                    : fecha < fechaConsulta;

            })
            .sort((a, b) => {

                return (
                    a.fecha_vigencia.localeCompare(b.fecha_vigencia) ||
                    String(a.anexo_id).localeCompare(String(b.anexo_id))
                );

            });


        // 5. Detectar dos modificaciones del mismo campo
        //    con idéntica fecha de vigencia.

        const fechasPorCampo = new Map();

        for (const modificacion of modificacionesVigentes) {

            const cambios = modificacion.modificaciones ?? {};

            for (const campo of CAMPOS_EVOLUTIVOS) {

                if (
                    !Object.prototype.hasOwnProperty.call(
                        cambios,
                        campo
                    )
                ) {
                    continue;
                }

                const fecha = modificacion.fecha_vigencia;

                if (!fechasPorCampo.has(campo)) {
                    fechasPorCampo.set(campo, new Set());
                }

                const fechas = fechasPorCampo.get(campo);

                if (fechas.has(fecha)) {

                    throw new Error(
                        `Existe más de una modificación de ${campo} con fecha de vigencia ${fecha}. Revisa el historial contractual.`
                    );

                }

                fechas.add(fecha);

            }

        }


        // 6. Aplicar modificaciones cronológicamente.
        //    Cada cambio debe coincidir con el estado anterior.

        for (const modificacion of modificacionesVigentes) {

            const cambios = modificacion.modificaciones ?? {};

            const numeroDocumento =
                modificacion.numero_documento ??
                modificacion.anexo_id;


            for (const campo of CAMPOS_EVOLUTIVOS) {

                if (
                    !Object.prototype.hasOwnProperty.call(
                        cambios,
                        campo
                    )
                ) {
                    continue;
                }

                const cambio = cambios[campo];

                if (
                    !cambio ||
                    typeof cambio !== "object" ||
                    !Object.prototype.hasOwnProperty.call(cambio, "anterior") ||
                    !Object.prototype.hasOwnProperty.call(cambio, "nuevo")
                ) {
                    throw new Error(
                        `El anexo ${numeroDocumento} contiene una modificación incompleta para ${campo}.`
                    );
                }


                const valorAnterior = cambio.anterior;
                const valorNuevo = cambio.nuevo;


                // SUELDO

                if (campo === "sueldo") {

                    const anterior = Number(valorAnterior);
                    const nuevo = Number(valorNuevo);

                    if (
                        !Number.isFinite(anterior) ||
                        !Number.isFinite(nuevo) ||
                        anterior <= 0 ||
                        nuevo <= 0
                    ) {
                        throw new Error(
                            `El anexo ${numeroDocumento} contiene valores de sueldo inválidos.`
                        );
                    }

                    if (Number(condiciones.sueldo) !== anterior) {
                        throw new Error(
                            `Existe una inconsistencia en la evolución del sueldo del anexo ${numeroDocumento}. El sueldo anterior no coincide con el sueldo reconstruido.`
                        );
                    }

                    condiciones.sueldo = nuevo;

                    continue;
                }


                // JORNADA

                if (campo === "jornada_id") {

                    if (!valorAnterior || !valorNuevo) {
                        throw new Error(
                            `El anexo ${numeroDocumento} contiene identificadores de jornada inválidos.`
                        );
                    }

                    if (
                        String(condiciones.jornada_id) !==
                        String(valorAnterior)
                    ) {
                        throw new Error(
                            `Existe una inconsistencia en la evolución de la jornada del anexo ${numeroDocumento}.`
                        );
                    }

                    condiciones.jornada_id = valorNuevo;

                    continue;
                }


                // DISTRIBUCIÓN HORARIA
                // Se conserva como texto plano.

                if (campo === "distribucion_horaria") {

                    const anterior =
                        valorAnterior == null
                            ? ""
                            : String(valorAnterior);

                    const nuevo =
                        valorNuevo == null
                            ? ""
                            : String(valorNuevo);

                    const distribucionActual =
                        condiciones.distribucion_horaria == null
                            ? ""
                            : String(condiciones.distribucion_horaria);

                    if (distribucionActual !== anterior) {
                        throw new Error(
                            `Existe una inconsistencia en la distribución horaria del anexo ${numeroDocumento}.`
                        );
                    }

                    condiciones.distribucion_horaria = nuevo;

                    continue;
                }


                // =========================================
                // TIPO DE CONTRATO
                // =========================================
                
                if (campo === "tipo_contrato_id") {
                
                    if (!valorAnterior || !valorNuevo) {
                        throw new Error(
                            `El anexo ${numeroDocumento} contiene identificadores de tipo de contrato inválidos.`
                        );
                    }
                
                    if (
                        String(condiciones.tipo_contrato_id) !==
                        String(valorAnterior)
                    ) {
                        throw new Error(
                            `Existe una inconsistencia en el tipo de contrato del anexo ${numeroDocumento}.`
                        );
                    }
                
                    condiciones.tipo_contrato_id = valorNuevo;
                
                    continue;
                }
                


                // FECHA DE TÉRMINO
                // Permite que el contrato original no tenga fecha.

                if (campo === "fecha_termino") {

                    const anterior =
                        valorAnterior == null || valorAnterior === ""
                            ? null
                            : valorAnterior;

                    const nuevo =
                        valorNuevo == null || valorNuevo === ""
                            ? null
                            : valorNuevo;

                    const fechaActual =
                        condiciones.fecha_termino == null ||
                        condiciones.fecha_termino === ""
                            ? null
                            : condiciones.fecha_termino;

                    if (
                        anterior !== null &&
                        !esFechaValida(anterior)
                    ) {
                        throw new Error(
                            `El anexo ${numeroDocumento} contiene una fecha de término anterior inválida.`
                        );
                    }

                    if (
                        nuevo !== null &&
                        !esFechaValida(nuevo)
                    ) {
                        throw new Error(
                            `El anexo ${numeroDocumento} contiene una nueva fecha de término inválida.`
                        );
                    }

                    if (fechaActual !== anterior) {
                        throw new Error(
                            `Existe una inconsistencia en la fecha de término del anexo ${numeroDocumento}.`
                        );
                    }

                    condiciones.fecha_termino = nuevo;

                    continue;
                }


                // =========================================
                // CONDICIÓN DE TÉRMINO
                // Permite establecer, modificar o eliminar
                // la condición contractual anterior.
                // =========================================
                
                if (campo === "causal_termino") {
                
                    const anterior =
                        valorAnterior == null || valorAnterior === ""
                            ? null
                            : String(valorAnterior);
                
                    const nuevo =
                        valorNuevo == null || valorNuevo === ""
                            ? null
                            : String(valorNuevo);
                
                    const condicionActual =
                        condiciones.causal_termino == null ||
                        condiciones.causal_termino === ""
                            ? null
                            : String(condiciones.causal_termino);
                
                    if (condicionActual !== anterior) {
                        throw new Error(
                            `Existe una inconsistencia en la condición de término del anexo ${numeroDocumento}.`
                        );
                    }
                
                    condiciones.causal_termino = nuevo;
                
                    continue;
                }


                // OBRA Y CARGO

                if (!valorAnterior || !valorNuevo) {
                    throw new Error(
                        `El anexo ${numeroDocumento} contiene identificadores inválidos para ${campo}.`
                    );
                }

                if (
                    String(condiciones[campo]) !==
                    String(valorAnterior)
                ) {
                    throw new Error(
                        `Existe una inconsistencia en la evolución de ${campo} del anexo ${numeroDocumento}. El valor anterior no coincide con el estado reconstruido.`
                    );
                }

                condiciones[campo] = valorNuevo;

            }

        }


        // 7. Resultado.
        //    Nunca se modifica el contrato madre ni sus anexos.

        return {

            contrato_id: contrato.id,

            fecha_consulta: fechaConsulta,

            condiciones_actuales: condiciones,

            anexos_considerados: modificacionesVigentes.length

        };

    }

};
