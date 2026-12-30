import { storageService } from "../js/services/storageService.js";

import {
    finiquitoCatalogosService
} from "../services/finiquitoCatalogosService.js";

import {
    globalService
} from "../services/globalService.js";


import { mostrarConfirmacionExito }
    from "../components/confirmacionExito.js";


import {
    construirDocumentoHtml,
    construirDocumentoComplementario,
    generarDocxComplementario,
    registrarEventoDocumentalSeguro,
    procesarVariablesFirma,
    insertarFirmaRepresentante
    
} from "./construction_contrato_editor.js";



import { evolucionContractualService } from "../services/evolucionContractualService.js";

import {
    construirVariables,
    reemplazarVariables,
    validarPlantilla,
    obtenerVariablesPlantilla,
    formatearFechaTexto
} from "../modules/construccion/documentEngine.js";

import {
    construirContextoDocumento
} from "../modules/construccion/documentContextEngine.js";


import {
    constructorasService
} from "../services/constructorasService.js";

import {
    obrasService
} from "../services/obrasService.js";

import {
    cargosService
} from "../services/cargosService.js";

import {
    workersService
} from "../services/workersService.js";

import {
    empresasService    
} from "../services/empresasService.js";

import {
    navigate
}
from "../router.js";


import { plantillasDocumentoService }
    from "../services/plantillasDocumentoService.js";


import {
    nuevoContrato
}
from "./construction_contrato_editor.js";

import {

    renderConstructionContratoEditor

}
from "./construction_contrato_editor.js";

import {
    contratosGeneradosService
}
from "../services/contratosGeneradosService.js";


import {
    documentNumberService
} from "../services/documentNumberService.js";

import {
    estadosContratoService
} from "../services/estadosContratoService.js";


import {
    documentosGeneradosEventosService
} from "../services/documentosGeneradosEventosService.js";


import {
    tiposContratoService
}
from "../services/tiposContratoService.js";


import { supabase }
from "../../js/supabaseClient.js";


let contratosVisibles = [];

let finiquitoPendiente = null;

let contratoPendienteDeApertura = null;

let sincronizacionEstadosIniciada = false;



export function solicitarAperturaContrato(contratoId) {
    if (!contratoId) {
        console.error("No se recibió el ID del contrato.");
        return;
    }

    contratoPendienteDeApertura = String(contratoId);

    navigate("construction_contratos");
}



export function renderConstructionContratos() {

    sincronizacionEstadosIniciada = false;

    const content =
        document.querySelector(".content");

    content.innerHTML = `

        <div class="page-header">

            <h1>

                Contratos

            </h1>

           <button
                id="btnGenerarContrato"
                class="btn-cubika-green">

                + Nuevo Contrato

            </button>

             </div>


        <div class="cubika-tabs" role="tablist" aria-label="Vistas de documentos">
            <button
                type="button"
                id="tabContratos"
                class="cubika-tab active"
                role="tab"
                aria-selected="true"
            >
                Contratos
            </button>
        
            <button
                type="button"
                id="tabHistorial"
                class="cubika-tab"
                role="tab"
                aria-selected="false"
            >
                Historial
            </button>
        </div>


       <div id="vistaContratos" class="contratos-card">
       
        <details class="cubika-filters-panel">

   <summary class="cubika-filters-header">

        <span id="filtrosContratosTitulo">
            Filtros de búsqueda
        </span>
    
        <div class="cubika-filters-actions">
    
            <button
                type="button"
                id="btnLimpiarFiltros"
                class="btn-limpiar-filtros"
            >
                Limpiar filtros
            </button>
    
           <span class="cubika-filters-chevron">
                <img
                    src="/img/icons/filtros-desplegar.svg"
                    alt="Desplegar filtros"
                >
            </span>
    
        </div>
    
    </summary>


    <div
        class="cubika-filters"
        style="
            display:grid;
            grid-template-columns:repeat(4, minmax(0, 1fr));
            gap:16px;
            margin-top: 5px;
        "
    >

        <div class="form-group">

            <label>Buscar</label>

            <input
                id="buscarContrato"
                type="text"
                class="cubika-input"
                placeholder="Trabajador, RUT u obra..."
            >

        </div>


        <div class="form-group">

            <label>Mandante</label>

            <select
                id="filtroMandante"
                class="cubika-select">

                <option value="">
                    Todas las empresas mandantes
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Constructora</label>

            <select
                id="filtroConstructora"
                class="cubika-select">

                <option value="">
                    Todas las constructoras
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Obra</label>

            <select
                id="filtroObra"
                class="cubika-select">

                <option value="">
                    Todas las obras
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Cargo</label>

            <select
                id="filtroCargo"
                class="cubika-select">

                <option value="">
                    Todos los cargos
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Tipo contrato</label>

            <select
                id="filtroTipoContrato"
                class="cubika-select">

                <option value="">
                    Todos los tipos
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Estado</label>

            <select
                id="filtroEstado"
                class="cubika-select">

                <option value="">
                    Todos los estados
                </option>

                <option value="GENERADO">
                    Generado
                </option>

                <option value="ACTIVO">
                    Activo
                </option>

                <option value="PROXIMO_VENCER">
                    Próximo a vencer
                </option>

                <option value="VENCIDO">
                    Vencido
                </option>

                <option value="FINIQUITADO">
                    Finiquitado
                </option>

            </select>

        </div>

    </div>

</details>


<div class="contratos-table-toolbar">

    <div
        id="contratosResultadosResumen"
        class="historial-resultados-resumen contratos-resultados-resumen"
        aria-live="polite"
    >
        Mostrando 0 de 0
    </div>

    <div class="contratos-table-actions">

    <button
        type="button"
        id="btnExportarContratos"
        class="btn-exportar-excel"
        title="Exportar Excel"
        aria-label="Exportar Excel"
    >
        <img
            src="/img/icons/excel-exportar.png"
            alt=""
            aria-hidden="true"
        >
    </button>

    </div>

</div>

 
        <div id="contratosTable">

        </div>

        </div> <!-- Cierre de vistaContratos -->

        

    <div id="vistaHistorial" class="contratos-card" hidden>
           
        
            <details class="cubika-filters-panel historial-filters-panel">
                <summary class="cubika-filters-header">
                    <span>Filtros del historial</span>
                    <div class="cubika-filters-actions">
                        <button type="button" id="btnLimpiarFiltrosHistorial"
                            class="btn-limpiar-filtros">Limpiar filtros</button>
                        <span class="cubika-filters-chevron">
                            <img src="/img/icons/filtros-desplegar.svg" alt="Desplegar filtros">
                        </span>
                    </div>
                </summary>
                <div class="cubika-filters historial-filters-grid">
                    <div class="form-group">
                        <label for="buscarHistorial">Buscar</label>
                        <input id="buscarHistorial" type="text" class="cubika-input"
                            placeholder="Documento, trabajador o RUT...">
                    </div>
                    <div class="form-group">
                        <label for="filtroTipoHistorial">Tipo de documento</label>
                        <select id="filtroTipoHistorial" class="cubika-select">
                            <option value="">Todos los tipos</option>
                            <option value="CONTRATO">Contrato</option>
                            <option value="ANEXO">Anexo</option>
                            <option value="FINIQUITO">Finiquito</option>
                            <option value="COMPLEMENTO">Complemento</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="filtroEmpresaHistorial">Empresa mandante</label>
                        <select id="filtroEmpresaHistorial" class="cubika-select">
                            <option value="">Todas las empresas mandantes</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="historialFechaDesde">Fecha desde</label>
                        <input id="historialFechaDesde" type="date" class="cubika-input">
                    </div>
                    <div class="form-group">
                        <label for="historialFechaHasta">Fecha hasta</label>
                        <input id="historialFechaHasta" type="date" class="cubika-input">
                    </div>
                </div>
            </details>

            <div id="historialDocumentosTable">
                <p>Preparando el historial de documentos...</p>
            </div>
        </div>

    `;


    document

        .getElementById(
            "btnGenerarContrato"
        )

        .addEventListener(

            "click",

            () => {

                nuevoContrato();

                navigate(
                    "construction_contrato_editor"
                );

            }

        );


    const tabContratos = document.getElementById("tabContratos");
    const tabHistorial = document.getElementById("tabHistorial");
    const vistaContratos = document.getElementById("vistaContratos");
    const vistaHistorial = document.getElementById("vistaHistorial");
    
    function cambiarVistaDocumentos(vista) {
        const mostrarContratos = vista === "contratos";
    
        vistaContratos.hidden = !mostrarContratos;
        vistaHistorial.hidden = mostrarContratos;
    
        tabContratos.classList.toggle("active", mostrarContratos);
        tabHistorial.classList.toggle("active", !mostrarContratos);
    
        tabContratos.setAttribute(
            "aria-selected",
            String(mostrarContratos)
        );
    
        tabHistorial.setAttribute(
            "aria-selected",
            String(!mostrarContratos)
        );
    }
    
    tabContratos.addEventListener("click", () => {
        cambiarVistaDocumentos("contratos");
    });
    
    tabHistorial.addEventListener("click", () => {
        cambiarVistaDocumentos("historial");
        cargarHistorialDocumentos();
    });
    

    const btnLimpiarFiltros =
            document.getElementById(
                "btnLimpiarFiltros"
            );
        
        if (btnLimpiarFiltros) {
        
            btnLimpiarFiltros.addEventListener(
                "click",
                event => {
        
                    event.preventDefault();
                    event.stopPropagation();
        
                    document.getElementById(
                        "buscarContrato"
                    ).value = "";
        
                    document.getElementById(
                        "filtroMandante"
                    ).value = "";
        
                    document.getElementById(
                        "filtroConstructora"
                    ).value = "";
        
                    document.getElementById(
                        "filtroObra"
                    ).value = "";
        
                    document.getElementById(
                        "filtroCargo"
                    ).value = "";
        
                    document.getElementById(
                        "filtroTipoContrato"
                    ).value = "";
        
                    document.getElementById(
                        "filtroEstado"
                    ).value = "";
        
        
                    cargarContratosGenerados(true);
        
                }
            );
        
        }

    

    const btnExportarContratos =
            document.getElementById(
                "btnExportarContratos"
            );
        
        if (btnExportarContratos) {
        
            btnExportarContratos.addEventListener(
                "click",
                () => {
                    exportarContratosExcel(
                        contratosVisibles
                    );
                }
            );
        
        }
    

    const filtros = [
        "buscarContrato",
        "filtroMandante",
        "filtroConstructora",
        "filtroObra",
        "filtroCargo",
        "filtroTipoContrato",
        "filtroEstado"
    ];
        
        
        filtros.forEach(id => {

            const elemento =
                document.getElementById(id);
        
            if (!elemento)
                return;
        
            elemento.addEventListener(
                id === "buscarContrato"
                    ? "input"
                    : "change",
                () => {
        
                    cargarContratosGenerados(true);
        
                }
            );
        
        });
    
    cargarContratosGenerados(true);

}


async function cargarContratosGenerados(cargarFiltros = false) {

    const tabla =
        document.getElementById(
            "contratosTable"
        );

    if (!tabla)
        return;


    
const contratosTodos = await contratosGeneradosService.getAll();


const anexosContrato = contratosTodos.filter(documento =>
    String(documento.contrato_madre_id) ===
        "948d4df3-767e-495a-b427-3696c0d9e2bd" &&
    documento.tipo_documento === "ANEXO"
);
    


    // Cargar catálogo de cargos del tenant activo.
const cargos = await cargosService.getAll();

const cargosPorId = new Map(
    cargos.map(cargo => [
        String(cargo.id),
        cargo
    ])
);


// Cargar catálogo de tipos de contrato.
    const tiposContrato = await tiposContratoService.getAll();
    
    const tiposContratoPorId = new Map(
        tiposContrato.map(tipo => [
            String(tipo.id),
            tipo
        ])
    );


// Cargar catálogo de obras y sus constructoras.
const obras = await obrasService.getAll();

const obrasPorId = new Map(
    obras.map(obra => [
        String(obra.id),
        obra
    ])
);
    

// Agrupar los anexos por contrato madre.
// Se aprovecha la información ya recuperada por getAll().
const anexosPorContrato = new Map();

contratosTodos
    .filter(documento =>
        documento.tipo_documento === "ANEXO" &&
        documento.contrato_madre_id
    )
    .forEach(anexo => {

        const contratoId = String(anexo.contrato_madre_id);

        if (!anexosPorContrato.has(contratoId)) {
            anexosPorContrato.set(contratoId, []);
        }

        anexosPorContrato.get(contratoId).push(anexo);

    });

    // Agrupar los finiquitos por contrato madre.
    const finiquitosPorContrato = new Map();
    
    contratosTodos
        .filter(documento =>
            documento.tipo_documento === "FINIQUITO" &&
            documento.contrato_madre_id
        )
        .forEach(finiquito => {
    
            finiquitosPorContrato.set(
                String(finiquito.contrato_madre_id),
                finiquito
            );
    
        });

// Calcular las condiciones vigentes de cada contrato.
    const contratos = contratosTodos
        .filter(documento =>
            documento.tipo_documento === "CONTRATO"
        )
        .map(contrato => {
    
            const anexos =
                anexosPorContrato.get(String(contrato.id)) ?? [];
    
            const evolucion =
                evolucionContractualService.calcularCondicionesVigentes(
                    contrato,
                    anexos
                );
    
            const cargoActual = cargosPorId.get(
                String(evolucion.condiciones_actuales.cargo_id)
            ) ?? null;

            const obraActual = obrasPorId.get(
                String(evolucion.condiciones_actuales.obra_id)
            ) ?? null;

            const tipoContratoActual = tiposContratoPorId.get(
                String(evolucion.condiciones_actuales.tipo_contrato_id)
            ) ?? null;
            
            return {
                ...contrato,
                condiciones_actuales: evolucion.condiciones_actuales,
                cargo_actual: cargoActual,
                obra_actual: obraActual,
                constructora_actual: obraActual?.constructora ?? null,
                tipo_contrato_actual: tipoContratoActual,
                evolucion_contractual: evolucion,
                finiquito: finiquitosPorContrato.get(String(contrato.id)) ?? null
            };
    
        });

    

    if (cargarFiltros) {

        cargarOpcionesFiltros(contratos);

        actualizarContadorFiltros();

    }

   
    const contratosFiltrados =
        filtrarContratos(contratos);


    contratosVisibles = contratosFiltrados;


    if (contratoPendienteDeApertura) {
        const contratoId = contratoPendienteDeApertura;
    
        const contratoExiste = contratosVisibles.some(
            contrato => String(contrato.id) === contratoId
        );
    
        if (contratoExiste) {
            contratoPendienteDeApertura = null;
            abrirDetalleContrato(contratoId);
        } else {
            console.warn(
                "No se encontró el contrato solicitado:",
                contratoId
            );
    
            contratoPendienteDeApertura = null;
        }
    }


    const resumenContratos = document.getElementById(
        "contratosResultadosResumen"
    );

    if (resumenContratos) {
        resumenContratos.textContent =
            `Mostrando ${contratosFiltrados.length} de ${contratos.length}`;
    }

    if (!contratos.length) {

        tabla.innerHTML = `
            <div class="card">
                 <p class="historial-sin-resultados">
                    No hay Contratos generados aún.
                </p>
            </div>
        `;

        return;

    }


    tabla.innerHTML = `

        <div class="card contratos-card">
        
        <div class="table-container contratos-table-scroll">
            <table class="cubika-table historial-documentos-table">


                    <thead>

                        <tr>

                            <th>Estado</th>

                            <th>Mandante</th>

                            <th>RUT trabajador</th>

                            <th>Trabajador</th>

                            <th>Fecha inicio</th>

                            <th>Tipo contrato</th>

                            <th>Cargo</th>

                            <th>Obra</th>                  

                            <th>Constructora</th>

                            <th>Acciones</th>

                            <th>Fecha generación</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${contratosFiltrados.map(
                            contrato => {
                        
                                const codigoEstado =
                                    determinarEstadoContrato(
                                        contrato
                                    );

                                const estaFiniquitado = codigoEstado === "FINIQUITADO";
                        
                                const trabajador =
                        
                                    contrato.worker
                                        ? `${contrato.worker.nombres ?? ""}
                                            ${contrato.worker.apellido_paterno ?? ""}
                                            ${contrato.worker.apellido_materno ?? ""}`
                                            .trim()
                        
                                        : "-";

                                return `

                                    <tr>

                                            <td class="estado-cell">                                        
                        
                                            <span
                                                class="estado-indicador ${
                                                    codigoEstado
                                                        .toLowerCase()
                                                        .replace("_", "-")
                                                }"
                                                title="${contrato.estado?.nombre ?? ""}"
                                            >
                        
                                                ${contrato.estado?.simbolo ?? "●"}
                        
                                            </span>
                        
                                        </td>

                                        <td>
                                            ${contrato.empresa?.nombre ?? "-"}
                                        </td>

                                        <td>
                                            ${contrato.worker?.rut ?? "-"}
                                        </td>

                                        <td>
                                            ${trabajador}
                                        </td>


                                        <td>
                                            ${formatearFecha(
                                                contrato.fecha_inicio
                                            )}
                                        </td>


                                        <td>
                                            ${contrato.tipo_contrato_actual?.nombre ??
                                              contrato.tipo_contrato?.nombre ??
                                              "-"}
                                        </td>
                                        

                                         <td>
                                            ${contrato.cargo_actual?.nombre ?? contrato.cargo?.nombre ?? "-"}
                                        </td>
                                                                                

                                       <td>
                                            ${contrato.obra_actual?.nombre ?? contrato.obra?.nombre ?? "-"}
                                        </td>                                        


                                        <td>
                                            ${contrato.constructora_actual?.nombre ?? contrato.obra?.constructora?.nombre ?? "-"}
                                        </td>

                                        

                                        
                                      <td class="acciones-cell">

                                        <div class="cubika-actions">
                                    
                                            <!-- VER -->
                                            <button
                                                type="button"
                                                class="cubika-action"
                                                data-action="ver"
                                                data-contrato-id="${contrato.id}"
                                                title="Ver detalle"
                                                aria-label="Ver contrato"
                                            >
                                                <img
                                                    src="/img/icons/ver.svg"
                                                    alt=""
                                                >
                                            </button>
                                    
                                    
                                            <!-- DESCARGAR -->
                                            <button
                                                type="button"
                                                class="cubika-action"
                                                data-action="descargar"
                                                data-contrato-id="${contrato.id}"
                                                title="Descargar contrato original"
                                                aria-label="Descargar contrato"
                                            >
                                                <img
                                                    src="/img/icons/descargar.svg"
                                                    alt=""
                                                >
                                            </button>
                                    
                                    
                                 <!-- DOCUMENTOS Y ANEXOS -->
                            ${
                                !estaFiniquitado
                                    ? `
                                        <div class="cubika-more-wrapper">
                            
                                            <button
                                                type="button"
                                                class="cubika-action"
                                                data-action="anexo-menu"
                                                data-contrato-id="${contrato.id}"
                                                title="Documentos y anexos"
                                                aria-label="Documentos y anexos"
                                                aria-expanded="false"
                                            >
                                                <img
                                                    src="/img/icons/anexo.svg"
                                                    alt=""
                                                >
                                            </button>
                            
                                            <div class="cubika-more-menu" hidden>
                            
                                                <button
                                                    type="button"
                                                    class="cubika-more-item"
                                                    data-action="anexo"
                                                    data-contrato-id="${contrato.id}"
                                                >
                                                    Añadir Anexo
                                                </button>
                            
                                                <div class="cubika-more-divider"></div>
                            
                                                <button
                                                    type="button"
                                                    class="cubika-more-item"
                                                    data-action="complemento"
                                                    data-contrato-id="${contrato.id}"
                                                >
                                                    Añadir Complemento
                                                </button>
                            
                                                <div class="cubika-more-divider"></div>
                            
                                                <button
                                                    type="button"
                                                    class="cubika-more-item"
                                                    data-action="certificado"
                                                    data-contrato-id="${contrato.id}"
                                                >
                                                    Generar Certificado
                                                </button>
                            
                                            </div>
                            
                                        </div>
                                    `
                                    : ""
                            }
                                            </div>


                                            <!-- MÁS ACCIONES -->
                                            <div class="cubika-more-wrapper">

                                                <button
                                                    type="button"
                                                    class="cubika-action"
                                                    data-action="mas"
                                                    data-contrato-id="${contrato.id}"
                                                    title="Más acciones"
                                                    aria-label="Más acciones"
                                                    aria-expanded="false"
                                                >
                                                    <img
                                                        src="/img/icons/mas.svg"
                                                        alt=""
                                                    >
                                                </button>

                                                <div class="cubika-more-menu" hidden>

                                                ${
                                                    !estaFiniquitado
                                                        ? `
                                                            <button
                                                                type="button"
                                                                class="cubika-more-item"
                                                                data-action="finiquito"
                                                                data-contrato-id="${contrato.id}"
                                                            >
                                                                Generar Finiquito
                                                            </button>
                                            
                                                            <div class="cubika-more-divider"></div>
                                                        `
                                                        : ""
                                                }
                                            
                                                <button
                                                    type="button"
                                                    class="cubika-more-item"
                                                    data-action="contrato-firmado"
                                                    data-contrato-id="${contrato.id}"
                                                >
                                                    Ver Contrato Firmado
                                                </button>
                                            
                                                ${
                                                    estaFiniquitado
                                                        ? `
                                                            <div class="cubika-more-divider"></div>
                                            
                                                            <button
                                                                type="button"
                                                                class="cubika-more-item"
                                                                data-action="finiquito-firmado"
                                                                data-contrato-id="${contrato.id}"
                                                            >
                                                                Ver Finiquito Firmado
                                                            </button>
                                                        `
                                                        : ""
                                                }
                                            
                                            </div>
                                            </div>
                                            
                                        </div>
                                    
                                    </td>
                                    

                                     <td>
                                            ${formatearFechaHora(
                                                contrato.fecha_generacion
                                            )}
                                    </td>



                                    </tr>

                                `;

                            }
                        ).join("")}

                    </tbody>

                </table>

            </div>

        </div>

    `;

    configurarAccionesContratos();

    // Sincronización masiva en segundo plano.
    // No bloquea la carga ni la interacción con el listado.
    
    if (!sincronizacionEstadosIniciada) {
    
        sincronizacionEstadosIniciada = true;
    
        contratosGeneradosService
            .sincronizarEstadosMasivamente()
            .then(resultado => {
    
                console.info(
                    "Sincronización de contratos completada:",
                    resultado
                );
    
            })
            .catch(error => {
    
                console.error(
                    "No fue posible sincronizar los estados:",
                    error
                );
    
            });
    
    }

}




async function descargarContratoPDF(contratoId) {
    try {
        const contrato = contratosVisibles.find(
            item => String(item.id) === String(contratoId)
        );

        if (!contrato) {
            throw new Error(
                "No se encontró el contrato seleccionado."
            );
        }

        if (!contrato.empresa_id || !contrato.worker_id) {
            throw new Error(
                "Faltan datos para localizar el PDF del contrato."
            );
        }

        // El PDF original se guarda en esta ruta de Storage.
        const rutaPDF =
            `${contrato.empresa_id}/${contrato.worker_id}/${contrato.id}/contrato.pdf`;


        // Generar una URL firmada nueva para evitar usar una URL vencida.
        const pdfUrl = await storageService.createSignedUrl(
            rutaPDF
        );

        // Recuperar el archivo almacenado.
        const response = await fetch(pdfUrl);

        if (!response.ok) {
            throw new Error(
                `No fue posible recuperar el PDF (${response.status}).`
            );
        }

        const pdfBlob = await response.blob();

        if (!pdfBlob.size) {
            throw new Error("El PDF recuperado está vacío.");
        }

        // Descargar el archivo original.
        const urlTemporal = URL.createObjectURL(pdfBlob);
        const enlace = document.createElement("a");

        enlace.href = urlTemporal;
        enlace.download =
            `contrato-${contrato.numero_contrato ?? contrato.id}.pdf`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(urlTemporal);
        }, 1000);

    } catch (error) {
        console.error(
            "Error al descargar el contrato:",
            error
        );

        alert(
            "No fue posible descargar el contrato. " +
            (error.message ?? "Revisa la consola para más detalles.")
        );
    }
}




async function abrirModalContratoFirmado(contratoId) {

    const contrato = contratosVisibles.find(
        item => String(item.id) === String(contratoId)
    );

    if (!contrato) {
        console.error("No se encontró el contrato:", contratoId);
        return;
    }

    if (!contrato.empresa_id || !contrato.worker_id) {
        alert("Faltan datos para localizar el contrato firmado.");
        return;
    }

    // Evitar que se acumulen modales.
    document.getElementById("modalContratoFirmado")?.remove();

    const modal = document.createElement("div");

    modal.id = "modalContratoFirmado";
    modal.className = "cubika-modal-overlay";

    modal.innerHTML = `
        <div
            class="cubika-modal contrato-firmado-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloContratoFirmado"
        >

            <div class="cubika-modal-header">

                <div>
                    <h2 id="tituloContratoFirmado">
                        Contrato firmado
                    </h2>

                    <span class="contrato-detalle-numero"
                        data-numero-contrato>
                    </span>
                </div>

                <button
                    type="button"
                    class="cubika-modal-close"
                    data-cerrar-firmado
                    aria-label="Cerrar"
                >
                    ×
                </button>

            </div>

            <div class="contrato-firmado-contenido">

                <div
                    class="contrato-firmado-vacio"
                    data-pdf-vacio
                >
                    <p>
                        Este contrato todavía no tiene un PDF firmado registrado.
                    </p>

                    <p>
                        Puedes cargar el documento firmado para incorporarlo
                        al expediente del contrato.
                    </p>
                </div>

                <iframe
                    class="contrato-firmado-visor"
                    data-pdf-visor
                    title="Visualizador del contrato firmado"
                    hidden
                ></iframe>

            </div>

            <div class="contrato-firmado-estado"
                data-estado-operacion
                aria-live="polite">
            </div>

            <div class="cubika-modal-footer contrato-firmado-footer">

                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    data-input-pdf-firmado
                    hidden
                >
            
                <button
                    type="button"
                    class="btn-detalle-historial"
                    data-seleccionar-pdf
                    hidden
                >
                    Cargar PDF
                </button>
            
                <button
                    type="button"
                    class="btn-detalle-historial"
                    data-descargar-pdf
                    hidden
                >
                    Descargar PDF
                </button>
            
                <button
                    type="button"
                    class="btn-cubika-green"
                    data-guardar-pdf
                    hidden
                    disabled
                >
                    Guardar documento
                </button>
            
                <button
                    type="button"
                    class="btn-detalle-cerrar"
                    data-cerrar-firmado
                >
                    Cerrar
                </button>
            
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    
const input = modal.querySelector("[data-input-pdf-firmado]");

const btnSeleccionar =
    modal.querySelector("[data-seleccionar-pdf]");

const btnGuardar =
    modal.querySelector("[data-guardar-pdf]");

const btnDescargar =
    modal.querySelector("[data-descargar-pdf]");

const visor = modal.querySelector("[data-pdf-visor]");

const mensajeVacio =
    modal.querySelector("[data-pdf-vacio]");

const estadoOperacion =
    modal.querySelector("[data-estado-operacion]");

const numeroContrato =
    modal.querySelector("[data-numero-contrato]");

numeroContrato.textContent =
    contrato.numero_contrato
        ? `N.º ${contrato.numero_contrato}`
        : "Contrato sin número";

let archivoSeleccionado = null;
let rutaPdfFirmado = contrato.pdf_firmado_path ?? null;
let urlFirmadaActual = null;
let modoEdicion = false;

const rutaEsperada =
    `${contrato.empresa_id}/${contrato.worker_id}/${contrato.id}/contrato_firmado.pdf`;

function mostrarEstado(mensaje, error = false) {
    estadoOperacion.textContent = mensaje;
    estadoOperacion.classList.toggle("error", error);
}

// Estado: documento inexistente.
function mostrarEstadoSinPDF() {

    visor.hidden = true;
    visor.removeAttribute("src");

    mensajeVacio.hidden = false;

    btnSeleccionar.hidden = false;
    btnSeleccionar.textContent = "Cargar PDF";

    btnDescargar.hidden = true;
    btnGuardar.hidden = true;

    btnGuardar.disabled = true;
}

// Estado: documento existente.
function mostrarEstadoPDF(url) {

    visor.src = url;
    visor.hidden = false;

    mensajeVacio.hidden = true;

    btnSeleccionar.hidden = false;
    btnSeleccionar.textContent = "Editar";

    btnDescargar.hidden = false;

    btnGuardar.hidden = true;
    btnGuardar.disabled = true;
}

// Estado: edición.
function mostrarEstadoEdicion() {

    btnSeleccionar.hidden = true;
    btnDescargar.hidden = true;

    btnGuardar.hidden = false;
    btnGuardar.disabled = !archivoSeleccionado;

    btnGuardar.textContent = "Guardar documento";
}

// Recuperar documento existente.
async function cargarPDFFirmado() {

    if (!rutaPdfFirmado) {
        mostrarEstadoSinPDF();
        return;
    }

    try {

        const url = await storageService
            .createSignedUrlContratoFirmado(rutaPdfFirmado);

        urlFirmadaActual = url;

        mostrarEstadoPDF(url);

    } catch (error) {

        console.error(
            "Error al recuperar el contrato firmado:",
            error
        );

        // Existe una ruta registrada, pero no se pudo visualizar.
        visor.hidden = true;
        visor.removeAttribute("src");

        mensajeVacio.hidden = false;

        mensajeVacio.querySelector("p").textContent =
            "No fue posible visualizar el documento registrado.";

        btnSeleccionar.hidden = false;
        btnSeleccionar.textContent = "Editar";

        btnDescargar.hidden = false;
        btnGuardar.hidden = true;

        mostrarEstado(
            "No fue posible recuperar el PDF firmado.",
            true
        );
    }
}

// Carga inicial.
await cargarPDFFirmado();

// Cargar o editar.
btnSeleccionar.addEventListener("click", () => {

    modoEdicion = true;

    archivoSeleccionado = null;

    input.value = "";

    mostrarEstadoEdicion();

    mostrarEstado(
        rutaPdfFirmado
            ? "Selecciona el nuevo PDF que reemplazará al documento actual."
            : "Selecciona el PDF firmado que deseas cargar."
    );

    input.click();
});

// Selección del archivo.
input.addEventListener("change", () => {

    const archivo = input.files?.[0];

    if (!archivo) return;

    const esPDF =
        archivo.type === "application/pdf" ||
        archivo.name.toLowerCase().endsWith(".pdf");

    if (!esPDF || archivo.size === 0) {

        archivoSeleccionado = null;

        input.value = "";

        mostrarEstadoEdicion();

        mostrarEstado(
            "Debes seleccionar un archivo PDF válido.",
            true
        );

        return;
    }

    archivoSeleccionado = archivo;

    mostrarEstadoEdicion();

    mostrarEstado(
        `Documento seleccionado: ${archivo.name}`
    );
});

// Si el usuario cancela el selector de archivos.
input.addEventListener("cancel", () => {

    if (!modoEdicion) return;

    modoEdicion = false;
    archivoSeleccionado = null;

    if (rutaPdfFirmado) {

        mostrarEstadoPDF(urlFirmadaActual);

    } else {

        mostrarEstadoSinPDF();
    }

    mostrarEstado("");
});

// Guardar o reemplazar documento.
btnGuardar.addEventListener("click", async () => {

    if (!archivoSeleccionado) return;

    btnGuardar.disabled = true;

    mostrarEstado("Guardando contrato firmado...");

    try {

        const resultado = await storageService.uploadContratoFirmado({
            empresaId: contrato.empresa_id,
            workerId: contrato.worker_id,
            contratoId: contrato.id,
            archivo: archivoSeleccionado
        });

        const nuevaRuta = resultado.path;

        if (nuevaRuta !== rutaEsperada) {
            throw new Error(
                "La ruta devuelta por Storage no corresponde al contrato."
            );
        }

        // Registrar la ruta mediante la RPC segura.
        await contratosGeneradosService.actualizarPdfFirmadoContrato(
            contrato.id,
            nuevaRuta
        );

        // Actualizar estado local.
        contrato.pdf_firmado_path = nuevaRuta;

        rutaPdfFirmado = nuevaRuta;

        archivoSeleccionado = null;
        modoEdicion = false;

        input.value = "";

        // Recuperar URL firmada nueva.
        const nuevaUrl = await storageService
            .createSignedUrlContratoFirmado(nuevaRuta);

        urlFirmadaActual = nuevaUrl;

        mostrarEstadoPDF(nuevaUrl);

        mostrarEstado(
            "Contrato firmado guardado correctamente."
        );

    } catch (error) {

        console.error(
            "Error al guardar el contrato firmado:",
            error
        );

        mostrarEstado(
            error.message ||
            "No fue posible guardar el contrato firmado.",
            true
        );

        // Si el archivo ya fue seleccionado,
        // permitir reintentar el guardado.
        btnGuardar.disabled = !archivoSeleccionado;

    }
});

// Descargar documento.
btnDescargar.addEventListener("click", async () => {

    if (!rutaPdfFirmado) return;

    btnDescargar.disabled = true;

    try {

        const url = await storageService
            .createSignedUrlContratoFirmado(rutaPdfFirmado);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                "No fue posible recuperar el PDF."
            );
        }

        const blob = await response.blob();

        if (!blob.size) {
            throw new Error("El PDF está vacío.");
        }

        const urlTemporal = URL.createObjectURL(blob);

        const enlace = document.createElement("a");

        enlace.href = urlTemporal;

        enlace.download =
            `contrato-firmado-${contrato.numero_contrato ?? contrato.id}.pdf`;

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(urlTemporal);
        }, 1000);

    } catch (error) {

        console.error(
            "Error al descargar el contrato firmado:",
            error
        );

        mostrarEstado(
            "No fue posible descargar el contrato firmado.",
            true
        );

    } finally {

        btnDescargar.disabled = false;
    }
});

    // Cerrar modal.
    const cerrar = () => {

        visor.removeAttribute("src");

        if (urlFirmadaActual) {
            urlFirmadaActual = null;
        }

        modal.remove();
    };

    modal.querySelectorAll("[data-cerrar-firmado]").forEach(boton => {
        boton.addEventListener("click", cerrar);
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            cerrar();
        }
    });
}


async function abrirModalFiniquitoFirmado(contratoId) {

    const contrato = contratosVisibles.find(
        item => String(item.id) === String(contratoId)
    );

    if (!contrato) {
        alert("No se encontró el contrato seleccionado.");
        return;
    }

    const finiquito = contrato.finiquito;

    if (!finiquito?.pdf_url) {
        alert("No se encontró el PDF del finiquito registrado.");
        return;
    }

    document.getElementById("modalFiniquitoFirmado")?.remove();

    const modal = document.createElement("div");

    modal.id = "modalFiniquitoFirmado";
    modal.className = "cubika-modal-overlay";

    modal.innerHTML = `
        <div
            class="cubika-modal contrato-firmado-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloFiniquitoFirmado"
        >

            <div class="cubika-modal-header">

                <div>
                    <h2 id="tituloFiniquitoFirmado">
                        Finiquito firmado
                    </h2>

                    <span class="contrato-detalle-numero">
                        N.º ${finiquito.numero_contrato ?? ""}
                    </span>
                </div>

                <button
                    type="button"
                    class="cubika-modal-close"
                    data-cerrar-finiquito
                    aria-label="Cerrar"
                >
                    ×
                </button>

            </div>

            <div class="contrato-firmado-contenido">

                <iframe
                    class="contrato-firmado-visor"
                    data-visor-finiquito
                    title="Visualizador del finiquito firmado"
                ></iframe>

            </div>

            <div
                class="contrato-firmado-estado"
                data-estado-finiquito
                aria-live="polite"
            ></div>

            <div class="cubika-modal-footer contrato-firmado-footer">

                <button
                    type="button"
                    class="btn-detalle-historial"
                    data-descargar-finiquito
                >
                    Descargar PDF
                </button>

                <button
                    type="button"
                    class="btn-detalle-cerrar"
                    data-cerrar-finiquito
                >
                    Cerrar
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(modal);

    const visor = modal.querySelector("[data-visor-finiquito]");
    const estado = modal.querySelector("[data-estado-finiquito]");
    const btnDescargar = modal.querySelector("[data-descargar-finiquito]");

    let urlFirmadaActual = null;

    function mostrarEstado(mensaje, error = false) {
        estado.textContent = mensaje;
        estado.classList.toggle("error", error);
    }

    // Recuperar el PDF almacenado.
    try {

        urlFirmadaActual = await storageService.createSignedUrl(
            finiquito.pdf_url
        );

        visor.src = urlFirmadaActual;

    } catch (error) {

        console.error(
            "Error al recuperar el finiquito firmado:",
            error
        );

        mostrarEstado(
            "No fue posible visualizar el finiquito firmado.",
            true
        );

    }

    // Descargar el PDF existente.
    btnDescargar.addEventListener("click", async () => {

        btnDescargar.disabled = true;

        try {

            const url = await storageService.createSignedUrl(
                finiquito.pdf_url
            );

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("No fue posible recuperar el PDF.");
            }

            const blob = await response.blob();

            if (!blob.size) {
                throw new Error("El PDF está vacío.");
            }

            const urlTemporal = URL.createObjectURL(blob);

            const enlace = document.createElement("a");

            enlace.href = urlTemporal;

            enlace.download =
                `finiquito-${finiquito.numero_contrato ?? finiquito.id}.pdf`;

            document.body.appendChild(enlace);

            enlace.click();

            enlace.remove();

            setTimeout(() => {
                URL.revokeObjectURL(urlTemporal);
            }, 1000);

        } catch (error) {

            console.error(
                "Error al descargar el finiquito firmado:",
                error
            );

            mostrarEstado(
                "No fue posible descargar el finiquito firmado.",
                true
            );

        } finally {

            btnDescargar.disabled = false;

        }

    });

    // Cerrar modal.
    const cerrar = () => {

        visor.removeAttribute("src");

        urlFirmadaActual = null;

        modal.remove();

    };

    modal.querySelectorAll("[data-cerrar-finiquito]").forEach(boton => {
        boton.addEventListener("click", cerrar);
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            cerrar();
        }
    });

}




function configurarAccionesContratos() {

    const contenedor = document.querySelector("#contratosTable");

    if (!contenedor) return;

    const botones = contenedor.querySelectorAll(".cubika-action");

    botones.forEach(boton => {

        boton.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            const accion = boton.dataset.action;
            const contratoId = boton.dataset.contratoId;


            if (accion === "ver") {
                abrirDetalleContrato(contratoId);
                return;
            }

            if (accion === "descargar") {
                descargarContratoPDF(contratoId);
                return;
            }

            if (accion === "anexo") {
                abrirSelectorPlantillaAnexo(contratoId);
                return;
            }

            
        if (
            accion === "mas" ||
            accion === "anexo-menu"
        ) {
        
            const wrapper = boton.closest(".cubika-more-wrapper");
            const menu = wrapper?.querySelector(".cubika-more-menu");
        
            if (!menu) return;
        
            // Cerrar otros menús abiertos
            document.querySelectorAll(".cubika-more-menu").forEach(otroMenu => {
        
                if (otroMenu !== menu) {
        
                    otroMenu.hidden = true;
        
                    const otroBoton = otroMenu._cubikaBoton;
        
                    otroBoton?.setAttribute("aria-expanded", "false");
        
                    // Devolver el menú a su ubicación original
                    if (otroMenu._cubikaWrapper) {
                        otroMenu._cubikaWrapper.appendChild(otroMenu);
                    }
                }
        
            });
        
            // Alternar menú actual
            const estabaAbierto = !menu.hidden;
        
            if (estabaAbierto) {
        
                menu.hidden = true;
                boton.setAttribute("aria-expanded", "false");
        
                if (menu._cubikaWrapper) {
                    menu._cubikaWrapper.appendChild(menu);
                }
        
                return;
            }
        
            // Guardar referencias originales
            menu._cubikaWrapper = wrapper;
            menu._cubikaBoton = boton;
        
            // Mover el menú fuera de la tabla
            document.body.appendChild(menu);
        
            menu.hidden = false;
        
            boton.setAttribute("aria-expanded", "true");
        
            // Posicionar el menú respecto al botón
            const rect = boton.getBoundingClientRect();
        
            menu.style.position = "fixed";
            menu.style.zIndex = "99999";
        
            const ancho = menu.offsetWidth;
            const alto = menu.offsetHeight;
        
            let izquierda = rect.right - ancho;
            let arriba = rect.bottom + 6;
        
            if (izquierda < 8) {
                izquierda = 8;
            }
        
            if (izquierda + ancho > window.innerWidth - 8) {
                izquierda = window.innerWidth - ancho - 8;
            }
        
            if (arriba + alto > window.innerHeight - 8) {
                arriba = rect.top - alto - 6;
            }
        
            menu.style.left = `${izquierda}px`;
            menu.style.top = `${Math.max(8, arriba)}px`;
        }


        });

    });


    // Acciones internas del menú
    contenedor.querySelectorAll(".cubika-more-item").forEach(boton => {

        boton.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            if (boton.disabled) return;

            const accion = boton.dataset.action;
            const contratoId = boton.dataset.contratoId;


                if (accion === "anexo") {

                        const menu = boton.closest(".cubika-more-menu");
        
                        if (menu) {
        
                            menu.hidden = true;
        
                            menu._cubikaBoton?.setAttribute(
                                "aria-expanded",
                                "false"
                            );
        
                            if (menu._cubikaWrapper) {
                                menu._cubikaWrapper.appendChild(menu);
                            }
        
                        }
        
                        abrirSelectorPlantillaAnexo(contratoId);
        
                        return;
                    }

            
            if (accion === "complemento") {
            
                const menu = boton.closest(".cubika-more-menu");
            
                if (menu) {
            
                    menu.hidden = true;
            
                    menu._cubikaBoton?.setAttribute("aria-expanded", "false");
            
                    if (menu._cubikaWrapper) {
                        menu._cubikaWrapper.appendChild(menu);
                    }
                }
            
                abrirSelectorPlantillaComplemento(contratoId);
            }


            if (accion === "certificado") {
            
                const menu = boton.closest(".cubika-more-menu");
            
                if (menu) {
            
                    menu.hidden = true;
            
                    menu._cubikaBoton?.setAttribute(
                        "aria-expanded",
                        "false"
                    );
            
                    if (menu._cubikaWrapper) {
                        menu._cubikaWrapper.appendChild(menu);
                    }
            
                }
            
                abrirSelectorPlantillaCertificado(contratoId);
            
                return;
            }


            if (accion === "finiquito") {
            
                const menu = boton.closest(".cubika-more-menu");
            
                if (menu) {
            
                    menu.hidden = true;
            
                    menu._cubikaBoton?.setAttribute("aria-expanded", "false");
            
                    if (menu._cubikaWrapper) {
                        menu._cubikaWrapper.appendChild(menu);
                    }
                }
            
                abrirModalFiniquito(contratoId);
                return;
            }


            if (accion === "contrato-firmado") {

                const menu = boton.closest(".cubika-more-menu");
            
                if (menu) {
            
                    menu.hidden = true;
            
                    menu._cubikaBoton?.setAttribute(
                        "aria-expanded",
                        "false"
                    );
            
                    if (menu._cubikaWrapper) {
                        menu._cubikaWrapper.appendChild(menu);
                    }
                }
            
                abrirModalContratoFirmado(contratoId);
            
                return;
            }


            if (accion === "finiquito-firmado") {
            
                const menu = boton.closest(".cubika-more-menu");
            
                if (menu) {
            
                    menu.hidden = true;
            
                    menu._cubikaBoton?.setAttribute(
                        "aria-expanded",
                        "false"
                    );
            
                    if (menu._cubikaWrapper) {
                        menu._cubikaWrapper.appendChild(menu);
                    }
            
                }
            
                abrirModalFiniquitoFirmado(contratoId);
            
                return;
            }


        });

    });



    // Registrar una sola vez el cierre de menús al hacer clic fuera
    if (!document._cubikaCerrarMenusListener) {
    
        document._cubikaCerrarMenusListener = event => {
    
            // Si el clic fue dentro de un menú, no cerrarlo
            if (event.target.closest(".cubika-more-menu")) return;
    
            // Si el clic fue sobre un botón Más, no interferir
            if (
                event.target.closest('[data-action="mas"]') ||
                event.target.closest('[data-action="anexo-menu"]')
            ) return;
    
            document.querySelectorAll(".cubika-more-menu").forEach(menu => {
    
                menu.hidden = true;
    
                menu._cubikaBoton?.setAttribute("aria-expanded", "false");
    
                // Devolver el menú a su ubicación original
                if (menu._cubikaWrapper) {
                    menu._cubikaWrapper.appendChild(menu);
                }
    
            });
    
        };
    
        document.addEventListener(
            "click",
            document._cubikaCerrarMenusListener
        );
    
    }


}



function abrirDetalleContrato(contratoId) {

    const contrato =
        contratosVisibles.find(
            contrato =>
                String(contrato.id) ===
                String(contratoId)
        );


    if (!contrato) {

        console.error(
            "No se encontró el contrato:",
            contratoId
        );

        return;

    }


    const trabajador =
        contrato.worker
            ? [
                contrato.worker.nombres,
                contrato.worker.apellido_paterno,
                contrato.worker.apellido_materno
            ]
                .filter(Boolean)
                .join(" ")
            : "-";


    const estado =
        determinarEstadoContrato(
            contrato
        );


    const estadoNombre =
        contrato.estado?.nombre ??
        estado;

    const condicionesActuales =
        contrato.condiciones_actuales ?? contrato;

    const tipoContratoOriginalDifiere =
        contrato.tipo_contrato_id != null &&
        condicionesActuales.tipo_contrato_id != null &&
        String(contrato.tipo_contrato_id) !==
            String(condicionesActuales.tipo_contrato_id);
    
    const fechaTerminoOriginalDifiere =
        (contrato.fecha_termino ?? null) !==
        (condicionesActuales.fecha_termino ?? null);
    
    const causalTerminoOriginalDifiere =
        (contrato.causal_termino?.trim() || null) !==
        (condicionesActuales.causal_termino?.trim() || null);

    const sueldoOriginalDifiere =
        contrato.sueldo != null &&
        condicionesActuales.sueldo != null &&
        Number(contrato.sueldo) !==
            Number(condicionesActuales.sueldo);

    // Detectar cambios respecto del contrato madre.

    const cargoOriginalDifiere =
        contrato.cargo_id != null &&
        condicionesActuales.cargo_id != null &&
        String(contrato.cargo_id) !==
            String(condicionesActuales.cargo_id);
    
    
    const obraOriginalDifiere =
        contrato.obra_id != null &&
        condicionesActuales.obra_id != null &&
        String(contrato.obra_id) !==
            String(condicionesActuales.obra_id);
    
    
    const constructoraOriginalId =
        contrato.obra?.constructora?.id;
    
    const constructoraActualId =
        contrato.constructora_actual?.id;
    
    const constructoraOriginalDifiere =
        constructoraOriginalId != null &&
        constructoraActualId != null &&
        String(constructoraOriginalId) !==
            String(constructoraActualId);


    const modal =
        document.createElement(
            "div"
        );


    modal.className =
        "cubika-modal-overlay";


    modal.innerHTML = `

        <div class="cubika-modal contrato-detalle-modal">

            <div class="cubika-modal-header">

                <div>

                    <h2>
                        Detalle del contrato
                    </h2>

                    <span class="contrato-detalle-numero"
                        style="display: block;">
                        ${contrato.numero_contrato ?? "Sin número"}
                    </span>


                    <span class="contrato-detalle-numero"
                        style="display: block;">
                        ${[
                            contrato.worker?.nombres,
                            contrato.worker?.apellido_paterno,
                            contrato.worker?.apellido_materno
                        ].filter(Boolean).join(" ") || "Trabajador sin nombre"}
                    </span>
                    

                </div>


                <button
                    type="button"
                    class="cubika-modal-close"
                    aria-label="Cerrar"
                    title="Cerrar"
                >
                    ×
                </button>

            </div>


            <div class="contrato-detalle-body">


                <!-- ESTADO -->

                <div class="contrato-detalle-estado">

                    <span class="contrato-detalle-label">
                        Estado
                    </span>

                    <span class="contrato-detalle-estado-valor">
                        ${contrato.estado?.simbolo ?? "●"}
                        ${estadoNombre}
                    </span>

                </div>


                <!-- TRABAJADOR -->

                <section class="contrato-detalle-seccion">

                    <h3>
                        Trabajador
                    </h3>


                    <div class="contrato-detalle-grid">

                        <div class="contrato-detalle-item">

                            <span>
                                Nombre
                            </span>

                            <strong>
                                ${trabajador}
                            </strong>

                        </div>


                        <div class="contrato-detalle-item">

                            <span>
                                RUT
                            </span>

                            <strong>
                                ${contrato.worker?.rut ?? "-"}
                            </strong>

                        </div>

                    </div>

                </section>


                <!-- RELACIÓN LABORAL -->

                <section class="contrato-detalle-seccion">

                    <h3>
                        Relación laboral
                    </h3>


                    <div class="contrato-detalle-grid">

                        <div class="contrato-detalle-item">

                            <span>
                                Mandante
                            </span>

                            <strong>
                                ${contrato.empresa?.nombre ?? "-"}
                            </strong>

                        </div>


                        <div class="contrato-detalle-item">

                            <span>Constructora</span>
                        
                            <strong>
                                ${contrato.constructora_actual?.nombre ??
                                  contrato.obra?.constructora?.nombre ?? "-"}
                            </strong>
                        
                            ${
                                constructoraOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${contrato.obra?.constructora?.nombre ?? "-"}
                                        </small>
                                    `
                                    : ""
                            }
                        
                        </div>
                        

                        <div class="contrato-detalle-item">

                            <span>Obra</span>
                        
                            <strong>
                                ${contrato.obra_actual?.nombre ??
                                  contrato.obra?.nombre ?? "-"}
                            </strong>
                        
                            ${
                                obraOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${contrato.obra?.nombre ?? "-"}
                                        </small>
                                    `
                                    : ""
                            }
                        
                        </div>


                        <div class="contrato-detalle-item">

                            <span>Cargo</span>
                        
                            <strong>
                                ${contrato.cargo_actual?.nombre ??
                                  contrato.cargo?.nombre ?? "-"}
                            </strong>
                        
                            ${
                                cargoOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${contrato.cargo?.nombre ?? "-"}
                                        </small>
                                    `
                                    : ""
                            }
                        
                        </div>

                    </div>

                </section>


                <!-- CONTRATO -->

                <section class="contrato-detalle-seccion">

                    <h3>
                        Contrato
                    </h3>


                    <div class="contrato-detalle-grid">

                        <div class="contrato-detalle-item">

                            <span>
                                Tipo de contrato
                            </span>

                            <strong>
                                ${contrato.tipo_contrato_actual?.nombre ??
                                  contrato.tipo_contrato?.nombre ??
                                  "-"}
                            </strong>
                            
                            ${
                                tipoContratoOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${contrato.tipo_contrato?.nombre ?? "-"}
                                        </small>
                                    `
                                    : ""
                            }
                            

                        </div>


                        <div class="contrato-detalle-item">

                            <span>
                                Fecha generación
                            </span>

                            <strong>
                                ${formatearFechaHora(
                                    contrato.fecha_generacion
                                )}
                            </strong>

                        </div>


                        <div class="contrato-detalle-item">

                            <span>
                                Fecha inicio
                            </span>

                            <strong>
                                ${formatearFecha(
                                    contrato.fecha_inicio
                                )}
                            </strong>

                        </div>


                        <div class="contrato-detalle-item">

                            <span>
                                Fecha término
                            </span>

                            <strong>
                                ${formatearFecha(
                                    condicionesActuales.fecha_termino
                                )}
                            </strong>
                            
                            ${
                                fechaTerminoOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${formatearFecha(contrato.fecha_termino)}
                                        </small>
                                    `
                                    : ""
                            }

                        </div>


                        <div class="contrato-detalle-item">

                            <span>
                                Sueldo base vigente
                            </span>
                        
                            <strong>
                                ${formatearSueldo(
                                    condicionesActuales.sueldo
                                )}
                            </strong>
                        
                            ${
                                sueldoOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${formatearSueldo(contrato.sueldo)}
                                        </small>
                                    `
                                    : ""
                            }
                        
                        </div>


                        <div class="contrato-detalle-item">

                          <span>
                                Causal de término
                            </span>
                        
                            <strong>
                                ${condicionesActuales.causal_termino ?? "-"}
                            </strong>
                            
                            ${
                                causalTerminoOriginalDifiere
                                    ? `
                                        <small class="contrato-detalle-original">
                                            Contrato original: ${contrato.causal_termino ?? "-"}
                                        </small>
                                    `
                                    : ""
                            }

                        </div>

                    </div>

                </section>


            </div>


            
            <div class="cubika-modal-footer contrato-detalle-footer">
            
                <div class="contrato-detalle-acciones-principales">
            
                    ${
                        estado !== "FINIQUITADO"
                            ? `
                                <button
                                    type="button"
                                    class="btn-detalle-anexo"
                                    data-accion-detalle="anexo"
                                >
                                    Añadir Anexo
                                </button>
            
                                <button
                                    type="button"
                                    class="btn-detalle-finiquitar"
                                    data-accion-detalle="finiquitar"
                                >
                                    Finiquitar
                                </button>
                            `
                            : ""
                    }
            
                    <button
                        type="button"
                        class="btn-detalle-historial"
                        data-accion-detalle="historial"
                        title="Historial contractual"
                        aria-label="Historial contractual"
                    >
                        Historial
                    </button>
                </div>

                <button
                    type="button"
                    class="btn-detalle-cerrar"
                    data-cerrar-detalle
                >
                    Cerrar
                </button>
            
            </div>


        </div>

    `;


    document.body.appendChild(
        modal
    );


    const cerrar =
        () => {

            modal.remove();

        };


    modal
        .querySelector(
            ".cubika-modal-close"
        )
        .addEventListener(
            "click",
            cerrar
        );


    modal
        .querySelector(
            "[data-cerrar-detalle]"
        )
        .addEventListener(
            "click",
            cerrar
        );


    modal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                modal
            ) {

                cerrar();

            }

        }
    );


    
    modal
        .querySelector('[data-accion-detalle="anexo"]')
        ?.addEventListener("click", () => {
            cerrar();
            abrirSelectorPlantillaAnexo(contrato.id);
        });

    
    modal
        .querySelector('[data-accion-detalle="finiquitar"]')
        ?.addEventListener("click", () => {
            cerrar();
            abrirModalFiniquito(contrato.id);
        });

    
    modal
        .querySelector('[data-accion-detalle="historial"]')
        ?.addEventListener("click", () => {
            abrirHistorialContractual(contrato.id);
        });


}

async function abrirHistorialContractual(contratoId) {
    const anterior = document.getElementById("modalHistorialContractual");
    anterior?.remove();

    const modal = document.createElement("div");
    modal.id = "modalHistorialContractual";
    modal.className = "cubika-modal-overlay historial-contractual-overlay";
    modal.innerHTML = `
        <div class="cubika-modal historial-contractual-modal" role="dialog" aria-modal="true" aria-labelledby="historialContractualTitulo">
            <div class="cubika-modal-header historial-contractual-header">
                <div>
                    <h2 id="historialContractualTitulo">Historial contractual</h2>
                    <p class="historial-contractual-subtitulo">Trazabilidad de este contrato y sus documentos asociados</p>
                </div>
                <button type="button" class="cubika-modal-close" data-cerrar-historial aria-label="Cerrar">×</button>
            </div>
            <div class="historial-contractual-contenido">
                <p class="historial-contractual-cargando">Cargando historial contractual…</p>
            </div>
            <div class="cubika-modal-footer historial-contractual-footer">
                <button type="button" class="btn-detalle-cerrar" data-cerrar-historial> Cerrar </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const cerrar = () => modal.remove();
    modal.querySelectorAll("[data-cerrar-historial]").forEach(btn => btn.addEventListener("click", cerrar));
    modal.addEventListener("click", event => {
        if (event.target === modal) cerrar();
    });

    const contenido = modal.querySelector(".historial-contractual-contenido");
    const escapar = valor => String(valor ?? "—").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);

    const fechaHora = valor => {
    
        const fecha = interpretarTimestampBD(valor);
    
        if (!fecha) return "Fecha no registrada";
    
        return fecha.toLocaleString("es-CL", {
            timeZone: "America/Santiago",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };
    

    // Las fechas de tipo DATE se formatean como fecha local para evitar desfases de zona horaria.
    const fechaSimple = valor => {
        if (!valor) return "No registrada";
        const soloFecha = String(valor).slice(0, 10);
        const partes = soloFecha.split("-");
        if (partes.length !== 3) return "No registrada";
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
    };

    try {
        const [documentos, eventosDocumentales] = await Promise.all([
            contratosGeneradosService.getAll(),
            documentosGeneradosEventosService.getAll()
        ]);

        const seleccionado = documentos.find(d => String(d.id) === String(contratoId));
        if (!seleccionado) {
            contenido.innerHTML = `<p class="historial-contractual-vacio">No se encontró el contrato seleccionado.</p>`;
            return;
        }

        // Resolver el contrato raíz para que el historial se limite a esta relación laboral,
        // sin mezclar otros contratos del mismo trabajador.
        const porId = new Map(documentos.map(d => [String(d.id), d]));
        let raiz = seleccionado;
        const visitados = new Set();
        while (raiz.contrato_madre_id && porId.has(String(raiz.contrato_madre_id)) && !visitados.has(String(raiz.id))) {
            visitados.add(String(raiz.id));
            raiz = porId.get(String(raiz.contrato_madre_id));
        }

        const idsRelacionados = new Set([String(raiz.id)]);
        let cambio = true;
        while (cambio) {
            cambio = false;
            documentos.forEach(d => {
                if (d.contrato_madre_id && idsRelacionados.has(String(d.contrato_madre_id)) && !idsRelacionados.has(String(d.id))) {
                    idsRelacionados.add(String(d.id));
                    cambio = true;
                }
            });
        }

        const documentosRelacionados = documentos.filter(d => idsRelacionados.has(String(d.id)));
        const nombreTrabajador = d => [d.worker?.nombres, d.worker?.apellido_paterno, d.worker?.apellido_materno].filter(Boolean).join(" ") || "Trabajador sin nombre";
        const nombreTipo = tipo => ({
            CONTRATO: "Contrato original",
            ANEXO: "Anexo",
            COMPLEMENTO: "Complemento"
        }[String(tipo || "").toUpperCase()] || String(tipo || "Documento"));

        const entradas = documentosRelacionados.map(d => ({
            fecha: d.fecha_generacion || d.created_at,
            titulo: nombreTipo(d.tipo_documento),
            detalle: [
                d.numero_contrato ? `N.º ${d.numero_contrato}` : "",
                d.plantilla?.nombre || "",
                d.estado?.nombre ? `Estado: ${d.estado.nombre}` : "",
                d.observaciones || ""
            ].filter(Boolean).join(" · "),
            clase: String(d.tipo_documento || "").toLowerCase() || "documento",
            tipo: "documento"
        }));

        // Los complementos pueden existir únicamente como eventos documentales.
        // Solo se incorporan los registros GENERADO, que representan el documento;
        // los logs de descarga y error no son hitos del roadmap.
        const idsRelacionadosTexto = new Set([...idsRelacionados].map(String));
        const complementosPersistidos = documentosRelacionados
            .filter(d => String(d.tipo_documento || "").toUpperCase() === "COMPLEMENTO");

        const complementosGenerados = eventosDocumentales
            .filter(e =>
                String(e.evento || "").toUpperCase() === "GENERADO" &&
                String(e.tipo_documento || "").toUpperCase() === "COMPLEMENTO" &&
                idsRelacionadosTexto.has(String(e.contrato_id))
            )
            .filter(e => {
                // Evita duplicar un complemento si también existe como documento persistido.
                const nombreEvento = String(e.nombre_documento || "").trim().toLocaleLowerCase("es");
                return !complementosPersistidos.some(d => {
                    const nombrePersistido = String(
                        d.nombre_documento || d.plantilla?.nombre || ""
                    ).trim().toLocaleLowerCase("es");
                    return nombreEvento && nombrePersistido && nombreEvento === nombrePersistido;
                });
            })
            .map(e => ({
                fecha: e.created_at,
                titulo: nombreTipo("COMPLEMENTO"),
                detalle: String(e.nombre_documento || "Complemento generado"),
                clase: "complemento",
                tipo: "documento"
            }));

        entradas.push(...complementosGenerados);
        entradas.sort((a, b) => {
        
            const fechaA =
                interpretarTimestampBD(a.fecha)?.getTime() ?? 0;
        
            const fechaB =
                interpretarTimestampBD(b.fecha)?.getTime() ?? 0;
        
            return fechaB - fechaA;
        });

        const resumen = `
            <div class="historial-contractual-resumen">
                <div><span>Trabajador</span><strong>${escapar(nombreTrabajador(seleccionado))}</strong></div>
                <div><span>RUT</span><strong>${escapar(seleccionado.worker?.rut || "—")}</strong></div>
                <div><span>Empresa</span><strong>${escapar(seleccionado.empresa?.nombre || "—")}</strong></div>
                <div><span>Inicio de Relación Laboral</span><strong>${escapar(fechaSimple(raiz.fecha_inicio))}</strong></div>
            </div>`;

        const lista = entradas.length ? `
            <ol class="historial-contractual-timeline">
                ${entradas.map(e => `
                    <li class="historial-contractual-evento ${escapar(e.clase)}">
                        <span class="historial-contractual-punto" aria-hidden="true"></span>
                        <div class="historial-contractual-evento-cuerpo">
                            <div class="historial-contractual-evento-cabecera">
                                <strong>${escapar(e.titulo)}</strong>
                                <time>${escapar(fechaHora(e.fecha))}</time>
                            </div>
                            ${e.detalle ? `<p>${escapar(e.detalle)}</p>` : ""}
                        </div>
                    </li>
                `).join("")}
            </ol>` : `<p class="historial-contractual-vacio">Todavía no hay hitos contractuales registrados para este contrato.</p>`;

        contenido.innerHTML = resumen + lista;
    } catch (error) {
        console.error("Error al cargar historial contractual:", error);
        contenido.innerHTML = `<p class="historial-contractual-error">No fue posible cargar el historial contractual. Revisa la consola para ver el detalle del error.</p>`;
    }
}




async function abrirSelectorPlantillaAnexo(
    contratoId,
    tipoAnexoInicial = null,
    plantillaInicialId = null
) {

    const contrato = contratosVisibles.find(
        contrato =>
            String(contrato.id) === String(contratoId)
    );

    if (!contrato) {
        console.error(
            "No se encontró el contrato para crear el anexo:",
            contratoId
        );
        return;
    }

    try {

        const [
            plantillas,
            asociacionesConstructoras,
            asociacionesCargos
        ] = await Promise.all([

            plantillasDocumentoService.getAll(),

            plantillasDocumentoService.getTodasLasAsociacionesConstructoras(),

            plantillasDocumentoService.getTodasLasAsociacionesCargos()

        ]);

        // 1. Identificar constructora y cargo vigentes.
        const constructoraId =
            contrato.constructora_actual?.id ??
            contrato.obra_actual?.constructora?.id ??
            contrato.obra?.constructora?.id ??
            null;

        const cargoId =
            contrato.cargo_actual?.id ??
            contrato.condiciones_actuales?.cargo_id ??
            contrato.cargo?.id ??
            contrato.cargo_id ??
            null;


        // 2. Filtrar plantillas activas de tipo ANEXO.
        const plantillasAnexo = plantillas.filter(plantilla => {

            return (
                String(plantilla.tipo_documento ?? "")
                    .trim()
                    .toUpperCase() === "ANEXO" &&

                String(plantilla.estado ?? "")
                    .trim()
                    .toUpperCase() === "ACTIVO" &&

                String(plantilla.tipo_anexo ?? "").trim() !== ""
            );

        });


        // 3. Aplicar restricciones por constructora y cargo.
        const plantillasDisponibles = plantillasAnexo.filter(plantilla => {

            const asociacionesDeConstructora =
                asociacionesConstructoras.filter(
                    asociacion =>
                        String(asociacion.plantilla_id) ===
                        String(plantilla.id)
                );

            const asociacionesDeCargo =
                asociacionesCargos.filter(
                    asociacion =>
                        String(asociacion.plantilla_id) ===
                        String(plantilla.id)
                );


            // Sin asociaciones: disponible para todas las constructoras.
            const constructoraPermitida =
                asociacionesDeConstructora.length === 0 ||
                (
                    constructoraId !== null &&
                    asociacionesDeConstructora.some(
                        asociacion =>
                            String(asociacion.constructora_id) ===
                            String(constructoraId)
                    )
                );


            // Sin asociaciones: disponible para todos los cargos.
            const cargoPermitido =
                asociacionesDeCargo.length === 0 ||
                (
                    cargoId !== null &&
                    asociacionesDeCargo.some(
                        asociacion =>
                            String(asociacion.cargo_id) ===
                            String(cargoId)
                    )
                );


            return constructoraPermitida && cargoPermitido;

        });


        if (!plantillasDisponibles.length) {

            alert(
                "No existen plantillas de Anexo activas disponibles para este contrato."
            );

            return;
        }


        // 4. Obtener los tipos de anexo disponibles.
        const tiposAnexo = [
            ...new Set(
                plantillasDisponibles.map(
                    plantilla =>
                        String(plantilla.tipo_anexo)
                            .trim()
                            .toUpperCase()
                )
            )
        ].sort();


        // Presentación de los tipos en el selector.
        const formatearTipoAnexo = tipo => {

            return tipo
                .replace(/_/g, " ")
                .toLocaleLowerCase("es")
                .replace(/^./, letra => letra.toLocaleUpperCase("es"));

        };


        // 5. Crear modal.
        const modal = document.createElement("div");

        modal.className = "cubika-modal-overlay";

        modal.innerHTML = `

            <div class="cubika-modal contrato-detalle-modal">

                <div class="cubika-modal-header">

                    <div>

                        <h2>Añadir anexo</h2>

                        <span class="contrato-detalle-numero"
                            style="display: block;">
                            ${contrato.numero_contrato ?? "Sin número"}
                        </span>

                        <span class="contrato-detalle-numero"
                            style="display: block;">
                            ${[
                                contrato.worker?.nombres,
                                contrato.worker?.apellido_paterno,
                                contrato.worker?.apellido_materno
                            ].filter(Boolean).join(" ") || "Sin trabajador"}
                        </span>

                    </div>

                    <button
                        type="button"
                        class="cubika-modal-close"
                        aria-label="Cerrar"
                        title="Cerrar"
                    >
                        ×
                    </button>

                </div>


                <div class="contrato-detalle-body">

                    <section class="contrato-detalle-seccion">

                        <h3>Configuración del anexo</h3>


                        <div class="anexo-selectores-grid">
                        
                            <div class="form-group">
                                <label for="selectorTipoAnexo">
                                    ¿Qué tipo de anexo deseas generar?
                                </label>
                        
                                <select
                                    id="selectorTipoAnexo"
                                    class="cubika-select"
                                >
                                    <option value="">
                                        Selecciona un tipo de anexo
                                    </option>
                        
                                    ${tiposAnexo.map(tipo => `
                                        <option value="${tipo}">
                                            ${formatearTipoAnexo(tipo)}
                                        </option>
                                    `).join("")}
                                </select>
                            </div>
                        
                            <div class="form-group">
                                <label for="selectorPlantillaAnexo">
                                    Plantilla disponible
                                </label>
                        
                                <select
                                    id="selectorPlantillaAnexo"
                                    class="cubika-select"
                                    disabled
                                >
                                    <option value="">
                                        Primero selecciona un tipo de anexo
                                    </option>
                                </select>
                        
                                <small
                                    id="anexoSelectorAyuda"
                                    class="anexo-selector-ayuda"
                                >
                                    Las plantillas se mostrarán según el tipo seleccionado.
                                </small>
                            </div>
                        
                        </div>

                    </section>

                </div>


                <div class="cubika-modal-footer">

                    <button
                        type="button"
                        class="btn-cubika-secondary"
                        data-cerrar-anexo
                    >
                        Atrás
                    </button>

                    <button
                        type="button"
                        class="btn-cubika-green"
                        id="btnContinuarAnexo"
                        disabled
                    >
                        Continuar
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(modal);


        // 6. Referencias a los controles.
        const selectTipo =
            modal.querySelector("#selectorTipoAnexo");

        const selectPlantilla =
            modal.querySelector("#selectorPlantillaAnexo");

        const btnContinuar =
            modal.querySelector("#btnContinuarAnexo");

        const ayuda =
            modal.querySelector("#anexoSelectorAyuda");


        // 7. Cierre del modal.
        const cerrar = () => modal.remove();

        modal.querySelector(".cubika-modal-close")
            .addEventListener("click", cerrar);

        modal.querySelector("[data-cerrar-anexo]")
            .addEventListener("click", cerrar);

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                cerrar();
            }

        });


        // 8. Al seleccionar el tipo, actualizar las plantillas.
        selectTipo.addEventListener("change", () => {

            const tipoSeleccionado = selectTipo.value;

            selectPlantilla.innerHTML = "";
            btnContinuar.disabled = true;

            if (!tipoSeleccionado) {

                selectPlantilla.disabled = true;

                selectPlantilla.innerHTML = `
                    <option value="">
                        Primero selecciona un tipo de anexo
                    </option>
                `;

                ayuda.textContent =
                    "Las plantillas se mostrarán según el tipo seleccionado.";

                return;
            }


            const plantillasFiltradas =
                plantillasDisponibles.filter(
                    plantilla =>
                        String(plantilla.tipo_anexo)
                            .trim()
                            .toUpperCase() === tipoSeleccionado
                );


            selectPlantilla.disabled = false;

            selectPlantilla.innerHTML = `
                <option value="">
                    Selecciona una plantilla
                </option>
            `;


            plantillasFiltradas.forEach(plantilla => {

                const option = document.createElement("option");

                option.value = plantilla.id;
                option.textContent = plantilla.nombre;

                selectPlantilla.appendChild(option);

            });


            ayuda.textContent =
                `${plantillasFiltradas.length} plantilla(s) disponible(s) para este tipo de anexo.`;

        });


        // 9. Habilitar continuar cuando exista una plantilla seleccionada.
        selectPlantilla.addEventListener("change", () => {

            btnContinuar.disabled = !selectPlantilla.value;

        });


        // Recuperar selección anterior cuando se regresa desde el formulario.
        if (tipoAnexoInicial) {
        
            selectTipo.value = tipoAnexoInicial;
        
            selectTipo.dispatchEvent(
                new Event("change")
            );
        
            if (plantillaInicialId) {
        
                selectPlantilla.value = plantillaInicialId;
        
                btnContinuar.disabled = !selectPlantilla.value;
        
            }
        
        }


        // 10. Continuar con el formulario de generación.
        btnContinuar.addEventListener("click", () => {

            const plantillaSeleccionada =
                plantillasDisponibles.find(
                    plantilla =>
                        String(plantilla.id) ===
                        String(selectPlantilla.value)
                );

            if (!plantillaSeleccionada) {

                alert(
                    "No fue posible identificar la plantilla seleccionada."
                );

                return;
            }

            cerrar();

            abrirFormularioAnexo(
                contrato,
                plantillaSeleccionada
            );

        });

    }
    catch (error) {

        console.error(
            "Error al cargar plantillas de Anexo:",
            error
        );

        alert(
            "No fue posible cargar las plantillas de Anexo."
        );

    }

}



async function abrirSelectorPlantillaComplemento(contratoId) {

    const contrato = contratosVisibles.find(
        contrato =>
            String(contrato.id) === String(contratoId)
    );

    if (!contrato) {
        console.error(
            "No se encontró el contrato para añadir el complemento:",
            contratoId
        );
        return;
    }

    try {

        const [
            plantillas,
            asociacionesConstructoras,
            asociacionesCargos
        ] = await Promise.all([

            plantillasDocumentoService.getComplementos(),

            plantillasDocumentoService.getTodasLasAsociacionesConstructoras(),

            plantillasDocumentoService.getTodasLasAsociacionesCargos()

        ]);


        // Identificar constructora y cargo del contrato
        const constructoraId =
            contrato.constructora_actual?.id ??
            contrato.obra_actual?.constructora?.id ??
            contrato.obra?.constructora?.id ??
            null;

        const cargoId =
            contrato.cargo_actual?.id ??
            contrato.condiciones_actuales?.cargo_id ??
            contrato.cargo?.id ??
            contrato.cargo_id ??
            null;


        // Aplicar restricciones de disponibilidad
        const complementosDisponibles = plantillas.filter(plantilla => {

            const asociacionesDeConstructora =
                asociacionesConstructoras.filter(
                    asociacion =>
                        String(asociacion.plantilla_id) ===
                        String(plantilla.id)
                );

            const asociacionesDeCargo =
                asociacionesCargos.filter(
                    asociacion =>
                        String(asociacion.plantilla_id) ===
                        String(plantilla.id)
                );


            // Sin asociaciones: disponible para todas las constructoras
            const constructoraPermitida =
                asociacionesDeConstructora.length === 0 ||
                (
                    constructoraId !== null &&
                    asociacionesDeConstructora.some(
                        asociacion =>
                            String(asociacion.constructora_id) ===
                            String(constructoraId)
                    )
                );


            // Sin asociaciones: disponible para todos los cargos
            const cargoPermitido =
                asociacionesDeCargo.length === 0 ||
                (
                    cargoId !== null &&
                    asociacionesDeCargo.some(
                        asociacion =>
                            String(asociacion.cargo_id) ===
                            String(cargoId)
                    )
                );


            return constructoraPermitida && cargoPermitido;

        });


        
        
        // Crear modal
        const modal = document.createElement("div");

        modal.className = "cubika-modal-overlay";

        modal.innerHTML = `

            <div
                class="cubika-modal contrato-detalle-modal"
                style="
                    width: min(700px, calc(100vw - 32px));
                    max-width: 700px;
                    max-height: 90vh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                "
            >

                <div class="cubika-modal-header" style="flex-shrink: 0;">

                    <div>

                        <h2>Añadir complemento</h2>

                        <span class="contrato-detalle-numero"
                            style="display: block;">
                            ${contrato.numero_contrato ?? "Sin número"}
                        </span>

                        <span class="contrato-detalle-numero"
                            style="display: block;">
                            ${[
                                contrato.worker?.nombres,
                                contrato.worker?.apellido_paterno,
                                contrato.worker?.apellido_materno
                            ].filter(Boolean).join(" ") || "Trabajador sin nombre"}
                        </span>

                    </div>

                    <button
                        type="button"
                        class="cubika-modal-close"
                        aria-label="Cerrar"
                        title="Cerrar"
                    >
                        ×
                    </button>

                </div>


                <div
                    class="contrato-detalle-body"
                    style="
                        display: flex;
                        flex-direction: column;
                        flex: 1;
                        min-height: 0;
                        overflow: hidden;
                    "
                >

                    <section
                        class="contrato-detalle-seccion"
                        style="
                            display: flex;
                            flex-direction: column;
                            flex: 1;
                            min-height: 0;
                        "
                    >

                        <h3>Selecciona una plantilla</h3>


                        ${
                            complementosDisponibles.length
                                ? `

                                    <div style="margin-bottom: 14px;">

                                        <input
                                            type="search"
                                            class="cubika-input"
                                            data-buscar-complemento
                                            placeholder="Buscar plantilla..."
                                            style="width: 100%;"
                                        >

                                    </div>


                                    <div
                                        data-lista-complementos
                                        style="
                                            display: grid;
                                            grid-template-columns: repeat(2, minmax(0, 1fr));
                                            gap: 8px 12px;
                                            overflow-y: auto;
                                            max-height: 350px;
                                            min-height: 0;
                                            padding-right: 5px;
                                            align-content: start;
                                        "
                                    >

                                        ${complementosDisponibles.map(plantilla => `

                                            <button
                                                type="button"
                                                class="anexo-plantilla-option"
                                                data-plantilla-id="${plantilla.id}"
                                                style="
                                                    display: flex;
                                                    align-items: center;
                                                    justify-content: space-between;
                                                    gap: 10px;
                                                    width: 100%;
                                                    padding: 12px;
                                                    border: 1px solid #e5e7eb;
                                                    border-radius: 8px;
                                                    cursor: pointer;
                                                    margin-bottom: 0;
                                                    
                                                    font: inherit;
                                                   
                                                    text-align: left;
                                                "
                                            >

                                                <span style="font-weight: 600;">
                                                    ${plantilla.nombre}
                                                </span>

                                            </button>

                                        `).join("")}

                                    </div>


                                    <p
                                        data-complementos-sin-resultados
                                        class="historial-contractual-vacio"
                                        style="display: none;"
                                    >
                                        No se encontraron plantillas.
                                    </p>

                                `
                                : `
                                    <p class="historial-contractual-vacio">
                                        No existen plantillas de Complemento
                                        activas disponibles para este contrato.
                                    </p>
                                `
                        }

                    </section>

                </div>


                <div
                    class="cubika-modal-footer"
                    style="flex-shrink: 0;"
                >

                    <button
                        type="button"
                        class="btn-cubika-secondary"
                        data-cerrar-complemento
                    >
                        Cerrar
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(modal);


        // Cerrar modal
        const cerrar = () => {
            modal.remove();
        };


        modal.querySelector(".cubika-modal-close")
            .addEventListener("click", cerrar);


        modal.querySelector("[data-cerrar-complemento]")
            .addEventListener("click", cerrar);


        modal.addEventListener("click", event => {

            if (event.target === modal) {
                cerrar();
            }

        });


        // Buscar plantillas
    const buscador = modal.querySelector(
        "[data-buscar-complemento]"
    );
    
    if (buscador) {
    
        const opciones = [
            ...modal.querySelectorAll(".anexo-plantilla-option")
        ];
    
        const mensajeSinResultados = modal.querySelector(
            "[data-complementos-sin-resultados]"
        );
    
        const normalizarTexto = texto =>
            texto
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLocaleLowerCase("es")
                .trim();
    
        buscador.addEventListener("input", () => {
    
            const termino = normalizarTexto(buscador.value);
    
            let resultadosVisibles = 0;
    
            opciones.forEach(opcion => {
    
                const nombre = normalizarTexto(opcion.textContent);
    
                const coincide = nombre.includes(termino);
    
                opcion.style.display = coincide ? "flex" : "none";
    
                if (coincide) {
                    resultadosVisibles++;
                }
    
            });
    
            if (mensajeSinResultados) {
                mensajeSinResultados.style.display =
                    resultadosVisibles === 0 ? "block" : "none";
            }
    
        });
    
    }

        

        // Seleccionar plantilla
        modal
            .querySelectorAll(".anexo-plantilla-option")
            .forEach(boton => {

                boton.addEventListener("click", () => {

                    const plantillaId = boton.dataset.plantillaId;

                    const plantillaSeleccionada =
                        complementosDisponibles.find(
                            plantilla =>
                                String(plantilla.id) ===
                                String(plantillaId)
                        );

                    if (!plantillaSeleccionada) {

                        alert(
                            "No fue posible identificar la plantilla seleccionada."
                        );

                        return;

                    }

                    cerrar();

                    generarComplementoDesdeContrato(
                        contrato,
                        plantillaSeleccionada
                    );

                });

            });


    }
    catch (error) {

        console.error(
            "Error al cargar plantillas de Complemento:",
            error
        );

        alert(
            "No fue posible cargar las plantillas de Complemento."
        );

    }

}




async function abrirSelectorPlantillaCertificado(contratoId) {

    const contrato = contratosVisibles.find(
        item => String(item.id) === String(contratoId)
    );

    if (!contrato) {
        alert("No se encontró el contrato seleccionado.");
        return;
    }

    try {

        const plantillas =
            await plantillasDocumentoService.getCertificados();

        if (!plantillas?.length) {
            alert("No hay plantillas de certificados activas.");
            return;
        }

        const modal = document.createElement("div");
        modal.className = "cubika-modal-overlay";

        modal.innerHTML = `
            <div
                class="cubika-modal contrato-detalle-modal"
                style="
                    width: min(700px, calc(100vw - 32px));
                    max-width: 700px;
                    max-height: 90vh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                "
            >

                <div class="cubika-modal-header" style="flex-shrink: 0;">

                    <div>
                        <h2>Generar certificado</h2>

                        <span
                            class="contrato-detalle-numero"
                            style="display: block;"
                        >
                            ${contrato.numero_contrato ?? "Sin número"}
                        </span>

                        <span
                            class="contrato-detalle-numero"
                            style="display: block;"
                        >
                            ${
                                [
                                    contrato.worker?.nombres,
                                    contrato.worker?.apellido_paterno,
                                    contrato.worker?.apellido_materno
                                ].filter(Boolean).join(" ")
                                || "Trabajador sin nombre"
                            }
                        </span>
                    </div>

                    <button
                        type="button"
                        class="cubika-modal-close"
                        aria-label="Cerrar"
                        title="Cerrar"
                    >
                        ×
                    </button>

                </div>

                <div
                    class="contrato-detalle-body"
                    style="
                        display: flex;
                        flex-direction: column;
                        flex: 1;
                        min-height: 0;
                        overflow: hidden;
                    "
                >

                    <section
                        class="contrato-detalle-seccion"
                        style="
                            display: flex;
                            flex-direction: column;
                            flex: 1;
                            min-height: 0;
                        "
                    >

                        <h3>Selecciona una plantilla</h3>

                        <div style="margin-bottom: 14px;">
                            <input
                                type="search"
                                class="cubika-input"
                                data-buscar-certificado
                                placeholder="Buscar certificado..."
                                style="width: 100%;"
                            >
                        </div>

                        <div
                            data-lista-certificados
                            style="
                                display: grid;
                                grid-template-columns:
                                    repeat(2, minmax(0, 1fr));
                                gap: 8px 12px;
                                overflow-y: auto;
                                max-height: 350px;
                                min-height: 0;
                                padding-right: 5px;
                                align-content: start;
                            "
                        >

                            ${plantillas.map(plantilla => `
                                <button
                                    type="button"
                                    class="anexo-plantilla-option"
                                    data-plantilla-id="${plantilla.id}"
                                    style="
                                        display: flex;
                                        flex-direction: column;
                                        align-items: flex-start;
                                        text-align: left;
                                    "
                                >
                                    <strong>${plantilla.nombre}</strong>

                                    ${
                                        plantilla.descripcion
                                            ? `<span>${plantilla.descripcion}</span>`
                                            : ""
                                    }
                                </button>
                            `).join("")}

                        </div>

                        <p
                            data-certificados-sin-resultados
                            class="historial-contractual-vacio"
                            style="display: none;"
                        >
                            No se encontraron plantillas.
                        </p>

                    </section>

                </div>

                <div
                    class="cubika-modal-footer"
                    style="flex-shrink: 0;"
                >
                    <button
                        type="button"
                        class="btn-cubika-secondary"
                        data-cerrar-certificado
                    >
                        Cerrar
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        const cerrar = () => modal.remove();

        modal.querySelector(".cubika-modal-close")
            .addEventListener("click", cerrar);

        modal.querySelector("[data-cerrar-certificado]")
            .addEventListener("click", cerrar);

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                cerrar();
            }
        });

        // Buscador de plantillas.
        const buscador = modal.querySelector(
            "[data-buscar-certificado]"
        );

        const opciones = [
            ...modal.querySelectorAll(".anexo-plantilla-option")
        ];

        const mensajeSinResultados = modal.querySelector(
            "[data-certificados-sin-resultados]"
        );

        const normalizarTexto = texto =>
            String(texto ?? "")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLocaleLowerCase("es")
                .trim();

        buscador.addEventListener("input", () => {

            const termino = normalizarTexto(buscador.value);
            let resultadosVisibles = 0;

            opciones.forEach(opcion => {

                const coincide = normalizarTexto(
                    opcion.textContent
                ).includes(termino);

                opcion.style.display = coincide ? "flex" : "none";

                if (coincide) resultadosVisibles++;
            });

            mensajeSinResultados.style.display =
                resultadosVisibles === 0 ? "block" : "none";
        });

        // Selección de plantilla.
        opciones.forEach(boton => {

            boton.addEventListener("click", () => {

                const plantillaSeleccionada = plantillas.find(
                    plantilla =>
                        String(plantilla.id) ===
                        String(boton.dataset.plantillaId)
                );

                if (!plantillaSeleccionada) {
                    alert(
                        "No fue posible identificar la plantilla seleccionada."
                    );
                    return;
                }

                cerrar();

                abrirFormularioCertificado(
                    contrato,
                    plantillaSeleccionada
                );
            });
        });

    } catch (error) {

        console.error(
            "Error al cargar certificados:",
            error
        );

        alert(
            "No fue posible cargar las plantillas de certificados."
        );
    }
}




async function abrirFormularioCertificado(contrato, plantilla) {

    const trabajadorNombre = contrato.worker
        ? [
            contrato.worker.nombres,
            contrato.worker.apellido_paterno,
            contrato.worker.apellido_materno
        ].filter(Boolean).join(" ")
        : "Trabajador";

    const modal = document.createElement("div");
    modal.className = "cubika-modal-overlay";

    modal.innerHTML = `
        <div class="cubika-modal contrato-detalle-modal"
            style="
                width: min(650px, calc(100vw - 32px));
                max-width: 650px;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            "
        >

            <div class="cubika-modal-header" style="flex-shrink: 0;">
                <div>
                    <h2>Generar certificado</h2>
                    <span class="contrato-detalle-numero" style="display:block;">
                        ${trabajadorNombre}
                    </span>
                    <span class="contrato-detalle-numero" style="display:block;">
                        ${plantilla.nombre}
                    </span>
                </div>

                <button type="button"
                    class="cubika-modal-close"
                    aria-label="Cerrar"
                    title="Cerrar"
                >×</button>
            </div>

            <div class="contrato-detalle-body"
                style="overflow-y:auto; flex:1; min-height:0;"
            >

                <section class="contrato-detalle-seccion">

                    <h3>Modalidad del certificado</h3>

                    <div style="margin-bottom:20px;">
                        <label>Tipo de certificado</label>
                        <select class="cubika-input"
                            data-modalidad-certificado
                            style="width:100%;"
                        >
                            <option value="PAGO_REMUNERACION_MENSUAL">
                                Pago de remuneración mensual
                            </option>
                        </select>
                    </div>

                    <div data-campos-certificado>

                        <div style="margin-bottom:16px;">
                            <label for="certificadoValorPagado">
                                Valor pagado
                            </label>

                            <input
                                id="certificadoValorPagado"
                                class="cubika-input"
                                type="number"
                                min="1"
                                step="1"
                                placeholder="Ej. 850000"
                                required
                                style="width:100%;"
                            >
                        </div>

                        <div style="margin-bottom:16px;">
                            <label for="certificadoPeriodo">
                                Período de remuneración
                            </label>

                            <input
                                id="certificadoPeriodo"
                                class="cubika-input"
                                type="month"
                                required
                                style="width:100%;"
                            >
                        </div>

                    </div>

                </section>

            </div>

            <div class="cubika-modal-footer"
                style="flex-shrink:0;"
            >
                <button type="button"
                    class="btn-cubika-secondary"
                    data-cerrar-certificado-form
                >
                    Cerrar
                </button>

                <button type="button"
                    class="btn-cubika-primary"
                    data-generar-pdf-certificado
                >
                    Generar PDF
                </button>
            </div>

        </div>
    `;

    document.body.appendChild(modal);

    let procesando = false;

    const cerrar = () => modal.remove();

    modal.querySelector(".cubika-modal-close")
        .addEventListener("click", cerrar);

    modal.querySelector("[data-cerrar-certificado-form]")
        .addEventListener("click", cerrar);

    modal.addEventListener("click", event => {
        if (event.target === modal) cerrar();
    });

    const botonGenerar = modal.querySelector(
        "[data-generar-pdf-certificado]"
    );

    botonGenerar.addEventListener("click", async () => {

        if (procesando) return;

        const valorPagado = Number(
            modal.querySelector("#certificadoValorPagado").value
        );

        const periodo = modal.querySelector(
            "#certificadoPeriodo"
        ).value;

        if (!Number.isFinite(valorPagado) || valorPagado <= 0) {
            alert("Ingresa un monto pagado válido.");
            return;
        }

        if (!/^\d{4}-\d{2}$/.test(periodo)) {
            alert("Selecciona el período de remuneración.");
            return;
        }

        try {

            procesando = true;
            botonGenerar.disabled = true;
            botonGenerar.textContent = "Generando PDF...";

            // 1. Recuperar entidades y plantilla completa.

            const [
                empresa,
                trabajador,
                plantillaCompleta
            ] = await Promise.all([

                empresasService.getById(contrato.empresa_id),

                workersService.getByIdForDocument(
                    contrato.worker_id
                ),

                plantillasDocumentoService.getById(
                    plantilla.id
                )

            ]);

            if (!empresa || !trabajador || !plantillaCompleta) {
                throw new Error(
                    "No fue posible recuperar los antecedentes necesarios."
                );
            }

            if (
                String(plantillaCompleta.tipo_documento ?? "")
                    .trim().toUpperCase() !== "CERTIFICADO"
            ) {
                throw new Error(
                    "La plantilla seleccionada no corresponde a un certificado."
                );
            }

            if (!plantillaCompleta.contenido?.trim()) {
                throw new Error(
                    "La plantilla no contiene HTML."
                );
            }

            // 2. Construir datos propios del certificado.

            const datosDocumento = {
                empresa,
                trabajador,
                contrato,
                tipoDocumento: "CERTIFICADO",
                documento: {
                    valor_pagado: valorPagado,
                    periodo_remuneracion: periodo
                }
            };

            // 3. Construir y validar variables.

            const variables = construirVariables(datosDocumento);

            const validacion = validarPlantilla(
                plantillaCompleta.contenido
            );

            if (!validacion.valido) {
                throw new Error(
                    "La plantilla contiene variables no reconocidas: " +
                    validacion.variablesInvalidas.join(", ")
                );
            }

            // 4. Procesar firmas y reemplazar variables.

            const contenidoConFirmas = procesarVariablesFirma(
                plantillaCompleta.contenido
            );

            let contenidoHtml = reemplazarVariables(
                contenidoConFirmas,
                variables
            );

            contenidoHtml = await insertarFirmaRepresentante(
                contenidoHtml,
                empresa
            );

            if (!contenidoHtml?.trim()) {
                throw new Error(
                    "La plantilla no generó contenido."
                );
            }

            // 5. Recuperar logo y construir documento PDF.

            const logoUrl = empresa.logo_path
                ? await storageService.createSignedUrlLogo(
                    empresa.logo_path
                )
                : null;

            const documentoPdfHtml = await construirDocumentoHtml(
                contenidoHtml,
                logoUrl,
                empresa.nombre ?? "",
                "CERTIFICADO"
            );

            // 6. Generar PDF.

            const response = await fetch(
                "https://api.cubika.cl/api/pdf",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        html: documentoPdfHtml
                    })
                }
            );

            if (!response.ok) {
                const detalle = await response.text();

                throw new Error(
                    `Error generando PDF (${response.status}): ${detalle}`
                );
            }

            const pdfBlob = await response.blob();

            if (!pdfBlob.size) {
                throw new Error("La API devolvió un PDF vacío.");
            }

            // 7. Abrir vista previa.

            const pdfUrl = URL.createObjectURL(pdfBlob);

            window.open(pdfUrl, "_blank");

            cerrar();

        } catch (error) {

            console.error(
                "Error generando certificado:",
                error
            );

            alert(
                error.message ||
                "No fue posible generar el certificado."
            );

        } finally {

            procesando = false;

            if (modal.isConnected) {
                botonGenerar.disabled = false;
                botonGenerar.textContent = "Generar PDF";
            }
        }
    });
}




function construirVariablesFiniquito(finiquito) {

    if (!finiquito || !finiquito.causal) {
        throw new Error("No hay datos de causal para generar el finiquito.");
    }

    const escaparHtml = valor => String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const formatoPesos = new Intl.NumberFormat("es-CL", {
        style: "currency",
        currency: "CLP",
        maximumFractionDigits: 0
    });

    // 1. Construir la causal del finiquito.

    const partesCausal = [];

    if (finiquito.causal.articulo) {
        partesCausal.push(finiquito.causal.articulo);
    }

    partesCausal.push(finiquito.causal.nombre);

    if (finiquito.subcausal?.nombre) {
        partesCausal.push(finiquito.subcausal.nombre);
    }

    const causalHtml = escaparHtml(
        partesCausal.join(" • ")
    );

    // 2. Construir los renglones económicos.

    let total = 0;

    const filasHtml = finiquito.conceptos.map(concepto => {
    
        const monto = Number(concepto.monto);
    
        if (!Number.isFinite(monto) || monto < 0) {
            throw new Error(
                `Monto inválido en el concepto: ${concepto.nombre}`
            );
        }
    
        const esDescuento =
            String(concepto.codigo).toUpperCase() === "DESCUENTOS";
    
        total += esDescuento ? -monto : monto;
    
        const montoTexto = formatoPesos.format(monto);
    
        return `
            <tr>
                <td style="
                    padding:1px 0;
                    margin-bottom:3px;
                    line-height:1.5;
                    text-align:left;
                    white-space:nowrap;
                    vertical-align:top;
                ">
                    ${escaparHtml(concepto.nombre)}
                </td>
    
                <td style="
                    padding:1px 0;
                    margin-bottom:3px;
                    line-height:1.5;
                    text-align:right;
                    white-space:nowrap;
                    vertical-align:top;
                ">
                    ${esDescuento ? "− " : ""}
                    ${montoTexto}
                </td>
            </tr>
        `;
    
    }).join("");

    
    // 3. Agregar el total al final.

    const conceptosHtml = `
        <table style="
            width:100%;
            border-collapse:collapse;
            border-spacing:0;
            margin:0;
            padding-top:3px;
            margin-bottom:8px;
            line-height:1.1;
        ">
            <tbody>
                ${filasHtml}
    
                <tr>
                    <td style="
                        padding-top:7px;
                        border-top: 0.7px solid #999;
                        font-weight:bold;
                        text-align:left;
                        white-space:nowrap;
                        font-size:14px;
                        line-height:1.1;
                    ">
                        TOTAL FINIQUITO
                    </td>
    
                    <td style="
                        padding-top:7px;
                        border-top:0.7px solid #999;
                        text-align:right;
                        white-space:nowrap;
                        font-weight:bold;
                        font-size:14px;
                        line-height:1.1;
                    ">
                        ${formatoPesos.format(total)}
                    </td>
                </tr>
            </tbody>
        </table>
    `;


    
    const fechaFinal = finiquito.fecha_termino_efectiva
    ? new Date(`${finiquito.fecha_termino_efectiva}T00:00:00`)
        .toLocaleDateString("es-CL")
    : "";

    
    return {
        CAUSAL_FINIQUITO: causalHtml,
        CONCEPTOS_FINIQUITO: conceptosHtml,
        // Se conserva el formato histórico para no romper plantillas existentes.
        FINAL_FINIQUITO: fechaFinal,
        // Nueva variable independiente: fecha efectiva expresada en palabras.
        FINAL_FINIQUITO_TEXTO: formatearFechaTexto(
            finiquito.fecha_termino_efectiva
        ),
        TEXTO_LIBRE_FINIQUITO: escaparHtml(finiquito.texto_libre || "")
    };

}




async function abrirModalFiniquito(contratoId) {

    const contrato = contratosVisibles.find(
        item => String(item.id) === String(contratoId)
    );

    if (!contrato) {
        alert("No se encontró el contrato seleccionado.");
        return;
    }

    if (determinarEstadoContrato(contrato) === "FINIQUITADO") {
        alert("Este contrato ya se encuentra finiquitado.");
        return;
    }

    let causales = [];
    let conceptos = [];
    let plantillas = [];
    

    try {

        [causales, conceptos, plantillas] = await Promise.all([
            finiquitoCatalogosService.getCausales(),
            finiquitoCatalogosService.getConceptos(),
            plantillasDocumentoService.getAll()
        ]);
        

    } catch (error) {

        console.error("Error al cargar catálogos del finiquito:", error);

        alert("No fue posible cargar los datos necesarios para generar el finiquito.");
        return;
    }


    
    const plantillasFiniquito = plantillas.filter(plantilla => {
    
        return (
            String(plantilla.tipo_documento ?? "")
                .trim()
                .toUpperCase() === "FINIQUITO" &&
    
            String(plantilla.estado ?? "")
                .trim()
                .toUpperCase() === "ACTIVO" &&
    
            String(plantilla.formato_contenido ?? "")
                .trim()
                .toUpperCase() === "HTML"
        );
    
    });
    
    if (!plantillasFiniquito.length) {
        alert(
            "No existen plantillas FINIQUITO activas en formato HTML."
        );
        return;
    }
        

    const escapar = valor => String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const trabajadorNombre = [
        contrato.worker?.nombres,
        contrato.worker?.apellido_paterno,
        contrato.worker?.apellido_materno
    ].filter(Boolean).join(" ") || "Trabajador sin nombre";


    const fechaInicio = contrato.fecha_inicio
        ? (() => {
            const [anio, mes, dia] = contrato.fecha_inicio
                .slice(0, 10)
                .split("-")
                .map(Number);
    
            return new Date(anio, mes - 1, dia)
                .toLocaleDateString("es-CL");
        })()
        : "-";
    
    const cargoActual =
        contrato.cargo_actual?.nombre ?? "-";
    
        

    const modal = document.createElement("div");

    modal.className = "cubika-modal-overlay";

    modal.innerHTML = `

        <div
            class="cubika-modal contrato-detalle-modal"
            style="
                width: min(760px, calc(100vw - 32px));
                max-width: 760px;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            "
        >

            <div class="cubika-modal-header"
                style="
                    flex-shrink:0;
                    display:grid;
                    grid-template-columns:1fr 1fr auto;
                    gap:24px;
                    align-items:center;
                "
            >
            
                <!-- COLUMNA 1: CONTRATO Y TRABAJADOR -->
            
                <div>
            
                    <h2>Generar Finiquito</h2>
            
                    <span class="contrato-detalle-numero" style="display:block;">
                        Contrato: ${escapar(contrato.numero_contrato ?? "Sin número")}
                    </span>
            
                    <span class="contrato-detalle-numero" style="display:block;">
                        ${escapar(trabajadorNombre)}
                    </span>
            
                </div>
            
            
                <!-- COLUMNA 2: INFORMACIÓN CONTRACTUAL -->
            
                <div style="display:flex; flex-direction:column; gap:5px;">

                    <h2> </h2>
                    
                    <span class="contrato-detalle-numero">
                        Fecha de inicio: ${escapar(fechaInicio)}
                    </span>
            
                    <span class="contrato-detalle-numero">
                        Cargo actual: ${escapar(cargoActual)}
                    </span>
            
                </div>
                            <button
                                type="button"
                                class="cubika-modal-close"
                                aria-label="Cerrar"
                                title="Cerrar"
                            >
                                ×
                            </button>
            
                        </div>
            
            
                        <div
                            class="contrato-detalle-body"
                            style="
                                flex: 1;
                                min-height: 0;
                                overflow-y: auto;
                                padding: 20px;
                            "
                        >

                <form id="formFiniquito">


                    <section class="contrato-detalle-seccion">

                        <h3>Plantilla del documento</h3>
                    
                        <div class="form-group">
                    
                            <select
                                id="plantillaFiniquito"
                                class="cubika-select"
                                required
                            >
                    
                                <option value="">
                                    Selecciona una plantilla
                                </option>
                    
                                ${plantillasFiniquito.map(plantilla => `
                                    <option value="${escapar(plantilla.id)}">
                                        ${escapar(plantilla.nombre)}
                                    </option>
                                `).join("")}
                    
                            </select>
                    
                        </div>
                    
                    </section>



                    <section class="contrato-detalle-seccion">

                        <h3>Causal de término</h3>

                        <div class="form-group">

                            <select
                                id="causalFiniquito"
                                class="cubika-select"
                                required
                            >

                                <option value="">
                                    Selecciona una causal
                                </option>

                                ${causales.map(causal => `
                                    <option
                                        value="${escapar(causal.id)}"
                                        data-codigo="${escapar(causal.codigo)}"
                                    >
                                        ${escapar(causal.codigo)} - ${escapar(causal.nombre)}
                                    </option>
                                `).join("")}

                            </select>

                        </div>


                        <div
                            class="form-group"
                            id="grupoSubcausalFiniquito"
                            style="display:none; margin-top:16px;"
                        >

                            <label for="subcausalFiniquito">
                                Subcausal
                            </label>

                            <select
                                id="subcausalFiniquito"
                                class="cubika-select"
                            >

                                <option value="">
                                    Selecciona una subcausal
                                </option>

                            </select>

                        </div>

                    </section>


                    <section class="contrato-detalle-seccion">
                    
                        <h3>Antecedentes del término</h3>
                    
                        <div class="form-group">
                            <label for="fechaFinalFiniquito">
                                Fecha efectiva de término
                            </label>
                    
                            <input
                                type="date"
                                id="fechaFinalFiniquito"
                                class="cubika-input"
                                required
                            >
                        </div>
                    
                        <div class="form-group" style="margin-top:16px;">
                            <label for="textoLibreFiniquito">
                                Texto adicional del finiquito
                            </label>
                    
                            <input
                                id="textoLibreFiniquito"
                                class="cubika-input"
                            
                                placeholder="Ingresa aquí el texto adicional que deseas incorporar al documento..."
                        
                            >
                            
                        </div>
                    
                    </section>


                    <section
                        class="contrato-detalle-seccion"
                        style="margin-top:24px;"
                    >

                        <h3>Conceptos económicos</h3>

                        <p style="margin-bottom:16px; color:#6b7280;">
                            Selecciona los conceptos que deseas incorporar
                            al finiquito e ingresa sus respectivos montos.
                        </p>

                        <div
                            style="
                                display:grid;
                                grid-template-columns:minmax(0, 1fr) 180px;
                                gap:10px;
                                margin-bottom:10px;
                                font-weight:600;
                            "
                        >
                            <span>Concepto</span>
                            <span>Monto (CLP)</span>
                        </div>

                        <div id="listaConceptosFiniquito">

                            ${conceptos.map(concepto => `

                                <div
                                    data-concepto-row
                                    data-concepto-id="${escapar(concepto.id)}"
                                    data-concepto-codigo="${escapar(concepto.codigo)}"
                                    data-concepto-nombre="${escapar(concepto.nombre)}"
                                    style="
                                        display:grid;
                                        grid-template-columns:minmax(0, 1fr) 180px;
                                        gap:10px;
                                        align-items:center;
                                        padding:10px 0;
                                        border-top:1px solid #e5e7eb;
                                    "
                                >

                                    <label
                                        style="
                                            display:flex;
                                            align-items:center;
                                            gap:9px;
                                            cursor:pointer;
                                        "
                                    >

                                        <input
                                            type="checkbox"
                                            data-concepto-check
                                        >

                                        <span>
                                            ${escapar(concepto.nombre)}
                                        </span>

                                    </label>

                                    <div style="position:relative; width:100%;">

                                        <span
                                            data-prefijo-monto
                                            style="
                                                position:absolute;
                                                left:12px;
                                                top:50%;
                                                transform:translateY(-50%);
                                                color:#6b7280;
                                                pointer-events:none;
                                                font-size:14px;
                                            "
                                        >
                                            ${concepto.codigo === "DESCUENTOS" ? "− $" : "$"}
                                        </span>
                                    
                                        <input
                                            type="number"
                                            class="cubika-input"
                                            data-concepto-monto
                                            min="0"
                                            step="1"
                                            placeholder="0"
                                            disabled
                                            style="padding-left:42px; width:100%; box-sizing:border-box;"
                                        >
                                    
                                    </div>

                                </div>

                            `).join("")}

                        </div>

                    </section>

                                </form>

                <!-- VISTA PREVIA DEL FINIQUITO -->

                <div
                    id="vistaPreviaFiniquito"
                    style="
                        display:none;
                        width:100%;
                        height:100%;
                        min-height:600px;
                        flex-direction:column;
                    "
                >

                    <iframe
                        id="visorPdfFiniquito"
                        title="Vista previa del finiquito"
                        style="
                            width:100%;
                            flex:1;
                            min-height:600px;
                            border:1px solid #e5e7eb;
                            border-radius:8px;
                            background:#f3f4f6;
                        "
                    ></iframe>

                </div>

            </div>


            <div
                class="cubika-modal-footer"
                style="
                    flex-shrink:0;
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:16px;
                "
            >
            
                <!-- TOTAL DINÁMICO -->
            
                <div style="display:flex; flex-direction:column; gap:3px;">
            
                    <span style="
                        font-size:12px;
                        color:#6b7280;
                        font-weight:600;
                    ">
                        TOTAL FINIQUITO
                    </span>
            
                    <strong
                        id="totalFiniquito"
                        style="
                            font-size:20px;
                            color:#16a34a;
                            font-weight:700;
                        "
                    >
                        $0
                    </strong>
            
                </div>
            
            
                <!-- BOTONES -->
            
                <div style="display:flex; gap:8px;">

                    <button
                        type="button"
                        class="btn-cubika-secondary"
                        data-cerrar-finiquito
                    >
                        Cerrar
                    </button>

                    <button
                        type="button"
                        class="btn-cubika-secondary"
                        id="btnVolverEditarFiniquito"
                        style="display:none;"
                    >
                        Volver a editar
                    </button>

                    
                    <button
                        type="button"
                        class="btn-cubika-green"
                        id="btnConfirmarFiniquito"
                        style="display:none;"
                    >
                        Confirmar finiquito
                    </button>


                    <button
                        type="button"
                        class="btn-cubika-green"
                        id="btnValidarFiniquito"
                    >
                        Validar datos
                    </button>

                </div>
            
            </div>
            
        </div>

    `;

    document.body.appendChild(modal);


        // Control de la vista previa del finiquito.

    let pdfPreviewUrl = null;

    const formularioFiniquito = modal.querySelector("#formFiniquito");
    const vistaPreviaFiniquito = modal.querySelector("#vistaPreviaFiniquito");
    const visorPdfFiniquito = modal.querySelector("#visorPdfFiniquito");

    const botonValidar = modal.querySelector("#btnValidarFiniquito");
    const botonVolverEditar = modal.querySelector("#btnVolverEditarFiniquito");
    const botonConfirmar = modal.querySelector("#btnConfirmarFiniquito");

    const mostrarVistaPrevia = pdfBlob => {

        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
        }

        pdfPreviewUrl = URL.createObjectURL(pdfBlob);

        visorPdfFiniquito.src = pdfPreviewUrl;

        formularioFiniquito.style.display = "none";

        vistaPreviaFiniquito.style.display = "flex";

        botonValidar.style.display = "none";

        botonVolverEditar.style.display = "inline-flex";

        botonConfirmar.style.display = "inline-flex";

    };


    const volverAEditar = () => {

        visorPdfFiniquito.src = "about:blank";

        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
            pdfPreviewUrl = null;
        }

        vistaPreviaFiniquito.style.display = "none";

        formularioFiniquito.style.display = "";

        botonVolverEditar.style.display = "none";

        botonConfirmar.style.display = "none";

        botonValidar.style.display = "inline-flex";

    };


    botonVolverEditar.addEventListener("click", volverAEditar);


    // Cierre del modal.

    const cerrar = () => {

        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
            pdfPreviewUrl = null;
        }

        modal.remove();

    };

    modal.querySelector(".cubika-modal-close")
        .addEventListener("click", cerrar);

    modal.querySelector("[data-cerrar-finiquito]")
        .addEventListener("click", cerrar);

    modal.addEventListener("click", event => {
        if (event.target === modal) cerrar();
    });


    // Cargar subcausales cuando corresponda.

    const selectCausal = modal.querySelector("#causalFiniquito");
    const grupoSubcausal = modal.querySelector("#grupoSubcausalFiniquito");
    const selectSubcausal = modal.querySelector("#subcausalFiniquito");

    selectCausal.addEventListener("change", async () => {

        const opcion = selectCausal.selectedOptions[0];
        const codigo = opcion?.dataset.codigo;

        selectSubcausal.innerHTML = `
            <option value="">Selecciona una subcausal</option>
        `;

        selectSubcausal.required = false;
        grupoSubcausal.style.display = "none";

        if (codigo !== "160_1") return;

        grupoSubcausal.style.display = "block";
        selectSubcausal.required = true;

        selectSubcausal.disabled = true;

        try {

            const causalId = selectCausal.value;

            const subcausales =
                await finiquitoCatalogosService.getSubcausales(causalId);

            selectSubcausal.innerHTML = `
                <option value="">Selecciona una subcausal</option>

                ${subcausales.map(subcausal => `
                    <option value="${escapar(subcausal.id)}">
                        ${escapar(subcausal.nombre)}
                    </option>
                `).join("")}
            `;

        } catch (error) {

            console.error("Error al cargar subcausales:", error);

            alert("No fue posible cargar las subcausales.");

        } finally {

            selectSubcausal.disabled = false;

        }

    });


        // Habilitar montos y calcular el total dinámicamente.
        
        const formatoPesos = new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
            maximumFractionDigits: 0
        });
        
        const actualizarTotalFiniquito = () => {
        
            let total = 0;
        
            modal.querySelectorAll("[data-concepto-row]").forEach(fila => {
        
                const checkbox = fila.querySelector("[data-concepto-check]");
                const monto = fila.querySelector("[data-concepto-monto]");
        
                if (!checkbox.checked) return;
        
                const valor = Number(monto.value);
        
                if (
                    monto.value !== "" &&
                    Number.isFinite(valor) &&
                    valor >= 0
                ) {
                    const esDescuento =
                        fila.dataset.conceptoCodigo === "DESCUENTOS";
                    
                    total += esDescuento ? -valor : valor;
                }
        
            });
        
            modal.querySelector("#totalFiniquito").textContent =
                formatoPesos.format(total);
        
        };
        
        
        modal.querySelectorAll("[data-concepto-row]").forEach(fila => {
        
            const checkbox = fila.querySelector("[data-concepto-check]");
            const monto = fila.querySelector("[data-concepto-monto]");
        
            checkbox.addEventListener("change", () => {
        
                monto.disabled = !checkbox.checked;
        
                if (!checkbox.checked) {
                    monto.value = "";
                }
        
                actualizarTotalFiniquito();
        
            });
        
            monto.addEventListener("input", actualizarTotalFiniquito);
        
        });


    // Validar y preparar los datos.

    modal.querySelector("#btnValidarFiniquito")
    .addEventListener("click", async () => {

            const formulario = modal.querySelector("#formFiniquito");

            if (!formulario.reportValidity()) return;

            const causalSeleccionada =
                causales.find(c => String(c.id) === selectCausal.value);

            const subcausalSeleccionada =
                selectSubcausal.value
                    ? selectSubcausal.selectedOptions[0]?.textContent.trim()
                    : null;

            const conceptosSeleccionados = [];

            modal.querySelectorAll("[data-concepto-row]").forEach(fila => {

                const checkbox = fila.querySelector("[data-concepto-check]");
                const monto = fila.querySelector("[data-concepto-monto]");

                if (!checkbox.checked) return;

                if (
                    monto.value === "" ||
                    !Number.isFinite(Number(monto.value)) ||
                    Number(monto.value) < 0
                ) {
                    monto.setCustomValidity("Ingresa un monto válido.");
                    monto.reportValidity();
                    monto.setCustomValidity("");
                    return;
                }

                conceptosSeleccionados.push({
                    id: fila.dataset.conceptoId,
                    codigo: fila.dataset.conceptoCodigo,
                    nombre: fila.dataset.conceptoNombre,
                    monto: Number(monto.value)
                });

            });

            const filasSeleccionadas = modal.querySelectorAll(
                "[data-concepto-check]:checked"
            );

            if (conceptosSeleccionados.length !== filasSeleccionadas.length) {
                return;
            }

            if (!conceptosSeleccionados.length) {
                alert("Selecciona al menos un concepto económico.");
                return;
            }



            const selectPlantilla = modal.querySelector("#plantillaFiniquito");

            if (!selectPlantilla?.value) {
                alert("Selecciona una plantilla para generar el finiquito.");
                return;
            }
            
            const plantillaId = selectPlantilla.value;

            const fechaFinalFiniquito =
                modal.querySelector("#fechaFinalFiniquito").value;
            
            const textoLibreFiniquito =
                modal.querySelector("#textoLibreFiniquito").value.trim();
            
            if (!fechaFinalFiniquito) {
                alert("Ingresa la fecha efectiva de término laboral.");
                return;
            }
            

            finiquitoPendiente = {

                contrato_id: contrato.id,
            
                plantilla_id: plantillaId,

                fecha_termino_efectiva: fechaFinalFiniquito,

                texto_libre: textoLibreFiniquito,
            
                causal: {
                    id: causalSeleccionada.id,
                    codigo: causalSeleccionada.codigo,
                    nombre: causalSeleccionada.nombre,
                    articulo: causalSeleccionada.articulo
                },
            
                subcausal: selectSubcausal.value
                    ? {
                        id: selectSubcausal.value,
                        nombre: subcausalSeleccionada
                    }
                    : null,
            
                conceptos: conceptosSeleccionados
            
            };
            
            
            try {
            
                const boton = modal.querySelector("#btnValidarFiniquito");
            
                boton.disabled = true;
                boton.textContent = "Preparando documento...";
            
                // 1. Recuperar la plantilla completa.
            
                const plantillaCompleta =
                    await plantillasDocumentoService.getById(plantillaId);
            
                if (!plantillaCompleta) {
                    throw new Error("No fue posible recuperar la plantilla seleccionada.");
                }
            
                if (
                    String(plantillaCompleta.tipo_documento ?? "")
                        .trim()
                        .toUpperCase() !== "FINIQUITO"
                ) {
                    throw new Error("La plantilla seleccionada no corresponde a un FINIQUITO.");
                }

                
                // 2. Recuperar y validar el snapshot histórico del contrato madre.

                const variablesContrato = contrato.variables || {};

                if (
                    typeof variablesContrato !== "object" ||
                    Array.isArray(variablesContrato)
                ) {
                    throw new Error(
                        "Las variables históricas del contrato no tienen un formato válido."
                    );
                }

                // 3. Recuperar entidades, anexos y catálogos del tenant.

                const [
                    empresa,
                    trabajador,
                    documentosGenerados,
                    obras,
                    cargos,
                    constructoras,
                    tiposContrato
                ] = await Promise.all([
                    empresasService.getById(contrato.empresa_id),
                    workersService.getById(contrato.worker_id),
                    contratosGeneradosService.getAll(),
                    obrasService.getAll(),
                    cargosService.getAll(),
                    constructorasService.getAll(),
                    tiposContratoService.getAll()
                ]);

                if (!empresa) {
                    throw new Error(
                        "No fue posible recuperar los datos de la empresa."
                    );
                }

                if (!trabajador) {
                    throw new Error(
                        "No fue posible recuperar los datos del trabajador."
                    );
                }

                // 4. Filtrar los anexos pertenecientes al contrato madre.

                const anexosContrato = (documentosGenerados || []).filter(
                    documento =>
                        String(documento.contrato_madre_id) === String(contrato.id) &&
                        String(documento.tipo_documento || "").toUpperCase() === "ANEXO"
                );

                // 5. Reconstruir el contexto contractual a la fecha efectiva
                // de término. El motor excluye anexos con vigencia en esa fecha.

                const contextoDocumento = construirContextoDocumento({
                    tipoDocumento: "FINIQUITO",
                    contrato,
                    anexos: anexosContrato,
                    documento: finiquitoPendiente,
                    fechaReferencia: finiquitoPendiente.fecha_termino_efectiva,
                    entidades: {
                        empresa,
                        trabajador
                    },
                    catalogos: {
                        obras: obras || [],
                        cargos: cargos || [],
                        constructoras: constructoras || [],
                        tiposContrato: tiposContrato || []
                    }
                });

                // 6. Resolver las variables generales y contextuales.

                const variablesContexto = construirVariables(
                    contextoDocumento
                );

                // 7. Construir las variables propias del finiquito.

                const variablesFiniquito = construirVariablesFiniquito(
                    finiquitoPendiente
                );

                // 8. Combinar las fuentes documentales.
                // El contexto reconstruido prevalece sobre el snapshot en las
                // variables contractuales actuales; el finiquito prevalece
                // sobre ambas fuentes en sus variables específicas.

                const variablesCompletas = {
                    ...variablesContrato,
                    ...variablesContexto,
                    ...variablesFiniquito
                };
                
                
                // 6. Procesar los marcadores especiales de firma.
                
                const contenidoConFirmas = procesarVariablesFirma(
                    plantillaCompleta.contenido
                );
                
                
                // 7. Reemplazar las variables de la plantilla.
                
                let contenidoHtml = reemplazarVariables(
                    contenidoConFirmas,
                    variablesCompletas
                );
                
                
                // 8. Insertar la firma del representante legal.
                
                contenidoHtml = await insertarFirmaRepresentante(
                    contenidoHtml,
                    empresa
                );
                
                
                if (!contenidoHtml?.trim()) {
                    throw new Error(
                        "La plantilla no generó contenido."
                    );
                }
                
                
                // 9. Recuperar el logo de la empresa.
                
                const logoUrl = empresa.logo_path
                    ? await storageService.createSignedUrlLogo(
                        empresa.logo_path
                    )
                    : null;
            
                // 10. Construir el documento HTML.
            
                const documentoPdfHtml = await construirDocumentoHtml(
                    contenidoHtml,
                    logoUrl,
                    empresa.nombre ?? "",
                    "FINIQUITO"
                );
            
                // 11. Generar el PDF.
            
                const response = await fetch(
                    "https://api.cubika.cl/api/pdf",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            html: documentoPdfHtml
                        })
                    }
                );
            
                if (!response.ok) {
                    const detalle = await response.text();
            
                    throw new Error(
                        `Error generando PDF (${response.status}): ${detalle}`
                    );
                }
            
                const pdfBlob = await response.blob();
            
                if (!pdfBlob.size) {
                    throw new Error("La API devolvió un PDF vacío.");
                }
            
                // 7. Conservar los datos temporalmente.
            
                finiquitoPendiente = {
                    ...finiquitoPendiente,
                    variables: variablesCompletas,
                    contenido_html: contenidoHtml,
                    pdfBlob
                };
            
                console.log(
                    "Finiquito preparado:",
                    finiquitoPendiente
                );
            
            // Mostrar el PDF dentro del modal.

                mostrarVistaPrevia(pdfBlob);

                boton.disabled = false;
                boton.textContent = "Validar datos";
            
            } catch (error) {
            
                console.error(
                    "Error al preparar el PDF del finiquito:",
                    error
                );
            
                alert(
                    "No fue posible generar la vista previa del finiquito. " +
                    (error.message ?? "Revisa la consola para más detalles.")
                );
            
                const boton = modal.querySelector("#btnValidarFiniquito");
            
                boton.disabled = false;
                boton.textContent = "Validar datos";
            
            }

        });


    
    // =====================================================
    // CONFIRMAR Y PERSISTIR FINIQUITO
    // =====================================================

    botonConfirmar.addEventListener("click", async () => {

        if (!finiquitoPendiente?.pdfBlob) {
            alert("No existe un PDF de finiquito preparado para confirmar.");
            return;
        }

        if (String(finiquitoPendiente.contrato_id) !== String(contrato.id)) {
            alert("El documento pendiente no corresponde al contrato seleccionado.");
            return;
        }

        botonConfirmar.disabled = true;
        botonConfirmar.textContent = "Guardando finiquito...";

        try {

            // 1. Recuperar los datos pendientes.
            const pendiente = finiquitoPendiente;

            const pdfBlob = pendiente.pdfBlob;

            // Mantener un mismo lote para todos los eventos.
            pendiente.lote_id ??= crypto.randomUUID();


            // -------------------------------------------------
            // 2. Crear el registro FINIQUITO (solo una vez).
            // -------------------------------------------------

            if (!pendiente.registro_id) {

                const [
                    numeroFiniquito,
                    estadoGenerado,
                    plantilla
                ] = await Promise.all([

                    documentNumberService.generarNumeroDocumento(
                        contrato.cliente_id,
                        "FIN"
                    ),

                    estadosContratoService.getByCodigo("GENERADO"),

                    plantillasDocumentoService.getById(
                        pendiente.plantilla_id
                    )

                ]);

                if (!estadoGenerado?.id) {
                    throw new Error(
                        "No se encontró el estado GENERADO."
                    );
                }

                if (!plantilla) {
                    throw new Error(
                        "No fue posible recuperar la plantilla del finiquito."
                    );
                }

                const causalTermino = [
                    pendiente.causal?.articulo,
                    pendiente.causal?.nombre,
                    pendiente.subcausal?.nombre
                ]
                    .filter(Boolean)
                    .join(" - ");

                const registroFiniquito = {

                    cliente_id: contrato.cliente_id,

                    worker_id: contrato.worker_id,

                    empresa_id: contrato.empresa_id,

                    obra_id: contrato.obra_id,

                    cargo_id: contrato.cargo_id,

                    tipo_contrato_id: contrato.tipo_contrato_id,

                    plantilla_id: pendiente.plantilla_id,

                    numero_contrato: numeroFiniquito,

                    fecha_inicio: contrato.fecha_inicio,

                    fecha_termino: pendiente.fecha_termino_efectiva,

                    sueldo: contrato.sueldo,

                    jornada_id: contrato.jornada_id,

                    distribucion_horaria:
                        contrato.distribucion_horaria,

                    causal_termino: causalTermino,

                    observaciones: pendiente.texto_libre,

                    contenido_html: pendiente.contenido_html,

                    variables: pendiente.variables,

                    estado_id: estadoGenerado.id,

                    tipo_documento: "FINIQUITO",

                    contrato_madre_id: contrato.id

                };


                const finiquitoCreado =
                    await contratosGeneradosService.create(
                        registroFiniquito
                    );

                if (!finiquitoCreado?.id) {
                    throw new Error(
                        "El registro fue creado, pero no se obtuvo su identificador."
                    );
                }

                // Guardar inmediatamente el ID para evitar duplicados
                // si una etapa posterior falla.
                pendiente.registro_id = finiquitoCreado.id;

                pendiente.numero_finiquito = numeroFiniquito;

                pendiente.plantilla_nombre = plantilla.nombre;

                pendiente.empresa_id = finiquitoCreado.empresa_id;

                pendiente.worker_id = finiquitoCreado.worker_id;

            }


            // -------------------------------------------------
            // 3. Subir el PDF revisado a Storage.
            // -------------------------------------------------

            if (!pendiente.pdf_path) {

                const upload = await storageService.uploadContrato({

                    empresaId: contrato.empresa_id,

                    workerId: contrato.worker_id,

                    contratoId: pendiente.registro_id,

                    pdfBlob,

                    nombreArchivo: "finiquito.pdf"

                });

                if (!upload?.path) {
                    throw new Error(
                        "No se obtuvo la ruta del PDF en Storage."
                    );
                }

                pendiente.pdf_path = upload.path;

            }


            // -------------------------------------------------
            // 4. Registrar la ruta mediante la RPC específica.
            // -------------------------------------------------

            if (!pendiente.pdf_guardado) {

                await contratosGeneradosService.actualizarPdfFiniquito(
                    pendiente.registro_id,
                    pendiente.pdf_path
                );

                pendiente.pdf_guardado = true;

            }


            // -------------------------------------------------
            // 5. Marcar el contrato original como FINIQUITADO.
            // -------------------------------------------------

            if (!pendiente.contrato_marcado) {

                await contratosGeneradosService.marcarFiniquitado(
                    contrato.id,
                    pendiente.registro_id
                );

                pendiente.contrato_marcado = true;

            }


            // -------------------------------------------------
            // 6. Registrar eventos documentales.
            // -------------------------------------------------

            const datosEvento = {

                cliente_id: contrato.cliente_id,

                lote_id: pendiente.lote_id,

                contrato_id: contrato.id,

                plantilla_id: pendiente.plantilla_id,

                empresa_id: contrato.empresa_id,

                worker_id: contrato.worker_id,

                tipo_documento: "FINIQUITO",

                nombre_documento:
                    `Finiquito ${pendiente.numero_finiquito} - ${pendiente.plantilla_nombre}`

            };


            if (!pendiente.evento_generado) {

                try {

                    await documentosGeneradosEventosService.registrarGeneracion(
                        datosEvento
                    );

                    pendiente.evento_generado = true;

                } catch (error) {

                    console.error(
                        "No fue posible registrar la generación del finiquito:",
                        error
                    );

                }

            }


            // -------------------------------------------------
            // 7. Descargar el PDF aprobado.
            // -------------------------------------------------

            const downloadUrl = URL.createObjectURL(pdfBlob);

            const enlace = document.createElement("a");

            enlace.href = downloadUrl;

            enlace.download =
                `finiquito-${pendiente.numero_finiquito}.pdf`;

            document.body.appendChild(enlace);

            enlace.click();

            enlace.remove();

            setTimeout(() => {
                URL.revokeObjectURL(downloadUrl);
            }, 1000);


            // -------------------------------------------------
            // 8. Registrar evento de descarga.
            // -------------------------------------------------

            if (!pendiente.evento_descarga) {

                try {

                    await documentosGeneradosEventosService.registrarDescarga(
                        datosEvento
                    );

                    pendiente.evento_descarga = true;

                } catch (error) {

                    console.error(
                        "No fue posible registrar la descarga del finiquito:",
                        error
                    );

                }

            }


            // -------------------------------------------------
            // 9. Cerrar y actualizar la interfaz.
            // -------------------------------------------------

            const numeroFinal = pendiente.numero_finiquito;

            finiquitoPendiente = null;

            cerrar();

            mostrarConfirmacionExito({

                titulo: "Finiquito generado exitosamente",

                mensaje:
                    "El finiquito fue generado, almacenado y asociado correctamente al contrato del trabajador.",

                detalleEtiqueta: "Número de finiquito",

                detalleValor: numeroFinal,

                botonTexto: "Entendido"

            });

            await cargarContratosGenerados(true);


        } catch (error) {

            console.error(
                "Error al confirmar el finiquito:",
                error
            );

            alert(
                "No fue posible completar la persistencia del finiquito. " +
                (error.message ?? "Revisa la consola para más detalles.")
            );

            botonConfirmar.disabled = false;
            botonConfirmar.textContent = "Reintentar confirmación";

        }

    });

    

}




async function generarComplementoDesdeContrato(contrato, plantilla) {

    try {

        // 1. Validar que el contrato tenga sus variables disponibles.
        const variables = contrato.variables;

        if (
            !variables ||
            typeof variables !== "object" ||
            !Object.keys(variables).length
        ) {
            throw new Error(
                "El contrato no contiene las variables necesarias para generar el complemento."
            );
        }

        // 2. Determinar el formato de la plantilla.
        const formato = String(
            plantilla.formato_contenido || "HTML"
        ).toUpperCase();

        let documentoBlob;
        let extension;

        // 3. Generar según el formato.
        if (formato === "DOCX") {

            documentoBlob = await generarDocxComplementario(
                plantilla,
                variables
            );

            extension = "docx";

        } else if (formato === "HTML") {

            const documentoComplementario =
                await construirDocumentoComplementario(
                    plantilla,
                    contrato
                );

            // Obtener los datos de la empresa mandante.
            const empresa = await empresasService.getById(
                contrato.empresa_id
            );
            
            if (!empresa) {
                throw new Error(
                    "No fue posible obtener los datos de la empresa mandante."
                );
            }
            
            // Obtener URL firmada del logo, si la empresa tiene uno.
            let logoUrl = null;
            
            if (empresa.logo_path) {
                logoUrl = await storageService.createSignedUrlLogo(
                    empresa.logo_path
                );
            }
            
            // Construir documento con el membrete correspondiente.
            const htmlComplementario =
                await construirDocumentoHtml(
                    documentoComplementario.contenidoHtml,
                    logoUrl,
                    empresa.nombre ?? "",
                    "COMPLEMENTO"
                );

            
            const response = await fetch(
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

            if (!response.ok) {
                throw new Error(
                    "No fue posible convertir el complemento a PDF."
                );
            }

            documentoBlob = await response.blob();
            extension = "pdf";

        } else {

            throw new Error(
                `El formato "${formato}" no está soportado para complementos.`
            );

        }

        // 4. Validar el documento generado.
        if (!documentoBlob || !documentoBlob.size) {
            throw new Error(
                "El documento generado está vacío."
            );
        }

        // 5. Preparar los datos de trazabilidad.
        const loteId = crypto.randomUUID();

        const datosEvento = {
            cliente_id: contrato.cliente_id,
            lote_id: loteId,
            contrato_id: contrato.id,
            plantilla_id: plantilla.id,
            empresa_id: contrato.empresa_id,
            worker_id: contrato.worker_id,
            tipo_documento: "COMPLEMENTO",
            nombre_documento: plantilla.nombre
        };

        // 6. Registrar la generación.
        try {

            await registrarEventoDocumentalSeguro(
                "registrarGeneracion",
                datosEvento
            );

        } catch (error) {

            console.error(
                "No fue posible registrar la generación del complemento:",
                error
            );

        }

        // 7. Descargar el documento.
        const urlTemporal = URL.createObjectURL(documentoBlob);

        const enlace = document.createElement("a");

        const nombreArchivo = String(
            plantilla.nombre || "complemento"
        )
            .trim()
            .replace(/[\\/:*?"<>|]/g, "-");

        enlace.href = urlTemporal;
        enlace.download = `${nombreArchivo}.${extension}`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(urlTemporal);
        }, 1000);

        // 8. Registrar la descarga.
        try {

            await registrarEventoDocumentalSeguro(
                "registrarDescarga",
                datosEvento
            );

        } catch (error) {

            console.error(
                "No fue posible registrar la descarga del complemento:",
                error
            );

        }

        mostrarConfirmacionExito({
            titulo: "Complemento generado exitosamente",
            mensaje: `El complemento "${plantilla.nombre}" fue generado correctamente.`,
            botonTexto: "Entendido"
        });

    } catch (error) {

        console.error(
            "Error al generar el complemento:",
            error
        );

        alert(
            "No fue posible generar el complemento. " +
            (error.message ?? "Revisa la consola para más detalles.")
        );

    }

}





async function abrirFormularioAnexo(contrato, plantilla) {

    const trabajadorNombre = contrato.worker
        ? [
            contrato.worker.nombres,
            contrato.worker.apellido_paterno,
            contrato.worker.apellido_materno
        ].filter(Boolean).join(" ")
        : "-";

    const tipoAnexo = String(
        plantilla.tipo_anexo ?? ""
    ).trim().toUpperCase();

    const camposModificables = [
        ...new Set(
            (
                Array.isArray(plantilla.campos_modificables)
                    ? plantilla.campos_modificables
                    : []
            ).map(campo =>
                campo === "jornada"
                    ? "jornada_id"
                    : campo
            )
        )
    ];

    const modalidades = {
        TRASLADO: ["obra_id"],
        CAMBIO_CARGO: ["cargo_id"],
        CAMBIO_SUELDO: ["sueldo"],
    
        RENOVACION: [
            "tipo_contrato_id",
            "fecha_termino",
            "causal_termino"
        ],
    
        CAMBIO_JORNADA: [
            "jornada_id",
            "distribucion_horaria"
        ]
    };
    

    const camposPermitidos = modalidades[tipoAnexo];

    if (!camposPermitidos) {
        alert("La modalidad de anexo no está reconocida.");
        return;
    }

    if (!camposModificables.length) {
        alert("Esta plantilla no tiene condiciones contractuales configuradas.");
        return;
    }

    const camposNoSoportados = camposModificables.filter(
        campo => !camposPermitidos.includes(campo)
    );

    if (camposNoSoportados.length) {
        alert(
            "La configuración de la plantilla no corresponde a su modalidad. " +
            "Campos no permitidos: " +
            camposNoSoportados.join(", ")
        );
        return;
    }

    const esTraslado = camposModificables.includes("obra_id");
    const esCambioCargo = camposModificables.includes("cargo_id");
    const esCambioSueldo = camposModificables.includes("sueldo");
    const esRenovacion = tipoAnexo === "RENOVACION";
    const esCambioJornada = camposModificables.includes("jornada_id");
    const esCambioDistribucion = camposModificables.includes(
        "distribucion_horaria"
    );


    
    // =====================================================
    // CATÁLOGO DE TIPOS DE CONTRATO PARA RENOVACIÓN
    // =====================================================
    
    let tiposContrato = [];
    let tiposContratoPorId = new Map();
    
    if (esRenovacion) {
    
        try {
    
            tiposContrato = await tiposContratoService.getAll();
    
            if (!tiposContrato.length) {
                alert(
                    "No hay tipos de contrato activos disponibles. " +
                    "No es posible continuar con la renovación."
                );
                return;
            }
    
            tiposContratoPorId = new Map(
                tiposContrato.map(tipo => [
                    String(tipo.id),
                    tipo
                ])
            );
    
        } catch (error) {
    
            console.error(
                "Error cargando tipos de contrato:",
                error
            );
    
            alert(
                "No fue posible cargar los tipos de contrato."
            );
    
            return;
        }
    }


    const escaparHtml = valor => String(valor ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

    const camposHtml = [];
    

    if (esTraslado) {
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoConstructora">Nueva constructora</label>
                <select
                    id="anexoConstructora"
                    class="cubika-input"
                    required
                >
                    <option value="">Cargando constructoras...</option>
                </select>
            </div>
    
            <div class="form-group">
                <label for="anexoObra">Nueva obra</label>
                <select
                    id="anexoObra"
                    class="cubika-input"
                    required
                    disabled
                >
                    <option value="">Primero selecciona una constructora</option>
                </select>
            </div>
        `);
    }

    if (esTraslado) {
    camposHtml.push(`
        <div
            class="form-group"
            style="grid-column: 1 / -1;"
        >

            <div
                style="
                    display:flex;
                    align-items:center;
                    gap:18px;
                    flex-wrap:wrap;
                "
            >

                <label
                    style="
                        display:flex;
                        align-items:center;
                        gap:9px;
                        cursor:pointer;
                        white-space:nowrap;
                        margin:0;
                    "
                >
                    <input
                        type="checkbox"
                        id="anexoIncluirTerminoObra"
                    >
                    Incluir Término de Obra
                </label>

                <div
                    id="anexoCausalTerminoObraContenedor"
                    style="
                        flex:1;
                        min-width:260px;
                        display:none;
                    "
                >
                    <input
                        type="text"
                        id="anexoCausalTerminoObra"
                        class="cubika-input"
                        placeholder="Ej.: Término de Grano Fino – Torre 5"
                        aria-label="Causal de término de asignación"
                    >
                </div>

            </div>

        </div>
    `);
}
    

    if (esCambioCargo) {
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoCargo">Nuevo cargo</label>
                <select id="anexoCargo" class="cubika-input" required>
                    <option value="">Cargando cargos...</option>
                </select>
            </div>
        `);
    }

    if (esCambioSueldo) {
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoSueldo">Nuevo sueldo</label>
                <input
                    type="number"
                    id="anexoSueldo"
                    class="cubika-input"
                    min="1"
                    step="1"
                    placeholder="Ingresa el nuevo sueldo"
                    required
                >
            </div>
        `);
    }

    

    
    if (esRenovacion) {
    
        const opcionesTiposContrato = tiposContrato
            .map(tipo => `
                <option value="${escaparHtml(tipo.id)}">
                    ${escaparHtml(tipo.nombre)}
                </option>
            `)
            .join("");
    
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoTipoContrato">
                    Nuevo tipo de contrato
                </label>
    
                <select
                    id="anexoTipoContrato"
                    class="cubika-input"
                    required
                >
                    <option value="">
                        Selecciona un tipo de contrato
                    </option>
    
                    ${opcionesTiposContrato}
                </select>
            </div>
    
            <div
                class="form-group"
                id="anexoFechaTerminoContenedor"
                style="display:none;"
            >
                <label for="anexoFechaTermino">
                    Nueva fecha de término
                </label>
            
                <input
                    type="date"
                    id="anexoFechaTermino"
                    class="cubika-input"
                    style="margin-top: 14px;"
                >
            
                <div
                    id="anexoSinFechaTermino"
                    class="cubika-input"
                    style="
                        display:none;
                        background:#f5f7f9;
                        color:#64748b;
                        cursor:default;
                        margin-top: 14px;
                        padding-top: 7px;
                    "
                >
                    Sin fecha de término
                </div>
            </div>
    
            <div
                class="form-group"
                id="anexoCondicionTerminoContenedor"
                style="display:none;"
            >
                <label for="anexoCausalTermino">
                    Nueva condición de término
                </label>
    
                <input
                    type="text"
                    id="anexoCausalTermino"
                    class="cubika-input"
                    style="margin-top: 14px;"
                    placeholder="Ingresa la condición de término"
                >
            </div>
        `);
    }


    

    if (esCambioJornada) {
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoJornada">Nueva jornada</label>
                <select id="anexoJornada" class="cubika-input" required>
                    <option value="">Cargando jornadas...</option>
                </select>
            </div>
        `);
    }

    if (esCambioDistribucion) {
        camposHtml.push(`
            <div class="form-group">
                <label for="anexoDistribucion">Nueva distribución horaria</label>
                <textarea
                    id="anexoDistribucion"
                    class="cubika-input"
                    rows="4"
                    placeholder="Ingresa la distribución horaria"
                    required
                ></textarea>
            </div>
        `);
    }

    const overlay = document.createElement("div");
    overlay.className = "cubika-modal-overlay";

    overlay.innerHTML = `
        <div class="cubika-modal contrato-anexo-modal">

            <div class="cubika-modal-header">
                <div>
                    <h2>Añadir anexo</h2>
                    <p>Completa los antecedentes necesarios para generar el documento.</p>
                </div>

                <button
                    type="button"
                    class="cubika-modal-close"
                    id="cerrarFormularioAnexo"
                    aria-label="Cerrar"
                >×</button>
            </div>

            <div class="cubika-modal-body">

                <div id="anexoFormularioContenido">

                    <div class="anexo-contexto">
                        <div>
                            <span>Contrato</span>
                            <strong>${escaparHtml(contrato.numero_contrato ?? "-")}</strong>
                        </div>

                        <div>
                            <span>Trabajador</span>
                            <strong>${escaparHtml(trabajadorNombre)}</strong>
                        </div>

                        <div>
                            <span>Plantilla</span>
                            <strong>${escaparHtml(plantilla.nombre)}</strong>
                        </div>
                    </div>

                    <div class="anexo-seccion">

                        <div class="anexo-seccion-header">
                            <h3>Datos del anexo</h3>
                        </div>

                        <div class="anexo-form-grid">

                            ${camposHtml.join("")}

                            <div class="form-group">
                                <label for="anexoFechaVigencia">Fecha de vigencia</label>
                                <input
                                    type="date"
                                    id="anexoFechaVigencia"
                                    class="cubika-input"
                                    required
                                >
                            </div>

                            <div class="form-group">
                                <label for="anexoObservaciones">Observaciones</label>
                                <input
                                    type="text"
                                    id="anexoObservaciones"
                                    class="cubika-input"
                                    placeholder="(Opcional)"
                                >
                            </div>

                        </div>
                    </div>

                </div>

                <div id="anexoVistaPrevia" hidden>

                    <div class="anexo-seccion-header">
                        <h3>Revisión del documento</h3>
                        <p>Revisa el contenido del anexo antes de confirmar su generación.</p>
                    </div>

                    <div class="anexo-pdf-contenedor">
                        <iframe
                            id="anexoPdfPreview"
                            title="Vista previa del anexo"
                            width="100%"
                            height="650"
                        ></iframe>
                    </div>

                </div>

            </div>

            <div class="cubika-modal-footer">

                <button
                    type="button"
                    class="btn-cubika-secondary"
                    id="volverSelectorAnexo"
                >
                    Atrás
                </button>

                <button
                    type="button"
                    class="btn-cubika-secondary"
                    id="volverFormularioAnexo"
                    hidden
                >
                    Volver a editar
                </button>

                <button
                    type="button"
                    class="btn-cubika-green"
                    id="continuarFormularioAnexo"
                >
                    Vista previa del anexo
                </button>

                <button
                    type="button"
                    class="btn-cubika-green"
                    id="confirmarGeneracionAnexo"
                    hidden
                >
                    Generar anexo
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(overlay);

    
    // =====================================================
    // CAMPOS DINÁMICOS DE RENOVACIÓN
    // =====================================================
    
    if (esRenovacion) {
    
        const selectTipoContrato = overlay.querySelector(
            "#anexoTipoContrato"
        );
    
        const contenedorFecha = overlay.querySelector(
            "#anexoFechaTerminoContenedor"
        );
    
        const campoFecha = overlay.querySelector(
            "#anexoFechaTermino"
        );

        const textoSinFecha = overlay.querySelector(
            "#anexoSinFechaTermino"
        );
    
        const contenedorCondicion = overlay.querySelector(
            "#anexoCondicionTerminoContenedor"
        );
    
        const campoCondicion = overlay.querySelector(
            "#anexoCausalTermino"
        );
    
        const actualizarCamposRenovacion = () => {
    
            const tipoSeleccionado = tiposContratoPorId.get(
                String(selectTipoContrato.value)
            );
    
            const requiereFecha = Boolean(
                tipoSeleccionado?.requiere_fecha_termino
            );
    
            const requiereCondicion = Boolean(
                tipoSeleccionado?.requiere_condicion_termino
            );
    
            // Fecha de término.
            const esIndefinido =
                tipoSeleccionado &&
                !requiereFecha &&
                !requiereCondicion;
            
            contenedorFecha.style.display =
                requiereFecha || esIndefinido
                    ? "block"
                    : "none";
            
            campoFecha.style.display =
                requiereFecha ? "block" : "none";
            
            campoFecha.required = requiereFecha;
            
            textoSinFecha.style.display =
                esIndefinido ? "block" : "none";
            
            if (!requiereFecha) {
                campoFecha.value = "";
            }
    
            // Condición de término.
            contenedorCondicion.style.display =
                requiereCondicion ? "block" : "none";
    
            campoCondicion.required = requiereCondicion;
    
            if (!requiereCondicion) {
                campoCondicion.value = "";
            }
        };
    
        selectTipoContrato.addEventListener(
            "change",
            actualizarCamposRenovacion
        );
    
        actualizarCamposRenovacion();
    }

    
    const botonGenerar = overlay.querySelector(
        "#continuarFormularioAnexo"
    );


    // Control opcional de término de asignación a obra.
    if (esTraslado) {
    
        const checkboxTerminoObra = overlay.querySelector(
            "#anexoIncluirTerminoObra"
        );
    
        const contenedorCausal = overlay.querySelector(
            "#anexoCausalTerminoObraContenedor"
        );
    
        const campoCausal = overlay.querySelector(
            "#anexoCausalTerminoObra"
        );
    
        checkboxTerminoObra.addEventListener("change", () => {
        
            contenedorCausal.style.display =
                checkboxTerminoObra.checked ? "block" : "none";
        
            if (!checkboxTerminoObra.checked) {
                campoCausal.value = "";
            }
        
        });
    
    }


    const botonConfirmar = overlay.querySelector(
        "#confirmarGeneracionAnexo"
    );

    const botonVolver = overlay.querySelector(
        "#volverFormularioAnexo"
    );

    const formularioContenido = overlay.querySelector(
        "#anexoFormularioContenido"
    );

    const vistaPrevia = overlay.querySelector(
        "#anexoVistaPrevia"
    );

    const visorPdf = overlay.querySelector(
        "#anexoPdfPreview"
    );

    let anexoPendiente = null;
    let pdfPreviewUrl = null;

    const cerrar = () => {

        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
            pdfPreviewUrl = null;
        }

        overlay.remove();
    };

    overlay.querySelector("#cerrarFormularioAnexo")
        ?.addEventListener("click", cerrar);

    overlay.querySelector("#volverSelectorAnexo")
        ?.addEventListener("click", () => {

            cerrar();

            abrirSelectorPlantillaAnexo(
                contrato.id,
                tipoAnexo,
                plantilla.id
            );

        });


    // =====================================================
    // CARGAR OPCIONES DE LOS CAMPOS
    // =====================================================

    
if (esTraslado) {

    const selectConstructora = overlay.querySelector(
        "#anexoConstructora"
    );

    const selectObra = overlay.querySelector(
        "#anexoObra"
    );

    let obrasActivas = [];

    // Cargar constructoras activas.
    try {

        const constructoras = await constructorasService.getAll();

        const constructorasActivas = (constructoras ?? []).filter(
            constructora =>
                String(constructora.estado ?? "")
                    .trim()
                    .toLowerCase() === "activo"
        );

        selectConstructora.innerHTML =
            '<option value="">Selecciona una constructora</option>';

        constructorasActivas.forEach(constructora => {

            const option = document.createElement("option");

            option.value = constructora.id;
            option.textContent = constructora.nombre;

            selectConstructora.appendChild(option);

        });

        if (!constructorasActivas.length) {

            selectConstructora.innerHTML =
                '<option value="">No hay constructoras activas disponibles</option>';

        }

    } catch (error) {

        console.error("Error al cargar constructoras:", error);

        selectConstructora.innerHTML =
            '<option value="">Error al cargar las constructoras</option>';

    }


    // Cargar las obras correspondientes a una constructora.
    const cargarObrasPorConstructora = constructoraId => {

        selectObra.innerHTML = "";

        selectObra.disabled = true;

        if (!constructoraId) {

            selectObra.innerHTML =
                '<option value="">Primero selecciona una constructora</option>';

            return;

        }

        const obrasFiltradas = obrasActivas.filter(obra =>
            String(obra.constructora_id) === String(constructoraId)
        );

        if (!obrasFiltradas.length) {

            selectObra.innerHTML =
                '<option value="">No hay obras activas para esta constructora</option>';

            return;

        }

        selectObra.innerHTML =
            '<option value="">Selecciona una obra</option>';

        obrasFiltradas.forEach(obra => {

            const option = document.createElement("option");

            option.value = obra.id;

            option.textContent = [
                obra.nombre,
                obra.comuna?.nombre
            ].filter(Boolean).join(" — ");

            selectObra.appendChild(option);

        });

        selectObra.disabled = false;

    };


    // Cargar catálogo de obras.
    try {

        const obras = await obrasService.getAll();

        obrasActivas = (obras ?? []).filter(obra =>
            String(obra.estado ?? "")
                .trim()
                .toLowerCase() === "activa"
        );

        // Inicialmente no se puede seleccionar una obra.
        selectObra.innerHTML =
            '<option value="">Primero selecciona una constructora</option>';

        selectObra.disabled = true;

    } catch (error) {

        console.error("Error al cargar obras:", error);

        selectObra.innerHTML =
            '<option value="">Error al cargar las obras</option>';

        selectObra.disabled = true;

    }


    // Al cambiar de constructora, actualizar las obras.
    selectConstructora.addEventListener("change", () => {

        cargarObrasPorConstructora(selectConstructora.value);

    });

}


    if (esCambioCargo) {

        const selectCargo = overlay.querySelector("#anexoCargo");

        try {

            const cargos = await cargosService.getAll();

            const cargosActivos = (cargos ?? []).filter(cargo =>
                String(cargo.estado ?? "").trim().toLowerCase() === "activo"
            );

            selectCargo.innerHTML =
                '<option value="">Selecciona un cargo</option>';

            cargosActivos.forEach(cargo => {

                const option = document.createElement("option");

                option.value = cargo.id;
                option.textContent = cargo.nombre;

                selectCargo.appendChild(option);

            });

            if (!cargosActivos.length) {
                selectCargo.innerHTML =
                    '<option value="">No hay cargos activos disponibles</option>';
            }

        } catch (error) {

            console.error("Error al cargar cargos:", error);

            selectCargo.innerHTML =
                '<option value="">Error al cargar los cargos</option>';

        }
    }


    if (esCambioJornada) {

        const selectJornada = overlay.querySelector("#anexoJornada");

        try {

            const jornadas = await globalService.getTiposJornada();

            selectJornada.innerHTML =
                '<option value="">Selecciona una jornada</option>';

            (jornadas ?? []).forEach(jornada => {

                const option = document.createElement("option");

                option.value = jornada.id;
                option.textContent = jornada.nombre;

                selectJornada.appendChild(option);

            });

            if (!jornadas?.length) {
                selectJornada.innerHTML =
                    '<option value="">No hay jornadas disponibles</option>';
            }

        } catch (error) {

            console.error("Error al cargar jornadas:", error);

            selectJornada.innerHTML =
                '<option value="">Error al cargar las jornadas</option>';

        }
    }


    // =====================================================
    // VISTA PREVIA
    // =====================================================

    botonGenerar.addEventListener("click", async () => {

        const fechaVigencia = overlay.querySelector(
            "#anexoFechaVigencia"
        )?.value;

        const observaciones = overlay.querySelector(
            "#anexoObservaciones"
        )?.value.trim() ?? "";

        const incluirTerminoObra = esTraslado
            ? overlay.querySelector("#anexoIncluirTerminoObra")?.checked ?? false
            : false;
        
        const causalTerminoAsignacion = incluirTerminoObra
            ? overlay.querySelector("#anexoCausalTerminoObra")?.value.trim() ?? ""
            : "";

        const obraId = esTraslado
            ? overlay.querySelector("#anexoObra")?.value
            : null;

        const cargoId = esCambioCargo
            ? overlay.querySelector("#anexoCargo")?.value
            : null;

        const sueldoNuevo = esCambioSueldo
            ? Number(overlay.querySelector("#anexoSueldo")?.value)
            : null;

        
        const tipoContratoNuevoId = esRenovacion
            ? overlay.querySelector("#anexoTipoContrato")?.value
            : null;
        
        const tipoContratoNuevo = esRenovacion
            ? tiposContratoPorId.get(String(tipoContratoNuevoId))
            : null;
        
        const fechaTerminoNueva = esRenovacion &&
            tipoContratoNuevo?.requiere_fecha_termino
                ? overlay.querySelector("#anexoFechaTermino")?.value || null
                : null;
        
        const causalTerminoNueva = esRenovacion &&
            tipoContratoNuevo?.requiere_condicion_termino
                ? overlay.querySelector("#anexoCausalTermino")?.value.trim() || null
                : null;


        const jornadaId = esCambioJornada
            ? overlay.querySelector("#anexoJornada")?.value
            : null;

        const distribucionNueva = esCambioDistribucion
            ? overlay.querySelector("#anexoDistribucion")?.value.trim()
            : null;


        if (!fechaVigencia) {
            alert("Debes indicar la fecha de vigencia del anexo.");
            return;
        }

        if (esTraslado && !obraId) {
            alert("Debes seleccionar la nueva obra.");
            return;
        }

        if (incluirTerminoObra && !causalTerminoAsignacion) {
            alert("Debes ingresar la causal de término de asignación.");
            return;
        }

        if (esCambioCargo && !cargoId) {
            alert("Debes seleccionar el nuevo cargo.");
            return;
        }

        if (
            esCambioSueldo &&
            (!Number.isFinite(sueldoNuevo) || sueldoNuevo <= 0)
        ) {
            alert("Debes ingresar un sueldo nuevo válido.");
            return;
        }

        
        if (esRenovacion) {
        
            if (!tipoContratoNuevoId || !tipoContratoNuevo) {
                alert("Debes seleccionar el nuevo tipo de contrato.");
                return;
            }
        
            if (
                tipoContratoNuevo.requiere_fecha_termino &&
                !fechaTerminoNueva
            ) {
                alert("Debes indicar la nueva fecha de término.");
                return;
            }
        
            if (
                tipoContratoNuevo.requiere_condicion_termino &&
                !causalTerminoNueva
            ) {
                alert("Debes indicar la nueva condición de término.");
                return;
            }

            if (
                fechaTerminoNueva &&
                fechaTerminoNueva <= fechaVigencia
            ) {
                alert(
                    "La nueva fecha de término debe ser posterior " +
                    "a la fecha de vigencia del anexo."
                );
                return;
            }
            
        }


        if (esCambioJornada && !jornadaId) {
            alert("Debes seleccionar la nueva jornada.");
            return;
        }

        if (esCambioDistribucion && !distribucionNueva) {
            alert("Debes ingresar la nueva distribución horaria.");
            return;
        }

        botonGenerar.disabled = true;
        botonGenerar.textContent = "Preparando documento...";

        try {

            // -------------------------------------------------
            // 1. Recuperar historial contractual
            // -------------------------------------------------

            const anexosExistentes =
                await contratosGeneradosService.getAnexosByContrato(
                    contrato.id
                );

            const evolucionAnterior =
                evolucionContractualService.calcularCondicionesAnteriores(
                    contrato,
                    anexosExistentes ?? [],
                    fechaVigencia
                );

            const condicionesAnteriores =
                evolucionAnterior.condiciones_actuales;


            // -------------------------------------------------
            // 2. Validar conflictos de fecha
            // -------------------------------------------------

            const camposQueCambian = esRenovacion
                ? [
                    ...(String(condicionesAnteriores.tipo_contrato_id) !==
                        String(tipoContratoNuevoId)
                            ? ["tipo_contrato_id"]
                            : []),
            
                    ...((condicionesAnteriores.fecha_termino ?? null) !==
                        (fechaTerminoNueva ?? null)
                            ? ["fecha_termino"]
                            : []),
            
                    ...((condicionesAnteriores.causal_termino?.trim() || null) !==
                        (causalTerminoNueva ?? null)
                            ? ["causal_termino"]
                            : [])
                ]
                : camposModificables;
                        

            const existeConflicto = (anexosExistentes ?? []).some(anexo => {

                const evolucion =
                    anexo.variables?._evolucion_contractual;

                if (evolucion?.fecha_vigencia !== fechaVigencia) {
                    return false;
                }

                const modificacionesExistentes =
                    evolucion.modificaciones ?? {};

                return camposQueCambian.some(campo =>
                    Object.prototype.hasOwnProperty.call(
                        modificacionesExistentes,
                        campo
                    )
                );

            });

            if (existeConflicto) {
                throw new Error(
                    "Ya existe una modificación de alguna de estas condiciones con la misma fecha de vigencia. Revisa el historial contractual."
                );
            }


            // -------------------------------------------------
            // 3. Construir modificaciones contractuales
            // -------------------------------------------------

            const modificaciones = {};

            if (esTraslado) {

                if (
                    !condicionesAnteriores.obra_id ||
                    String(condicionesAnteriores.obra_id) === String(obraId)
                ) {
                    throw new Error(
                        "La obra seleccionada ya corresponde a la obra vigente del contrato."
                    );
                }

                modificaciones.obra_id = {
                    anterior: condicionesAnteriores.obra_id,
                    nuevo: obraId
                };
            }

            if (esCambioCargo) {

                if (
                    !condicionesAnteriores.cargo_id ||
                    String(condicionesAnteriores.cargo_id) === String(cargoId)
                ) {
                    throw new Error(
                        "El cargo seleccionado ya corresponde al cargo vigente del contrato."
                    );
                }

                modificaciones.cargo_id = {
                    anterior: condicionesAnteriores.cargo_id,
                    nuevo: cargoId
                };
            }

            if (esCambioSueldo) {

                const sueldoAnterior = Number(
                    condicionesAnteriores.sueldo
                );

                if (
                    !Number.isFinite(sueldoAnterior) ||
                    sueldoAnterior <= 0
                ) {
                    throw new Error(
                        "El contrato no tiene un sueldo anterior válido."
                    );
                }

                if (sueldoAnterior === sueldoNuevo) {
                    throw new Error(
                        "El nuevo sueldo debe ser diferente del sueldo vigente."
                    );
                }

                modificaciones.sueldo = {
                    anterior: sueldoAnterior,
                    nuevo: sueldoNuevo
                };
            }


            
            if (esRenovacion) {

                // ---------------------------------------------
                // Tipo de contrato
                // ---------------------------------------------
            
                const tipoContratoAnteriorId =
                    condicionesAnteriores.tipo_contrato_id ?? null;
            
                if (!tipoContratoAnteriorId) {
                    throw new Error(
                        "No fue posible identificar el tipo de contrato vigente."
                    );
                }
            
                // Registrar únicamente si cambia el tipo contractual.
                if (
                    String(tipoContratoAnteriorId) !==
                    String(tipoContratoNuevoId)
                ) {
                    modificaciones.tipo_contrato_id = {
                        anterior: tipoContratoAnteriorId,
                        nuevo: tipoContratoNuevoId
                    };
                }
            
            
                // ---------------------------------------------
                // Fecha de término
                // ---------------------------------------------
            
                const fechaTerminoAnterior =
                    condicionesAnteriores.fecha_termino ?? null;
            
                if (fechaTerminoAnterior !== (fechaTerminoNueva ?? null)) {
            
                    modificaciones.fecha_termino = {
                        anterior: fechaTerminoAnterior,
                        nuevo: fechaTerminoNueva ?? null
                    };
            
                }
            
            
                // ---------------------------------------------
                // Condición de término
                // ---------------------------------------------
            
                const causalTerminoAnterior =
                    condicionesAnteriores.causal_termino?.trim() || null;
            
                const causalTerminoNuevaNormalizada =
                    causalTerminoNueva?.trim() || null;
            
                if (
                    causalTerminoAnterior !==
                    causalTerminoNuevaNormalizada
                ) {
            
                    modificaciones.causal_termino = {
                        anterior: causalTerminoAnterior,
                        nuevo: causalTerminoNuevaNormalizada
                    };
            
                }
            
            
                // ---------------------------------------------
                // Validar que exista alguna modificación real
                // ---------------------------------------------
            
                if (Object.keys(modificaciones).length === 0) {
                    throw new Error(
                        "No existen cambios en las condiciones contractuales para generar esta renovación."
                    );
                }
            
            }

            

            if (esCambioJornada) {

                if (
                    !condicionesAnteriores.jornada_id ||
                    String(condicionesAnteriores.jornada_id) === String(jornadaId)
                ) {
                    throw new Error(
                        "La jornada seleccionada ya corresponde a la jornada vigente."
                    );
                }

                modificaciones.jornada_id = {
                    anterior: condicionesAnteriores.jornada_id,
                    nuevo: jornadaId
                };
            }

            if (esCambioDistribucion) {

                const distribucionAnterior =
                    condicionesAnteriores.distribucion_horaria ?? "";

                if (distribucionAnterior === distribucionNueva) {
                    throw new Error(
                        "La nueva distribución horaria debe ser diferente de la vigente."
                    );
                }

                modificaciones.distribucion_horaria = {
                    anterior: distribucionAnterior,
                    nuevo: distribucionNueva
                };
            }


            // -------------------------------------------------
            // 3.1 Validar coherencia del historial completo
            // -------------------------------------------------
            
            const anexoPropuesto = {
                id: crypto.randomUUID(),
                contrato_madre_id: contrato.id,
                tipo_documento: "ANEXO",
                variables: {
                    _evolucion_contractual: {
                        tipo_anexo: tipoAnexo,
                        fecha_vigencia: fechaVigencia,
                        modificaciones
                    }
                }
            };
            
            evolucionContractualService.calcularCondicionesVigentes(
                contrato,
                [
                    ...(anexosExistentes ?? []),
                    anexoPropuesto
                ],
                
                "9999-12-31"
            );


            // -------------------------------------------------
            // 4. Recuperar entidades contractuales
            // -------------------------------------------------

            const obraOriginal = contrato.obra_id
                ? await obrasService.getById(contrato.obra_id)
                : null;

            const cargoOriginal = contrato.cargo_id
                ? await cargosService.getById(contrato.cargo_id)
                : null;

            const obraAnterior = condicionesAnteriores.obra_id
                ? await obrasService.getById(condicionesAnteriores.obra_id)
                : null;

            const cargoAnterior = condicionesAnteriores.cargo_id
                ? await cargosService.getById(condicionesAnteriores.cargo_id)
                : null;

            const obraNuevaId = esTraslado
                ? obraId
                : condicionesAnteriores.obra_id;

            const cargoNuevoId = esCambioCargo
                ? cargoId
                : condicionesAnteriores.cargo_id;

            const obraNueva = obraNuevaId
                ? await obrasService.getById(obraNuevaId)
                : null;

            const cargoNuevo = cargoNuevoId
                ? await cargosService.getById(cargoNuevoId)
                : null;


            // -------------------------------------------------
            // Recuperar constructoras de los tres contextos
            // -------------------------------------------------
            
            const constructoraIds = [
                obraOriginal?.constructora_id,
                obraAnterior?.constructora_id,
                obraNueva?.constructora_id
            ].filter(Boolean);
            
            const constructoraIdsUnicos = [
                ...new Set(constructoraIds.map(id => String(id)))
            ];
            
            const constructorasRecuperadas = await Promise.all(
                constructoraIdsUnicos.map(id =>
                    constructorasService.getById(id)
                )
            );
            
            const constructorasPorId = new Map(
                constructorasRecuperadas
                    .filter(Boolean)
                    .map(constructora => [
                        String(constructora.id),
                        constructora
                    ])
            );
            
            const obtenerConstructoraDeObra = obra =>
                obra?.constructora_id
                    ? constructorasPorId.get(
                        String(obra.constructora_id)
                    ) ?? null
                    : null;
            
            const constructoraOriginal =
                obtenerConstructoraDeObra(obraOriginal);
            
            const constructoraAnterior =
                obtenerConstructoraDeObra(obraAnterior);
            
            const constructoraNueva =
                obtenerConstructoraDeObra(obraNueva);

            

            const jornadaOriginal = contrato.jornada_id
                ? await globalService.getTipoJornadaById(contrato.jornada_id)
                : null;

            const jornadaAnterior = condicionesAnteriores.jornada_id
                ? await globalService.getTipoJornadaById(
                    condicionesAnteriores.jornada_id
                )
                : null;

            const jornadaNuevaId = esCambioJornada
                ? jornadaId
                : condicionesAnteriores.jornada_id;

            const jornadaNueva = jornadaNuevaId
                ? await globalService.getTipoJornadaById(jornadaNuevaId)
                : null;

            
            // -------------------------------------------------
            // Recuperar tipos de contrato de los tres contextos
            // -------------------------------------------------
            
            const obtenerTipoContrato = async id => {
            
                if (!id) return null;
            
                // Primero consulta el catálogo que ya cargamos.
                const tipoEnCatalogo = tiposContratoPorId.get(
                    String(id)
                );
            
                if (tipoEnCatalogo) {
                    return tipoEnCatalogo;
                }
            
                // Si el tipo histórico ya no está activo,
                // recuperarlo directamente por ID.
                return await tiposContratoService.getById(id);
            };
            
            const [
                tipoContratoOriginal,
                tipoContratoAnterior
            ] = await Promise.all([
            
                obtenerTipoContrato(contrato.tipo_contrato_id),
            
                obtenerTipoContrato(
                    condicionesAnteriores.tipo_contrato_id
                )
            
            ]);
            
            const tipoContratoNuevo = tiposContratoPorId.get(
                String(tipoContratoNuevoId)
            ) ?? null;
            
            if (
                esRenovacion &&
                (!tipoContratoOriginal || !tipoContratoAnterior || !tipoContratoNuevo)
            ) {
                throw new Error(
                    "No fue posible recuperar los tipos de contrato necesarios para construir el documento."
                );
            }



            // -------------------------------------------------
            // 5. Validar entidades recuperadas
            // -------------------------------------------------

            if (!obraNueva && obraNuevaId) {
                throw new Error(
                    "No fue posible recuperar la obra correspondiente al anexo."
                );
            }

            if (!cargoNuevo && cargoNuevoId) {
                throw new Error(
                    "No fue posible recuperar el cargo correspondiente al anexo."
                );
            }

            if (esCambioJornada && !jornadaNueva) {
                throw new Error(
                    "No fue posible recuperar la jornada seleccionada."
                );
            }


            // -------------------------------------------------
            // 6. Recuperar datos generales
            // -------------------------------------------------

            const [
                empresa,
                trabajador,
                plantillaCompleta
            ] = await Promise.all([

                empresasService.getById(contrato.empresa_id),

                workersService.getByIdForDocument(
                    contrato.worker_id
                ),

                plantillasDocumentoService.getById(
                    plantilla.id
                )

            ]);

            

            if (!empresa || !trabajador || !plantillaCompleta) {
                throw new Error(
                    "No fue posible recuperar todos los antecedentes necesarios para generar el anexo."
                );
            }

            const constructora = constructoraNueva;


            // -------------------------------------------------
            // 7. Construir estado contractual nuevo
            // -------------------------------------------------

            const sueldoVigente = esCambioSueldo
                ? sueldoNuevo
                : condicionesAnteriores.sueldo;

            const fechaTerminoVigente = esRenovacion
                ? fechaTerminoNueva
                : condicionesAnteriores.fecha_termino;

            const tipoContratoVigenteId = esRenovacion
                ? tipoContratoNuevoId
                : condicionesAnteriores.tipo_contrato_id;
            
            const tipoContratoVigente = esRenovacion
                ? tipoContratoNuevo
                : tipoContratoAnterior;
            
            const causalTerminoVigente = esRenovacion
                ? causalTerminoNueva
                : condicionesAnteriores.causal_termino;
                        

            const jornadaVigente = esCambioJornada
                ? jornadaNueva
                : jornadaAnterior;

            const distribucionVigente = esCambioDistribucion
                ? distribucionNueva
                : condicionesAnteriores.distribucion_horaria;

            const contratoParaDocumento = {

                ...contrato,

                obra_id: obraNuevaId,
                cargo_id: cargoNuevoId,

                sueldo: sueldoVigente,

                jornada_id: jornadaNuevaId,

                jornada: jornadaVigente?.nombre ?? "",

                distribucion_horaria: distribucionVigente ?? "",

                fecha_termino: fechaTerminoVigente,

                tipo_contrato_id: tipoContratoVigenteId,

                tipo_contrato: tipoContratoVigente?.nombre ?? "",
                
                causal_termino: causalTerminoVigente ?? null,

                observaciones,

                tipoDocumento: "ANEXO"

            };


            // -------------------------------------------------
            // 8. Contextos original, anterior y nuevo
            // -------------------------------------------------

            const contextoContractual = {

                original: {

                    obra: {
                        id: contrato.obra_id,
                        nombre: obraOriginal?.nombre ?? ""
                    },

                    constructora: {
                        id: constructoraOriginal?.id ?? null,
                        nombre: constructoraOriginal?.nombre ?? ""
                    },

                    cargo: {
                        id: contrato.cargo_id,
                        nombre: cargoOriginal?.nombre ?? ""
                    },

                    contrato: {
                        sueldo: contrato.sueldo,
                        jornada: jornadaOriginal?.nombre ?? "",

                        tipo_contrato_id: contrato.tipo_contrato_id ?? null,
                        tipo_contrato: tipoContratoOriginal?.nombre ?? "",
                        causal_termino: contrato.causal_termino ?? null,
                        
                        distribucion_horaria:
                            contrato.distribucion_horaria ?? "",
                        fecha_termino:
                            contrato.fecha_termino ?? null
                    }

                },

                anterior: {

                    obra: {
                        id: condicionesAnteriores.obra_id,
                        nombre: obraAnterior?.nombre ?? ""
                    },

                    constructora: {
                        id: constructoraAnterior?.id ?? null,
                        nombre: constructoraAnterior?.nombre ?? ""
                    },

                    cargo: {
                        id: condicionesAnteriores.cargo_id,
                        nombre: cargoAnterior?.nombre ?? ""
                    },

                    contrato: {
                        sueldo: condicionesAnteriores.sueldo,

                        tipo_contrato_id:
                            condicionesAnteriores.tipo_contrato_id ?? null,
                        
                        tipo_contrato: tipoContratoAnterior?.nombre ?? "",
                        
                        causal_termino:
                            condicionesAnteriores.causal_termino ?? null,
                        
                        jornada: jornadaAnterior?.nombre ?? "",
                        distribucion_horaria:
                            condicionesAnteriores.distribucion_horaria ?? "",
                        fecha_termino:
                            condicionesAnteriores.fecha_termino ?? null
                    }

                },

                nuevo: {

                    obra: {
                        id: obraNuevaId,
                        nombre: obraNueva?.nombre ?? ""
                    },

                    constructora: {
                        id: constructoraNueva?.id ?? null,
                        nombre: constructoraNueva?.nombre ?? ""
                    },

                    cargo: {
                        id: cargoNuevoId,
                        nombre: cargoNuevo?.nombre ?? ""
                    },

                    contrato: {
                        sueldo: sueldoVigente,

                        tipo_contrato_id: tipoContratoVigenteId ?? null,
                        
                        tipo_contrato: tipoContratoVigente?.nombre ?? "",

                        requiere_fecha_termino:
                            Boolean(tipoContratoVigente?.requiere_fecha_termino),
                        
                        requiere_condicion_termino:
                            Boolean(tipoContratoVigente?.requiere_condicion_termino),
                        
                        causal_termino: causalTerminoVigente ?? null,

                        
                        jornada: jornadaVigente?.nombre ?? "",
                        distribucion_horaria:
                            distribucionVigente ?? "",
                        fecha_termino:
                            fechaTerminoVigente ?? null
                    }

                }

            };


            // -------------------------------------------------
            // 9. Construir variables documentales
            // -------------------------------------------------

            const datosDocumento = {

                empresa,

                constructora,

                trabajador,

                obra: obraNueva,

                cargo: cargoNuevo,

                contrato: contratoParaDocumento,

                fechaVigencia,

                tipoDocumento: "ANEXO",

                contextoContractual

            };

            const variables = construirVariables(datosDocumento);
            

            // Causal opcional de término de asignación a obra.
            // Es información exclusiva del anexo de traslado.
            variables.CAUSAL_TERMINO_ASIGNACION =
                incluirTerminoObra
                    ? causalTerminoAsignacion
                    : "";
            

            variables.NUMERO_CONTRATO =
                contrato.numero_contrato ?? "";

            variables._evolucion_contractual = {

                tipo_anexo: tipoAnexo,
            
                fecha_vigencia: fechaVigencia,
            
                modificaciones,
            
                incluir_termino_obra: incluirTerminoObra,
            
                causal_termino_asignacion: causalTerminoAsignacion
            
            };


            // -------------------------------------------------
            // 10. Reemplazar variables de plantilla
            // -------------------------------------------------

            const contenidoConFirmas = procesarVariablesFirma(
                plantillaCompleta.contenido
            );
            
            
            let contenidoHtml = reemplazarVariables(
                contenidoConFirmas,
                variables
            );
            
            contenidoHtml = await insertarFirmaRepresentante(
                contenidoHtml,
                empresa
            );
            
    
                        
            if (!contenidoHtml?.trim()) {
                throw new Error(
                    "La plantilla no generó contenido. Revisa su campo contenido."
                );
            }


            // -------------------------------------------------
            // 11. Preparar PDF de vista previa
            // -------------------------------------------------

            const logoUrl = empresa.logo_path
                ? await storageService.createSignedUrlLogo(
                    empresa.logo_path
                )
                : null;

            const documentoPdfHtml = await construirDocumentoHtml(
                contenidoHtml,
                logoUrl,
                empresa?.nombre ?? "",
                "ANEXO"
            );

            const response = await fetch(
                "https://api.cubika.cl/api/pdf",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        html: documentoPdfHtml
                    })
                }
            );

            if (!response.ok) {

                const detalle = await response.text();

                throw new Error(
                    `Error generando PDF (${response.status}): ${detalle}`
                );

            }

            const pdfBlob = await response.blob();

            if (!pdfBlob.size) {
                throw new Error("La API devolvió un PDF vacío.");
            }


            // -------------------------------------------------
            // 12. Conservar documento pendiente
            // -------------------------------------------------

            anexoPendiente = {

                observaciones,

                contenidoHtml,

                variables,

                pdfBlob

            };

            if (pdfPreviewUrl) {
                URL.revokeObjectURL(pdfPreviewUrl);
            }

            pdfPreviewUrl = URL.createObjectURL(pdfBlob);

            visorPdf.src = pdfPreviewUrl;

            formularioContenido.hidden = true;
            vistaPrevia.hidden = false;

            botonGenerar.hidden = true;
            botonVolver.hidden = false;
            botonConfirmar.hidden = false;

            overlay.querySelector(
                ".cubika-modal-header p"
            ).textContent =
                "Revisa el documento antes de confirmar su generación.";

        } catch (error) {

            console.error(
                "Error al preparar la vista previa del anexo:",
                error
            );

            alert(
                "No fue posible preparar el documento. " +
                (error.message ?? "Revisa la consola para más detalles.")
            );

            botonGenerar.disabled = false;
            botonGenerar.textContent = "Vista previa del anexo";

        }

    });


    // =====================================================
    // VOLVER A EDITAR
    // =====================================================

    botonVolver.addEventListener("click", () => {

        vistaPrevia.hidden = true;
        formularioContenido.hidden = false;

        botonVolver.hidden = true;
        botonConfirmar.hidden = true;

        botonGenerar.hidden = false;
        botonGenerar.disabled = false;
        botonGenerar.textContent = "Actualizar vista previa";

        overlay.querySelector(
            ".cubika-modal-header p"
        ).textContent =
            "Completa los antecedentes necesarios para generar el documento.";

    });


    // =====================================================
    // CONFIRMAR GENERACIÓN
    // =====================================================

    botonConfirmar.addEventListener("click", async () => {

        if (!anexoPendiente) {
            alert("No existe un documento preparado para generar.");
            return;
        }

        botonConfirmar.disabled = true;
        botonConfirmar.textContent = "Guardando anexo...";

        try {

            const {
                observaciones,
                contenidoHtml,
                variables,
                pdfBlob
            } = anexoPendiente;


            // 1. Obtener número y estado definitivo.

            const [
                numeroAnexo,
                estadoGenerado
            ] = await Promise.all([

                documentNumberService.generarNumeroDocumento(
                    contrato.cliente_id,
                    "ANX"
                ),

                estadosContratoService.getByCodigo("GENERADO")

            ]);

            if (!estadoGenerado?.id) {
                throw new Error(
                    "No se encontró el estado GENERADO en estados_contratos."
                );
            }


            // 2. Registrar el anexo conservando
            //    los datos originales del contrato madre.

            const registroAnexo = {

                cliente_id: contrato.cliente_id,

                worker_id: contrato.worker_id,

                empresa_id: contrato.empresa_id,

                obra_id: contrato.obra_id,

                cargo_id: contrato.cargo_id,

                plantilla_id: plantilla.id,

                numero_contrato: numeroAnexo,

                fecha_inicio: contrato.fecha_inicio,

                fecha_termino: contrato.fecha_termino,

                sueldo: contrato.sueldo,

                jornada_id: contrato.jornada_id,

                distribucion_horaria:
                    contrato.distribucion_horaria,

                causal_termino: contrato.causal_termino,

                observaciones,

                contenido_html: contenidoHtml,

                variables,

                estado_id: estadoGenerado.id,

                tipo_documento: "ANEXO",

                contrato_madre_id: contrato.id

            };


            // 3. Crear registro en Supabase.

            const anexoCreado =
                await contratosGeneradosService.create(
                    registroAnexo
                );

            if (!anexoCreado?.id) {
                throw new Error(
                    "El anexo se guardó, pero no se obtuvo su ID."
                );
            }


            // 4. Subir exactamente el PDF revisado.

            const upload = await storageService.uploadContrato({

                empresaId: anexoCreado.empresa_id,

                workerId: anexoCreado.worker_id,

                contratoId: anexoCreado.id,

                pdfBlob,

                nombreArchivo: "anexo.pdf"

            });

            await contratosGeneradosService.actualizarPdf(
                anexoCreado.id,
                upload.path
            );


            // 5. Registrar evento documental.

            try {

                await documentosGeneradosEventosService.registrarGeneracion({

                    cliente_id: contrato.cliente_id,

                    lote_id: crypto.randomUUID(),

                    contrato_id: contrato.id,

                    plantilla_id: plantilla.id,

                    empresa_id: contrato.empresa_id,

                    worker_id: contrato.worker_id,

                    tipo_documento: "ANEXO",

                    nombre_documento:
                        `Anexo ${numeroAnexo} - ${plantilla.nombre}`

                });

            } catch (error) {

                console.error(
                    "No fue posible registrar el evento documental:",
                    error
                );

            }


            // 6. Descargar PDF aprobado.

            const downloadUrl = URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");

            link.href = downloadUrl;

            link.download = `anexo-${numeroAnexo}.pdf`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(downloadUrl);
            }, 1000);


            // 7. Cerrar y actualizar.

            cerrar();

            mostrarConfirmacionAnexo(numeroAnexo);

            await cargarContratosGenerados(true);

        } catch (error) {

            console.error(
                "Error al generar el anexo:",
                error
            );

            alert(
                "No fue posible completar la generación del anexo. " +
                (error.message ?? "Revisa la consola para más detalles.")
            );

            botonConfirmar.disabled = false;
            botonConfirmar.textContent = "Generar anexo";

        }

    });

}




function mostrarConfirmacionAnexo(numeroAnexo) {

    mostrarConfirmacionExito({
        titulo: "Anexo generado exitosamente",
        mensaje: "El documento ha sido generado y añadido correctamente a la relación contractual.",
        detalleEtiqueta: "Número de anexo",
        detalleValor: numeroAnexo,
        botonTexto: "Entendido"
    });

}



function cargarOpcionesFiltros(contratos) {

    const filtros = {
        mandante: "filtroMandante",
        constructora: "filtroConstructora",
        obra: "filtroObra",
        cargo: "filtroCargo",
        tipoContrato: "filtroTipoContrato",
        estado: "filtroEstado"
    };


    /*
     * Primero eliminamos selecciones que ya no son válidas.
     */

    Object.entries(filtros).forEach(
        ([nombreFiltro, idSelect]) => {

            const select =
                document.getElementById(idSelect);

            if (!select)
                return;


            const valorActual =
                select.value;

            if (!valorActual)
                return;


            const contratosCompatibles =
                filtrarContratos(
                    contratos,
                    nombreFiltro
                );


            const valoresDisponibles =
                obtenerValoresDisponibles(
                    contratosCompatibles,
                    nombreFiltro
                );


            if (
                !valoresDisponibles.has(
                    String(valorActual)
                )
            ) {

                select.value = "";

            }

        }
    );


    /*
     * Reconstruimos las opciones de cada filtro
     * según los demás filtros activos.
     */

    Object.entries(filtros).forEach(
        ([nombreFiltro, idSelect]) => {

            const select =
                document.getElementById(idSelect);

            if (!select)
                return;


            const valorActual =
                select.value;


            const contratosCompatibles =
                filtrarContratos(
                    contratos,
                    nombreFiltro
                );


            const valoresDisponibles =
                obtenerValoresDisponibles(
                    contratosCompatibles,
                    nombreFiltro
                );


            /* =========================
               MANDANTE
               ========================= */

            if (nombreFiltro === "mandante") {

                const mandantes =
                    [...new Map(
                        contratosCompatibles
                            .filter(
                                c =>
                                    c.empresa
                            )
                            .map(
                                c => [
                                    c.empresa.id,
                                    c.empresa
                                ]
                            )
                    ).values()]
                    .sort(
                        (a, b) =>
                            a.nombre.localeCompare(
                                b.nombre
                            )
                    );


                select.innerHTML = `

                    <option value="">
                        Todas las mandantes
                    </option>

                    ${mandantes.map(
                        mandante => `

                            <option
                                value="${mandante.id}"
                                ${String(mandante.id) === String(valorActual)
                                    ? "selected"
                                    : ""}
                            >
                                ${mandante.nombre}
                            </option>

                        `
                    ).join("")}

                `;

            }


            /* =========================
               CONSTRUCTORA
               ========================= */

            else if (
                nombreFiltro === "constructora"
            ) {

                const constructoras =
                    [...new Map(
                        contratosCompatibles
                            .filter(
                                c =>
                                    c.obra?.constructora
                            )
                            .map(
                                c => [
                                    c.obra.constructora.id,
                                    c.obra.constructora
                                ]
                            )
                    ).values()]
                    .sort(
                        (a, b) =>
                            a.nombre.localeCompare(
                                b.nombre
                            )
                    );


                select.innerHTML = `

                    <option value="">
                        Todas las constructoras
                    </option>

                    ${constructoras.map(
                        constructora => `

                            <option
                                value="${constructora.id}"
                                ${String(constructora.id) === String(valorActual)
                                    ? "selected"
                                    : ""}
                            >
                                ${constructora.nombre}
                            </option>

                        `
                    ).join("")}

                `;

            }


            /* =========================
               OBRA
               ========================= */

            else if (
                nombreFiltro === "obra"
            ) {

                const obras =
                    [...new Map(
                        contratosCompatibles
                            .filter(
                                c =>
                                    c.obra
                            )
                            .map(
                                c => [
                                    c.obra.id,
                                    c.obra
                                ]
                            )
                    ).values()]
                    .sort(
                        (a, b) =>
                            a.nombre.localeCompare(
                                b.nombre
                            )
                    );


                select.innerHTML = `

                    <option value="">
                        Todas las obras
                    </option>

                    ${obras.map(
                        obra => `

                            <option
                                value="${obra.id}"
                                ${String(obra.id) === String(valorActual)
                                    ? "selected"
                                    : ""}
                            >
                                ${obra.nombre}
                            </option>

                        `
                    ).join("")}

                `;

            }


            /* =========================
               CARGO
               ========================= */

            else if (
                nombreFiltro === "cargo"
            ) {

                const cargos =
                    [...new Map(
                        contratosCompatibles
                            .filter(
                                c =>
                                    c.cargo
                            )
                            .map(
                                c => [
                                    c.cargo.id,
                                    c.cargo
                                ]
                            )
                    ).values()]
                    .sort(
                        (a, b) =>
                            a.nombre.localeCompare(
                                b.nombre
                            )
                    );


                select.innerHTML = `

                    <option value="">
                        Todos los cargos
                    </option>

                    ${cargos.map(
                        cargo => `

                            <option
                                value="${cargo.id}"
                                ${String(cargo.id) === String(valorActual)
                                    ? "selected"
                                    : ""}
                            >
                                ${cargo.nombre}
                            </option>

                        `
                    ).join("")}

                `;

            }


            /* =========================
               TIPO CONTRATO
               ========================= */

            else if (
                nombreFiltro === "tipoContrato"
            ) {

                const tiposContrato =
                    [...new Map(
                        contratosCompatibles
                            .filter(
                                c =>
                                    c.tipo_contrato
                            )
                            .map(
                                c => [
                                    c.tipo_contrato.id,
                                    c.tipo_contrato
                                ]
                            )
                    ).values()]
                    .sort(
                        (a, b) =>
                            a.nombre.localeCompare(
                                b.nombre
                            )
                    );


                select.innerHTML = `

                    <option value="">
                        Todos los tipos
                    </option>

                    ${tiposContrato.map(
                        tipo => `

                            <option
                                value="${tipo.id}"
                                ${String(tipo.id) === String(valorActual)
                                    ? "selected"
                                    : ""}
                            >
                                ${tipo.nombre}
                            </option>

                        `
                    ).join("")}

                `;

            }


            /* =========================
               ESTADO
               ========================= */

            else if (
                nombreFiltro === "estado"
            ) {

                const estados = [

                    {
                        codigo: "GENERADO",
                        nombre: "Generado"
                    },

                    {
                        codigo: "ACTIVO",
                        nombre: "Activo"
                    },

                    {
                        codigo: "PROXIMO_VENCER",
                        nombre: "Próximo a vencer"
                    },

                    {
                        codigo: "VENCIDO",
                        nombre: "Vencido"
                    },

                    {
                        codigo: "FINIQUITADO",
                        nombre: "Finiquitado"
                    }

                ];


                select.innerHTML = `

                    <option value="">
                        Todos los estados
                    </option>

                    ${estados
                        .filter(
                            estado =>
                                valoresDisponibles.has(
                                    estado.codigo
                                )
                        )
                        .map(
                            estado => `

                                <option
                                    value="${estado.codigo}"
                                    ${estado.codigo === valorActual
                                        ? "selected"
                                        : ""}
                                >
                                    ${estado.nombre}
                                </option>

                            `
                        )
                        .join("")}

                `;

            }

        }
    );

}



function obtenerValoresDisponibles(
    contratos,
    nombreFiltro
) {

    const valores =
        new Set();

    if (nombreFiltro === "mandante") {

        contratos.forEach(contrato => {
    
            if (contrato.empresa?.id) {
    
                valores.add(
                    String(
                        contrato.empresa.id
                    )
                );
    
            }
    
        });
    
    }


    contratos.forEach(contrato => {

        if (nombreFiltro === "constructora") {

            if (contrato.obra?.constructora?.id) {

                valores.add(
                    String(
                        contrato.obra.constructora.id
                    )
                );

            }

        }


        else if (nombreFiltro === "obra") {

            if (contrato.obra?.id) {

                valores.add(
                    String(
                        contrato.obra.id
                    )
                );

            }

        }


        else if (nombreFiltro === "cargo") {

            if (contrato.cargo?.id) {

                valores.add(
                    String(
                        contrato.cargo.id
                    )
                );

            }

        }


        else if (nombreFiltro === "tipoContrato") {

            if (contrato.tipo_contrato?.id) {

                valores.add(
                    String(
                        contrato.tipo_contrato.id
                    )
                );

            }

        }


        else if (nombreFiltro === "estado") {

            valores.add(
                determinarEstadoContrato(
                    contrato
                )
            );

        }

    });


    return valores;

}



function filtrarContratos(
    contratos,
    filtroExcluido = null
) {

    const texto =
        document
            .getElementById("buscarContrato")
            ?.value
            .trim()
            .toUpperCase() ?? "";

    const mandante =
        document
            .getElementById("filtroMandante")
            ?.value ?? "";


    const constructora =
        document
            .getElementById("filtroConstructora")
            ?.value ?? "";


    const obra =
        document
            .getElementById("filtroObra")
            ?.value ?? "";


    const cargo =
        document
            .getElementById("filtroCargo")
            ?.value ?? "";


    const tipoContrato =
        document
            .getElementById("filtroTipoContrato")
            ?.value ?? "";


    const estado =
        document
            .getElementById("filtroEstado")
            ?.value ?? "";


    return contratos.filter(
        contrato => {


            const trabajador =

                contrato.worker

                    ? `${contrato.worker.nombres ?? ""}
                        ${contrato.worker.apellido_paterno ?? ""}
                        ${contrato.worker.apellido_materno ?? ""}`

                    : "";


            const rut =
                contrato.worker?.rut ?? "";


            const nombreObra =
                contrato.obra?.nombre ?? "";

            const coincideMandante =
            
                filtroExcluido === "mandante" ||
            
                !mandante ||
            
                String(
                    contrato.empresa?.id ?? ""
                ) === String(mandante);


            const coincideTexto =

                !texto ||

                `
                    ${trabajador}
                    ${rut}
                    ${nombreObra}
                `
                    .toUpperCase()
                    .includes(texto);


            const coincideConstructora =

                filtroExcluido === "constructora" ||

                !constructora ||

                String(
                    contrato.obra?.constructora?.id ?? ""
                ) === String(constructora);


            const coincideObra =

                filtroExcluido === "obra" ||

                !obra ||

                String(
                    contrato.obra?.id ?? ""
                ) === String(obra);


            const coincideCargo =

                filtroExcluido === "cargo" ||

                !cargo ||

                String(
                    contrato.cargo?.id ?? ""
                ) === String(cargo);


            const coincideTipoContrato =

                filtroExcluido === "tipoContrato" ||

                !tipoContrato ||

                String(
                    contrato.tipo_contrato?.id ?? ""
                ) === String(tipoContrato);


            const codigoEstado =
                determinarEstadoContrato(
                    contrato
                );


            const coincideEstado =

                filtroExcluido === "estado" ||

                !estado ||

                codigoEstado === estado;


            return (

                coincideTexto &&

                coincideMandante &&

                coincideConstructora &&

                coincideObra &&

                coincideCargo &&

                coincideTipoContrato &&

                coincideEstado

            );

        }
    );

}


function actualizarContadorFiltros() {

    const titulo =
        document.getElementById(
            "filtrosContratosTitulo"
        );

    if (!titulo)
        return;


    const filtros = [

        document.getElementById(
            "buscarContrato"
        ),

        document.getElementById(
            "filtroMandante"
        ),

        document.getElementById(
            "filtroConstructora"
        ),

        document.getElementById(
            "filtroObra"
        ),

        document.getElementById(
            "filtroCargo"
        ),

        document.getElementById(
            "filtroTipoContrato"
        ),

        document.getElementById(
            "filtroEstado"
        )

    ];


    const cantidad =
        filtros.filter(
            filtro =>
                filtro &&
                filtro.value.trim() !== ""
        ).length;


    titulo.textContent =
        cantidad > 0

            ? `Filtros de búsqueda · ${cantidad} aplicados`

            : "Filtros de búsqueda";

    const btnLimpiarFiltros =
        document.getElementById(
            "btnLimpiarFiltros"
        );
    
    if (btnLimpiarFiltros) {
    
        btnLimpiarFiltros.style.display =
            cantidad > 0
                ? "inline-block"
                : "none";
    
    }

}



function formatearFecha(fecha) {

    if (!fecha)
        return "-";

    const partes =
        fecha.split("-");

    if (partes.length !== 3)
        return fecha;

    return `${partes[2]}-${partes[1]}-${partes[0]}`;

}



/**
 * Interpreta timestamps de PostgreSQL/Supabase.
 *
 * Los timestamp without time zone de created_at
 * se almacenan en UTC. Si no tienen zona explícita,
 * se interpretan como UTC.
 */
function interpretarTimestampBD(valor) {

    if (!valor) return null;

    let texto = String(valor).trim();

    // Normalizar separador de fecha y hora.
    texto = texto.replace(" ", "T");

    // Comprobar si ya contiene una zona horaria.
    const tieneZonaHoraria =
        /(?:Z|[+-]\d{2}:?\d{2})$/i.test(texto);

    // JavaScript trabaja con precisión de milisegundos.
    texto = texto.replace(
        /(\.\d{3})\d+(?=(?:Z|[+-]\d{2}:?\d{2})?$)/,
        "$1"
    );

    // Los timestamps sin zona se interpretan como UTC.
    if (!tieneZonaHoraria) {
        texto += "Z";
    }

    const fecha = new Date(texto);

    return Number.isNaN(fecha.getTime())
        ? null
        : fecha;
}


/**
 * Presenta un timestamp en la hora de Chile.
 */
function formatearFechaEvento(valor) {

    const fecha = interpretarTimestampBD(valor);

    if (!fecha) return "—";

    return fecha.toLocaleString("es-CL", {
        timeZone: "America/Santiago",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}




function formatearFechaHora(fecha) {

    if (!fecha)
        return "-";

    const date =
        new Date(fecha);

    return date.toLocaleString(
        "es-CL",
        {
            dateStyle: "short",
            timeStyle: "short"
        }
    );

}


function formatearSueldo(valor) {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    )
        return "-";

    return Number(valor)
        .toLocaleString(
            "es-CL",
            {
                style: "currency",
                currency: "CLP",
                maximumFractionDigits: 0
            }
        );

}


function determinarEstadoContrato(contrato) {

    // Obtener la fecha calendario actual de Chile.
    const partesHoy = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const obtenerParte = (tipo) =>
        partesHoy.find(parte => parte.type === tipo)?.value;

    const hoy = [
        obtenerParte("year"),
        obtenerParte("month"),
        obtenerParte("day")
    ].join("-");

    // Las fechas DATE de PostgreSQL se comparan como
    // fechas calendario, sin convertirlas a UTC.
    const fechaInicio = contrato.fecha_inicio
        ? String(contrato.fecha_inicio).slice(0, 10)
        : null;

    const fechaTermino = contrato.fecha_termino
        ? String(contrato.fecha_termino).slice(0, 10)
        : null;


    // 1. FINIQUITADO tiene prioridad absoluta.
    if (contrato.estado?.codigo === "FINIQUITADO") {
        return "FINIQUITADO";
    }


    // 2. Fecha de término anterior a hoy.
    if (fechaTermino && fechaTermino < hoy) {
        return "VENCIDO";
    }


    // 3. Contrato que todavía no comienza.
    if (fechaInicio && fechaInicio > hoy) {
        return "GENERADO";
    }


    // 4. Contrato que vence dentro de los próximos 15 días.
    if (fechaTermino) {

        const [anioTermino, mesTermino, diaTermino] =
            fechaTermino.split("-").map(Number);

        const [anioHoy, mesHoy, diaHoy] =
            hoy.split("-").map(Number);

        const terminoUTC = Date.UTC(
            anioTermino,
            mesTermino - 1,
            diaTermino
        );

        const hoyUTC = Date.UTC(
            anioHoy,
            mesHoy - 1,
            diaHoy
        );

        const diasRestantes =
            (terminoUTC - hoyUTC) / (1000 * 60 * 60 * 24);

        if (diasRestantes <= 15) {
            return "PROXIMO_VENCER";
        }
    }


    // 5. Cualquier otro caso.
    return "ACTIVO";
}



async function sincronizarEstadoContrato(contrato) {

    const estadoActual =
        contrato.estado?.codigo;

    // Un contrato finiquitado nunca se reactiva
    // mediante sincronización automática.

    if (estadoActual === "FINIQUITADO") {
        return contrato;
    }

    const nuevoEstado =
        await contratosGeneradosService.sincronizarEstado(
            contrato.id
        );

    contrato.estado = nuevoEstado;

    return contrato;

}



async function cargarHistorialDocumentos() {
    const tabla = document.getElementById("historialDocumentosTable");
    if (!tabla) return;
    tabla.innerHTML = "<p>Cargando historial...</p>";

    try {
        const [documentos, eventos] = await Promise.all([
            contratosGeneradosService.getAll(),
            documentosGeneradosEventosService.getAll()
        ]);

        const documentosPorId = new Map(
            documentos.map(d => [
                String(d.id),
                d
            ])
        );

        const documentosPersistidos = documentos
        .filter(d =>
            ["CONTRATO", "ANEXO", "FINIQUITO"].includes(
                String(d.tipo_documento || "").toUpperCase()
            )
        )
        .map(d => ({
                id: d.id,
                fecha: d.fecha_generacion || d.created_at,
                tipo: String(d.tipo_documento || "").toUpperCase(),
                nombre: (() => {
                
                    const tipo = String(d.tipo_documento || "").toUpperCase();
                
                    const documentoMadre = documentosPorId.get(
                        String(d.contrato_madre_id)
                    );
                
                    if (tipo === "ANEXO") {
                        return `Anexo ${d.numero_contrato || ""} para ${
                            documentoMadre?.numero_contrato || "contrato"
                        }`.trim();
                    }
                
                    if (tipo === "FINIQUITO") {
                        return `Finiquito ${d.numero_contrato || ""} para ${
                            documentoMadre?.numero_contrato || "contrato"
                        }`.trim();
                    }
                
                    return `Contrato ${d.numero_contrato || ""}`.trim();
                
                })(),
            
                trabajador: [d.worker?.nombres, d.worker?.apellido_paterno, d.worker?.apellido_materno].filter(Boolean).join(" "),
                rut: d.worker?.rut || "—",
                empresa: d.empresa?.nombre || "—",
                empresaId: d.empresa_id || d.empresa?.id || "",
                origen: "Persistido"
            }));

        const complementos = eventos
            .filter(e => e.evento === "GENERADO" && String(e.tipo_documento || "").toUpperCase() === "COMPLEMENTO")
            .map(e => {
                const base = documentos.find(d => String(d.id) === String(e.contrato_id));
                return {
                    id: `complemento-${e.id}`,
                    fecha: e.created_at,
                    tipo: "COMPLEMENTO",
                    nombre: `${e.nombre_documento || "Complemento"} para ${
                            base?.numero_contrato || "contrato"
                        }`,
                    trabajador: [base?.worker?.nombres, base?.worker?.apellido_paterno, base?.worker?.apellido_materno].filter(Boolean).join(" "),
                    rut: base?.worker?.rut || "—",
                    empresa: base?.empresa?.nombre || "—",
                    empresaId: base?.empresa_id || base?.empresa?.id || "",
                    origen: "Generación temporal"
                };
            });

        const historial = [...documentosPersistidos, ...complementos]
        .sort((a, b) => {
    
            const fechaA =
                interpretarTimestampBD(a.fecha)?.getTime() ?? 0;
    
            const fechaB =
                interpretarTimestampBD(b.fecha)?.getTime() ?? 0;
    
            return fechaB - fechaA;
        });

        const escapar = valor => String(valor ?? "—").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[c]);

        const etiquetaTipo = tipo => {
        
            const t = String(tipo || "").toUpperCase();
        
            const clases = {
                CONTRATO: "contrato",
                ANEXO: "anexo",
                FINIQUITO: "finiquito",
                COMPLEMENTO: "complemento"
            };
        
            const nombres = {
                CONTRATO: "Contrato",
                ANEXO: "Anexo",
                FINIQUITO: "Finiquito",
                COMPLEMENTO: "Complemento"
            };
        
            return `
                <span class="historial-tipo-badge ${clases[t] || "otro"}">
                    ${nombres[t] || escapar(t || "Otro")}
                </span>
            `;
        };

        const etiquetaOrigen = origen => {
            const temporal = origen === "Generación temporal";
            return `<span class="historial-origen-badge ${temporal ? "temporal" : "persistido"}">${temporal ? "Temporal" : "Persistido"}</span>`;
        };

        const filtroEmpresa = document.getElementById("filtroEmpresaHistorial");
        if (filtroEmpresa) {
            const anterior = filtroEmpresa.value;
            const empresas = [...new Map(historial.filter(d => d.empresaId).map(d => [
                String(d.empresaId), { id: String(d.empresaId), nombre: d.empresa }
            ])).values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
            filtroEmpresa.innerHTML = `<option value="">Todas las empresas mandantes</option>` +
                empresas.map(e => `<option value="${escapar(e.id)}" ${String(e.id) === anterior ? "selected" : ""}>${escapar(e.nombre)}</option>`).join("");
        }

        tabla.innerHTML = `
            <div class="historial-resultados-resumen" id="historialResultadosResumen"></div>
            <div class="historial-table-scroll">
                <table class="cubika-table historial-documentos-table">
                    <thead><tr>
                        <th>Fecha de generación</th><th>Documento</th><th>Tipo</th>
                        <th>RUT trabajador</th><th>Trabajador</th><th>Empresa mandante</th><th>Origen</th>
                    </tr></thead>
                    <tbody id="historialDocumentosTbody"></tbody>
                </table>
            </div>
            <p class="historial-sin-resultados" id="historialSinResultados" hidden>
                No hay documentos que coincidan con los filtros seleccionados.
            </p>`;

        const buscar = document.getElementById("buscarHistorial");
        const tipo = document.getElementById("filtroTipoHistorial");
        const desde = document.getElementById("historialFechaDesde");
        const hasta = document.getElementById("historialFechaHasta");
        const tbody = document.getElementById("historialDocumentosTbody");
        const resumen = document.getElementById("historialResultadosResumen");
        const vacio = document.getElementById("historialSinResultados");

        const fechaISO = fecha => {

            const d = interpretarTimestampBD(fecha);
        
            if (!d) return "";
        
            const partes = new Intl.DateTimeFormat("en-CA", {
                timeZone: "America/Santiago",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }).formatToParts(d);
        
            const valores = Object.fromEntries(
                partes.map(p => [p.type, p.value])
            );
        
            return `${valores.year}-${valores.month}-${valores.day}`;
        };

        const renderizar = () => {
            const q = (buscar?.value || "").trim().toLocaleLowerCase("es");
            const t = tipo?.value || "";
            const e = filtroEmpresa?.value || "";
            const fDesde = desde?.value || "";
            const fHasta = hasta?.value || "";

            const resultados = historial.filter(d => {
                const texto = [d.nombre, d.trabajador, d.rut, d.empresa].join(" ").toLocaleLowerCase("es");
                const fecha = fechaISO(d.fecha);
                return (!q || texto.includes(q))
                    && (!t || d.tipo === t)
                    && (!e || String(d.empresaId) === e)
                    && (!fDesde || (fecha && fecha >= fDesde))
                    && (!fHasta || (fecha && fecha <= fHasta));
            });

            tbody.innerHTML = resultados.map(d => `
                <tr>
                    <td class="historial-fecha">${escapar(formatearFechaEvento(d.fecha))}</td>
                    <td class="historial-documento-nombre">${escapar(d.nombre)}</td>
                    <td>${etiquetaTipo(d.tipo)}</td>
                    <td class="historial-rut">${escapar(d.rut)}</td>
                    <td>${escapar(d.trabajador || "—")}</td>
                    <td>${escapar(d.empresa)}</td>
                    <td>${etiquetaOrigen(d.origen)}</td>
                </tr>`).join("");

            resumen.textContent = `Mostrando ${resultados.length} de ${historial.length} documentos`;
            vacio.hidden = resultados.length > 0;
            tbody.closest("table").hidden = resultados.length === 0;
        };

        [buscar, tipo, filtroEmpresa, desde, hasta].forEach(control => {
            control?.addEventListener(control === buscar ? "input" : "change", renderizar);
        });

        document.getElementById("btnLimpiarFiltrosHistorial")?.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            [buscar, tipo, filtroEmpresa, desde, hasta].forEach(control => {
                if (control) control.value = "";
            });
            renderizar();
        });

        renderizar();
    } catch (error) {
        console.error("Error al cargar el historial documental:", error);
        tabla.innerHTML = `<p>No fue posible cargar el historial. Revisa la consola para ver el error.</p>`;
    }
}


function exportarContratosExcel(contratos) {

    if (!contratos || !contratos.length) {

        alert(
            "No hay contratos disponibles para exportar."
        );

        return;
    }

    const filas = contratos.map(
        contrato => {

            const trabajador =
                contrato.worker
                    ? [
                        contrato.worker.nombres,
                        contrato.worker.apellido_paterno,
                        contrato.worker.apellido_materno
                    ]
                        .filter(Boolean)
                        .join(" ")
                    : "-";

            return {

                "Fecha generación":
                    formatearFechaHora(
                        contrato.fecha_generacion
                    ),

                "Estado":
                    determinarEstadoContrato(
                        contrato
                    ),

                "Mandante":
                    contrato.empresa?.nombre ?? "-",

                "RUT trabajador":
                    contrato.worker?.rut ?? "-",

                "Trabajador":
                    trabajador,

                "Tipo documento":
                    "Contrato",

                "Cargo":
                    contrato.cargo?.nombre ?? "-",

                "Tipo contrato":
                    contrato.tipo_contrato?.nombre ?? "-",

                "Fecha inicio":
                    formatearFecha(
                        contrato.fecha_inicio
                    ),

                "Fecha fin":
                    formatearFecha(
                        contrato.fecha_termino
                    ),

                "Causal fin":
                    contrato.causal_termino ?? "-",

                "Sueldo base":
                    contrato.sueldo ?? "",

                "Constructora":
                    contrato.obra?.constructora?.nombre ?? "-",

                "Obra":
                    contrato.obra?.nombre ?? "-"

            };

        }
    );

    const worksheet =
        XLSX.utils.json_to_sheet(
            filas
        );

    const workbook =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Contratos"
    );

    const fecha =
        new Date()
            .toISOString()
            .slice(0, 10);

    XLSX.writeFile(
        workbook,
        `contratos_${fecha}.xlsx`
    );

}
