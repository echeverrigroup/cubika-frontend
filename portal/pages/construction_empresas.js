import { storageService } from "../js/services/storageService.js";

import {
    vincularFormatoRut
} from "../utils/rutFormatter.js";

import { constructorasService }
from "../services/constructorasService.js";

import { obrasService }
from "../services/obrasService.js";

import { empresasService }
from "../services/empresasService.js";

import { geograficaService }
from "../services/geograficaService.js";

import {
    mostrarFormularioNuevaObra,
    editarObra,
    cambiarEstadoObra
} from "./construction_obras.js";

import {

    showConfirmModal,
    showFormModal,
    setModalLoading,
    setModalError

}
from "../components/modal.js";


let servicioActivo =
    empresasService;

let tipoEntidadActivo =
    "mandante";



export async function renderConstructionEmpresas() {

    const content =
        document.querySelector(".content");

    content.innerHTML = `


        <div class="page-header">
        
            <h1>
                ${
                    tipoEntidadActivo === "obra"
                        ? "Obras"
                        : tipoEntidadActivo === "constructora"
                            ? "Constructoras"
                            : "Empresas"
                }
            </h1>
        
            <button
                id="btnNuevaEmpresa"
                class="btn-primary">

               ${
                    tipoEntidadActivo === "obra"
                        ? "+ Nueva Obra"
                        : tipoEntidadActivo === "constructora"
                            ? "+ Nueva Constructora"
                            : "+ Nueva Empresa"
                }
            </button>

        </div>



        <div class="cubika-tabs">
        
            <button
                id="tabMandantes"
                class="cubika-tab ${
                    tipoEntidadActivo === "mandante" ? "active" : ""
                }">
                Mandantes
            </button>
        
            <button
                id="tabConstructoras"
                class="cubika-tab ${
                    tipoEntidadActivo === "constructora" ? "active" : ""
                }">
                Constructoras
            </button>
        
            <button
                id="tabObras"
                class="cubika-tab ${
                    tipoEntidadActivo === "obra" ? "active" : ""
                }">
                Obras
            </button>
        
        </div>
        
        <div class="crud-workspace">
        
            <div class="table-filters">
                <input
                    id="buscarEmpresa"
                    class="cubika-input"
                    type="text"
                    placeholder="${
                        tipoEntidadActivo === "obra"
                            ? "Buscar obra..."
                            : "Buscar empresa..."
                    }"
                >
            </div>
        
            <div id="empresasTable" class="crud-table-shadow">
                Cargando...
            </div>
        
        </div>


    `;


    await cargarEntidades();


    document
        .getElementById("buscarEmpresa")
        .addEventListener(
            "keyup",
            cargarEntidades
        );


    document
    .getElementById("btnNuevaEmpresa")
    ?.addEventListener("click", () => {

        if (tipoEntidadActivo === "obra") {

            mostrarFormularioNuevaObra(cargarEntidades);
        
            return;
        }

        mostrarFormularioNuevaEmpresa();

    });


    document
    .getElementById("tabMandantes")
    ?.addEventListener("click", () => {

        servicioActivo =
            empresasService;

        tipoEntidadActivo =
            "mandante";

        renderConstructionEmpresas();

    });


document
    .getElementById("tabConstructoras")
    ?.addEventListener("click", () => {

        servicioActivo =
            constructorasService;

        tipoEntidadActivo =
            "constructora";

        renderConstructionEmpresas();

    });


    document
    .getElementById("tabObras")
    ?.addEventListener("click", () => {

        servicioActivo =
            obrasService;

        tipoEntidadActivo =
            "obra";

        renderConstructionEmpresas();

    });

}



function configurarFormatoRutEmpresa() {

    const rutEmpresa =
        document.getElementById("rut");

    const rutRepresentante =
        document.getElementById("rutRepresentante");

    if (rutEmpresa) {
        vincularFormatoRut(rutEmpresa);
    }

    if (rutRepresentante) {
        vincularFormatoRut(rutRepresentante);
    }

}




function configurarNombreEnMayusculas() {

    const inputNombre = document.getElementById("nombre");

    if (!inputNombre) return;

    // Normalizar también el valor inicial (edición).
    inputNombre.value = inputNombre.value.toUpperCase();

    // Convertir automáticamente mientras se escribe o pega.
    inputNombre.addEventListener("input", () => {

        const posicion = inputNombre.selectionStart;

        inputNombre.value = inputNombre.value.toUpperCase();

        // Mantener la posición del cursor.
        inputNombre.setSelectionRange(posicion, posicion);

    });

}




async function cargarEntidades() {

    const table =
        document.getElementById("empresasTable");

    const filtro =
        document
            .getElementById("buscarEmpresa")
            ?.value
            .trim()
            .toUpperCase();

    let entidades =
        await servicioActivo.getAll();

    /*
     * =====================================================
     * FILTRO
     * =====================================================
     */

    if (filtro) {

        if (tipoEntidadActivo === "obra") {

            entidades =
                entidades.filter(obra =>
                    `
                    ${obra.nombre ?? ""}
                    ${obra.constructora?.nombre ?? ""}
                    ${obra.region?.nombre ?? ""}
                    ${obra.comuna?.nombre ?? ""}
                    `
                        .toUpperCase()
                        .includes(filtro)
                );

        } else {

            entidades =
                entidades.filter(empresa =>
                    `
                    ${empresa.nombre ?? ""}
                    ${empresa.rut ?? ""}
                    `
                        .toUpperCase()
                        .includes(filtro)
                );
        }
    }


    /*
     * =====================================================
     * OBRAS
     * =====================================================
     */

    if (tipoEntidadActivo === "obra") {

        cargarTablaObras(entidades);

        return;
    }


    /*
     * =====================================================
     * MANDANTES / CONSTRUCTORAS
     * =====================================================
     */

    let html = `
        <table class="cubika-table">

            <thead>

                <tr>

                    <th>Nombre</th>

                    <th>RUT</th>

                    <th>Estado</th>

                    <th>Acciones</th>

                </tr>

            </thead>

            <tbody>
    `;


    if (!entidades.length) {

        html += `
            <tr>

                <td
                    colspan="4"
                    style="text-align:center;padding:30px;"
                >
                    No existen empresas registradas.
                </td>

            </tr>
        `;
    }


    entidades.forEach(empresa => {

        html += `
            <tr>

                <td>
                    ${empresa.nombre}
                </td>

                <td>
                    ${empresa.rut ?? ""}
                </td>

                <td>

                    <span class="
                        estado-badge
                        ${empresa.estado === "Activo"
                            ? "activo"
                            : "inactivo"}"
                    >

                        ${empresa.estado}

                    </span>

                </td>

                <td>

                    <button
                        class="btn-edit"
                        data-id="${empresa.id}"
                    >
                        Editar
                    </button>

                    <button
                        class="
                            ${empresa.estado === "Activo"
                                ? "btn-danger"
                                : "btn-restore"}
                            btn-toggle-estado
                        "
                        data-id="${empresa.id}"
                    >

                        ${empresa.estado === "Activo"
                            ? "Desactivar"
                            : "Activar"}

                    </button>

                </td>

            </tr>
        `;
    });


    html += `
            </tbody>

        </table>
    `;


    table.innerHTML = html;


    /*
     * =====================================================
     * ACCIONES MANDANTES / CONSTRUCTORAS
     * =====================================================
     */

    table
        .querySelectorAll(".btn-edit")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                editarEmpresa(btn.dataset.id);

            });

        });


    table
        .querySelectorAll(".btn-toggle-estado")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                cambiarEstadoEmpresa(
                    btn.dataset.id
                );

            });

        });
}



function cargarTablaObras(obras) {

    const table =
        document.getElementById("empresasTable");


    let html = `
        <table class="cubika-table">

            <thead>

                <tr>

                    <th>Obra</th>

                    <th>Constructora</th>

                    <th>Región</th>

                    <th>Comuna</th>

                    <th>Estado</th>

                    <th>Acciones</th>

                </tr>

            </thead>

            <tbody>
    `;


    if (!obras.length) {

        html += `
            <tr>

                <td
                    colspan="6"
                    style="text-align:center;padding:30px;"
                >
                    No existen obras registradas.
                </td>

            </tr>
        `;
    }


    obras.forEach(obra => {

        html += `
            <tr>

                <td>
                    ${obra.nombre ?? ""}
                </td>

                <td>
                    ${obra.constructora?.nombre ?? ""}
                </td>

                <td>
                    ${obra.region?.nombre ?? ""}
                </td>

                <td>
                    ${obra.comuna?.nombre ?? ""}
                </td>

                <td>

                    <span class="
                        estado-badge
                        ${obra.estado === "Activa"
                            ? "activo"
                            : "inactivo"}"
                    >

                        ${obra.estado ?? ""}

                    </span>

                </td>

                <td>

                    <button
                        class="btn-edit"
                        data-id="${obra.id}"
                    >
                        Editar
                    </button>

                    <button
                        class="
                            ${obra.estado === "Activa"
                                ? "btn-danger"
                                : "btn-restore"}
                            btn-toggle-estado
                        "
                        data-id="${obra.id}"
                    >

                        ${obra.estado === "Activa"
                            ? "Desactivar"
                            : "Activar"}

                    </button>

                </td>

            </tr>
        `;
    });


    html += `
            </tbody>

        </table>
    `;


    table.innerHTML = html;


    /*
     * =====================================================
     * EDITAR OBRA
     * =====================================================
     */

    table
        .querySelectorAll(".btn-edit")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                editarObra(
                    btn.dataset.id,
                    cargarEntidades
                );

            });

        });


    /*
     * =====================================================
     * CAMBIAR ESTADO OBRA
     * =====================================================
     */

    table
        .querySelectorAll(".btn-toggle-estado")
        .forEach(btn => {

            btn.addEventListener("click", () => {

                cambiarEstadoObra(
                    btn.dataset.id,
                    cargarEntidades
                );

            });

        });
}




export async function mostrarFormularioNuevaEmpresa(
    onSuccess = null,
    desdeWizard = false,
    tipoEntidad = tipoEntidadActivo
) {

    showFormModal({

        title:

           tipoEntidad === "constructora"

                ? "Nueva Constructora"

                : "Nueva Empresa Mandante",


        content:

            tipoEntidad === "constructora"

                ? obtenerFormularioConstructora()

                : obtenerFormularioMandante(),


        submitText: "Guardar",

        size: "large",

        onSubmit:

            tipoEntidad === "constructora"
        
                ? crearConstructora
        
                : () => crearEmpresa(
                    !desdeWizard
                ),
        
        onSuccess:
            onSuccess

    });

    configurarFormatoRutEmpresa();

    configurarNombreEnMayusculas();


       if (
        tipoEntidad !== "constructora"
        ) {

            configurarVistaPreviaLogo();

           configurarVistaPreviaFirma();
           

        await cargarRegionesEmpresa();

        await cargarRegionesRepresentante();


        document
            .getElementById("region")
            .addEventListener(
                "change",
                async e => {

                    await cargarComunasEmpresa(
                        e.target.value
                    );

                }
            );


        document
            .getElementById(
                "regionRepresentante"
            )
            .addEventListener(
                "change",
                async e => {

                    await cargarComunasRepresentante(
                        e.target.value
                    );

                }
            );

    }

    else {

        await configurarUbicacionConstructora();
    
    }

}



function obtenerFormularioMandante(
    
    empresa = null
){

    return `

        <form id="formEmpresa">

            <div class="empresa-layout">

                <!-- EMPRESA -->

                <div class="empresa-section">

                    <h3>

                        Datos de la Empresa

                    </h3>

                    <div class="form-group">

                        <label>Razón social</label>

                        <input
                            id="nombre"
                            type="text"
                            class="cubika-input"
                            value="${empresa?.nombre ?? ""}"
                            placeholder="Nombre de la empresa..."
                            required>

                    </div>


                    <div class="form-group">

                        <label>RUT</label>

                        <input
                            id="rut"
                            class="cubika-input"
                            type="text"
                            value="${empresa?.rut ?? ""}">

                    </div>
                    
                    

                    <div class="form-group">

                        <label>Email</label>
                    
                        <input
                            id="email"
                            type="email"
                            class="cubika-input"
                            value="${empresa?.email ?? ""}">
                    
                    </div>


                    
                    <div class="form-group">

                        <label>Dirección</label>

                        <input
                            id="direccion"
                            class="cubika-input"
                            type="text"
                            value="${empresa?.direccion ?? ""}">

                    </div>
                    
                    

                <div class="cubika-form-grid">

                    <div class="form-group">

                        <label>Región</label>

                        <select
                            id="region"
                            class="cubika-select">

                            <option value="">
                                Seleccione una región
                            </option>

                        </select>

                    </div>


                    <div class="form-group">

                        <label>Comuna</label>

                        <select
                            id="comuna"
                            class="cubika-select">

                            <option value="">
                                Seleccione una comuna
                            </option>

                        </select>

                    </div>

                    
                </div>

                <!-- LOGO DE LA EMPRESA -->
                <div class="form-group">
                        <label for="logoEmpresa">Logo de la empresa</label>
                    
                        <div class="empresa-logo-row">
                            
                            <div class="empresa-logo-file">
                                <input
                                    id="logoEmpresa"
                                    type="file"
                                    accept=".jpg,.jpeg,image/jpeg"
                                    class="cubika-input"
                                />
    
                            
                                <div id="nombreLogoActual" class="empresa-logo-filename">
                                    Ningún logo cargado
                                </div>
    
                                
                            </div>
    
                            <button
                                    type="button"
                                    id="btnVerLogoEmpresa"
                                    class="btn-ver-logo"
                                    disabled
                                >
                                    <span class="btn-ver-logo-icon">◉</span>
                                    Ver
                                </button>
    
                        </div>
                    
                        <small class="empresa-logo-hint">
                            JPG · Opcional · Puedes cambiarlo cuando quieras.
                        </small>
                    </div>


                </div>


                <!-- REPRESENTANTE -->

                <div class="empresa-section">

                    <h3>

                        Datos del Representante Legal

                    </h3>


                    <div class="form-group">

                        <label>Nombre</label>

                        <input
                            id="representante"
                            type="text"
                            class="cubika-input"
                            value="${empresa?.representante_legal ?? ""}"
                            placeholder="Nombre del representante legal..."
                            required>
                            
                    </div>


                    <div class="form-group">

                        <label>RUT</label>

                        <input
                            id="rutRepresentante"
                            type="text"
                            value="${
                                empresa?.rut_representante ?? ""
                            }">

                    </div>


                    <div class="form-group">

                        <label>Dirección</label>

                        <input
                            id="direccionRepresentante"
                            type="text"
                            value="${
                                empresa?.direccion_representante ?? ""
                            }">

                    </div>


                    <div class="cubika-form-grid">


                    <div class="form-group">

                        <label>Región</label>

                        <select
                            id="regionRepresentante"
                            class="cubika-select">

                            <option value="">
                                Seleccione una región
                            </option>

                        </select>

                    </div>


                    <div class="form-group">

                        <label>Comuna</label>

                        <select
                            id="comunaRepresentante"
                            class="cubika-select">

                            <option value="">
                                Seleccione una comuna
                            </option>

                        </select>

                    </div>

                </div>

    

                
                
                <!-- FIRMA DEL REPRESENTANTE LEGAL -->
                <div class="form-group">
                    <label for="firmaRepresentante">
                        Firma del representante legal
                    </label>
                
                    <div class="empresa-logo-row">
                
                        <div class="empresa-logo-file">
                            <input
                                id="firmaRepresentante"
                                type="file"
                                accept=".jpg,.jpeg,image/jpeg"
                                class="cubika-input"
                            />
                
                            <div
                                id="nombreFirmaActual"
                                class="empresa-logo-filename">
                                Ninguna firma cargada
                            </div>
                        </div>
                
                        <button
                            type="button"
                            id="btnVerFirmaRepresentante"
                            class="btn-ver-logo"
                            disabled>
                            <span class="btn-ver-logo-icon">◉</span>
                            Ver
                        </button>
                
                    </div>
                
                    <small class="empresa-logo-hint">
                        JPG · Opcional · Firma digitalizada del representante legal.
                    </small>
                </div>




                </div>


        </div>


            <div
                id="modalFormError"
                class="form-error"
                style="display:none;">
            </div>

        </form>

    `;
}




function configurarVistaPreviaLogo(urlExistente = null) {

    const nombreLogo = document.getElementById("nombreLogoActual");
    
    const input = document.getElementById("logoEmpresa");
    const botonVer = document.getElementById("btnVerLogoEmpresa");

    if (!input || !botonVer) return;

    let urlLogo = urlExistente;
    let objectUrlActual = null;

    botonVer.disabled = !urlLogo;
        
        if (nombreLogo) {
            nombreLogo.textContent = urlExistente
                ? "Logo actual: logo.jpg"
                : "Ningún logo cargado";
        
            nombreLogo.classList.toggle("has-logo", Boolean(urlExistente));
        }

    input.addEventListener("change", () => {
        const archivo = input.files?.[0];

        if (!archivo) return;

        if (archivo.type !== "image/jpeg") {
            input.value = "";
            setModalError("Selecciona una imagen en formato JPG.");
            return;
        }

        if (objectUrlActual) {
            URL.revokeObjectURL(objectUrlActual);
            objectUrlActual = null;
        }

        objectUrlActual = URL.createObjectURL(archivo);
        urlLogo = objectUrlActual;
        botonVer.disabled = false;
    });

    botonVer.addEventListener("click", () => {
        if (!urlLogo) return;

        const ventana = window.open(urlLogo, "_blank", "noopener,noreferrer");

        if (!ventana) {
            setModalError(
                "El navegador bloqueó la ventana. Permite abrir ventanas emergentes para ver el logo."
            );
        }
    });
}





function configurarVistaPreviaFirma(urlExistente = null) {

    const nombreFirma =
        document.getElementById("nombreFirmaActual");

    const input =
        document.getElementById("firmaRepresentante");

    const botonVer =
        document.getElementById("btnVerFirmaRepresentante");

    if (!input || !botonVer) return;

    let urlFirma = urlExistente;
    let objectUrlActual = null;

    botonVer.disabled = !urlFirma;

    if (nombreFirma) {
        nombreFirma.textContent = urlExistente
            ? "Firma actual: firma_representante.jpg"
            : "Ninguna firma cargada";

        nombreFirma.classList.toggle(
            "has-logo",
            Boolean(urlExistente)
        );
    }

    input.addEventListener("change", () => {

        const archivo = input.files?.[0];

        if (!archivo) return;

        if (archivo.type !== "image/jpeg") {
            input.value = "";
            setModalError(
                "Selecciona una firma en formato JPG."
            );
            return;
        }

        if (objectUrlActual) {
            URL.revokeObjectURL(objectUrlActual);
            objectUrlActual = null;
        }

        objectUrlActual = URL.createObjectURL(archivo);
        urlFirma = objectUrlActual;

        botonVer.disabled = false;

        if (nombreFirma) {
            nombreFirma.textContent = archivo.name;
            nombreFirma.classList.add("has-logo");
        }
    });

    botonVer.addEventListener("click", () => {

        if (!urlFirma) return;

        const ventana = window.open(
            urlFirma,
            "_blank",
            "noopener,noreferrer"
        );

        if (!ventana) {
            setModalError(
                "El navegador bloqueó la ventana. " +
                "Permite abrir ventanas emergentes para ver la firma."
            );
        }
    });
}




function obtenerFormularioConstructora(constructora = null) {

    const usarDireccionConstructora = Boolean(
        constructora?.direccion &&
        constructora.direccion === constructora.direccion_representante &&
        String(constructora.region_id ?? "") ===
            String(constructora.region_representante_id ?? "") &&
        String(constructora.comuna_id ?? "") ===
            String(constructora.comuna_representante_id ?? "")
    );

    return `
        <form id="formConstructora">

            <div class="empresa-layout">

                <!-- COLUMNA 1: CONSTRUCTORA -->
                <div class="empresa-section">

                    <h3>Datos de la Constructora</h3>

                    <div class="form-group">
                        <label>Razón Social</label>
                        <input
                            id="nombre"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.nombre ?? ""}"
                            placeholder="Nombre de la constructora..."
                            required>
                    </div>

                    <div class="form-group">
                        <label>RUT</label>
                        <input
                            id="rut"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.rut ?? ""}">
                    </div>

                    <div class="form-group">
                        <label>Email</label>
                        <input
                            id="email"
                            type="email"
                            class="cubika-input"
                            value="${constructora?.email ?? ""}">
                    </div>

                    <div class="form-group">
                        <label>Dirección</label>
                        <input
                            id="direccion"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.direccion ?? ""}">
                    </div>

                    <div class="cubika-form-grid">

                        <div class="form-group">
                            <label>Región</label>
                            <select
                                id="region"
                                class="cubika-select">

                                <option value="">
                                    Seleccione una región
                                </option>

                            </select>
                        </div>

                        <div class="form-group">
                            <label>Comuna</label>
                            <select
                                id="comuna"
                                class="cubika-select">

                                <option value="">
                                    Seleccione una comuna
                                </option>

                            </select>
                        </div>

                    </div>

                </div>


                <!-- COLUMNA 2: REPRESENTANTE -->
                <div class="empresa-section">

                    <h3>Representante Legal</h3>

                    <div class="form-group">
                        <label>Nombre del Representante</label>
                        <input
                            id="representante"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.representante_legal ?? ""}"
                            placeholder="Nombre del representante legal..."
                            required>
                    </div>

                    <div class="form-group">
                        <label>RUT del Representante</label>
                        <input
                            id="rutRepresentante"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.rut_representante ?? ""}">
                    </div>

                    <div class="form-group">

                              <div style="
                                    display:flex;
                                    justify-content:space-between;
                                    align-items:center;
                                    gap:6px;
                                    
                                    flex-wrap:wrap;
                                ">

                            <label>
                                Dirección
                            </label>


                            <label style="
                                display:flex;
                                justify-content:space-between;
                                align-items:center;
                                gap:3px;
                                margin-top:0;
                                margin-bottom:0;
                                font-size:12px;
                                font-weight:500;
                                cursor:pointer;
                            ">

                                <input
                                    id="usarDireccionConstructora"
                                    type="checkbox"
                                    ${usarDireccionConstructora ? "checked" : ""}>

                                Usar la misma dirección de Constructora

                            </label>

                        </div>

                        <input
                            id="direccionRepresentante"
                            type="text"
                            class="cubika-input"
                            value="${constructora?.direccion_representante ?? ""}">

                    </div>

                    <div class="cubika-form-grid">

                        <div class="form-group">

                            <label>Región</label>

                            <select
                                id="regionRepresentante"
                                class="cubika-select">

                                <option value="">
                                    Seleccione una región
                                </option>

                            </select>

                        </div>

                        <div class="form-group">

                            <label>Comuna</label>

                            <select
                                id="comunaRepresentante"
                                class="cubika-select">

                                <option value="">
                                    Seleccione una comuna
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

            </div>

            <div
                id="modalFormError"
                class="form-error"
                style="display:none;">
            </div>

        </form>
    `;
}


async function crearEmpresa(
        actualizarListado = true
    ) {

    const nombre =
        document
            .getElementById("nombre")
            .value
            .trim()
            .toUpperCase();

    const rut =
        document
            .getElementById("rut")
            .value
            .trim();

    const direccion =
    document
        .getElementById("direccion")
        .value
        .trim();

    const email =
    document
        .getElementById("email")
        .value
        .trim();


    const region_id =
        document
            .getElementById("region")
            .value;
    
    
    const comuna_id =
        document
            .getElementById("comuna")
            .value;
    
    
    const representante_legal =
        document
            .getElementById("representante")
            .value
            .trim();
    
    
    const rut_representante =
        document
            .getElementById("rutRepresentante")
            .value
            .trim();
    
    
    const direccion_representante =
        document
            .getElementById(
                "direccionRepresentante"
            )
            .value
            .trim();
    
    
    const region_representante_id =
        document
            .getElementById(
                "regionRepresentante"
            )
            .value;
    
    
    const comuna_representante_id =
        document
            .getElementById(
                "comunaRepresentante"
            )
            .value;
    

    if (!nombre) {

    setModalError(
        "Debe ingresar el nombre de la empresa."
    );

    document.getElementById("nombre").focus();

    return false;

}

if (!rut) {

    setModalError(
        "Debe ingresar el RUT de la empresa."
    );

    document.getElementById("rut").focus();

    return false;

}

    try {

        setModalLoading(true);
    
        const nuevaEmpresa =
            await servicioActivo.create({
        
                nombre,
        
                rut,
        
                direccion,
        
                email,
        
                region_id: region_id || null,
        
                comuna_id: comuna_id || null,
        
                representante_legal,
        
                rut_representante,
        
                direccion_representante,
        
                region_representante_id:
                    region_representante_id || null,
        
                comuna_representante_id:
                    comuna_representante_id || null,
        
                estado: "Activo"
        
            });
        

        const archivoLogo =
            document.getElementById("logoEmpresa")?.files?.[0];
        
        if (archivoLogo) {
            const resultadoLogo = await storageService.uploadLogoEmpresa({
                empresaId: nuevaEmpresa.id,
                imagen: archivoLogo
            });
        
            await empresasService.actualizarLogo(
                nuevaEmpresa.id,
                resultadoLogo.path
            );
        }


        
        const archivoFirma =
            document.getElementById("firmaRepresentante")?.files?.[0];
        
        if (archivoFirma) {
        
            const resultadoFirma =
                await storageService.uploadFirmaRepresentante({
                    empresaId: nuevaEmpresa.id,
                    imagen: archivoFirma
                });
        
            await empresasService.actualizarFirmaRepresentante(
                nuevaEmpresa.id,
                resultadoFirma.path
            );
        }

        
    
        if (actualizarListado) {
        
            await cargarEntidades();
        
        }
    
        setModalLoading(false);

        return nuevaEmpresa;
    
    }
        
    catch(error){
    
        console.error(error);
    
        setModalLoading(false);
    
        setModalError(
            "No fue posible guardar la empresa."
        );
    
        return false;
    
    }
    
}



async function editarEmpresa(id) {

    const empresa =
        await servicioActivo.getById(id);

    if (!empresa)
        return;

    showFormModal({

        title:

            tipoEntidadActivo === "constructora"

                ? "Editar Constructora"

                : "Editar Empresa Mandante",

        content:

            tipoEntidadActivo === "constructora"

                ? obtenerFormularioConstructora(empresa)

                : obtenerFormularioMandante(empresa),

        submitText: "Actualizar",

        size: "large",

        onSubmit: () =>

            tipoEntidadActivo === "mandante"

                ? actualizarEmpresa(id)

                : actualizarConstructora(id)

    });


    configurarFormatoRutEmpresa();

    configurarNombreEnMayusculas();


    if (
        tipoEntidadActivo === "mandante"
    ) {

        let logoUrl = null;

        if (empresa.logo_path) {
            try {
                logoUrl = await storageService.createSignedUrlLogo(
                    empresa.logo_path
                );
            } catch (error) {
                console.error("No fue posible cargar el logo existente:", error);
            }
        }
        
        configurarVistaPreviaLogo(logoUrl);


        
        let firmaUrl = null;
        
        if (empresa.firma_representante_path) {
            try {
                firmaUrl =
                    await storageService.createSignedUrlFirmaRepresentante(
                        empresa.firma_representante_path
                    );
            } catch (error) {
                console.error(
                    "No fue posible cargar la firma existente:",
                    error
                );
            }
        }
        
        configurarVistaPreviaFirma(firmaUrl);

        

        await cargarRegionesEmpresa(
            empresa.region_id
        );


        await cargarComunasEmpresa(

            empresa.region_id,

            empresa.comuna_id

        );


        await cargarRegionesRepresentante(

            empresa.region_representante_id

        );


        await cargarComunasRepresentante(

            empresa.region_representante_id,

            empresa.comuna_representante_id

        );


        document
            .getElementById("region")
            .addEventListener(
                "change",
                async e => {

                    await cargarComunasEmpresa(
                        e.target.value
                    );

                }
            );


        document
            .getElementById(
                "regionRepresentante"
            )
            .addEventListener(
                "change",
                async e => {

                    await cargarComunasRepresentante(
                        e.target.value
                    );

                }
            );

    }

    else {
    
        await configurarUbicacionConstructora(empresa);
    
    }

}



async function actualizarEmpresa(id) {

    const nombre =
        document
            .getElementById("nombre")
            .value
            .trim()
            .toUpperCase();

    const rut =
        document
            .getElementById("rut")
            .value
            .trim();

    const direccion =
    document
        .getElementById("direccion")
        .value
        .trim();

    const email =
    document
        .getElementById("email")
        .value
        .trim();


    const region_id =
        document
            .getElementById("region")
            .value;
    
    
    const comuna_id =
        document
            .getElementById("comuna")
            .value;
    
    
    const representante_legal =
        document
            .getElementById("representante")
            .value
            .trim();
    
    
    const rut_representante =
        document
            .getElementById("rutRepresentante")
            .value
            .trim();
    
    
    const direccion_representante =
        document
            .getElementById(
                "direccionRepresentante"
            )
            .value
            .trim();
    
    
    const region_representante_id =
        document
            .getElementById(
                "regionRepresentante"
            )
            .value;
    
    
    const comuna_representante_id =
        document
            .getElementById(
                "comunaRepresentante"
            )
            .value;
    


    if (!nombre) {

    setModalError(
        "Debe ingresar el nombre de la empresa."
    );

    document.getElementById("nombre").focus();

    return false;

}

if (!rut) {

    setModalError(
        "Debe ingresar el RUT de la empresa."
    );

    document.getElementById("rut").focus();

    return false;

}

    try {

        setModalLoading(true);

        const archivoLogo =
            document.getElementById("logoEmpresa")?.files?.[0];

        
        const archivoFirma =
            document.getElementById("firmaRepresentante")?.files?.[0];
        
        if (archivoFirma) {
        
            const resultadoFirma =
                await storageService.uploadFirmaRepresentante({
                    empresaId: id,
                    imagen: archivoFirma
                });
        
            await empresasService.actualizarFirmaRepresentante(
                id,
                resultadoFirma.path
            );
        }

        
        await empresasService.update(id, {
        
            nombre,
            rut,
            direccion,
            email,
        
            region_id:
                region_id || null,
        
            comuna_id:
                comuna_id || null,
        
            representante_legal,
            rut_representante,
            direccion_representante,
        
            region_representante_id:
                region_representante_id || null,
        
            comuna_representante_id:
                comuna_representante_id || null,
        
            estado: "Activo"
        
        });
        
        if (archivoLogo) {
        
            const resultadoLogo =
                await storageService.uploadLogoEmpresa({
                    empresaId: id,
                    imagen: archivoLogo
                });
        
            await empresasService.actualizarLogo(
                id,
                resultadoLogo.path
            );
        
        }

        await cargarEntidades();

        setModalLoading(false);
        
        return true;

    }

    catch (error) {

        console.error(error);
    
        setModalLoading(false);
    
        setModalError(
            "No fue posible actualizar la empresa."
        );
    
        return false;
    
    }

}


async function cambiarEstadoEmpresa(id) {

    const empresa =
        await servicioActivo.getById(id);

    if (!empresa)
        return;

    const nuevoEstado =
        empresa.estado === "Activo"
            ? "Inactivo"
            : "Activo";

    const accion =
        nuevoEstado === "Activo"
            ? "Activar"
            : "Desactivar";

    showConfirmModal({

        title: `${accion} empresa`,

        message: `

            La empresa
            <strong>${empresa.nombre}</strong>

            será marcada como
            <strong>${nuevoEstado}</strong>.

        `,

        onConfirm: async () => {

            try {

                if (tipoEntidadActivo === "constructora") {

                    await constructorasService.cambiarEstado(
                        id,
                        nuevoEstado
                    );
                
                } else {
                
                    await empresasService.cambiarEstado(
                            id,
                            nuevoEstado
                        );
                
                }

                
                await cargarEntidades();

                return true;

            }

            catch (error) {

                console.error(error);

                return false;

            }

        }

    });

}


async function cargarRegionesEmpresa(
    regionSeleccionada = null
){

    const regiones =
        await geograficaService
            .getRegiones();

    const select =
        document.getElementById(
            "region"
        );

    select.innerHTML = `

        <option value="">
            Seleccione una región
        </option>

    `;

    regiones.forEach(region=>{

        select.innerHTML += `

            <option
                value="${region.id}"
                ${
                    region.id ==
                    regionSeleccionada

                    ? "selected"
                    : ""
                }
            >

                ${region.nombre}

            </option>

        `;

    });

}



async function cargarComunasEmpresa(

    regionId,

    comunaSeleccionada = null

){

    const select =
        document.getElementById(
            "comuna"
        );

    select.innerHTML = `

        <option value="">
            Seleccione una comuna
        </option>

    `;

    if(!regionId)
        return;

    const comunas =
        await geograficaService
            .getComunas(regionId);

    comunas.forEach(comuna=>{

        select.innerHTML += `

            <option
                value="${comuna.id}"

                ${
                    comuna.id ==
                    comunaSeleccionada

                    ? "selected"
                    : ""
                }

            >

                ${comuna.nombre}

            </option>

        `;

    });

}



async function cargarRegionesRepresentante(regionSeleccionada = null){

    const regiones =
        await geograficaService
            .getRegiones();

    const select =
        document.getElementById(
            "regionRepresentante"
        );

    select.innerHTML = `

        <option value="">
            Seleccione una región
        </option>

    `;

    regiones.forEach(region=>{

        select.innerHTML += `

            <option
                value="${region.id}"

                ${
                    region.id ==
                    regionSeleccionada

                    ? "selected"
                    : ""
                }

            >

                ${region.nombre}

            </option>

        `;

    });

}


async function cargarComunasRepresentante(

    regionId,

    comunaSeleccionada = null

){

    const select =
        document.getElementById(
            "comunaRepresentante"
        );

    select.innerHTML = `

        <option value="">
            Seleccione una comuna
        </option>

    `;

    if(!regionId)
        return;

    const comunas =
        await geograficaService
            .getComunas(regionId);

    comunas.forEach(comuna=>{

        select.innerHTML += `

            <option
                value="${comuna.id}"

                ${
                    comuna.id ==
                    comunaSeleccionada

                    ? "selected"
                    : ""
                }

            >

                ${comuna.nombre}

            </option>

        `;

    });

}


async function configurarUbicacionConstructora(constructora = null) {

    const direccion = document.getElementById("direccion");
    const region = document.getElementById("region");
    const comuna = document.getElementById("comuna");

    const direccionRepresentante =
        document.getElementById("direccionRepresentante");

    const regionRepresentante =
        document.getElementById("regionRepresentante");

    const comunaRepresentante =
        document.getElementById("comunaRepresentante");

    const checkbox =
        document.getElementById("usarDireccionConstructora");

    if (
        !direccion ||
        !region ||
        !comuna ||
        !direccionRepresentante ||
        !regionRepresentante ||
        !comunaRepresentante ||
        !checkbox
    ) {
        return;
    }

    // Cargar ubicaciones existentes al abrir el formulario.

    await cargarRegionesEmpresa(
        constructora?.region_id ?? null
    );

    await cargarComunasEmpresa(
        constructora?.region_id ?? null,
        constructora?.comuna_id ?? null
    );

    await cargarRegionesRepresentante(
        constructora?.region_representante_id ?? null
    );

    await cargarComunasRepresentante(
        constructora?.region_representante_id ?? null,
        constructora?.comuna_representante_id ?? null
    );


    // Copiar los datos de la constructora al representante.

    const sincronizarDireccion = async () => {

        direccionRepresentante.value =
            direccion.value;

        await cargarRegionesRepresentante(
            region.value || null
        );

        await cargarComunasRepresentante(
            region.value || null,
            comuna.value || null
        );

        regionRepresentante.disabled = true;
        comunaRepresentante.disabled = true;
        direccionRepresentante.disabled = true;

    };


    // Aplicar estado inicial.

    if (checkbox.checked) {

        await sincronizarDireccion();

    } else {

        direccionRepresentante.disabled = false;
        regionRepresentante.disabled = false;
        comunaRepresentante.disabled = false;

    }


    // Activar o desactivar la sincronización.

    checkbox.addEventListener("change", async () => {

        if (checkbox.checked) {

            await sincronizarDireccion();

        } else {

            direccionRepresentante.disabled = false;
            regionRepresentante.disabled = false;
            comunaRepresentante.disabled = false;

        }

    });


    // Si cambia la dirección de la constructora,
    // actualizar la del representante cuando corresponda.

    direccion.addEventListener("input", () => {

        if (checkbox.checked) {
            direccionRepresentante.value = direccion.value;
        }

    });


    // Cambio de región de la constructora.

    region.addEventListener("change", async () => {

        await cargarComunasEmpresa(
            region.value
        );

        if (checkbox.checked) {
            await sincronizarDireccion();
        }

    });


    // Cambio de comuna de la constructora.

    comuna.addEventListener("change", async () => {

        if (checkbox.checked) {
            await sincronizarDireccion();
        }

    });


    // Cambio independiente de región del representante.

    regionRepresentante.addEventListener("change", async () => {

        if (checkbox.checked) return;

        await cargarComunasRepresentante(
            regionRepresentante.value
        );

    });

}


async function crearConstructora() {

    const constructora = {

        nombre:
            document
                .getElementById("nombre")
                ?.value
                ?.trim()
                ?.toUpperCase(),

        rut:
            document
                .getElementById("rut")
                ?.value
                ?.trim(),

        representante_legal:
            document
                .getElementById("representante")
                ?.value
                ?.trim(),

        rut_representante:
            document
                .getElementById("rutRepresentante")
                ?.value
                ?.trim(),

        email:
            document
                .getElementById("email")
                ?.value
                ?.trim(),

        direccion:
            document
                .getElementById("direccion")
                ?.value
                ?.trim(),

        region_id:
            document.getElementById("region")?.value || null,
        
        comuna_id:
            document.getElementById("comuna")?.value || null,
        
        direccion_representante:
            document.getElementById("direccionRepresentante")?.value?.trim() || null,
        
        region_representante_id:
            document.getElementById("regionRepresentante")?.value || null,
        
        comuna_representante_id:
            document.getElementById("comunaRepresentante")?.value || null,

        estado: "Activo"

    };


    if (!constructora.nombre) {

        setModalError(
            "Debe ingresar el nombre de la constructora."
        );

        return false;

    }


    try {
    
        setModalLoading(true);
    
        const nuevaConstructora =
            await constructorasService.create(
                constructora
            );
    
        setModalLoading(false);
    
        return nuevaConstructora;
    
    }
        

    catch (error) {

        console.error(error);

        setModalLoading(false);

        setModalError(
            error.message ||
            "No fue posible guardar la constructora."
        );

        return false;

    }

}



async function actualizarConstructora(id) {

    const constructora = {

        nombre:
            document
                .getElementById("nombre")
                ?.value
                ?.trim()
                ?.toUpperCase(),

        rut:
            document
                .getElementById("rut")
                ?.value
                ?.trim(),

        representante_legal:
            document
                .getElementById("representante")
                ?.value
                ?.trim(),

        rut_representante:
            document
                .getElementById("rutRepresentante")
                ?.value
                ?.trim(),

        email:
            document
                .getElementById("email")
                ?.value
                ?.trim(),

        direccion:
            document
                .getElementById("direccion")
                ?.value
                ?.trim(),

       region_id:
        document.getElementById("region")?.value || null,
        
        comuna_id:
        document.getElementById("comuna")?.value || null,
        
        direccion_representante:
        document.getElementById("direccionRepresentante")?.value?.trim() || null,
        
        region_representante_id:
        document.getElementById("regionRepresentante")?.value || null,
        
        comuna_representante_id:
        document.getElementById("comunaRepresentante")?.value || null,

    };


    if (!constructora.nombre) {

        setModalError(
            "Debe ingresar el nombre de la constructora."
        );

        return false;

    }


    try {

        setModalLoading(true);

        await constructorasService.update(
            id,
            constructora
        );

        await cargarEntidades();

        setModalLoading(false);

        return true;

    }

    catch (error) {

        console.error(error);

        setModalLoading(false);

        setModalError(
            error.message ||
            "No fue posible actualizar la constructora."
        );

        return false;

    }

}

