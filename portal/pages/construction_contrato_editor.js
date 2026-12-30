import {
    mostrarConfirmacionExito
} from "../components/confirmacionExito.js";


import {
    obtenerTenantIdActual
} from "../tenantContextService.js";


import {
    documentosGeneradosEventosService
} from "../services/documentosGeneradosEventosService.js";


import {
    constructorasService
}
from "../services/constructorasService.js";


import {
    estadosContratoService
}
from "../services/estadosContratoService.js";

import {
    documentNumberService
}
from "../services/documentNumberService.js";


import {
    contratosGeneradosService
}
from "../services/contratosGeneradosService.js";


import {

    construirVariables,
    reemplazarVariables,
    validarPlantilla,
    obtenerVariablesPlantilla,
    formatearFechaTexto

}
from "../modules/construccion/documentEngine.js";

import {
    workersService
}
from "../services/workersService.js";

import {
    empresasService
}
from "../services/empresasService.js";

import {
    mostrarFormularioNuevaEmpresa
}
from "./construction_empresas.js";

import {
    mostrarFormularioNuevaObra
} from "./construction_obras.js";

import {
    mostrarFormularioNuevoTrabajador
} from "./construction_trabajadores.js";

import {
    mostrarFormularioNuevoCargo
} from "./construction_cargos.js";

import {
    obrasService
}
from "../services/obrasService.js";

import {
    cargosService
}
from "../services/cargosService.js";

import {
    plantillasDocumentoService
}
from "../services/plantillasDocumentoService.js";

import {
    tiposContratoService
}
from "../services/tiposContratoService.js";

import {
    globalService
}
from "../services/globalService.js";


import {
    showFormModal,
    showConfirmModal,
    showResultModal,
    setModalLoading,
    setModalError
} from "../components/modal.js";


import { storageService } from "../js/services/storageService.js";


import {
    navigate
}

    
from "../router.js";


let pasoActual = 1;


let contratoActual = {

    worker_id: null,

    empresa_id: null,

    constructora_id: null,

    obra_id: null,

    cargo_id: null,

    plantilla_id: null,

    fecha_inicio: null,

    fecha_termino: null,

    sueldo: null,

    jornada_id: null,

    tipo_contrato_id:null,

    causal_termino:"",
    
    distribucion_horaria:"",
    
    observaciones:"",

    contenido: ""

    

};


export function nuevoContrato() {

    pasoActual = 1;

    contratoActual = {

        worker_id: null,

        empresa_id: null,

        constructora_id: null,

        obra_id: null,

        cargo_id: null,

        plantilla_id: null,

        fecha_inicio: null,

        fecha_termino: null,

        sueldo: null,

        jornada_id: null,

        tipo_contrato_id:null,
        
        causal_termino:"",
        
        distribucion_horaria:"",
        
        observaciones:"",

        contenido: ""

    };

}


export async function renderConstructionContratoEditor() {

    const content =
        document.querySelector(
            ".content"
        );


    content.innerHTML = `

        <div class="page-header">

            <div>

                <button
                    id="btnVolverContratos"
                    class="btn-secondary">

                    ← Volver

                </button>

            </div>


            <div class="editor-header">

                <p>

                    Complete la información
                    requerida para generar
                    un <strong>Nuevo Contrato</strong>.

                </p>

            </div>


            <div>

                <button
                    id="verPlantillas"
                    class="btn-secondary">

                    Ver Plantillas

                </button>

            </div>

        </div>



    <div class="editor-documento contrato-editor-card">


            <div class="wizard-steps">

                <div
                    class="
                        wizard-step
                        ${pasoActual === 1
                            ? "active"
                            : ""}
                    ">

                    1

                    <span>

                        Información Base

                    </span>

                </div>


                <div
                    class="
                        wizard-step
                        ${pasoActual === 2
                            ? "active"
                            : ""}
                    ">

                    2

                    <span>

                        Datos Contractuales

                    </span>

                </div>


                <div
                    class="
                        wizard-step
                        ${pasoActual === 3
                            ? "active"
                            : ""}
                    ">

                    3

                    <span>

                        Vista Previa

                    </span>

                </div>

            </div>



            <div id="contratoWizard">

            </div>


        </div>

    `;


    renderPasoActual();


    document

        .getElementById(
            "btnVolverContratos"
        )

        .addEventListener(

            "click",

            () => navigate(
                "construction_contratos"
            )

        );

    document
    
        .getElementById(
            "verPlantillas"
        )
        ?.addEventListener(
            "click",
            () => {
    
                window.open(
                    "./index.html?page=construction_plantillas",
                    "cubikaPlantillas",
                    "width=1200,height=800,resizable=yes,scrollbars=yes"
                );
    
            }
        );

}


function renderPasoActual() {

    const container =
        document.getElementById(
            "contratoWizard"
        );


    switch (pasoActual) {

        case 1:

            container.innerHTML =
                renderPaso1();

            break;


        case 2:

            container.innerHTML =
                renderPaso2();

            break;


        case 3:

            container.innerHTML =
                renderPaso3();

            break;

    }


     cargarDatosPaso();
    
    inicializarNavegacion();
   

}



function renderPaso1() {

    return ` 

        <div class="editor-section editor-section-card">

            <div class="form-grid-3">

                <div class="form-group">

                    <label>
                        Empresa Mandante
                    </label>

                    <select
                        id="empresa_id"
                        class="cubika-select">

                        <option value="">
                            Seleccione
                        </option>

                        <option value="__crear_nuevo__">
                            ＋ Crear nuevo mandante
                        </option>

                    </select>

                </div>


                <div class="form-group">
                
                    <label>
                        Empresa Constructora
                    </label>
                
                    <select
                        id="constructora_id"
                        class="cubika-select">
                
                        <option value="">
                            Seleccione
                        </option>

                        <option value="__crear_nuevo__">
                            ＋ Crear nueva constructora
                        </option>
                
                    </select>
                
                </div>


                <div class="form-group">

                    <label>
                        Obra
                    </label>

                    <select
                        id="obra_id"
                        class="cubika-select">

                        <option value="">
                            Seleccione
                        </option>

                        <option value="__crear_nuevo__">
                            ＋ Crear nueva obra
                        </option>

                    </select>

                </div>



                <div class="form-group">

                    <label>
                        Trabajador
                    </label>

                    <select
                        id="worker_id"
                        class="cubika-select">

                        <option value="">
                            Seleccione
                        </option>

                        <option value="__crear_nuevo__">
                            ＋ Crear nuevo trabajador
                        </option>

                    </select>

                </div>



                <div class="form-group">

                    <label>
                        Cargo
                    </label>

                    <select
                        id="cargo_id"
                        class="cubika-select">

                        <option value="">
                            Seleccione
                        </option>

                    </select>

                </div>

            </div>


            <div class="wizard-buttons">
            
                <div
                    id="mensajeValidacionWizard"
                    class="wizard-validation-message"
                    style="display: none;"
                    role="alert"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="10"
                            fill="#dc2626"
                        />
                        <path
                            d="M8 12h8"
                            stroke="#ffffff"
                            stroke-width="2.5"
                            stroke-linecap="round"
                        />
                    </svg>
            
                    <span>Rellene toda la información</span>
                </div>
            
                <button
                    id="btnSiguiente"
                    class="btn-primary"
                    type="button"
                >
                    Siguiente →
                </button>
            
            </div>

        </div>

    `;

}


function renderPaso2() {

    return `

        <div class="editor-section editor-section-card">

            <div class="form-grid-3">

                <div class="form-group">

                    <label>
                        Fecha Inicio
                    </label>
                
                    <input
                        id="fecha_inicio"
                        type="date"
                        class="cubika-input">
                
                </div>
                
                
                <div class="form-group">
                
                    <label>
                        Tipo Contrato
                    </label>
                
                    <select
                        id="tipo_contrato_id"
                        class="cubika-select">
                
                        <option value="">
                            Seleccione
                        </option>
                
                    </select>
                
                </div>
                
                
                <div class="form-group">
                
                    <label>
                        Información de Término
                    </label>
                
                    <div
                        id="campoDinamicoContrato">
                
                    </div>
                
                </div>


               <div class="form-group">

                    <div
                        style="
                            height: 17px;
                            display: flex;
                            align-items: center;
                            gap: 5px;
                        "
                    >
                
                        <label
                            style="
                                margin: 0;
                                line-height: 1;
                            "
                        >
                            Sueldo base
                        </label>
                
                        <label
                            style="
                                display: flex;
                                align-items: center;
                                gap: 3px;
                                margin: 0;
                                font-weight: normal;
                                cursor: pointer;
                                
                            "
                        >
                
                            <input
                                id="sueldoMinimoLegal"
                                type="checkbox"
                                style="
                                    margin: 0;
                                "
                            >
                
                            Mínimo legal vigente
                
                        </label>
                
                    </div>
                
                    <input
                        id="sueldo"
                        class="cubika-input"
                    >
                
                </div>
                
                
                <div class="form-group">

                    <label>
                        Jornada
                    </label>
                
                    <select
                        id="jornada_id"
                        class="cubika-select">
                
                        <option value="">
                            Seleccione
                        </option>
                
                    </select>
                
                </div>
                
                
                

                <div class="form-group">

                    <label>
                        Plantilla de Contrato
                    </label>
                
                    <select
                        id="plantilla_id"
                        class="cubika-select">
                
                    </select>
                
                </div>


                <div class="form-group"
                    style="grid-column: span 2;">

                <label>
                    Distribución Horaria
                </label>
            
                <div
                    id="distribucionesHorarias">
            
                </div>
            
                <button
                    type="button"
                    id="btnAgregarDistribucion"
                    class="btn-secondary"
                    ">
            
                    + Agregar distribución
            
                </button>
            
            </div>
                
                
                <div
                    class="form-group"
                    style="display:none;"
                
                    <label>
                        Observaciones
                    </label>
                
                    <input
                        id="observaciones"
                        class="cubika-input">
                
                </div>
                
                </div>

            </div>


            <div class="wizard-buttons">
            
                <button
                    id="btnAnterior"
                    class="btn-secondary"
                    type="button"
                >
                    ← Anterior
                </button>
            
                <div
                    id="mensajeValidacionWizard"
                    class="wizard-validation-message"
                    style="display: none;"
                    role="alert"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="10"
                            fill="#dc2626"
                        />
                        <path
                            d="M8 12h8"
                            stroke="#ffffff"
                            stroke-width="2.5"
                            stroke-linecap="round"
                        />
                    </svg>
            
                    <span>Rellene toda la información</span>
                </div>
            
                <button
                    id="btnSiguiente"
                    class="btn-primary"
                    type="button"
                >
                    Siguiente →
                </button>
            
            </div>
            
        </div>

    `;

}


function renderPaso3() {

    return `

        <div class="editor-section editor-section-card">

            <div
                id="previewContrato"
                class="document-preview">

                <p>

                    La vista previa del contrato
                    aparecerá aquí.

                </p>

            </div>


            <div class="wizard-buttons">

                <button
                    id="btnAnterior"
                    class="btn-secondary">

                    ← Anterior

                </button>


                <button
                    id="btnGenerarContrato"
                    class="btn-cubika-green">

                    Aprobar

                </button>
                
            </div>

        </div>

    `;

}

function validarPasoActual() {

    const obtenerValor = id =>
        document.getElementById(id)?.value?.trim() ?? "";

    const tieneValor = id => {
        const valor = obtenerValor(id);

        return valor !== "" &&
            !valor.startsWith("__crear_");
    };

    // PASO 1: Información Base
    if (pasoActual === 1) {

        const camposObligatorios = [
            "empresa_id",
            "constructora_id",
            "obra_id",
            "worker_id",
            "cargo_id"
        ];

        return camposObligatorios.every(tieneValor);
    }

    // PASO 2: Datos Contractuales
    if (pasoActual === 2) {

        const camposObligatorios = [
            "fecha_inicio",
            "tipo_contrato_id",
            "sueldo",
            "jornada_id",
            "plantilla_id"
        ];

        const camposCompletos =
            camposObligatorios.every(tieneValor);

        if (!camposCompletos) {
            return false;
        }

        const tipoContrato =
            document.getElementById("tipo_contrato_id")
                ?.selectedOptions[0]
                ?.textContent
                ?.trim();

        // Validar el campo de término según el tipo de contrato.
        if (tipoContrato === "Plazo Fijo") {
            if (!tieneValor("fecha_termino")) {
                return false;
            }
        }

        if (tipoContrato === "Por Obra o Faena") {
            if (!tieneValor("causal_termino")) {
                return false;
            }
        }

        // Exigir al menos una distribución horaria completa.
        const distribuciones = Array.from(
            document.querySelectorAll(
                "#distribucionesHorarias .distribucion-input"
            )
        );

        const tieneDistribucionCompleta =
            distribuciones.some(
                input => input.value.trim() !== ""
            );

        if (!tieneDistribucionCompleta) {
            return false;
        }

        return true;
    }

    return true;
}


function actualizarMensajeValidacion() {

    const mensaje = document.getElementById(
        "mensajeValidacionWizard"
    );

    if (!mensaje) return;

    // No mostrar errores antes del primer intento de avanzar.
    const container = document.getElementById(
        "contratoWizard"
    );

    if (container?.dataset.intentoValidacion !== "true") {
        return;
    }

    mensaje.style.display =
        validarPasoActual() ? "none" : "flex";
}





function inicializarNavegacion() {

    document

        .getElementById(
            "btnAnterior"
        )

        ?.addEventListener(

            "click",

            () => {

                guardarPasoActual();

                pasoActual--;

                renderConstructionContratoEditor();

            }

        );


    document
    .getElementById("btnSiguiente")
    ?.addEventListener("click", () => {

        const container = document.getElementById(
            "contratoWizard"
        );

        // Registrar que el usuario intentó avanzar.
        if (container) {
            container.dataset.intentoValidacion = "true";
        }

        // Si falta algún dato, permanecer en el paso actual.
        if (!validarPasoActual()) {
            actualizarMensajeValidacion();
            return;
        }

        // Si todo está completo, continuar normalmente.
        guardarPasoActual();

        pasoActual++;

        renderConstructionContratoEditor();
    });
    

    document
    .getElementById(
        "btnGenerarContrato"
    )
    ?.addEventListener(

        "click",

        aprobarYGenerarContrato

    );


    const wizard = document.getElementById("contratoWizard");

        wizard?.addEventListener("input", () => {
            actualizarMensajeValidacion();
        });
        
        wizard?.addEventListener("change", () => {
            actualizarMensajeValidacion();
        });

}


function guardarPasoActual() {

    if (pasoActual === 1) {

        contratoActual.worker_id =

            document
                .getElementById(
                    "worker_id"
                )
                ?.value;


        contratoActual.empresa_id =

            document
                .getElementById(
                    "empresa_id"
                )
                ?.value;

        contratoActual.constructora_id =

            document
                .getElementById(
                    "constructora_id"
                )
                ?.value;


        contratoActual.obra_id =

            document
                .getElementById(
                    "obra_id"
                )
                ?.value;


        contratoActual.cargo_id =

            document
                .getElementById(
                    "cargo_id"
                )
                ?.value;

    }


    if (pasoActual === 2) {

        contratoActual.fecha_inicio =

            document
                .getElementById(
                    "fecha_inicio"
                )
                ?.value;

        contratoActual.tipo_contrato_id =
            document.getElementById(
                "tipo_contrato_id"
            ).value;
        
        
        const filasDistribucion =
            document.querySelectorAll(
                "#distribucionesHorarias .distribucion-horaria-row"
            );
        
        
        contratoActual.distribucion_horaria =
            Array.from(filasDistribucion)
                .map(fila => {
        
                    const input =
                        fila.querySelector(
                            ".distribucion-input"
                        );
        
                    const checkbox =
                        fila.querySelector(
                            ".distribucion-checkbox"
                        );
        
                    return {
        
                        texto:
                            input?.value?.trim()
                            ?? "",
        
                        colacion:
                            checkbox?.checked
                            ?? false
        
                    };
        
                })
                .filter(
                    distribucion =>
                        distribucion.texto !== ""
                );
        
        
        contratoActual
            .observaciones =
        
        document
            .getElementById(
                "observaciones"
            )
            ?.value;
        
        
        contratoActual
            .causal_termino =
        
        document
            .getElementById(
                "causal_termino"
            )
            ?.value;
        


        contratoActual.fecha_termino =

            document
                .getElementById(
                    "fecha_termino"
                )
                ?.value;


        contratoActual.sueldo =

            document
                .getElementById(
                    "sueldo"
                )
                ?.value;


        contratoActual.jornada_id =
        document
            .getElementById("jornada_id")
            .value || null;


        contratoActual.plantilla_id =

            document
                .getElementById(
                    "plantilla_id"
                )
                ?.value;

    }
    

}


async function cargarDatosPaso() {

    switch (pasoActual) {

        case 1:

            await cargarPaso1();

            break;

        case 2:

            await cargarPaso2();

            break;

        case 3:
            await cargarPaso3();
            break;

    }

}


async function cargarPaso1() {

    const trabajadores =
        await workersService.getAll();

    const empresas =
        await empresasService.getAll();

    const constructoras =
        await constructorasService.getAll();

    const cargos =
        await cargosService.getAll();


    cargarSelect(
        "worker_id",
        trabajadores,
        t =>
            `${t.nombres}
             ${t.apellido_paterno}
             ${t.apellido_materno ?? ""}`,
        contratoActual.worker_id,
    );

    const selectTrabajador =
            document.getElementById(
                "worker_id"
            );
        
        if (selectTrabajador) {
        
            selectTrabajador.innerHTML += `
                <option value="__crear_trabajador__">
                    ＋ Crear nuevo trabajador
                </option>
            `;
        
            selectTrabajador.onchange =
                async e => {
        
                    if (
                        e.target.value ===
                        "__crear_trabajador__"
                    ) {
        
                        await mostrarFormularioNuevoTrabajador(
        
                            async nuevoTrabajador => {
        
                                if (!nuevoTrabajador)
                                    return;
        
                                contratoActual.worker_id =
                                    nuevoTrabajador.id;
        
                                const trabajadoresActualizados =
                                    await workersService.getAll();
        
                                cargarSelect(
                                    "worker_id",
                                    trabajadoresActualizados,
        
                                    trabajador =>
                                        `${trabajador.nombres}
                                         ${trabajador.apellido_paterno}
                                         ${trabajador.apellido_materno ?? ""}`,
        
                                    nuevoTrabajador.id
                                );
        
                                const select =
                                    document.getElementById(
                                        "worker_id"
                                    );
        
                                if (select) {
        
                                    select.innerHTML += `
                                        <option value="__crear_trabajador__">
                                            ＋ Crear nuevo trabajador
                                        </option>
                                    `;
        
                                }
        
                            },
        
                            true
        
                        );
        
                        return;
                    }
        
                    contratoActual.worker_id =
                        e.target.value;
        
                };
        
        }

    cargarSelect(
        "empresa_id",
        empresas,
        e => e.nombre,
        contratoActual.empresa_id
    );


    const selectEmpresa =
        document.getElementById(
            "empresa_id"
        );
    
    if (selectEmpresa) {
    
        selectEmpresa.onchange =
            async e => {
    
                if (
                    e.target.value !==
                    "__crear_nuevo__"
                ) {
    
                    contratoActual.empresa_id =
                        e.target.value;
    
                    return;
    
                }
    
    
                await mostrarFormularioNuevaEmpresa(
                
                    async nuevaEmpresa => {
                
                        if (!nuevaEmpresa)
                            return;
                
                
                        contratoActual.empresa_id =
                            nuevaEmpresa.id;
          
                        const empresasActualizadas =
                            await empresasService.getAll();
                
                
                        cargarSelect(
                            "empresa_id",
                            empresasActualizadas,
                            empresa =>
                                empresa.nombre,
                            nuevaEmpresa.id
                        );
                
                    },
                
                    true
                
                );
                                
            };
    
    }


    cargarSelect(
        "constructora_id",
        constructoras,
        c => c.nombre,
        contratoActual.constructora_id
    );


    cargarSelect(
        "cargo_id",
        cargos,
        c => c.nombre,
        contratoActual.cargo_id
       
    );

    const selectCargo =
        document.getElementById(
            "cargo_id"
        );
    
    if (selectCargo) {
    
        selectCargo.innerHTML += `
            <option value="__crear_cargo__">
                ＋ Crear nuevo cargo
            </option>
        `;
    
        selectCargo.onchange =
            async e => {
    
                if (
                    e.target.value ===
                    "__crear_cargo__"
                ) {
    
                    await mostrarFormularioNuevoCargo(
                        null,
    
                        async nuevoCargo => {
    
                            if (!nuevoCargo)
                                return;
    
                            contratoActual.cargo_id =
                                nuevoCargo.id;
    
                            const cargosActualizados =
                                await cargosService.getAll();
    
                            cargarSelect(
                                "cargo_id",
                                cargosActualizados,
                                cargo =>
                                    cargo.nombre,
                                nuevoCargo.id
                            );
    
                            const select =
                                document.getElementById(
                                    "cargo_id"
                                );
    
                            if (select) {
    
                                select.innerHTML += `
                                    <option value="__crear_cargo__">
                                        ＋ Crear nuevo cargo
                                    </option>
                                `;
    
                            }
    
                        },
    
                        true
                    );
    
                    return;
                }
    
                contratoActual.cargo_id =
                    e.target.value;
    
            };
    
    }

    await cargarObrasPorConstructora(
        contratoActual.constructora_id,
        contratoActual.obra_id
    );


    const selectConstructora =
        document.getElementById(
            "constructora_id"
        );
    
    if (selectConstructora) {
    
        selectConstructora.innerHTML += `
    
            <option value="__crear_constructora__">
    
                ＋ Crear nueva constructora
    
            </option>
    
        `;
    
    
        selectConstructora.onchange =
            async e => {
        
                if (
                    e.target.value ===
                    "__crear_constructora__"
                ) {
        
                    await mostrarFormularioNuevaEmpresa(
                        async nuevaConstructora => {
        
                            if (!nuevaConstructora)
                                return;
        
                            contratoActual.constructora_id =
                                nuevaConstructora.id;
        
                            const constructorasActualizadas =
                                await constructorasService.getAll();
        
                            cargarSelect(
                                "constructora_id",
                                constructorasActualizadas,
                                constructora =>
                                    constructora.nombre,
                                nuevaConstructora.id
                            );
        
                            const select =
                                document.getElementById(
                                    "constructora_id"
                                );
        
                            if (select) {
        
                                select.innerHTML += `
        
                                    <option value="__crear_constructora__">
        
                                        ＋ Crear nueva constructora
        
                                    </option>
        
                                `;
        
                            }
        
                            contratoActual.obra_id =
                                null;
        
                            await cargarObrasPorConstructora(
                                nuevaConstructora.id
                            );
        
                        },
                        true,
                        "constructora"
                    );
        
                    return;
                }
        
        
                contratoActual.constructora_id =
                    e.target.value;
        
                contratoActual.obra_id =
                    null;
        
                await cargarObrasPorConstructora(
                    e.target.value
                );
        
            };
    
    }


    const selectObra =
        document.getElementById(
            "obra_id"
        );
    
    if (selectObra) {
    
        selectObra.onchange =
            async e => {
    
                if (
                    e.target.value ===
                    "__crear_obra__"
                ) {
    
                    const constructoraId =
                        contratoActual.constructora_id;
    
                    if (!constructoraId) {
    
                        e.target.value = "";
    
                        return;
    
                    }
    
    
                    await mostrarFormularioNuevaObra(

                        async nuevaObra => {
                    
                            if (!nuevaObra)
                                return;
                    
                            contratoActual.obra_id =
                                nuevaObra.id;
                    
                            await cargarObrasPorConstructora(
                                constructoraId,
                                nuevaObra.id
                            );
                    
                        },
                    
                        constructoraId
                    
                    );
    
                    return;
    
                }
    
    
                contratoActual.obra_id =
                    e.target.value;
    
            };
    
    }
    
}



async function cargarPaso2() {


    const tiposContrato =
        await tiposContratoService
            .getAll();
    

        
    
    const plantillas =
        await plantillasDocumentoService.getAll();
    
    const constructoraId = contratoActual.constructora_id;
    const cargoId = contratoActual.cargo_id;
    
    // Cargar todas las asociaciones en solo dos consultas.
    const [
        asociacionesConstructoras,
        asociacionesCargos
    ] = await Promise.all([
        plantillasDocumentoService
            .getTodasLasAsociacionesConstructoras(),
    
        plantillasDocumentoService
            .getTodasLasAsociacionesCargos()
    ]);
    
    // Indexar asociaciones por plantilla para consultar en memoria.
    const constructorasPorPlantilla = new Map();
    const cargosPorPlantilla = new Map();
    
    for (const asociacion of asociacionesConstructoras) {
        if (!constructorasPorPlantilla.has(asociacion.plantilla_id)) {
            constructorasPorPlantilla.set(
                asociacion.plantilla_id,
                new Set()
            );
        }
    
        constructorasPorPlantilla
            .get(asociacion.plantilla_id)
            .add(String(asociacion.constructora_id));
    }
    
    for (const asociacion of asociacionesCargos) {
        if (!cargosPorPlantilla.has(asociacion.plantilla_id)) {
            cargosPorPlantilla.set(
                asociacion.plantilla_id,
                new Set()
            );
        }
    
        cargosPorPlantilla
            .get(asociacion.plantilla_id)
            .add(String(asociacion.cargo_id));
    }
    
    // Filtrar las plantillas según tipo, estado y permisos.
    const plantillasContrato = plantillas.filter(plantilla => {
        const tipo = String(plantilla.tipo_documento ?? "")
            .trim()
            .toUpperCase();
    
        const estado = String(plantilla.estado ?? "")
            .trim()
            .toUpperCase();
    
        if (tipo !== "CONTRATO" || estado !== "ACTIVO") {
            return false;
        }
    
        const constructorasPermitidas =
            constructorasPorPlantilla.get(plantilla.id);
    
        const cargosPermitidos =
            cargosPorPlantilla.get(plantilla.id);
    
        const constructoraAutorizada =
            !constructorasPermitidas ||
            constructorasPermitidas.size === 0 ||
            constructorasPermitidas.has(String(constructoraId));
    
        const cargoAutorizado =
            !cargosPermitidos ||
            cargosPermitidos.size === 0 ||
            cargosPermitidos.has(String(cargoId));
    
        return constructoraAutorizada && cargoAutorizado;
    });



    const tiposJornada =
        await globalService
            .getTiposJornada();

    cargarSelect(

        "tipo_contrato_id",
    
        tiposContrato,
    
        t => t.nombre,
    
        contratoActual
            .tipo_contrato_id
    
    );

    cargarSelect(

        "jornada_id",
    
        tiposJornada,
    
        j => j.nombre,
    
        contratoActual.jornada_id
    
    );
    

     document
        .getElementById(
            "tipo_contrato_id"
        )
        ?.addEventListener("change", actualizarCampoContrato);

    
    actualizarCampoContrato(); 
  


    cargarSelect(
        "plantilla_id",
        plantillasContrato,
        p => p.nombre,
        contratoActual.plantilla_id
    );

    document
        .getElementById(
            "fecha_inicio"
        )
        .value =

        contratoActual.fecha_inicio
        ?? "";


    const fechaTermino =
        
            document.getElementById(
                "fecha_termino"
            );
        
        if (fechaTermino) {
        
            fechaTermino.value =
        
                contratoActual
                    .fecha_termino
                ?? "";
        
        }


    const causalTermino =

        document.getElementById(
            "causal_termino"
        );
    
    if (causalTermino) {
    
        causalTermino.value =
    
            contratoActual.causal_termino
            ?? "";
    
    }

    document
    .getElementById(
        "sueldo"
    )
    .value =

    contratoActual.sueldo
    ?? "";
    
    const checkboxSueldoMinimo =
        document.getElementById(
            "sueldoMinimoLegal"
        );
    
    const inputSueldo =
        document.getElementById(
            "sueldo"
        );
    
    
    checkboxSueldoMinimo
        ?.addEventListener(
            "change",
            async () => {
    
                if (
                    !checkboxSueldoMinimo.checked
                ) {
                    return;
                }
    
    
                try {
    
                    const parametro =
                        await globalService
                            .getParametroVigente(
                                "INGRESO_MINIMO_MENSUAL"
                            );
    
    
                    inputSueldo.value =
                        parametro.valor;
    
    
                    contratoActual.sueldo =
                        parametro.valor;
    
    
                }
                catch (error) {
    
                    console.error(
                        "Error obteniendo ingreso mínimo vigente:",
                        error
                    );
    
    
                    checkboxSueldoMinimo.checked =
                        false;
    
                }
    
            }
        );

    inputSueldo
    ?.addEventListener(
        "input",
        () => {

            checkboxSueldoMinimo.checked =
                false;

        }
    );



   const contenedorDistribuciones =
        document.getElementById(
            "distribucionesHorarias"
        );
    
    if (contenedorDistribuciones) {
    
        contenedorDistribuciones.innerHTML = "";
    
    
        if (
            Array.isArray(
                contratoActual
                    .distribucion_horaria
            )
            &&
            contratoActual
                .distribucion_horaria
                .length > 0
        ) {
    
            contratoActual
                .distribucion_horaria
                .forEach(
                    distribucion => {
    
                        agregarDistribucionHoraria(
    
                            distribucion.texto
                                ?? "",
    
                            distribucion.colacion
                                ?? false
    
                        );
    
                    }
                );
    
        }
        else {
    
            agregarDistribucionHoraria();
    
        }
    
    }


    document
    .getElementById(
        "btnAgregarDistribucion"
    )
    ?.addEventListener(
        "click",
        () => {

            agregarDistribucionHoraria();

        }
    );

    
    document
        .getElementById(
            "observaciones"
        )
        .value =
        contratoActual
            .observaciones
        ?? "";


}


function cargarSelect(

    id,

    items,

    getLabel,

    selected = null

) {

    const select =
        document.getElementById(id);

    if (!select)
        return;


    select.innerHTML = `

        <option value="">

            Seleccione

        </option>

    `;


    items.forEach(item => {

        select.innerHTML += `

            <option

                value="${item.id}"

                ${item.id == selected
                    ? "selected"
                    : ""}>

                ${getLabel(item)}

            </option>

        `;

    });


    /*
     * Opción especial:
     * Crear nuevo registro
     */

    if (id === "empresa_id") {

        select.innerHTML += `

            <option value="__crear_nuevo__">

                ＋ Crear nuevo mandante

            </option>

        `;

    }

}


function actualizarCampoContrato() {

    const selectTipoContrato =
        document.getElementById(
            "tipo_contrato_id"
        );

    if (!selectTipoContrato) {
        return;
    }

    const tipo =
        selectTipoContrato
            .selectedOptions[0]
            ?.textContent
            ?.trim();
    

    const box =
        document
            .getElementById(
                "campoDinamicoContrato"
            );
    

    if (!box)
        return;


    if (
        tipo === "Término Indefinido"
    ) {

        box.innerHTML = `
            <label class="cubika-label"
                     style="font-weight: normal;"
                     "align-items: center;">

                Sin fecha de Término

            </label>
        `;

        return;

    }



    if (
        tipo === "Plazo Fijo"
    ) {

        box.innerHTML = `
            <input
                id="fecha_termino"
                type="date"
                class="cubika-input">
        `;

        return;

    }

    

     if (
        tipo === "Por Obra o Faena"
    ) {

    box.innerHTML =`
        <input
            id="causal_termino"
            class="cubika-input"
            placeholder="Ej: Término de la unidad 55-A">
    `;

         return;
}

}


async function cargarPaso3() {

    await generarVistaPrevia();

}




export function procesarVariablesFirma(contenido) {

    if (typeof contenido !== "string") {
        throw new Error(
            "No se puede procesar la firma: el contenido de la plantilla no es válido."
        );
    }
    
    const firmaEmpleador = `
        <div class="firma-bloque firma-empleador">
            <div class="firma-espacio"></div>
            <div class="firma-nombre">{{EMPRESA}}</div>
            <div class="firma-rut">RUT: {{RUT_EMPRESA}}</div>
            <div class="firma-cargo">EMPLEADOR/A</div>
        </div>
    `;

    const firmaTrabajador = `
        <div class="firma-bloque firma-trabajador">
            <div class="firma-espacio"></div>
            <div class="firma-nombre">{{TRABAJADOR}}</div>
            <div class="firma-rut">RUT: {{RUT_TRABAJADOR}}</div>
            <div class="firma-cargo">TRABAJADOR/A</div>
        </div>
    `;

    let resultado = contenido;

    // Caso 1: ambas firmas consecutivas, empleador primero.
    resultado = resultado.replace(
        /\{\{FIRMA_EMPLEADOR\}\}\s*\{\{FIRMA_TRABAJADOR\}\}/g,
        `
        <div class="firmas-contenedor">
            ${firmaEmpleador}
            ${firmaTrabajador}
        </div>
        `
    );

    // Caso 2: ambas firmas consecutivas, trabajador primero.
    resultado = resultado.replace(
        /\{\{FIRMA_TRABAJADOR\}\}\s*\{\{FIRMA_EMPLEADOR\}\}/g,
        `
        <div class="firmas-contenedor">
            ${firmaTrabajador}
            ${firmaEmpleador}
        </div>
        `
    );

    // Caso 3: una firma aparece de manera independiente.
    resultado = resultado.replaceAll(
        "{{FIRMA_EMPLEADOR}}",
        firmaEmpleador
    );

    resultado = resultado.replaceAll(
        "{{FIRMA_TRABAJADOR}}",
        firmaTrabajador
    );

    return resultado;
}




async function obtenerFirmaRepresentanteDataUrl(empresa) {

    const firmaPath = empresa?.firma_representante_path;

    // Si el mandante no tiene firma registrada,
    // se conserva el espacio de firma vacío.
    if (!firmaPath) {
        return null;
    }

    const signedUrl =
        await storageService.createSignedUrlFirmaRepresentante(
            firmaPath
        );

    const response = await fetch(signedUrl);

    if (!response.ok) {
        throw new Error(
            "No fue posible descargar la firma del representante legal."
        );
    }

    const blob = await response.blob();

    return await new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => reject(
            new Error("No fue posible convertir la firma a Base64.")
        );

        reader.readAsDataURL(blob);

    });
}




function insertarImagenFirmaEmpleador(contenido, firmaDataUrl) {

    if (!firmaDataUrl) {
        return contenido;
    }

    const imagenHtml = `
        <img
            src="${firmaDataUrl}"
            alt="Firma representante legal"
            class="firma-imagen-empleador"
        >
    `;

    return contenido.replace(
        /(<div class="firma-bloque firma-empleador">[\s\S]*?<div class="firma-espacio">)(<\/div>)/g,
        `$1${imagenHtml}$2`
    );
}




export async function insertarFirmaRepresentante(contenido, empresa) {
    const firmaDataUrl =
        await obtenerFirmaRepresentanteDataUrl(empresa);

    return insertarImagenFirmaEmpleador(
        contenido,
        firmaDataUrl
    );
}



async function construirContrato() {

    const empresa =
        await empresasService.getById(
            contratoActual.empresa_id
        );

    const logoUrl = empresa?.logo_path
        ? await storageService.createSignedUrlLogo(
            empresa.logo_path
        )
        : null;

    const constructora =
        await constructorasService.getById(
            contratoActual.constructora_id
        );

    const trabajador =
        await workersService.getByIdForDocument(
            contratoActual.worker_id
        );

    const obra =
        await obrasService.getById(
            contratoActual.obra_id
        );

    const cargo =
        await cargosService.getById(
            contratoActual.cargo_id
        );

    const plantilla =
        await plantillasDocumentoService.getById(
            contratoActual.plantilla_id
        );

    const tipoJornada =
        await globalService.getTipoJornadaById(
            contratoActual.jornada_id
        );

    const variables =
    construirVariables({

        empresa,
        constructora,
        trabajador,
        obra,
        cargo,

        contrato: {
            ...contratoActual,
            jornada: tipoJornada?.nombre ?? ""
        }

    });

    
    const tipoContrato =
        await tiposContratoService.getById(
            contratoActual.tipo_contrato_id
        );

    variables.TIPO_CONTRATO =
        tipoContrato?.nombre ?? "";

    if (variables.TIPO_CONTRATO === "Término Indefinido") {

        variables.FECHA_TERMINO =
            "Sin fecha de término";

        variables.FECHA_TERMINO_TEXTO =
            "Sin fecha de término";

    }

    
        
    const contenidoConFirmas =
        procesarVariablesFirma(
            plantilla.contenido
        );
    
    let contenidoHtml =
        reemplazarVariables(
            contenidoConFirmas,
            variables
        );
    
    // Obtener firma del representante legal del mandante.
    const firmaRepresentante =
        await obtenerFirmaRepresentanteDataUrl(empresa);
    
    // Insertar imagen en el bloque de firma del empleador.
    contenidoHtml =
        insertarImagenFirmaEmpleador(
            contenidoHtml,
            firmaRepresentante
        );
    


    
    return {
        plantilla,
        variables,
        contenidoHtml,
        logoUrl,
        nombreEmpresa: empresa?.nombre ?? ""
    };

}


let documentPrintCss = null;


async function obtenerDocumentPrintCss() {

    if (documentPrintCss) {
        return documentPrintCss;
    }

    const response =
        await fetch(
            "/portal/css/document-print.css"
        );

    if (!response.ok) {
        throw new Error(
            "No fue posible cargar document-print.css"
        );
    }

    documentPrintCss =
        await response.text();

    return documentPrintCss;
}





export async function construirDocumentoHtml(
    contenido,
    logoUrl = null,
    nombreEmpresa = "",
    tipoDocumento = "CONTRATO"
) {
    
    const css = await obtenerDocumentPrintCss();
    const parser = new DOMParser();

    const plantilla = parser.parseFromString(
        `<div id="contenido-plantilla">${contenido}</div>`,
        "text/html"
    );

    const contenedor = plantilla.querySelector(
        "#contenido-plantilla"
    );

    const titulosDocumentales = {
        CONTRATO: "CONTRATO DE TRABAJO",
        ANEXO: "ANEXO DE CONTRATO",
        COMPLEMENTO: "COMPLEMENTO DE CONTRATO",
        CERTIFICADO: "DOCUMENTO INFORMATIVO",
        FINIQUITO: "FINIQUITO LABORAL"
    };
    
    const tipoDocumentoNormalizado = String(
        tipoDocumento ?? "CONTRATO"
    ).trim().toUpperCase();
    
    const tituloTexto =
        titulosDocumentales[tipoDocumentoNormalizado] ??
        titulosDocumentales.CONTRATO;
    

const normalizarTexto = texto =>
    texto.replace(/\s+/g, " ").trim().toUpperCase();

const titulosReconocidos = Object.values(titulosDocumentales);

// Buscar el título propio de la plantilla y retirarlo,
// porque el membrete ya lo mostrará.
const candidatos = Array.from(
    contenedor.querySelectorAll(
        "h1, h2, h3, h4, p, div, span, strong, b"
    )
);

const tituloOriginal = candidatos.find(elemento =>
    titulosReconocidos.includes(
        normalizarTexto(elemento.textContent)
    ) &&
    !Array.from(elemento.children).some(hijo =>
        normalizarTexto(hijo.textContent) !==
        normalizarTexto(elemento.textContent)
    )
);

if (tituloOriginal) {
    let bloqueTitulo = tituloOriginal;

    while (
        bloqueTitulo.parentElement &&
        bloqueTitulo.parentElement !== contenedor &&
        titulosReconocidos.includes(
            normalizarTexto(
                bloqueTitulo.parentElement.textContent
            )
        )
    ) {
        bloqueTitulo = bloqueTitulo.parentElement;
    }

    bloqueTitulo.remove();

} else {
    // Alternativa para plantillas cuyo título es texto plano.
    const primerTexto = Array.from(contenedor.childNodes).find(
        nodo =>
            nodo.nodeType === Node.TEXT_NODE &&
            nodo.textContent.trim()
    );

    if (primerTexto) {
        const tituloEncontrado = titulosReconocidos.find(titulo =>
            normalizarTexto(primerTexto.textContent)
                .startsWith(titulo)
        );

        if (tituloEncontrado) {
            const expresion = new RegExp(
                "^\\s*" + tituloEncontrado.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                ),
                "i"
            );

            primerTexto.textContent =
                primerTexto.textContent.replace(expresion, "");
        }
    }
}

    
    // Limpiar saltos de línea y bloques vacíos al comienzo.
   
    // Eliminar únicamente espacios, saltos de línea y <br>
    // al comienzo del contenido contractual.
    while (contenedor.firstChild) {
        const nodo = contenedor.firstChild;

        if (nodo.nodeType === Node.TEXT_NODE) {
            nodo.textContent = nodo.textContent.replace(
                /^[\s\u00A0]+/,
                ""
            );

            if (!nodo.textContent) {
                nodo.remove();
                continue;
            }

            break;
        }

        if (
            nodo.nodeType === Node.ELEMENT_NODE &&
            nodo.tagName === "BR"
        ) {
            nodo.remove();
            continue;
        }

        if (
            nodo.nodeType === Node.ELEMENT_NODE &&
            !nodo.textContent.trim()
        ) {
            nodo.remove();
            continue;
        }

        break;
    }


    console.log(
        "[DOCUMENTO] Contenido inicial después de limpieza:",
        JSON.stringify(
            contenedor.textContent.substring(0, 120)
        )
    );


    console.log(
        "[DOCUMENTO] Primeros caracteres:",
        Array.from(contenedor.textContent.substring(0, 30))
            .map(caracter => caracter.charCodeAt(0))
    );

    
    const logoHtml = logoUrl
        ? `
            <div class="contrato-logo">
                <img
                    src="${logoUrl}"
                    alt="Logo empresa mandante"
                >
            </div>
        `
        : "";

    const empresaHtml = nombreEmpresa
        ? `<div class="contrato-empresa">${nombreEmpresa}</div>`
        : "";

    const fontSizeDocumento =
        tipoDocumentoNormalizado === "FINIQUITO" ? "12px" : "14px";

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Documento Cubika</title>


<style>
    ${css}

    .document-print {
        font-size: ${fontSizeDocumento} !important;
    }

    /* Encabezado: logo y títulos */
    
    .contrato-encabezado {
        display: table;
        width: 100%;
        table-layout: fixed;
        margin: 0 0 0 0 !important;
        padding: 0 !important;
        page-break-inside: avoid;
        line-height: 1;
    }

    .contrato-encabezado {
        white-space: normal;
    }
    
    .contrato-logo,
    .contrato-titulos {
        display: table-cell;
        vertical-align: middle;
        padding: 0 !important;
        margin: 0 !important;
        
    }

    .contrato-logo img {
    display: block;
    max-width: 240px;
    max-height: 120px;
    width: auto;
    height: auto;
    object-fit: contain;
    object-position: left center;
    margin: 0 !important;
}

.contrato-titulos {
    width: 55%;
    text-align: right;
    line-height: 1.5;
    white-space: normal;
    margin: 0 !important
}



  .contrato-titulo {
    margin: 0 !important;
    padding: 0 !important;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.75;
}

.contrato-empresa {
    margin: 0 !important;
    padding: 0 !important;
    font-size: 10px;
    font-weight: 600;
    line-height: 1.2;
    color: #D1D5DB;
}


.contrato-separador {
    display: block;
    width: 100%;
    height: 0;
    box-sizing: border-box;
    border: 0;
    border-top: 1px solid #D1D5DB;
    margin: 8px 0 0 auto;
    padding: 0;
}


.contrato-cuerpo {
    margin: 0 !important;
    padding: 0 !important;
    text-indent: 0 !important;
    
    text-align: left !important;
}

.contrato-cuerpo * {
    margin-left: 0 !important;
    padding-left: 0 !important;
    text-indent: 0 !important;
}

    /* Cuerpo: comienza inmediatamente después del encabezado */
    .contrato-cuerpo {
    margin: 0 !important;
    padding: 0 !important;
    white-space: pre-wrap;
}

.contrato-cuerpo > p:first-child {
    text-indent: 0 !important;
    margin-left: 0 !important;
    padding-left: 0 !important;
}



/* Bloques de firma del documento */

.firmas-contenedor {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    gap: 5px;
    width: 100%;
    margin-top: 3px;
    margin-bottom: 0;
    padding-bottom: 0;
}

.firma-bloque {
    flex: 1 1 0;
    min-width: 0;
    text-align: center;
    white-space: normal;
    overflow-wrap: anywhere;
    margin-bottom: 0;
}

.firma-espacio {
    position: relative;
    height: 102px;
    box-sizing: border-box;
    border-bottom: 1px solid #9CA3AF;
    margin: 0 5px 5px;
}

.firma-imagen-empleador {
    position: absolute;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    display: block;
    max-width: 100%;
    max-height: 100px;
    width: auto;
    height: auto;
    object-fit: contain;
}

.firma-nombre {
    font-weight: 700;
    line-height: 1.2;
    overflow-wrap: anywhere;
}

.firma-rut {
    margin-top: 3px;
    font-size: 10px;
    line-height: 1.1;
}

.firma-cargo {
    margin-top: 3px;
    margin-bottom: 0;
    font-size: 10px;
    
}


    
</style>

</head>

<body>
    <main class="document-print">
        <header class="contrato-encabezado">
            ${logoHtml}
    
            <div class="contrato-titulos">
                <div class="contrato-titulo">
                    ${tituloTexto}
                </div>

                
                 <div class="contrato-empresa">
                    ${empresaHtml}
                </div>

                 <hr class="contrato-separador">
                 
            </div>
            
        </header>
    
        <section class="contrato-cuerpo">
            ${contenedor.innerHTML}
        </section>
    </main>
</body>

</html>
    `.trim();
}


let previewPdfDocument = null;
let previewRenderToken = 0;
let pdfjsPromise = null;

let previewZoom = 1;
let previewFitScale = 1;
let previewCanvasContainer = null;
let previewPages = [];
let previewOutputScale = window.devicePixelRatio || 1;

async function cargarPdfJs() {
    if (!pdfjsPromise) {
        pdfjsPromise = import(
            "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs"
        ).then(pdfjsLib => {
            pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

            return pdfjsLib;
        }).catch(error => {
            pdfjsPromise = null;
            throw error;
        });
    }

    return pdfjsPromise;
}

function actualizarIndicadorZoom() {
    const indicador = document.getElementById("previewZoomValue");

    if (indicador) {
        indicador.textContent = `${Math.round(previewZoom * 100)}%`;
    }
}

async function renderizarPaginasPreview() {
    if (!previewPdfDocument || !previewCanvasContainer) return;

    const renderToken = previewRenderToken;
    const pdfDocument = previewPdfDocument;
    const container = previewCanvasContainer;
    const outputScale = previewOutputScale;

    actualizarIndicadorZoom();

    for (const item of previewPages) {
        if (
            renderToken !== previewRenderToken ||
            pdfDocument !== previewPdfDocument
        ) {
            return;
        }

        const page = await pdfDocument.getPage(item.pageNumber);

        if (
            renderToken !== previewRenderToken ||
            pdfDocument !== previewPdfDocument
        ) {
            return;
        }

        const scale = previewFitScale * previewZoom;
        const viewport = page.getViewport({ scale });

        const canvas = item.canvas;
        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("No fue posible preparar la vista previa.");
        }

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);

        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        canvas.style.maxWidth = "none";

        await page.render({
            canvasContext: context,
            viewport,
            transform: outputScale !== 1
                ? [outputScale, 0, 0, outputScale, 0, 0]
                : null
        }).promise;

        if (
            renderToken !== previewRenderToken ||
            pdfDocument !== previewPdfDocument
        ) {
            return;
        }

        page.cleanup();
    }

    // Conserva el desplazamiento dentro del visor.
    container.style.overflowX =
        previewZoom > 1 ? "auto" : "hidden";
}

function cambiarZoomPreview(factor) {
    if (!previewPdfDocument) return;

    previewZoom = Math.min(
        2.5,
        Math.max(0.5, previewZoom * factor)
    );

    renderizarPaginasPreview().catch(error => {
        console.error("Error ajustando el zoom:", error);
    });
}

function ajustarAnchoPreview() {
    if (!previewPdfDocument || !previewCanvasContainer) return;

    const containerWidth = previewCanvasContainer.clientWidth - 32;

    if (containerWidth <= 0 || previewPages.length === 0) return;

    const primeraPagina = previewPages[0].page;

    previewFitScale =
        containerWidth / primeraPagina.getViewport({ scale: 1 }).width;

    previewZoom = 1;

    renderizarPaginasPreview().catch(error => {
        console.error("Error ajustando el ancho:", error);
    });
}



async function generarVistaPrevia() {
    const preview = document.getElementById("previewContrato");

    if (!preview) return;

    const renderToken = ++previewRenderToken;

    try {
        preview.innerHTML = `
            <div style="
                padding: 32px;
                text-align: center;
                color: #64748b;
            ">
                Generando vista previa del contrato...
            </div>
        `;

        previewPdfDocument = null;
        previewCanvasContainer = null;
        previewPages = [];
        previewZoom = 1;

        const contrato = await construirContrato();

        if (renderToken !== previewRenderToken) return;

        contratoActual.contenido = contrato.contenidoHtml;

       const documentHtml = await construirDocumentoHtml(
            contrato.contenidoHtml,
            contrato.logoUrl,
            contrato.nombreEmpresa,
            "CONTRATO"
        );

        if (renderToken !== previewRenderToken) return;

        const response = await fetch("https://api.cubika.cl/api/pdf", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                html: documentHtml
            })
        });

        if (!response.ok) {
            throw new Error(
                `Error generando la vista previa (${response.status}).`
            );
        }

        const pdfBlob = await response.blob();

        if (!pdfBlob.size) {
            throw new Error("El PDF generado está vacío.");
        }

        if (renderToken !== previewRenderToken) return;

        const pdfjsLib = await cargarPdfJs();

        if (renderToken !== previewRenderToken) return;

        if (previewPdfDocument) {
            await previewPdfDocument.destroy();
            previewPdfDocument = null;
        }

        const pdfData = await pdfBlob.arrayBuffer();

        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(pdfData)
        });

        const pdfDocument = await loadingTask.promise;

        if (renderToken !== previewRenderToken) {
            await pdfDocument.destroy();
            return;
        }

        previewPdfDocument = pdfDocument;

        // Contenedor principal.
        preview.innerHTML = "";

        const wrapper = document.createElement("div");

        Object.assign(wrapper.style, {
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "0",
            minWidth: "0"
        });

        // Barra de herramientas personalizada.
        const toolbar = document.createElement("div");

        Object.assign(toolbar.style, {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            flexWrap: "wrap",
            padding: "12px 16px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderBottom: "none",
            borderRadius: "8px 8px 0 0",
            position: "sticky",
            top: "0",
            zIndex: "2"
        });

        function crearBoton(texto, titulo, accion) {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = texto;
            button.title = titulo;
            button.setAttribute("aria-label", titulo);

            Object.assign(button.style, {
                minWidth: "38px",
                height: "36px",
                padding: "0 12px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                background: "#ffffff",
                color: "#334155",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600"
            });

            button.addEventListener("click", accion);

            button.addEventListener("mouseenter", () => {
                button.style.background = "#f1f5f9";
            });

            button.addEventListener("mouseleave", () => {
                button.style.background = "#ffffff";
            });

            return button;
        }

        toolbar.appendChild(
            crearBoton("−", "Alejar", () => {
                cambiarZoomPreview(0.8);
            })
        );

        const zoomValue = document.createElement("span");

        zoomValue.id = "previewZoomValue";

        Object.assign(zoomValue.style, {
            minWidth: "52px",
            textAlign: "center",
            color: "#334155",
            fontSize: "13px",
            fontWeight: "600"
        });

        toolbar.appendChild(zoomValue);

        toolbar.appendChild(
            crearBoton("+", "Acercar", () => {
                cambiarZoomPreview(1.25);
            })
        );

        toolbar.appendChild(
            crearBoton("Ajustar al ancho", "Ajustar al ancho", () => {
                ajustarAnchoPreview();
            })
        );

        wrapper.appendChild(toolbar);

        // Área desplazable donde se muestran las páginas.
        const visor = document.createElement("div");

        visor.className = "cubika-pdf-preview";

        Object.assign(visor.style, {
            width: "100%",
            height: "75vh",
            minHeight: "650px",
            overflowY: "auto",
            overflowX: "hidden",
            boxSizing: "border-box",
            padding: "16px",
            background: "#e5e7eb",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
            border: "1px solid #e2e8f0",
            borderRadius: "0 0 8px 8px"
        });

        wrapper.appendChild(visor);
        preview.appendChild(wrapper);

        previewCanvasContainer = visor;

        // Calcula la escala inicial para ajustar al ancho disponible.
        const primeraPagina = await pdfDocument.getPage(1);

        if (renderToken !== previewRenderToken) return;

        const anchoDisponible = Math.max(
            280,
            visor.clientWidth - 32
        );

        const anchoOriginal =
            primeraPagina.getViewport({ scale: 1 }).width;

        previewFitScale = Math.min(
            1,
            anchoDisponible / anchoOriginal
        );

        previewZoom = 1;
        previewOutputScale = window.devicePixelRatio || 1;

        // Prepara un canvas por cada página del documento.
        for (
            let pageNumber = 1;
            pageNumber <= pdfDocument.numPages;
            pageNumber++
        ) {
            if (renderToken !== previewRenderToken) return;

            const page = await pdfDocument.getPage(pageNumber);

            if (renderToken !== previewRenderToken) return;

            const canvas = document.createElement("canvas");

            Object.assign(canvas.style, {
                display: "block",
                maxWidth: "none",
                background: "#ffffff",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.14)",
                borderRadius: "2px",
                flexShrink: "0"
            });

            visor.appendChild(canvas);

            previewPages.push({
                pageNumber,
                page,
                canvas
            });
        }

        await renderizarPaginasPreview();

    } catch (error) {
        if (renderToken !== previewRenderToken) return;

        console.error(
            "Error generando vista previa del contrato:",
            error
        );

        preview.innerHTML = `
            <div style="
                padding: 24px;
                color: #b91c1c;
                background: #fef2f2;
                border-radius: 8px;
            ">
                No fue posible generar la vista previa del contrato.
                <br>
                <small>${error.message}</small>
            </div>
        `;
    }
}




async function aprobarYGenerarContrato() {

    try {


        const contratoConstruido =
            await construirContrato();

        
        const clienteId = obtenerTenantIdActual();
            
            if (clienteId == null) {
                throw new Error(
                    "No se pudo determinar la empresa activa."
                );
            }

        
        const contratoPreparado = {
            

            cliente_id: clienteId,


            worker_id:
                contratoActual.worker_id,

            empresa_id:
                contratoActual.empresa_id,
            
            constructora_id:
                contratoActual.constructora_id,
            
            obra_id:
                contratoActual.obra_id,

            cargo_id:
                contratoActual.cargo_id,

            plantilla_id:
                contratoActual.plantilla_id,

            tipo_contrato_id:
                contratoActual.tipo_contrato_id,

            fecha_inicio:
                contratoActual.fecha_inicio,

            fecha_termino:
                contratoActual.fecha_termino,

            sueldo:
                contratoActual.sueldo,

            jornada_id:
                contratoActual.jornada_id,

            distribucion_horaria:
                contratoActual.distribucion_horaria,

            causal_termino:
                contratoActual.causal_termino,

            observaciones:
                contratoActual.observaciones,

            contenido_html:
                contratoConstruido.contenidoHtml,

            variables:
                contratoConstruido.variables

        };

        await mostrarModalSeleccionDocumentos(
            contratoPreparado
        );

    }

    catch (error) {

        console.error(
            "Error preparando contrato:",
            error
        );

        alert(
            "No fue posible preparar el contrato para su aprobación."
        );

    }

}




export async function construirDocumentoComplementario(
    complemento,
    contratoGenerado
) {

    if (!complemento) {
        throw new Error(
            "No se recibió la plantilla del complemento."
        );
    }

    if (!contratoGenerado) {
        throw new Error(
            "No se recibió el contrato generado."
        );
    }

    // 1. Procesar primero las variables especiales de firma.
    const contenidoConFirmas =
        procesarVariablesFirma(
            complemento.contenido
        );

    // 2. Detectar las variables de datos que aún quedan.
    const variablesSolicitadas =
        obtenerVariablesPlantilla(
            contenidoConFirmas
        );

    const variablesDisponibles =
        contratoGenerado.variables || {};

    // 3. Validar las variables restantes.
    const variablesFaltantes =
        variablesSolicitadas.filter(
            variable =>
                !Object.prototype.hasOwnProperty.call(
                    variablesDisponibles,
                    variable
                )
        );

    if (variablesFaltantes.length > 0) {
        throw new Error(
            `El complemento "${complemento.nombre}" utiliza variables que no están disponibles: ${variablesFaltantes.join(", ")}`
        );
    }

    // 4. Reemplazar las variables de datos.
    let contenidoHtml = reemplazarVariables(
        contenidoConFirmas,
        variablesDisponibles
    );
    
    const empresa = await empresasService.getById(
        contratoGenerado.empresa_id
    );
    
    contenidoHtml = await insertarFirmaRepresentante(
        contenidoHtml,
        empresa
    );

    return {
        plantilla: complemento,
        variables: variablesDisponibles,
        contenidoHtml
    };
}




function convertirHtmlATextoPlano(valor) {

    if (typeof valor !== "string" || !valor)
        return valor ?? "";

    const documento =
        new DOMParser().parseFromString(
            valor,
            "text/html"
        );

    return (documento.body.textContent || "")
        .replace(/\u00a0/g, " ")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}



function prepararVariablesDocx(variables = {}) {

    const variablesDocx = {
        ...variables
    };

    variablesDocx.DISTRIBUCION_HORARIA =
        convertirHtmlATextoPlano(
            variablesDocx.DISTRIBUCION_HORARIA
        );

    return variablesDocx;
}




async function convertirBlobABase64(blob) {

    const bytes = new Uint8Array(
        await blob.arrayBuffer()
    );

    let binario = "";

    const TAMANO_BLOQUE = 0x8000;

    for (
        let i = 0;
        i < bytes.length;
        i += TAMANO_BLOQUE
    ) {

        const bloque = bytes.subarray(
            i,
            i + TAMANO_BLOQUE
        );

        binario += String.fromCharCode(...bloque);

    }

    return btoa(binario);
}


export async function generarDocxComplementario(
    complemento,
    variables
) {

    if (!complemento.archivo_docx_path) {

        throw new Error(
            `La plantilla "${complemento.nombre}" no tiene un archivo DOCX asociado.`
        );

    }

    // 1. Descargar la plantilla original desde Supabase.
   const archivoOriginal = await plantillasDocumentoService.descargarArchivoDocx(
            complemento.archivo_docx_path
        );

    
    // 2. Convertir el archivo a Base64.
    const docxBase64 =
        await convertirBlobABase64(
            archivoOriginal
        );

    // 3. Preparar las variables para Word.
    const variablesDocx =
        prepararVariablesDocx(variables);

    // 4. Enviar el documento y sus variables al backend.
    const response = await fetch(
        "https://api.cubika.cl/api/docx",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                docxBase64,
                variables: variablesDocx
            })
        }
    );

    if (!response.ok) {

        const errorData =
            await response.json().catch(() => null);

        throw new Error(
            errorData?.error ||
            errorData?.message ||
            `Error generando DOCX (${response.status}).`
        );

    }

    // 5. Recuperar el documento Word generado.
    const documentoGenerado =
        await response.blob();

    // 6. Recuperar el diagnóstico del motor.
    const diagnosticoHeader =
        response.headers.get(
            "X-Cubika-Docx-Diagnostic"
        );

    if (diagnosticoHeader) {

        try {

            const diagnostico =
                JSON.parse(diagnosticoHeader);

            console.info(
                `Diagnóstico DOCX: ${complemento.nombre}`,
                diagnostico
            );

        } catch (error) {

            console.warn(
                "No fue posible interpretar el diagnóstico DOCX.",
                error
            );

        }

    }

    return documentoGenerado;

}




async function mostrarModalSeleccionDocumentos(
    contratoGenerado
) {

    
    let complementos;
    
    try {
        // Obtener las plantillas complementarias.
        const plantillasComplementarias =
            await plantillasDocumentoService.getComplementos();
    
        // Recuperar las asociaciones de constructoras y cargos.
        const [
            asociacionesConstructoras,
            asociacionesCargos
        ] = await Promise.all([
            plantillasDocumentoService
                .getTodasLasAsociacionesConstructoras(),
    
            plantillasDocumentoService
                .getTodasLasAsociacionesCargos()
        ]);
    
        // Indexar asociaciones por plantilla.
        const constructorasPorPlantilla = new Map();
        const cargosPorPlantilla = new Map();
    
        for (const asociacion of asociacionesConstructoras) {
            const plantillaId = String(asociacion.plantilla_id);
    
            if (!constructorasPorPlantilla.has(plantillaId)) {
                constructorasPorPlantilla.set(
                    plantillaId,
                    new Set()
                );
            }
    
            constructorasPorPlantilla
                .get(plantillaId)
                .add(String(asociacion.constructora_id));
        }
    
        for (const asociacion of asociacionesCargos) {
            const plantillaId = String(asociacion.plantilla_id);
    
            if (!cargosPorPlantilla.has(plantillaId)) {
                cargosPorPlantilla.set(
                    plantillaId,
                    new Set()
                );
            }
    
            cargosPorPlantilla
                .get(plantillaId)
                .add(String(asociacion.cargo_id));
        }
    
        // Filtrar según la constructora y el cargo del contrato.
        complementos = plantillasComplementarias.filter(complemento => {
    
            const constructorasPermitidas =
                constructorasPorPlantilla.get(String(complemento.id));
    
            const cargosPermitidos =
                cargosPorPlantilla.get(String(complemento.id));
    
            const constructoraAutorizada =
                !constructorasPermitidas ||
                constructorasPermitidas.size === 0 ||
                constructorasPermitidas.has(
                    String(contratoGenerado.constructora_id)
                );
    
            const cargoAutorizado =
                !cargosPermitidos ||
                cargosPermitidos.size === 0 ||
                cargosPermitidos.has(
                    String(contratoGenerado.cargo_id)
                );
    
            return constructoraAutorizada && cargoAutorizado;
        });
    
    }
    catch (error) {
    
        console.error(
            "Error cargando complementos:",
            error
        );
    
        alert(
            "No fue posible cargar los documentos complementarios."
        );
    
        return;
    }



    const complementosHtml =
        complementos.length > 0

            ? complementos.map(
                complemento => `

                    <label
                        style="
                            display:flex;
                            align-items:flex-start;
                            gap:10px;
                            padding:12px;
                            border:1px solid #e5e7eb;
                            border-radius:8px;
                            cursor:pointer;
                            margin-bottom:8px;
                        "
                    >

                        <input
                            type="checkbox"
                            class="complemento-documento"
                            value="${complemento.id}"
                            style="margin-top:3px;"
                        >

                        <div>

                            <div
                                style="
                                    font-weight:600;
                                "
                            >
                                ${complemento.nombre}
                            </div>

                            ${
                                complemento.descripcion
                                    ? `
                                        <div
                                            style="
                                                font-size:13px;
                                                color:#6b7280;
                                                margin-top:3px;
                                            "
                                        >
                                            ${complemento.descripcion}
                                        </div>
                                    `
                                    : ""
                            }

                        </div>

                    </label>

                `
            ).join("")

            : `
                <div
                    style="
                        padding:16px;
                        text-align:center;
                        color:#6b7280;
                        font-size:14px;
                        border:1px dashed #d1d5db;
                        border-radius:8px;
                    "
                >
                    No hay documentos complementarios
                    disponibles.
                </div>
            `;


    showFormModal({

        title:
            "Documentos para descargar",

        content: `

            <div
                style="
                    font-size:14px;
                    line-height:1.5;
                "
            >

                <p
                    style="
                        margin-top:0;
                        margin-bottom:18px;
                    "
                >
                    Seleccione los documentos que desea
                    descargar junto con el contrato.
                </p>


                <div
                    style="
                        margin-bottom:18px;
                    "
                >

                    <div
                        style="
                            font-weight:600;
                            margin-bottom:8px;
                        "
                    >
                        Documento principal
                    </div>


                    <label
                        style="
                            display:flex;
                            align-items:center;
                            gap:10px;
                            padding:12px;
                            background:#f3f4f6;
                            border-radius:8px;
                            cursor:not-allowed;
                        "
                    >

                        <input
                            type="checkbox"
                            checked
                            disabled
                        >

                        <div>

                            <div
                                style="
                                    font-weight:600;
                                "
                            >
                                Contrato
                            </div>

                            <div
                                style="
                                    font-size:13px;
                                    color:#6b7280;
                                "
                            >
                                El contrato se generará al confirmar la selección.
                            </div>

                        </div>

                    </label>

                </div>


                <div
                    style="
                        margin-bottom:18px;
                        padding:14px;
                        border:1px solid #e5e7eb;
                        border-radius:8px;
                        background:#f9fafb;
                    "
                >
                    <label
                        for="fecha-inicio-complementos"
                        style="
                            display:block;
                            font-weight:600;
                            margin-bottom:7px;
                        "
                    >
                        Fecha de inicio para documentos complementarios
                    </label>
                
                    <input
                        id="fecha-inicio-complementos"
                        type="date"
                        class="cubika-input"
                        value="${contratoGenerado.fecha_inicio ?? ""}"
                        style="width:100%;"
                    >
                
                    <div
                        style="
                            font-size:12px;
                            color:#6b7280;
                            margin-top:6px;
                        "
                    >
                        Esta fecha se utilizará en los documentos complementarios.
                        No modifica la fecha de inicio del contrato.
                    </div>
                </div>
                
                <div>
                    <div
                        style="
                            font-weight:600;
                            margin-bottom:8px;
                        "
                    >
                        Documentos complementarios
                    </div>
                
                    ${complementosHtml}
                </div>

            </div>

        `,

       submitText:
            "Generar y Descargar",
        

        onSubmit: async () => {
        
            const seleccionados =
                Array.from(
                    document.querySelectorAll(
                        ".complemento-documento:checked"
                    )
                ).map(
                    checkbox => checkbox.value
                );

            // Fecha independiente para los documentos complementarios.
            const fechaInicioComplementos =
                document.getElementById(
                    "fecha-inicio-complementos"
                )?.value || contratoGenerado.fecha_inicio;
            
            // Crear una copia de las variables documentales.
            // No modificar las variables originales del contrato.
            const variablesComplementarias = {
                ...(contratoGenerado.variables || {})
            };
            
            variablesComplementarias.FECHA_INICIO =
                fechaInicioComplementos;
            
            variablesComplementarias.FECHA_INICIO_TEXTO =
                formatearFechaTexto(fechaInicioComplementos);
            
            // Crear un contexto independiente para los complementos.
            const contratoComplementos = {
                ...contratoGenerado,
                variables: variablesComplementarias
            };
        
            try {
        
                setModalError("");
                setModalLoading(true);

                const loteId = crypto.randomUUID();

                
            // 1. Obtener el mandante y su logo
                const empresa = await empresasService.getById(
                    contratoGenerado.empresa_id
                );
                
                const logoUrl = empresa?.logo_path
                    ? await storageService.createSignedUrlLogo(
                        empresa.logo_path
                    )
                    : null;
                
                // 2. Construir el HTML definitivo del contrato
                const documentoHtml = await construirDocumentoHtml(
                    contratoGenerado.contenido_html,
                    logoUrl,
                    empresa?.nombre ?? "",
                    "CONTRATO"
                );
        
                const responseContrato =
                    await fetch(
                        "https://api.cubika.cl/api/pdf",
                        {
                            method: "POST",
        
                            headers: {
                                "Content-Type":
                                    "application/json"
                            },
        
                            body: JSON.stringify({
                                html: documentoHtml
                            })
                        }
                    );
        
                if (!responseContrato.ok) {
                    throw new Error(
                        `Error generando contrato PDF (${responseContrato.status}).`
                    );
                }
        
                const pdfContrato =
                    await responseContrato.blob();
        
        
               
                /*
                 * 2. Preparar los documentos complementarios seleccionados.
                 * Cada documento se procesa según su formato original.
                 */
                
                const documentosComplementarios = [];
                
                for (const complementoId of seleccionados) {
                
                    const complemento =
                        complementos.find(
                            item => item.id === complementoId
                        );
                
                    if (!complemento) {
                        throw new Error(
                            "No se encontró uno de los documentos seleccionados."
                        );
                    }
                
                    const formato =
                        String(
                            complemento.formato_contenido || "HTML"
                        ).toUpperCase();
                
                
                    // DOCUMENTO DOCX
                    if (formato === "DOCX") {
                
                        const docxGenerado =
                            await generarDocxComplementario(
                                complemento,
                                variablesComplementarias
                            );

                        
                        documentosComplementarios.push({
                            plantillaId: complemento.id,
                            nombre: complemento.nombre,
                            formato: "DOCX",
                            blob: docxGenerado
                        });
                
                    }
                
                
                    // DOCUMENTO HTML → PDF
                    else if (formato === "HTML") {
                
                        const documentoComplementario =
                            await construirDocumentoComplementario(
                                complemento,
                                contratoComplementos
                            );
                        
                
                        const htmlComplementario =
                            await construirDocumentoHtml(
                                documentoComplementario.contenidoHtml,
                                logoUrl,
                                empresa.nombre ?? "",
                                "COMPLEMENTO"
                            );

                        
                        const responseComplementario =
                            await fetch(
                                "https://api.cubika.cl/api/pdf",
                                {
                                    method: "POST",
                
                                    headers: {
                                        "Content-Type": "application/json"
                                    },
                
                                    body: JSON.stringify({
                                        html: htmlComplementario
                                    })
                                }
                            );
                
                        if (!responseComplementario.ok) {
                            throw new Error(
                                `No fue posible generar el PDF de "${complemento.nombre}".`
                            );
                        }
                
                        documentosComplementarios.push({
                            plantillaId: complemento.id,
                            nombre: complemento.nombre,
                            formato: "PDF",
                            blob: await responseComplementario.blob()
                        });
                
                    }
                
                
                    // FORMATO NO SOPORTADO
                    else {
                
                        throw new Error(
                            `El formato "${formato}" de "${complemento.nombre}" no está soportado.`
                        );
                
                    }
                
                }
        
        
                /*
                 * 3. Todos los PDF están preparados.
                 * Ahora comienza el ciclo de vida del contrato.
                 */
        
                const numeroContrato =
                    await documentNumberService
                        .generarNumeroDocumento(
                            contratoGenerado.cliente_id,
                            "CON"
                        );
        
                const estadoGenerado =
                    await estadosContratoService
                        .getByCodigo("GENERADO");
        
                if (!estadoGenerado?.id) {
                    throw new Error(
                        "No se encontró el estado GENERADO del contrato."
                    );
                }
        
                const contratoGuardar = {
                    ...contratoGenerado,
        
                    numero_contrato: numeroContrato,
        
                    estado_id: estadoGenerado.id
                };
        
                const contratoCreado =
                    await contratosGeneradosService.create(
                        contratoGuardar
                    );


                
                /*
                 * Registrar la generación del contrato y los Complementos.
                 * Los PDFs complementarios permanecen únicamente en memoria.
                 */
                
                await registrarEventoDocumentalSeguro(
                    "registrarGeneracion",
                    {
                        cliente_id: contratoCreado.cliente_id,
                        lote_id: loteId,
                        contrato_id: contratoCreado.id,
                        plantilla_id: contratoCreado.plantilla_id,
                        empresa_id: contratoCreado.empresa_id,
                        worker_id: contratoCreado.worker_id,
                        tipo_documento: "CONTRATO",
                        nombre_documento:
                            `Contrato ${contratoCreado.numero_contrato}`
                    }
                );
                
                
                for (const documento of documentosComplementarios) {
                
                    await registrarEventoDocumentalSeguro(
                        "registrarGeneracion",
                        {
                            cliente_id: contratoCreado.cliente_id,
                            lote_id: loteId,
                            contrato_id: contratoCreado.id,
                            plantilla_id: documento.plantillaId,
                            empresa_id: contratoCreado.empresa_id,
                            worker_id: contratoCreado.worker_id,
                            tipo_documento: "COMPLEMENTO",
                            nombre_documento: documento.nombre
                        }
                    );
                
                }

        
        
                /*
                 * 4. Guardar el PDF principal en Storage.
                 */
        
                const upload =
                    await storageService.uploadContrato({
        
                        empresaId:
                            contratoCreado.empresa_id,
        
                        workerId:
                            contratoCreado.worker_id,
        
                        contratoId:
                            contratoCreado.id,
        
                        pdfBlob: pdfContrato
        
                    });
        
                await contratosGeneradosService.actualizarPdfContrato(
                    contratoCreado.id,
                    upload.path
                );
        
        
                /*
                 * 5. Descargar el contrato y los complementos.
                 */

                await registrarEventoDocumentalSeguro(
                    "registrarDescarga",
                    {
                        cliente_id: contratoCreado.cliente_id,
                        lote_id: loteId,
                        contrato_id: contratoCreado.id,
                        plantilla_id: contratoCreado.plantilla_id,
                        empresa_id: contratoCreado.empresa_id,
                        worker_id: contratoCreado.worker_id,
                        tipo_documento: "CONTRATO",
                        nombre_documento:
                            `Contrato ${contratoCreado.numero_contrato}`
                    }
                );
        
                descargarPDF(
                    pdfContrato,
                    `contrato-${contratoCreado.numero_contrato}.pdf`
                );
        
                
                
                for (const documento of documentosComplementarios) {
                
                    await registrarEventoDocumentalSeguro(
                        "registrarDescarga",
                        {
                            cliente_id: contratoCreado.cliente_id,
                            lote_id: loteId,
                            contrato_id: contratoCreado.id,
                            plantilla_id: documento.plantillaId,
                            empresa_id: contratoCreado.empresa_id,
                            worker_id: contratoCreado.worker_id,
                            tipo_documento: "COMPLEMENTO",
                            nombre_documento: documento.nombre
                        }
                    );
                
                    descargarDocumento(
                        documento.blob,
                        `${documento.nombre}.${documento.formato.toLowerCase()}`
                    );
                
                }


        
                setModalLoading(false);

                navigate("construction_contratos");
                
                mostrarConfirmacionExito({
                    titulo: "Contrato generado exitosamente",
                    mensaje: "El contrato y los documentos seleccionados fueron generados y descargados correctamente.",
                    detalleEtiqueta: "Número de contrato",
                    detalleValor: contratoCreado.numero_contrato,
                    botonTexto: "Entendido"
                });
                
                return true;
        
            }
        
            catch (error) {
        
                console.error(
                    "Error al generar y descargar documentos:",
                    error
                );
        
                setModalLoading(false);
        
                setModalError(
                    "No fue posible completar la generación de los documentos. Revisa el detalle en la consola."
                );
        
                return false;
        
            }
        
        }

    });

}



async function cargarObrasPorConstructora(
    constructoraId,
    obraSeleccionada = null
) {

    const select =
        document.getElementById(
            "obra_id"
        );

    if (!select)
        return;


    select.innerHTML = `

        <option value="">
            Seleccione una obra
        </option>

    `;


    if (!constructoraId)
        return;


    const obras =
        await obrasService.getAll();


    const obrasFiltradas =
        obras.filter(
            obra =>
                obra.constructora_id ===
                constructoraId
        );


    obrasFiltradas.forEach(
        obra => {

            select.innerHTML += `

                <option
                    value="${obra.id}"
                    ${
                        obra.id === obraSeleccionada
                            ? "selected"
                            : ""
                    }
                >

                    ${obra.nombre}

                </option>

            `;

        }
    );

    select.innerHTML += `
        <option value="__crear_obra__">
            ＋ Crear nueva obra
        </option>
    `;

}




export async function registrarEventoDocumentalSeguro(
    metodo,
    datos,
    detalle = null
) {
    try {
        if (metodo === "registrarError") {
            await documentosGeneradosEventosService.registrarError(
                datos,
                detalle
            );
            return;
        }

        await documentosGeneradosEventosService[metodo](datos);
    } catch (error) {
        // La trazabilidad no debe bloquear el proceso documental.
        console.error(
            "No fue posible registrar el evento documental:",
            error
        );
    }
}



function descargarDocumento(blob, nombreArchivo) {

    const url =
        URL.createObjectURL(blob);

    const link =
        document.createElement("a");

    link.href = url;
    link.download = nombreArchivo;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

}


function descargarPDF(blob, nombreArchivo) {

    descargarDocumento(blob, nombreArchivo);

}



function agregarDistribucionHoraria(
    texto = "",
    colacion = false
) {

    const contenedor =
        document.getElementById(
            "distribucionesHorarias"
        );

    if (!contenedor)
        return;


    const id =
        `distribucion_${Date.now()}_${Math.random()
            .toString(36)
            .substring(2, 7)}`;


    const fila =
        document.createElement("div");

    fila.className =
        "distribucion-horaria-row";


    fila.dataset.id = id;


    fila.innerHTML = `

        <input
            type="text"
            class="cubika-input distribucion-input"
            value="${texto}"
            placeholder="Ej: Lunes a Viernes - 08:00 a 18:00 Hrs"
        >


        <label
            class="distribucion-colacion">

            <input
                type="checkbox"
                class="distribucion-checkbox"
                ${colacion ? "checked" : ""}>

            + Hora de Colación

        </label>


        <button
            type="button"
            class="btn-secondary distribucion-eliminar">

            ×

        </button>

    `;


    contenedor.appendChild(
        fila
    );


    fila
        .querySelector(
            ".distribucion-eliminar"
        )
        .addEventListener(
            "click",
            () => {

                fila.remove();

            }
        );

}


