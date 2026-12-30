import {

    DOCUMENT_VARIABLES,
    DOCUMENT_VARIABLE_METADATA

}
from "../modules/construccion/documentVariables.js";

import { constructorasService }
from "../services/constructorasService.js";

import { cargosService }
from "../services/cargosService.js";


import {

    validarPlantilla

}
from "../modules/construccion/documentEngine.js";



import { plantillasDocumentoService }
from "../services/plantillasDocumentoService.js";

import {
    navigate
}
from "../router.js";



// =========================================
// CATÁLOGO DE TIPOS DE ANEXO
// =========================================

const TIPOS_ANEXO = {
    TRASLADO: {
        nombre: "Traslado",
        campos: ["obra_id"],
        descripcion: "Modifica la obra asignada al trabajador."
    },

    CAMBIO_CARGO: {
        nombre: "Cambio de cargo",
        campos: ["cargo_id"],
        descripcion: "Modifica el cargo contractual del trabajador."
    },

    CAMBIO_SUELDO: {
        nombre: "Cambio de sueldo",
        campos: ["sueldo"],
        descripcion: "Modifica la remuneración pactada."
    },

    RENOVACION: {
        nombre: "Renovación",
        campos: ["fecha_termino"],
        descripcion: "Modifica la fecha de término del contrato."
    },

    CAMBIO_JORNADA: {
        nombre: "Cambio de jornada",
        campos: [
            "jornada_id",
            "distribucion_horaria"
        ],
        descripcion: "Modifica el tipo y la distribución de la jornada laboral."
    }
};


// =========================================
// TIPOS DE PLANTILLA CON SOPORTE DOCX
// =========================================

const TIPOS_CON_DOCX = [
    "COMPLEMENTO"
];




function inicializarSelectorConChecks({
    containerId,
    buttonId,
    panelId,
    allId,
    optionClass,
    allLabel
}) {
    const container = document.getElementById(containerId);
    const button = document.getElementById(buttonId);
    const panel = document.getElementById(panelId);
    const checkboxTodos = document.getElementById(allId);

    if (!container || !button || !panel || !checkboxTodos) return;

    const opciones = Array.from(
        panel.querySelectorAll(`.${optionClass}`)
    );

    function actualizarResumen() {
        const seleccionadas = opciones.filter(opcion => opcion.checked);

        if (seleccionadas.length === 0) {
            checkboxTodos.checked = true;
            button.innerHTML = `${allLabel} <span>▾</span>`;
        } else {
            checkboxTodos.checked = false;
            button.innerHTML =
                `${seleccionadas.length} seleccionada(s) <span>▾</span>`;
        }
    }

    button.addEventListener("click", () => {
        const abrir = panel.hidden;

        // Cerrar los otros selectores personalizados del editor.
        document.querySelectorAll(".cubika-multi-panel").forEach(otro => {
            if (otro !== panel) otro.hidden = true;
        });

        document.querySelectorAll(".cubika-multi-trigger").forEach(otro => {
            if (otro !== button) otro.setAttribute("aria-expanded", "false");
        });

        panel.hidden = !abrir;
        button.setAttribute("aria-expanded", String(abrir));
    });

    checkboxTodos.addEventListener("change", () => {
        if (checkboxTodos.checked) {
            opciones.forEach(opcion => {
                opcion.checked = false;
            });
        } else if (!opciones.some(opcion => opcion.checked)) {
            checkboxTodos.checked = true;
        }

        actualizarResumen();
    });

    opciones.forEach(opcion => {
        opcion.addEventListener("change", () => {
            const haySeleccionadas = opciones.some(item => item.checked);

            checkboxTodos.checked = !haySeleccionadas;
            actualizarResumen();
        });
    });

    // Cerrar al hacer clic fuera del selector.
    container.addEventListener("focusout", event => {
        if (!container.contains(event.relatedTarget)) {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
        }
    });

    actualizarResumen();
}



export async function renderConstructionPlantillaEditor(id = null) {

    
    let plantilla = null;

    if (id) {

        plantilla =
            await plantillasDocumentoService.getById(id);

    }


    
        const [
            constructoras,
            cargos,
            constructorasSeleccionadas,
            cargosSeleccionados
        ] = await Promise.all([
            constructorasService.getAll(),
            cargosService.getAll(),
            id
                ? plantillasDocumentoService.getConstructorasIds(id)
                : Promise.resolve([]),
            id
                ? plantillasDocumentoService.getCargosIds(id)
                : Promise.resolve([])
        ]);



    const content =
        document.querySelector(".content");
        


    content.innerHTML = `
        
        <div class="page-header plantilla-editor-toolbar">

    <div class="editor-header">
    
                    <h1>
    
                        ${id
                            ? "Editar Plantilla"
                            : "Nueva Plantilla"}
    
                    </h1>
    
                    <p> <br>
    
                        Configure la información general y el contenido
                        del documento.
    
                    </p>
    
            </div>




            <div>

                <button
                    id="btnGuardarPlantilla"
                    class="btn-primary">

                    Guardar Plantilla

                </button>

            </div>

        </div>


        <div class="editor-documento">

            <div
                id="editorError"
                class="form-error"
                style="display:none;">

            </div>


            <div class="editor-layout">


                <!-- ====================================== -->
                <!-- COLUMNA PRINCIPAL -->
                <!-- ====================================== -->

                <div class="editor-main">

 <div class="editor-section">

    <h2 style="margin-top:10px;">
        Datos Generales
    </h2>

    <!-- FILA 1: Nombre y Tipo de Plantilla -->
    <div class="form-grid plantilla-fila">

        <div class="form-group">
            <label style="margin-top:10px;">
                Nombre
            </label>

            <input
                id="nombre"
                class="cubika-input"
                type="text"
                value="${plantilla?.nombre ?? ""}">
        </div>

        <div class="form-group">
            <label style="margin-top:10px;">
                Tipo Documento
            </label>

            <select
                id="tipo_documento"
                class="cubika-select">

                <option value="" disabled
                    ${!plantilla?.tipo_documento ? "selected" : ""}>
                    Seleccionar tipo de plantilla
                </option>

                <option value="CONTRATO"
                    ${String(plantilla?.tipo_documento ?? "").toUpperCase() === "CONTRATO" ? "selected" : ""}>
                    CONTRATO
                </option>

                <option value="ANEXO"
                    ${String(plantilla?.tipo_documento ?? "").toUpperCase() === "ANEXO" ? "selected" : ""}>
                    ANEXO
                </option>

                <option value="COMPLEMENTO"
                    ${String(plantilla?.tipo_documento ?? "").toUpperCase() === "COMPLEMENTO" ? "selected" : ""}>
                    COMPLEMENTO
                </option>

                <option value="FINIQUITO"
                    ${String(plantilla?.tipo_documento ?? "").toUpperCase() === "FINIQUITO" ? "selected" : ""}>
                    FINIQUITO
                </option>

                <option value="CERTIFICADO"
                    ${String(plantilla?.tipo_documento ?? "").toUpperCase() === "CERTIFICADO" ? "selected" : ""}>
                    CERTIFICADO
                </option>

            </select>
        </div>

    </div>



    <!-- CONFIGURACIÓN DE ANEXOS -->

    <div
        id="configuracionAnexo"
        class="form-group"
        style="
            margin-top:16px;
            display:${
                String(plantilla?.tipo_documento ?? "").toUpperCase() === "ANEXO"
                    ? "block"
                    : "none"
            };
        "
    >
    
        <label style="margin-top:10px;">
            Tipo de Anexo
        </label>
    
        <select
            id="tipo_anexo"
            class="cubika-select"
        >
    
            <option value="">
                Seleccionar tipo de anexo
            </option>
    
            ${Object.entries(TIPOS_ANEXO).map(([codigo, config]) => `
                <option
                    value="${codigo}"
                    ${plantilla?.tipo_anexo === codigo ? "selected" : ""}
                >
                    ${config.nombre}
                </option>
            `).join("")}
    
        </select>

        <div
            id="detalleTipoAnexo"
            style="
                margin-top:12px;
                padding:12px 14px;
                border-radius:8px;
                background:rgba(0,120,160,0.06);
                display:none;
            "
        >

        <strong id="descripcionTipoAnexo"></strong>

            <p style="margin:8px 0 4px;">
                Condiciones contractuales que modificará:
            </p>
    
            <ul
                id="camposTipoAnexo"
                style="margin:0; padding-left:20px;"
            ></ul>
    
        </div>

    </div>

    


    <!-- FILA 2: Constructoras y Cargos -->
    <div class="form-grid plantilla-fila">

        <div class="form-group">
            
            <label style="margin-top:10px;">
                Constructoras autorizadas
            </label>

            <div
                class="cubika-multi-dropdown"
                id="selectorConstructoras">

                <button
                    type="button"
                    class="cubika-select cubika-multi-trigger"
                    id="btnConstructoras"
                    aria-expanded="false">

                    Todas las constructoras

                </button>

                <div
                    class="cubika-multi-panel"
                    id="panelConstructoras"
                    hidden>

                    <label class="cubika-multi-option">

                        <input
                            type="checkbox"
                            id="todasConstructoras"
                            ${constructorasSeleccionadas.length === 0 ? "checked" : ""}>

                        <span>Todas las constructoras</span>

                    </label>

                    <div class="cubika-multi-divider"></div>

                    ${constructoras.map(constructora => `
                        <label class="cubika-multi-option">

                            <input
                                type="checkbox"
                                class="opcion-constructora"
                                value="${constructora.id}"
                                ${constructorasSeleccionadas.includes(constructora.id) ? "checked" : ""}>

                            <span>${constructora.nombre}</span>

                        </label>
                    `).join("")}

                </div>

            </div>

        </div>

        <div class="form-group">

            <label style="margin-top:10px;">
                Cargos autorizados
            </label>

            <div
                class="cubika-multi-dropdown"
                id="selectorCargos">

                <button
                    type="button"
                    class="cubika-select cubika-multi-trigger"
                    id="btnCargos"
                    aria-expanded="false">

                    Todos los cargos

                </button>

                <div
                    class="cubika-multi-panel"
                    id="panelCargos"
                    hidden>

                    <label class="cubika-multi-option">

                        <input
                            type="checkbox"
                            id="todosCargos"
                            ${cargosSeleccionados.length === 0 ? "checked" : ""}>

                        <span>Todos los cargos</span>

                    </label>

                    <div class="cubika-multi-divider"></div>

                    ${cargos.map(cargo => `
                        <label class="cubika-multi-option">

                            <input
                                type="checkbox"
                                class="opcion-cargo"
                                value="${cargo.id}"
                                ${cargosSeleccionados.includes(cargo.id) ? "checked" : ""}>

                            <span>${cargo.nombre}</span>

                        </label>
                    `).join("")}

                </div>

            </div>

        </div>

    </div>

    <!-- DESCRIPCIÓN: ancho completo -->
    <div class="form-group" style="margin-top:16px;">

        <label>
            Descripción
        </label>

        <input
            id="descripcion"
            class="cubika-input"
            type="text"
            value="${plantilla?.descripcion ?? ""}">

    </div>

</div>


<!-- FORMATO DE CONTENIDO: HTML o DOCX -->
<div class="editor-section plantilla-formato-section">

    <div
        class="cubika-tabs plantilla-formato-tabs"
        role="tablist"
        aria-label="Formato de plantilla">

        <button
            type="button"
            id="tabContenidoHTML"
            class="cubika-tab ${
                !plantilla?.formato_contenido ||
                plantilla?.formato_contenido === "HTML"
                    ? "active"
                    : ""
            }"
            role="tab"
            aria-selected="${
                !plantilla?.formato_contenido ||
                plantilla?.formato_contenido === "HTML"
                    ? "true"
                    : "false"
            }"
            aria-controls="panelContenidoHTML">
            Contenido
        </button>

        <button
            type="button"
            id="tabContenidoDOCX"
            class="cubika-tab ${
                plantilla?.formato_contenido === "DOCX"
                    ? "active"
                    : ""
            }"
            role="tab"
            aria-selected="${
                plantilla?.formato_contenido === "DOCX"
                    ? "true"
                    : "false"
            }"
            aria-controls="panelContenidoDOCX">
            Cargar
        </button>

    </div>

    <input
        type="hidden"
        id="formato_contenido"
        value="${
            plantilla?.formato_contenido === "DOCX"
                ? "DOCX"
                : "HTML"
        }">

    <!-- PANEL HTML: conserva el editor existente -->
    <div
        id="panelContenidoHTML"
        role="tabpanel"
        aria-labelledby="tabContenidoHTML"
        ${
            plantilla?.formato_contenido === "DOCX"
                ? "hidden"
                : ""
        }>

        <div class="editor-contenido-heading">
            <h2>Contenido</h2>
            <button
                type="button"
                id="btnToggleBibliotecaVariables"
                class="editor-biblioteca-toggle"
                aria-controls="bibliotecaVariablesSidebar"
                aria-expanded="true"
                title="Ocultar Biblioteca de Variables">
                <span class="editor-biblioteca-toggle-icon" aria-hidden="true">‹</span>
                <span class="editor-biblioteca-toggle-text">Ocultar variables</span>
            </button>
        </div>

        <div class="editor-documento-toolbar" role="toolbar" aria-label="Formato del documento">
            <button type="button" class="editor-formato-btn" data-command="bold" title="Negrita"><strong>N</strong></button>
            <button type="button" class="editor-formato-btn" data-command="italic" title="Cursiva"><em>K</em></button>
            <button type="button" class="editor-formato-btn" data-command="underline" title="Subrayado"><u>S</u></button>
            <span class="editor-formato-separador" aria-hidden="true"></span>
            <button type="button" class="editor-formato-btn" data-command="justifyLeft" title="Alinear a la izquierda">☰</button>
            <button type="button" class="editor-formato-btn" data-command="justifyCenter" title="Centrar">≡</button>
            <button type="button" class="editor-formato-btn" data-command="justifyRight" title="Alinear a la derecha">☷</button>
            <button type="button" class="editor-formato-btn" data-command="justifyFull" title="Justificar">▤</button>
            <span class="editor-formato-separador" aria-hidden="true"></span>
            <button type="button" class="editor-formato-btn" data-command="insertUnorderedList" title="Lista con viñetas">• Lista</button>
            <button type="button" class="editor-formato-btn" data-command="insertOrderedList" title="Lista numerada">1. Lista</button>
        </div>

        <div class="editor-documento-hoja-contenedor">
            <div class="document-print editor-documento-pagina">
                <div class="contrato-encabezado editor-encabezado-representativo" contenteditable="false" aria-label="Encabezado representativo del documento">
                    <div class="contrato-logo editor-logo-placeholder">
                        <span class="editor-logo-icon" aria-hidden="true">▧</span>
                        <span>LOGO</span>
                    </div>
                    <div class="contrato-titulos">
                        <div class="contrato-titulo">NOMBRE DEL DOCUMENTO</div>
                        <div class="contrato-empresa">NOMBRE DE LA EMPRESA</div>
                    </div>
                </div>
                <div class="contrato-separador" aria-hidden="true"></div>

                <!-- Guías visuales de paginación: no forman parte del contenido guardado -->
                <div
                    class="editor-paginacion-guias"
                    aria-hidden="true">
                </div>

                <div
                    id="contenido"
                    class="editor-documento-hoja contrato-cuerpo"
                    contenteditable="true"
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Contenido de la plantilla"
                    spellcheck="true"></div>
            </div>
        </div>

    </div>

    <!-- PANEL DOCX -->
    <div
        id="panelContenidoDOCX"
        role="tabpanel"
        aria-labelledby="tabContenidoDOCX"
        ${
            plantilla?.formato_contenido !== "DOCX"
                ? "hidden"
                : ""
        }>

        
<div class="editor-section plantilla-docx-card">

    <h2>Documento Word</h2>

    <p style="margin:10px 0;">
        Selecciona un documento Word (.docx) como plantilla.
        El documento generado se entregará para descargar.
    </p>

    
    <!-- VISOR DEL DOCUMENTO ACTUAL -->
    <div
        id="archivoDocxActual"
        style="margin-top:16px;">
    
        ${
            plantilla?.formato_contenido === "DOCX" &&
            plantilla?.archivo_docx_path
                ? `
                    <div class="plantilla-docx-existente">
    
                        <div class="plantilla-docx-info">
                            <strong>Documento cargado</strong>
                            <span>
                                ${plantilla.archivo_docx_path
                                    .split("/")
                                    .pop()
                                    .replace(/^\d+-/, "")}
                            </span>
                        </div>
    
                        <button
                            type="button"
                            id="btnEditarArchivoDocx"
                            class="btn-secondary">
                            Editar
                        </button>
    
                    </div>
                `
                : `
                    <p>
                        Aún no existe un documento Word asociado.
                    </p>
                `
        }
    
    </div>
    
    <!-- SELECTOR: OCUPA EL LUGAR DEL VISOR AL EDITAR -->
    <div
        id="selectorArchivoDocx"
        style="margin-top:16px; ${
            plantilla?.formato_contenido === "DOCX" &&
            plantilla?.archivo_docx_path
                ? "display:none;"
                : ""
        }">
    
        <div class="form-group">
    
            <label for="archivoDocx">
                Seleccionar documento Word (.docx)
            </label>
    
            <input
                id="archivoDocx"
                class="cubika-input"
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
    
        </div>
    
        <button
            type="button"
            id="btnCancelarEdicionDocx"
            class="btn-secondary"
            style="${
                plantilla?.formato_contenido === "DOCX" &&
                plantilla?.archivo_docx_path
                    ? ""
                    : "display:none;"
            }">
            Cancelar
        </button>
    
    </div>
        
    </div>


    </div>

</div>



</div>


                <!-- ====================================== -->
                <!-- SIDEBAR -->
                <!-- ====================================== -->

                
                <aside
                    class="editor-sidebar"
                    id="bibliotecaVariablesSidebar">
                
                    <div class="editor-section">
                
                        <h2>
                            Biblioteca de Variables
                        </h2>
                
                        <div id="variablesPanel">
                        </div>
                
                    </div>
                
                </aside>


            </div>

    

    `;

    inicializarEditorDocumento(plantilla?.contenido ?? "");

    window.__plantillaDocxActual =
        plantilla?.formato_contenido === "DOCX"
            ? {
                id: plantilla.id,
                path: plantilla.archivo_docx_path
            }
            : null;
    
    inicializarBibliotecaVariables();
    inicializarControlBibliotecaVariables();

    inicializarConfiguracionAnexo();
    
    inicializarTabsFormato(
        plantilla?.formato_contenido === "DOCX"
            ? "DOCX"
            : "HTML"
    );


    // Edición del archivo DOCX existente.

        const btnEditarDocx = document.getElementById(
            "btnEditarArchivoDocx"
        );
        
        const btnCancelarDocx = document.getElementById(
            "btnCancelarEdicionDocx"
        );
        
        const visorDocx = document.getElementById(
            "archivoDocxActual"
        );
        
        const selectorDocx = document.getElementById(
            "selectorArchivoDocx"
        );
        
        const archivoDocxInput = document.getElementById(
            "archivoDocx"
        );
        
        // Cambiar del visor al selector.
        if (btnEditarDocx && visorDocx && selectorDocx) {
            btnEditarDocx.addEventListener("click", () => {
                visorDocx.style.display = "none";
                selectorDocx.style.display = "block";
            });
        }
        
        // Cancelar: descartar la selección y volver al visor.
        if (
            btnCancelarDocx &&
            visorDocx &&
            selectorDocx
        ) {
            btnCancelarDocx.addEventListener("click", () => {
                if (archivoDocxInput) {
                    archivoDocxInput.value = "";
                }
        
                selectorDocx.style.display = "none";
                visorDocx.style.display = "block";
            });
        }
    
        


    inicializarSelectorConChecks({
        containerId: "selectorConstructoras",
        buttonId: "btnConstructoras",
        panelId: "panelConstructoras",
        allId: "todasConstructoras",
        optionClass: "opcion-constructora",
        allLabel: "Todas las constructoras"
    });
    
    inicializarSelectorConChecks({
        containerId: "selectorCargos",
        buttonId: "btnCargos",
        panelId: "panelCargos",
        allId: "todosCargos",
        optionClass: "opcion-cargo",
        allLabel: "Todos los cargos"
    });
    


    document

        .getElementById("btnGuardarPlantilla")

        .addEventListener(

            "click",

            () => guardarPlantilla(id)

        );

}



function inicializarConfiguracionAnexo() {

    const tipoDocumento = document.getElementById(
        "tipo_documento"
    );

    const tipoAnexo = document.getElementById(
        "tipo_anexo"
    );

    const configuracion = document.getElementById(
        "configuracionAnexo"
    );

    const detalle = document.getElementById(
        "detalleTipoAnexo"
    );

    const descripcion = document.getElementById(
        "descripcionTipoAnexo"
    );

    const listaCampos = document.getElementById(
        "camposTipoAnexo"
    );

    if (
        !tipoDocumento ||
        !tipoAnexo ||
        !configuracion ||
        !detalle ||
        !descripcion ||
        !listaCampos
    ) {
        return;
    }

    function actualizarConfiguracion() {

        const esAnexo = tipoDocumento.value === "ANEXO";

        configuracion.style.display = esAnexo
            ? "block"
            : "none";

        if (!esAnexo) {
            return;
        }

        const tipo = tipoAnexo.value;
        const config = TIPOS_ANEXO[tipo];

        if (!config) {
            detalle.style.display = "none";
            listaCampos.innerHTML = "";
            return;
        }

        descripcion.textContent = config.descripcion;

        listaCampos.innerHTML = config.campos
            .map(campo => `<li>${campo}</li>`)
            .join("");

        detalle.style.display = "block";
    }

    tipoDocumento.addEventListener(
        "change",
        actualizarConfiguracion
    );

    tipoAnexo.addEventListener(
        "change",
        actualizarConfiguracion
    );

    actualizarConfiguracion();
}



function inicializarTabsFormato(formatoInicial = "HTML") {

    const tabHTML = document.getElementById("tabContenidoHTML");
    const tabDOCX = document.getElementById("tabContenidoDOCX");

    const panelHTML = document.getElementById("panelContenidoHTML");
    const panelDOCX = document.getElementById("panelContenidoDOCX");

    const inputFormato = document.getElementById("formato_contenido");

    const tipoDocumento = document.getElementById("tipo_documento");
    const tabsFormato = document.querySelector(".plantilla-formato-tabs");

    if (
        !tabHTML ||
        !tabDOCX ||
        !panelHTML ||
        !panelDOCX ||
        !inputFormato
    ) {
        return;
    }

    function actualizarDisponibilidadDOCX() {

        const tipoPermitido = TIPOS_CON_DOCX.includes(
            tipoDocumento?.value
        );
    
        tabDOCX.style.display = tipoPermitido
            ? ""
            : "none";
    
        // Si el tipo no permite DOCX, volver al contenido HTML.
        if (!tipoPermitido && inputFormato.value === "DOCX") {
            activarFormato("HTML");
        }
    }


    function activarFormato(formato) {

        const esHTML = formato === "HTML";

        inputFormato.value = esHTML ? "HTML" : "DOCX";

        panelHTML.hidden = !esHTML;
        panelDOCX.hidden = esHTML;

        
        // Mostrar la Biblioteca de Variables únicamente
        // cuando está activa la pestaña Contenido.
        const bibliotecaVariables = document.getElementById(
            "bibliotecaVariablesSidebar"
        );
        
        if (bibliotecaVariables) {
            bibliotecaVariables.style.display = esHTML ? "" : "none";
        }

        
        tabHTML.classList.toggle("active", esHTML);
        tabDOCX.classList.toggle("active", !esHTML);

        tabHTML.setAttribute(
            "aria-selected",
            String(esHTML)
        );

        tabDOCX.setAttribute(
            "aria-selected",
            String(!esHTML)
        );
    }

    tabHTML.addEventListener("click", () => {
        activarFormato("HTML");
    });

    tabDOCX.addEventListener("click", () => {
        activarFormato("DOCX");
    });

    tipoDocumento?.addEventListener(
        "change",
        actualizarDisponibilidadDOCX
    );

    actualizarDisponibilidadDOCX();

    activarFormato(
        TIPOS_CON_DOCX.includes(tipoDocumento?.value)
            ? formatoInicial
            : "HTML"
    );;
}



function volverListadoPlantillas() {

    navigate(
        "construction_plantillas"
    );

}



function inicializarControlBibliotecaVariables() {

    const boton = document.getElementById("btnToggleBibliotecaVariables");
    const layout = document.querySelector(".editor-layout");

    if (!boton || !layout) return;

    boton.addEventListener("click", () => {

        const bibliotecaOculta = layout.classList.toggle(
            "biblioteca-oculta"
        );

        boton.setAttribute(
            "aria-expanded",
            String(!bibliotecaOculta)
        );

        boton.title = bibliotecaOculta
            ? "Mostrar Biblioteca de Variables"
            : "Ocultar Biblioteca de Variables";

        const icono = boton.querySelector(
            ".editor-biblioteca-toggle-icon"
        );

        const texto = boton.querySelector(
            ".editor-biblioteca-toggle-text"
        );

        if (icono) icono.textContent = bibliotecaOculta ? "›" : "‹";
        if (texto) texto.textContent = bibliotecaOculta
            ? "Mostrar variables"
            : "Ocultar variables";

    });
}


function inicializarBibliotecaVariables() {

    const tipoDocumento = document.getElementById("tipo_documento");
    const tipoAnexo = document.getElementById("tipo_anexo");

    function actualizarBiblioteca() {
        renderBibliotecaVariables();
        inicializarVariables();
    }

    tipoDocumento?.addEventListener("change", actualizarBiblioteca);
    tipoAnexo?.addEventListener("change", actualizarBiblioteca);

    actualizarBiblioteca();
}


function renderBibliotecaVariables() {

    const panel = document.getElementById("variablesPanel");

    if (!panel) return;

    const tipoDocumento = (
        document.getElementById("tipo_documento")?.value || ""
    ).toUpperCase();

    const modalidadAnexo = (
        document.getElementById("tipo_anexo")?.value || ""
    ).toUpperCase();

    if (!tipoDocumento) {
        panel.innerHTML = `
            <p class="text-muted">
                Selecciona un tipo de documento para consultar sus variables.
            </p>
        `;
        return;
    }

    let html = "";

    Object.entries(DOCUMENT_VARIABLES).forEach(
        ([categoria, variables]) => {

            const variablesVisibles = variables.filter(variable => {

                const definicion = DOCUMENT_VARIABLE_METADATA[variable];

                if (!definicion || definicion.interna) return false;
                if (!definicion.documentos.includes(tipoDocumento)) return false;

                if (
                    tipoDocumento === "ANEXO" &&
                    modalidadAnexo &&
                    definicion.modalidades.length > 0 &&
                    !definicion.modalidades.includes(modalidadAnexo)
                ) {
                    return false;
                }

                return true;
            });

            if (variablesVisibles.length === 0) return;

            const nombreCategoria = categoria === "CERTIFICADOS"
                ? "Certificados"
                : categoria;

            html += `
                <div class="variables-category">
                    <h3>${nombreCategoria}</h3>
                    <div class="variables-list">
                        ${variablesVisibles.map(variable => `
                            <span class="variable-chip">
                                {{${variable}}}
                            </span>
                        `).join("")}
                    </div>
                </div>
            `;
        }
    );

    panel.innerHTML = html || `
        <p class="text-muted">
            No hay variables disponibles para este tipo de documento.
        </p>
    `;
}


function inicializarVariables() {

    document

        .querySelectorAll(".variable-chip")

        .forEach(chip => {

            chip.addEventListener(
                "mousedown",
                e => {
            
                    e.preventDefault();
            
                    insertarVariable(
                        chip.textContent.trim()
                    );
            
                }
            );
        });

}




function cargarEstilosDocumentalesCompartidos() {
    const id = "cubika-document-print-css";
    if (document.getElementById(id)) return;

    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = new URL("../css/document-print.css", import.meta.url).href;
    document.head.appendChild(link);
}


/**
 * Calcula y dibuja separadores visuales cada vez que
 * el contenido supera la altura de una página A4.
 *
 * Los separadores son externos al contenido editable.
 */

/**
 * Calcula y dibuja las referencias visuales de salto
 * según las dimensiones reales de una hoja A4.
 *
 * La hoja mide 210 × 297 mm.
 * Los márgenes de impresión son:
 * - Superior: 10 mm
 * - Inferior: 6 mm
 *
 * Las guías son visuales y no forman parte del contenido.
 */
function actualizarGuiasPaginacion(editor) {

    const pagina = editor.closest(".editor-documento-pagina");

    const capa = pagina?.querySelector(
        ".editor-paginacion-guias"
    );

    if (!pagina || !capa) return;

    const anchoPagina = pagina.getBoundingClientRect().width;

    if (!anchoPagina) return;

    // Conversión de milímetros a píxeles según el ancho A4.
    const pixelesPorMm = anchoPagina / 210;

    const altoPaginaMm = 297;
    const margenSuperiorMm = 10;
    const margenInferiorMm = 6;

    const altoPagina = altoPaginaMm * pixelesPorMm;

    // Altura total ocupada por el contenido.
    const altoContenido = Math.max(
        pagina.scrollHeight,
        editor.offsetTop + editor.scrollHeight
    );

    // Número de saltos de página que deben representarse.
    const cantidadSeparadores = Math.floor(
        (altoContenido - 1) / altoPagina
    );

    capa.replaceChildren();

    for (let i = 1; i <= cantidadSeparadores; i++) {

        const separador = document.createElement("div");

        separador.className = "editor-paginacion-separador";

        // La franja comienza antes del límite de la página,
        // respetando el margen inferior de impresión.
        const posicion = (
            i * altoPaginaMm - margenInferiorMm
        ) * pixelesPorMm;

        // Representa el margen inferior y superior
        // alrededor del salto de página.
        const altoFranja = (
            margenInferiorMm + margenSuperiorMm
        ) * pixelesPorMm;

        separador.style.top = `${posicion}px`;
        separador.style.height = `${altoFranja}px`;

        capa.appendChild(separador);
    }
}


/**
 * Inicializa la actualización automática de las guías.
 */
function inicializarGuiasPaginacion(editor) {

    let framePendiente = null;

    const programarActualizacion = () => {

        if (framePendiente !== null) {
            cancelAnimationFrame(framePendiente);
        }

        framePendiente = requestAnimationFrame(() => {

            framePendiente = null;

            actualizarGuiasPaginacion(editor);

        });
    };

    // Permite actualizar las guías desde otras funciones del editor.
    editor.__actualizarGuiasPaginacion = programarActualizacion;

    // Escritura, borrado, pegado, deshacer, etc.
    editor.addEventListener(
        "input",
        programarActualizacion
    );

    // Cambios de dimensiones del contenido o de la hoja.
    if (typeof ResizeObserver !== "undefined") {

        const observador = new ResizeObserver(
            programarActualizacion
        );

        observador.observe(editor);

        const pagina = editor.closest(
            ".editor-documento-pagina"
        );

        if (pagina) {
            observador.observe(pagina);
        }

        editor.__observadorGuiasPaginacion = observador;
    }

    // Primera actualización.
    programarActualizacion();
}


function inicializarEditorDocumento(contenidoInicial = "") {

    cargarEstilosDocumentalesCompartidos();

    const editor = document.getElementById("contenido");
    if (!editor) return;

    const contenido = String(contenidoInicial ?? "");
    const pareceHTML = /<\/?[a-z][\s\S]*?>/i.test(contenido);

    if (pareceHTML) {
        // Las plantillas HTML existentes se conservan como marcado.
        editor.innerHTML = contenido;
    } else {
        // Las plantillas antiguas de texto plano se convierten en párrafos,
        // manteniendo el texto literal y sus saltos de línea.
        editor.replaceChildren();
        contenido.split(/\r?\n/).forEach(linea => {
            const parrafo = document.createElement("p");
            parrafo.textContent = linea || "\u00a0";
            editor.appendChild(parrafo);
        });
    }

    editor.querySelectorAll("p").forEach(parrafo => {
        if (!parrafo.hasAttribute("style")) {
            parrafo.style.margin = "0";
        }
    });

    inicializarGuiasPaginacion(editor);

    document
        .querySelectorAll(".editor-formato-btn[data-command]")
        .forEach(boton => {
            boton.addEventListener("mousedown", evento => {
                // Evita que el botón quite el foco y la selección del documento.
                evento.preventDefault();
            });

            boton.addEventListener("click", () => {
                editor.focus();
                document.execCommand(boton.dataset.command, false, null);

                editor.__actualizarGuiasPaginacion?.();
                
            });
        });
}


function insertarVariable(variable) {

    const editor = document.getElementById("contenido");
    if (!editor) return;

    editor.focus();

    const seleccion = window.getSelection();
    let rango = null;

    if (seleccion && seleccion.rangeCount > 0) {
        const rangoActual = seleccion.getRangeAt(0);
        if (editor.contains(rangoActual.commonAncestorContainer)) {
            rango = rangoActual;
        }
    }

    if (!rango) {
        rango = document.createRange();
        rango.selectNodeContents(editor);
        rango.collapse(false);
    }

    rango.deleteContents();

    const nodoVariable = document.createTextNode(variable);
    rango.insertNode(nodoVariable);
    rango.setStartAfter(nodoVariable);
    rango.collapse(true);

    seleccion.removeAllRanges();
    seleccion.addRange(rango);

    editor.__actualizarGuiasPaginacion?.();
}



function mostrarErrorEditor(
    mensaje = ""
) {

    const box =
        document.getElementById(
            "editorError"
        );

    if (!box)
        return;

    box.innerHTML =
        mensaje;

    box.style.display =
        mensaje
            ? "block"
            : "none";

}



function limpiarErrorEditor() {

    mostrarErrorEditor("");

}





async function guardarPlantilla(id = null) {

    limpiarErrorEditor();

    const nombre = document
        .getElementById("nombre")
        .value
        .trim();

    const descripcion = document
        .getElementById("descripcion")
        .value
        .trim();

    const tipo_documento = document
        .getElementById("tipo_documento")
        .value;

    const tipo_anexo = tipo_documento === "ANEXO"
        ? document.getElementById("tipo_anexo")?.value || null
        : null;
    
    const campos_modificables = tipo_anexo &&
        TIPOS_ANEXO[tipo_anexo]
            ? TIPOS_ANEXO[tipo_anexo].campos
            : [];
    

    const formato = document
        .getElementById("formato_contenido")
        .value;

    const contenidoHTML = document
        .getElementById("contenido")
        .innerHTML
        .trim();

    const archivoDocx = document
        .getElementById("archivoDocx")
        ?.files?.[0] ?? null;

    // =========================================
    // VALIDACIONES GENERALES
    // =========================================

    if (!tipo_documento) {
        mostrarErrorEditor(
            "Debe seleccionar el tipo de plantilla."
        );
        return false;
    }

    if (tipo_documento === "ANEXO" && !tipo_anexo) {

        mostrarErrorEditor(
            "Debe seleccionar el tipo de anexo."
        );
    
        return false;
    }

    if (!nombre) {
        mostrarErrorEditor(
            "Debe ingresar el nombre de la plantilla."
        );
        return false;
    }

    // =========================================
    // VALIDACIONES HTML
    // =========================================

    if (formato === "HTML") {

        const validacion = validarPlantilla(contenidoHTML);

        if (!validacion.valido) {
            mostrarErrorEditor(
                validacion.errores
                    .map(e => e.mensaje)
                    .join("<br>")
            );
            return false;
        }

        if (!contenidoHTML) {
            mostrarErrorEditor(
                "Debe ingresar el contenido de la plantilla."
            );
            return false;
        }
    }

    // =========================================
    // VALIDACIONES DOCX
    // =========================================

    const pathAnterior =
        id &&
        window.__plantillaDocxActual?.id === id
            ? window.__plantillaDocxActual.path
            : null;

    if (formato === "DOCX") {

        if (!archivoDocx && !pathAnterior) {
            mostrarErrorEditor(
                "Debes seleccionar un archivo DOCX."
            );
            return false;
        }

        if (
            archivoDocx &&
            !archivoDocx.name.toLowerCase().endsWith(".docx")
        ) {
            mostrarErrorEditor(
                "El archivo debe tener extensión .docx."
            );
            return false;
        }

        if (archivoDocx && archivoDocx.size === 0) {
            mostrarErrorEditor(
                "El archivo seleccionado está vacío."
            );
            return false;
        }
    }

    // =========================================
    // ASOCIACIONES
    // =========================================

    const constructoraIds = Array.from(
        document.querySelectorAll(
            "#panelConstructoras .opcion-constructora:checked"
        ),
        opcion => opcion.value
    );

    const cargoIds = Array.from(
        document.querySelectorAll(
            "#panelCargos .opcion-cargo:checked"
        ),
        opcion => opcion.value
    );

   
    // =========================================
    // CONTROL DE OPERACIÓN
    // =========================================

    let plantillaGuardada = null;
    let archivoSubidoPath = null;

    let registroGuardado = false;
    let asociacionesGuardadas = false;

    // Para nuevas plantillas, el UUID se genera
    // antes de crear el registro.
    const plantillaId = id || crypto.randomUUID();

    try {

        // =========================================
        // PREPARAR DATOS
        // =========================================

        const datos = {
            nombre,
            descripcion,
            tipo_documento,
            formato_contenido: formato,

            tipo_anexo,
            campos_modificables,

            contenido: formato === "HTML"
                ? contenidoHTML
                : null,

            archivo_docx_path: formato === "HTML"
                ? null
                : pathAnterior
        };

        // =========================================
        // NUEVA PLANTILLA
        // =========================================

        if (!id) {

            let rutaDocxNueva = null;

            // Generar la ruta antes de crear el registro.
            if (formato === "DOCX") {

                rutaDocxNueva =
                    plantillasDocumentoService.generarRutaArchivoDocx(
                        plantillaId,
                        archivoDocx
                    );

                // La ruta definitiva queda registrada
                // antes de intentar subir el archivo.
                datos.archivo_docx_path = rutaDocxNueva;
            }

            // Crear plantilla y asociaciones.
            plantillaGuardada =
                await plantillasDocumentoService.create(
                    plantillaId,
                    datos,
                    constructoraIds,
                    cargoIds
                );

            registroGuardado = true;
            asociacionesGuardadas = true;

            // =====================================
            // SUBIR DOCX DESPUÉS DE CREAR REGISTRO
            // =====================================

            if (formato === "DOCX") {

                archivoSubidoPath =
                    await plantillasDocumentoService.subirArchivoDocx(
                        plantillaId,
                        archivoDocx,
                        rutaDocxNueva
                    );
            }

        } else {

            // =========================================
            // EDICIÓN DE PLANTILLA EXISTENTE
            // =========================================

            // La plantilla ya existe, por lo que podemos
            // subir primero el nuevo documento.

            if (formato === "DOCX" && archivoDocx) {

                archivoSubidoPath =
                    await plantillasDocumentoService.subirArchivoDocx(
                        plantillaId,
                        archivoDocx
                    );

                datos.archivo_docx_path = archivoSubidoPath;
            }

            plantillaGuardada =
                await plantillasDocumentoService.update(
                    id,
                    datos
                );

            registroGuardado = true;

            // Actualizar asociaciones.
            await plantillasDocumentoService.guardarAsociaciones(
                plantillaGuardada.id,
                constructoraIds,
                cargoIds
            );

            asociacionesGuardadas = true;
        }

        // =========================================
        // ELIMINAR DOCX ANTERIOR
        // =========================================

        // Solo eliminar después de guardar correctamente
        // la plantilla y sus asociaciones.

        if (
            pathAnterior &&
            (
                formato === "HTML" ||
                (
                    archivoSubidoPath &&
                    pathAnterior !== archivoSubidoPath
                )
            )
        ) {

            try {

                await plantillasDocumentoService.eliminarArchivoDocx(
                    pathAnterior
                );

            } catch (errorLimpieza) {

                console.error(
                    "La plantilla se guardó, pero no se pudo eliminar el DOCX anterior:",
                    errorLimpieza
                );
            }
        }

        // =========================================
        // FINALIZAR
        // =========================================

        navigate("construction_plantillas");

        return true;

    } catch (error) {

        console.error(
            "Error al guardar plantilla:",
            error
        );

        // Si la subida falló después de crear el registro,
        // este conserva la ruta prevista para permitir
        // reintentar cargando un nuevo archivo.

        if (registroGuardado && formato === "DOCX" && !archivoSubidoPath) {

            mostrarErrorEditor(
                "La plantilla fue creada, pero no se pudo subir el documento Word. " +
                "Puedes volver a editarla y seleccionar nuevamente el archivo DOCX."
            );

        } else if (registroGuardado && !asociacionesGuardadas) {

            mostrarErrorEditor(
                "La información de la plantilla se guardó, " +
                "pero no fue posible actualizar sus asociaciones. " +
                "Puedes intentar guardar nuevamente las asociaciones."
            );

        } else {

            mostrarErrorEditor(
                error?.message
                    ? `No fue posible guardar la plantilla: ${error.message}`
                    : "No fue posible guardar la plantilla."
            );
        }

        return false;
    }
}
