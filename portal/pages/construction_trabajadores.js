import {

    ordenarDatos,

    inicializarTableSort,

    getSortClass

}
from "../utils/tableSort.js";


import {
    vincularFormatoRut,
    validarRut
} from "../utils/rutFormatter.js";



import {
    renderCargosTab,
    mostrarFormularioNuevoCargo
} from "./construction_cargos.js";

import { geograficaService }
from "../services/geograficaService.js";

import { workersService }
from "../services/workersService.js";

import { empresasService }
from "../services/empresasService.js";

import {

    showConfirmModal,
    showFormModal,
    setModalLoading,
    setModalError

}
from "../components/modal.js";


function configurarNacionalidadChilena() {
        const checkboxChilena = document.getElementById("nacionalidad_chilena");
        const nacionalidadSelect = document.getElementById("nacionalidad_id");
    
        if (!checkboxChilena || !nacionalidadSelect) return;
    
        const opcionChilena = nacionalidadSelect.querySelector(
            'option[data-codigo="CL"]'
        );
    
        if (!opcionChilena) return;
    
        // Estado inicial
        checkboxChilena.checked =
            nacionalidadSelect.value === opcionChilena.value;
    
        // Checkbox → Select
        checkboxChilena.addEventListener("change", () => {
            nacionalidadSelect.value = checkboxChilena.checked
                ? opcionChilena.value
                : "";
        });
    
        // Select → Checkbox
        nacionalidadSelect.addEventListener("change", () => {
            checkboxChilena.checked =
                nacionalidadSelect.value === opcionChilena.value;
        });
    }


export async function renderConstructionTrabajadores() {

    
const testGlobal = await workersService.getTiposDocumento();


    const content =
        document.querySelector(".content");


    content.innerHTML = `

        <div class="page-header">
            <h1 id="trabajadoresPageTitle">Trabajadores</h1>
        
            <button id="btnNuevoTrabajador">
                + Nuevo Trabajador
            </button>
        </div>

        
        <div class="cubika-tabs">

            <button
                type="button"
                class="cubika-tab active"
                data-tab="trabajadores">

                Trabajadores

            </button>


            <button
                type="button"
                class="cubika-tab"
                data-tab="cargos">

                Cargos

            </button>

        </div>



        <div
            id="trabajadoresTab"
            class="cubika-tab-content">
        
            <div class="crud-workspace">
        
                <div class="table-filters">
                    <input
                        id="buscarTrabajador"
                        class="cubika-input"
                        type="text"
                        placeholder="Buscar trabajador...">
                </div>
        
                <div
                    id="trabajadoresTable"
                    class="crud-table-shadow">
        
                    Cargando...
        
                </div>
        
            </div>
        
        </div>


        <div
            id="cargosTab"
            class="cubika-tab-content"
            style="display:none;">

        </div>

    `;


    // ========================================================
    // ELEMENTOS
    // ========================================================

    const tabs =
        content.querySelectorAll(".cubika-tab");


    const trabajadoresTab =
        content.querySelector("#trabajadoresTab");


    const cargosTab =
        content.querySelector("#cargosTab");


    function actualizarEncabezado(tab) {
            const titulo = content.querySelector("#trabajadoresPageTitle");
            const boton = content.querySelector("#btnNuevoTrabajador");
        
            if (!titulo || !boton) return;
        
            if (tab === "cargos") {
                titulo.textContent = "Cargos";
                boton.textContent = "+ Nuevo Cargo";
            } else {
                titulo.textContent = "Trabajadores";
                boton.textContent = "+ Nuevo Trabajador";
            }
        }


    // ========================================================
    // CARGAR TRABAJADORES
    // ========================================================

    await cargarTrabajadores();


    const btnNuevo =
        content.querySelector("#btnNuevoTrabajador");


    if (btnNuevo) {

        btnNuevo.addEventListener("click", async () => {
        
            const tabActiva = content.querySelector(
                ".cubika-tab.active"
            )?.dataset.tab;
        
            if (tabActiva === "cargos") {
                await mostrarFormularioNuevoCargo(cargosTab);
                return;
            }
        
            await mostrarFormularioNuevoTrabajador();
        });

    }


    const buscar =
        content.querySelector("#buscarTrabajador");


    if (buscar) {

        buscar.addEventListener(
            "keyup",
            cargarTrabajadores
        );

    }


    // ========================================================
    // CAMBIO DE PESTAÑAS
    // ========================================================

   tabs.forEach(tab => {

    tab.addEventListener("click", async () => {

        const tipo = tab.dataset.tab;

        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");

        actualizarEncabezado(tipo);

        if (tipo === "trabajadores") {

            trabajadoresTab.style.display = "";
            cargosTab.style.display = "none";

            return;
        }

        if (tipo === "cargos") {

            trabajadoresTab.style.display = "none";
            cargosTab.style.display = "";

            if (cargosTab.dataset.loaded !== "true") {

                await renderCargosTab(cargosTab);

                cargosTab.dataset.loaded = "true";
            }

            return;
        }
    });
});

}


async function cargarTrabajadores() {


    const tableContainer =
        document.getElementById("trabajadoresTable");

    const filtro =
        document
            .getElementById("buscarTrabajador")
            ?.value
            .trim()
            .toUpperCase();

    let trabajadores =
        await workersService.getAll();


        if (filtro) {
        
            trabajadores = trabajadores.filter(t => {
        
                const nombreCompleto = [
                    t.nombres,
                    t.apellido_paterno,
                    t.apellido_materno
                ]
                    .filter(Boolean)
                    .join(" ");
        
                const datosBusqueda = [
                    t.rut,
                    nombreCompleto,
                    t.nacionalidad ?? "",
                    t.comuna?.nombre ?? "",
                    t.afp_catalogo?.nombre_corto ?? "",
                    t.salud_catalogo?.nombre ?? "",
                    t.telefono ?? ""
                ]
                    .join(" ")
                    .replace(/\s+/g, " ")
                    .trim()
                    .toUpperCase();
        
                return datosBusqueda.includes(filtro);
        
            });
        
        }


    trabajadores =
    ordenarDatos(
        trabajadores
    );


    let html = `

        <div class="table-responsive">

        <table class="cubika-table">

            <thead>

                <tr>
            
                    <th

                        class="sortable ${getSortClass("rut")}"
                    
                        data-column="rut">
                    
                        RUT
                    
                    </th>
            
                    <th

                        class="
                            sortable
                            ${getSortClass("nombres")}
                        "
                    
                        data-column="nombres">
                    
                        Nombre
                    
                    </th>
            
                    <th

                        class="
                            sortable
                            ${getSortClass("nacionalidad")}
                        "
                    
                        data-column="nacionalidad">
                    
                        Nacionalidad
                    
                    </th>
            
                    <th

                        class="
                            sortable
                            ${getSortClass(
                                "comuna.nombre"
                            )}
                        "
                    
                        data-column="comuna.nombre">
                    
                        Comuna
                    
                    </th>
            
                    <th

                        class="
                            sortable
                            ${getSortClass("afp")}
                        "
                    
                        data-column="afp">
                    
                        AFP
                    
                    </th>
            
            
                    <th

                        class="
                            sortable
                            ${getSortClass("salud")}
                        "
                    
                        data-column="salud">
                    
                        Salud
                    
                    </th>
            
            
                    <th
                        class="
                            sortable
                            ${getSortClass("telefono")}
                        "
                        data-column="telefono">
                    
                        Teléfono
                    
                    </th>
                                
            
                    <th

                        class="
                            sortable
                            ${getSortClass("estado")}
                        "
                    
                        data-column="estado">
                    
                        Estado
                    
                    </th>
            
            
                    <th>Acciones</th>
            
                </tr>
            
            </thead>

            <tbody>

    `;


    if (!trabajadores.length) {

        html += `

            <tr>

                <td
                    colspan="9"
                    style="text-align:center;padding:30px;">

                    No existen trabajadores registrados.

                </td>

            </tr>

        `;

    }


    trabajadores.forEach(trabajador => {

        html += `

           <tr>

                <td>
            
                    ${trabajador.rut ?? ""}
            
                </td>
            
                <td>
            
                    ${trabajador.nombres}
                    ${trabajador.apellido_paterno}
                    ${trabajador.apellido_materno ?? ""}
            
                </td>
            
                <td>
            
                    ${trabajador.nacionalidad_catalogo?.nombre ?? ""}
            
                </td>
            
                <td>
            
                    ${trabajador.comuna?.nombre ?? ""}
            
                </td>
            
                <td>
                    ${trabajador.afp_catalogo?.nombre_corto ?? ""}
                </td>
            
                <td>
            
                    ${trabajador.salud_catalogo?.nombre ?? ""}
            
                </td>
            
                <td>

                    ${trabajador.telefono ?? ""}
                
                </td>

                <td>
                
                    <span class="
                        estado-badge
                        ${trabajador.estado === "Activo"
                            ? "activo"
                            : "inactivo"}">

                        ${trabajador.estado}

                    </span>

                </td>

                <td>

                    <button
                        class="btn-edit"
                        data-id="${trabajador.id}">

                        Editar

                    </button>

                    <button
                        class="${trabajador.estado === "Activo"
                            ? "btn-danger"
                            : "btn-primary"} btn-toggle-estado"
                        data-id="${trabajador.id}">

                        ${trabajador.estado === "Activo"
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

     </div>

    `;


    tableContainer.innerHTML =
        html;

    inicializarTableSort(
    cargarTrabajadores
    );


    document
        .querySelectorAll(".btn-edit")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => editarTrabajador(btn.dataset.id)
            );

        });


    document
        .querySelectorAll(".btn-toggle-estado")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => cambiarEstadoTrabajador(btn.dataset.id)
            );

        });

}


async function cargarRegiones(regionSeleccionada = null) {

    const regiones =
        await geograficaService.getRegiones();

    const select =
        document.getElementById("region_id");

    if (!select)
        return;

    select.innerHTML = `

        <option value="">
            Seleccione una región
        </option>

    `;

    regiones.forEach(region => {

        select.innerHTML += `

            <option
                value="${region.id}"
                ${region.id == regionSeleccionada
                    ? "selected"
                    : ""}>

                ${region.nombre}

            </option>

        `;

    });

}



async function cargarComunas(
    regionId,
    comunaSeleccionada = null
) {

    const select =
        document.getElementById("comuna_id");

    if (!select)
        return;


    select.innerHTML = `

        <option value="">
            Seleccione una comuna
        </option>

    `;


    if (!regionId)
        return;


    const comunas =
        await geograficaService
            .getComunas(regionId);


    comunas.forEach(comuna => {

        select.innerHTML += `

            <option
                value="${comuna.id}"
                ${comuna.id == comunaSeleccionada
                    ? "selected"
                    : ""}>

                ${comuna.nombre}

            </option>

        `;

    });

}



export async function mostrarFormularioNuevoTrabajador(
    onSuccess = null,
    desdeWizard = false
) {

    showFormModal({
        title: "Nuevo Trabajador",

        content:
            await obtenerFormularioTrabajador(),

        submitText: "Guardar",

        size: "large",

        onSubmit: async () => {

            const nuevoTrabajador =
                await crearTrabajador(desdeWizard);

            if (
                nuevoTrabajador &&
                onSuccess
            ) {
                await onSuccess(nuevoTrabajador);
            }

            return nuevoTrabajador;

        }

    });

    await cargarRegiones();

    configurarCuentaRutTrabajador();

    configurarFormatoRutTrabajador();

    configurarNacionalidadChilena();

        document
        .getElementById("region_id")
        .addEventListener(
            "change",
            async e => {

                await cargarComunas(
                    e.target.value
                );

            }
        );

}



async function obtenerFormularioTrabajador(trabajador = null) {

    const tiposDocumento =
        await workersService.getTiposDocumento();

    const estadosCiviles =
        await workersService.getEstadosCiviles();

    const bancos =
        await workersService.getBancos();

    const tiposCuenta =
        await workersService.getTiposCuenta();

    const nacionalidades =
        await workersService.getNacionalidades();

    const afps =
        await workersService.getAFP();

    const salud = 
        await workersService.getSalud();

    return `

<form id="formTrabajador">

    <div class="form-grid-4">

        <div class="form-group">

            <label>Tipo de documento</label>
        
            <select
                id="tipo_documento_id"
                class="cubika-select"
                required>
        
                <option value="">
                    Seleccione
                </option>
        
                ${tiposDocumento.map(tipo => `
                    <option
                        value="${tipo.id}"
                        data-codigo="${tipo.codigo}"
                        ${(
                            trabajador
                                ? trabajador.tipo_documento_id === tipo.id
                                : tipo.codigo === "RUT"
                        )
                            ? "selected"
                            : ""}>
                        ${tipo.nombre}
                    </option>
                `).join("")}
        
            </select>
        
        </div>
        
        
        <div class="form-group">
        
            <label>Número de documento</label>
        
            <input
                id="rut"
                class="cubika-input"
                type="text"
                value="${trabajador?.rut ?? ""}"
                required>
        
        </div>


        <div class="form-group">

            <label>Nombres</label>

            <input
            id="nombres"
            class="cubika-input trabajador-nombre-input"
            type="text"
            value="${trabajador?.nombres ?? ""}"
            style="text-transform: uppercase;"
            required>
        </div>


        <div class="form-group">

            <label>Apellido Paterno</label>

            <input
                id="apellido_paterno"
                class="cubika-input trabajador-nombre-input"
                type="text"
                value="${trabajador?.apellido_paterno ?? ""}"
                style="text-transform: uppercase;"
                required>

        </div>


        <div class="form-group">

            <label>Apellido Materno</label>

            <input
            id="apellido_materno"
            class="cubika-input trabajador-nombre-input"
            type="text"
            value="${trabajador?.apellido_materno ?? ""}"
            style="text-transform: uppercase;">
        </div>


        <div class="form-group">

            <label>Fecha Nacimiento</label>

            <input
                id="fecha_nacimiento"
                class="cubika-input"
                type="date"
                value="${trabajador?.fecha_nacimiento ?? ""}">

        </div>
        

        <div class="form-group">
        
            <label>Email</label>
        
            <input
                id="email"
                type="email"
                value="${trabajador?.email ?? ""}">
        
        </div>
        

        <div class="form-group">

        <label>Teléfono</label>
        
            <input
                id="telefono"
                class="cubika-input"
                type="tel"
                value="${trabajador?.telefono ?? ""}">
        
        </div>

    </div>


                        


    <div class="form-grid-4">    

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
                            Nacionalidad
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
                                id="nacionalidad_chilena"
                                type="checkbox"
                                style="
                                    margin: 0;
                                "
                                ${
                            nacionalidades.some(
                                nacionalidad =>
                                    nacionalidad.codigo === "CL" &&
                                    trabajador?.nacionalidad_id === nacionalidad.id
                            )
                                ? "checked"
                                : ""
                        }
                    >
                    Chilena
                </label>

            </div>
        
            <select id="nacionalidad_id" class="cubika-select" required>
                <option value="">Seleccione</option>
        
                ${nacionalidades.map(nacionalidad => `
                    <option
                        value="${nacionalidad.id}"
                        data-codigo="${nacionalidad.codigo}"
                        ${trabajador?.nacionalidad_id === nacionalidad.id ? "selected" : ""}
                    >
                        ${nacionalidad.nombre}
                    </option>
                `).join("")}
            </select>
        </div>


        <div class="form-group">

        <label>Sexo</label>

        <select id="sexo"
            class="cubika-select">
        
            <option value="">
                Seleccione
            </option>
        
            <option
                value="Masculino"
                ${trabajador?.sexo==="Masculino"
                    ?"selected":""
                }>
        
                Masculino
        
            </option>
        
            <option
                value="Femenino"
                ${trabajador?.sexo==="Femenino"
                    ?"selected":""
                }>
        
                Femenino
        
            </option>
        
        </select>

        </div>


        <div class="form-group">

                <label>Estado Civil</label>
            
                <select
                    id="estado_civil_id"
                    class="cubika-select"
                    required>
            
                    <option value="">
                        Seleccione
                    </option>
            
                    ${estadosCiviles.map(estado => `
                        <option
                            value="${estado.id}"
                            ${trabajador?.estado_civil_id === estado.id
                                ? "selected"
                                : ""}>
                            ${estado.nombre}
                        </option>
                    `).join("")}
            
                </select>
            
            </div>


        <div
            class="form-group">

            <label>Dirección</label>

            <input
                id="direccion"
                class="cubika-input"
                type="text"
                value="${trabajador?.direccion ?? ""}">

        </div>
        


        <div class="form-group">

            <label>Región</label>

            <select
                id="region_id"
                class="cubika-select">

                <option value="">
                    Seleccione una región
                </option>

            </select>

        </div>


        <div class="form-group">

            <label>Comuna</label>

            <select
                id="comuna_id"
                class="cubika-select">

                <option value="">
                    Seleccione una comuna
                </option>

            </select>

        </div>


        <div class="form-group">

        <label>AFP</label>
    
        <select
            id="afp_id"
            name="afp_id"
            class="cubika-select"
        >
            <option value="">Seleccione AFP</option>
    
            ${afps.map(afp => `
                <option
                    value="${afp.id}"
                    ${trabajador?.afp_id === afp.id ? "selected" : ""}
                >
                    ${afp.nombre_corto}
                </option>
            `).join("")}
        </select>
    
    </div>

        <div class="form-group">

            <label>Salud</label>

            <select
                id="salud_id"
                name="salud_id"
                class="cubika-select"
            >
                <option value="">Seleccione sistema salud</option>
            
                ${salud.map(institucion => `
                    <option
                        value="${institucion.id}"
                        ${trabajador?.salud_id === institucion.id ? "selected" : ""}
                    >
                        ${institucion.nombre}
                    </option>
                `).join("")}
            </select>
        </div>


        <div class="form-group">
            <label>Banco</label>
            <select id="banco_id" class="cubika-select" required>
                <option value="">Seleccione</option>
        
                ${bancos.map(banco => `
                    <option value="${banco.id}"
                        ${trabajador?.banco_id === banco.id ? "selected" : ""}>
                        ${banco.nombre}
                    </option>
                `).join("")}
            </select>
        </div>


        <div class="form-group">
            <label>Tipo de Cuenta</label>
            <select id="tipo_cuenta_id" class="cubika-select" required>
                <option value="">Seleccione</option>
        
                ${tiposCuenta.map(tipo => `
                    <option value="${tipo.id}"
                        ${trabajador?.tipo_cuenta_id === tipo.id ? "selected" : ""}>
                        ${tipo.nombre}
                    </option>
                `).join("")}
            </select>
        </div>


        <div
            class="form-group">

            <label>Número Cuenta</label>

            <input
                id="numero_cuenta"
                class="cubika-input"
                type="text"
                value="${trabajador?.numero_cuenta ?? ""}">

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



function configurarFormatoRutTrabajador() {

    const inputRut = document.getElementById("rut");

    const selectorDocumento =
        document.getElementById("tipo_documento_id");

    vincularFormatoRut(
        inputRut,
        selectorDocumento
    );
}


function configurarCuentaRutTrabajador() {

    const inputRut = document.getElementById("rut");

    const selectTipoDocumento =
        document.getElementById("tipo_documento_id");

    const selectTipoCuenta =
        document.getElementById("tipo_cuenta_id");

    const inputNumeroCuenta =
        document.getElementById("numero_cuenta");

    if (
        !inputRut ||
        !selectTipoDocumento ||
        !selectTipoCuenta ||
        !inputNumeroCuenta
    ) return;


    function esCuentaRut() {

        return selectTipoCuenta
            .selectedOptions[0]
            ?.textContent
            .trim()
            .toUpperCase() === "CUENTA RUT";

    }


    function actualizarNumeroCuenta() {

        if (!esCuentaRut()) {

            inputNumeroCuenta.readOnly = false;

            return;
        }

        inputNumeroCuenta.readOnly = true;

        const esRut =
            selectTipoDocumento
                .selectedOptions[0]
                ?.dataset.codigo === "RUT";

        if (!esRut) {

            inputNumeroCuenta.value = "";

            return;
        }

        const cuerpoRut = inputRut.value
            .split("-")[0]
            .replace(/\D/g, "");

        inputNumeroCuenta.value = cuerpoRut;

    }


    selectTipoCuenta.addEventListener(
        "change",
        actualizarNumeroCuenta
    );

    inputRut.addEventListener(
        "input",
        actualizarNumeroCuenta
    );

    selectTipoDocumento.addEventListener(
        "change",
        actualizarNumeroCuenta
    );


    actualizarNumeroCuenta();

}


async function crearTrabajador(desdeWizard = false) {

    const rut =
    document
        .getElementById("rut")
        .value
        .trim();
    

    const tipo_documento_id =
    document
        .getElementById("tipo_documento_id")
        .value || null;
    

    const nombres =
        document
            .getElementById("nombres")
            .value
            .trim()
            .toUpperCase();
    
    const apellido_paterno =
        document
            .getElementById("apellido_paterno")
            .value
            .trim()
            .toUpperCase();
    
    const apellido_materno =
        document
            .getElementById("apellido_materno")
            .value
            .trim()
            .toUpperCase();
    
    const direccion =
        document
            .getElementById("direccion")
            .value
            .trim();

    const sexo =
        document
            .getElementById("sexo")
            .value;
    
    
    const estado_civil_id =
        document
            .getElementById("estado_civil_id")
            .value || null;
        
    
    const email =
        document
            .getElementById("email")
            .value
            .trim();

    
    const telefono =
        document
            .getElementById("telefono")
            .value
            .trim();
        
        
    const region_id =
        document
            .getElementById("region_id")
            .value || null;
    
    const comuna_id =
        document
            .getElementById("comuna_id")
            .value || null;
    
    const fecha_nacimiento =
        document
            .getElementById("fecha_nacimiento")
            .value || null;
    
    const nacionalidad_id =
        document
            .getElementById("nacionalidad_id").value || null;
    
    const afp_id =
        document
            .getElementById("afp_id")
            .value || null;
    
    const salud_id =
        document
            .getElementById("salud_id")
            .value || null;
    
    const banco_id =
        document
            .getElementById("banco_id").value || null;
    
    const tipo_cuenta_id =
        document
            .getElementById("tipo_cuenta_id").value || null;
    
    const numero_cuenta =
        document
            .getElementById("numero_cuenta")
            .value
            .trim();


    // =========================
    // VALIDACIONES
    // =========================

    if (!nombres) {

        setModalError(
            "Debe ingresar los nombres del trabajador."
        );

        return false;

    }

    if (!apellido_paterno) {

        setModalError(
            "Debe ingresar el apellido paterno."
        );

        return false;

    }

    if (!rut) {

        setModalError(
            "Debe ingresar el RUT."
        );

        return false;

    }

    

    if (esTipoDocumentoRut() && !validarRut(rut)) {
    
        setModalError(
            "El RUT ingresado no es válido. Verifique el número y su dígito verificador."
        );
    
        return false;
    }

    

    if (!tipo_documento_id) {

        setModalError(
            "Debe seleccionar el tipo de documento."
        );
    
        return false;
    
    }


    if (!estado_civil_id) {

        setModalError(
            "Debe seleccionar el estado civil."
        );
    
        return false;
    
    }

    if (!banco_id) {
        setModalError("Debe seleccionar el banco.");
        return false;
    }

    if (!tipo_cuenta_id) {
        setModalError("Debe seleccionar el tipo de cuenta.");
        return false;
    }

    if (!nacionalidad_id) {
        setModalError("Debe seleccionar la nacionalidad.");
        return false;
    }
    

    try {

        setModalLoading(true);

        const nuevoTrabajador =
            await workersService.create({
        
                rut,
                tipo_documento_id,
        
                nombres,
                apellido_paterno,
                apellido_materno,
                direccion,
                sexo,
                email,
                telefono,
                nacionalidad_id,
                estado_civil_id,
                region_id,
                comuna_id,
                fecha_nacimiento,
        
                afp_id,
                salud_id,
        
                banco_id,
                tipo_cuenta_id,
                numero_cuenta,
        
                estado: "Activo"
        
            });
        
        if (!desdeWizard) {
            await cargarTrabajadores();
        }
        
        setModalLoading(false);
        
        return nuevoTrabajador;

    }

    catch (error) {

        console.error(error);

        setModalLoading(false);

        setModalError(
            "No fue posible guardar el trabajador."
        );

        return false;

    }

}


async function editarTrabajador(id) {

    const trabajador =
        await workersService.getById(id);

    if (!trabajador)
        return;

    showFormModal({

        title: "Editar Trabajador",

        content:

        
        
            
        await obtenerFormularioTrabajador(trabajador),


        submitText: "Actualizar",

        size: "large",

        onSubmit: () =>
            actualizarTrabajador(id)

    });
    

    configurarFormatoRutTrabajador();
    

    await cargarRegiones(
        trabajador.region_id
        );
        
        
    await cargarComunas(
    
        trabajador.region_id,
    
        trabajador.comuna_id
    
    );

    configurarNacionalidadChilena();
    
    
    document
    
        .getElementById("region_id")
    
        .addEventListener(
    
            "change",
    
            async e => {
    
                await cargarComunas(
                    e.target.value
                );
    
            }
    
        );

}


function esTipoDocumentoRut() {

    return document
        .getElementById("tipo_documento_id")
        ?.selectedOptions[0]
        ?.dataset.codigo === "RUT";
}


async function actualizarTrabajador(id) {

    const nombres =
        document
            .getElementById("nombres")
            .value
            .trim()
            .toUpperCase();

    const apellido_paterno =
        document
            .getElementById("apellido_paterno")
            .value
            .trim()
            .toUpperCase();

    const apellido_materno =
        document
            .getElementById("apellido_materno")
            .value
            .trim()
            .toUpperCase();

    const rut =
        document
            .getElementById("rut")
            .value
            .trim();

    const tipo_documento_id =
    document
        .getElementById("tipo_documento_id")
        .value || null;
    

    const direccion =
    document
        .getElementById("direccion")
        .value
        .trim();

    const sexo =
        document
            .getElementById("sexo")
            .value;
    
    const estado_civil_id =
        document
            .getElementById("estado_civil_id")
            .value || null;
    
    const email =
        document
            .getElementById("email")
            .value
            .trim();

    const telefono =
        document
            .getElementById("telefono")
            .value
            .trim();


    const region_id =
        document
            .getElementById("region_id")
            .value || null;
    
    
    const comuna_id =
        document
            .getElementById("comuna_id")
            .value || null;
    
    
    const fecha_nacimiento =
        document
            .getElementById("fecha_nacimiento")
            .value || null;
    
    
    const nacionalidad_id =
        document
            .getElementById("nacionalidad_id").value || null;
    
    
    const afp_id =
        document
            .getElementById("afp_id")
            .value || null;
    
    
    const salud_id =
        document
            .getElementById("salud_id")
            .value || null;
        
    
    const banco_id =
        document
            .getElementById("banco_id").value || null;
    
    
    const tipo_cuenta_id =
        document
            .getElementById("tipo_cuenta_id").value || null;
    
    
    const numero_cuenta =
        document
            .getElementById("numero_cuenta")
            .value
            .trim();


    // =========================
    // VALIDACIONES
    // =========================

    if (!nombres) {

        setModalError(
            "Debe ingresar los nombres del trabajador."
        );

        return false;

    }

    if (!apellido_paterno) {

        setModalError(
            "Debe ingresar el apellido paterno."
        );

        return false;

    }

    if (!rut) {

        setModalError(
            "Debe ingresar el RUT."
        );

        return false;

    }


    if (esTipoDocumentoRut() && !validarRut(rut)) {
    
        setModalError(
            "El RUT ingresado no es válido. Verifique el número y su dígito verificador."
        );
    
        return false;
    }


    if (!tipo_documento_id) {

        setModalError(
            "Debe seleccionar el tipo de documento."
        );
    
        return false;
    
    }

    if (!nacionalidad_id) {
            setModalError("Debe seleccionar la nacionalidad.");
            return false;
        }


    try {

        setModalLoading(true);

        await workersService.update(id, {

                rut,
                tipo_documento_id,
            
                nombres,
                apellido_paterno,
                apellido_materno,
                direccion,
            
                sexo,
                email,
                telefono,

                nacionalidad_id,
                estado_civil_id,
            
                region_id,
                comuna_id,
                fecha_nacimiento,
            
                afp_id,
                salud_id,

                banco_id,
                tipo_cuenta_id,
                numero_cuenta,
            
                updated_at:
                    new Date()
                        .toISOString()
            
            });

        
        await cargarTrabajadores();

        setModalLoading(false);

        return true;

    }

    catch (error) {

        console.error(error);

        setModalLoading(false);

        setModalError(
            "No fue posible actualizar el trabajador."
        );

        return false;

    }

}


async function cambiarEstadoTrabajador(id) {

    const trabajador =
        await workersService.getById(id);

    if (!trabajador)
        return;

    const nuevoEstado =
        trabajador.estado === "Activo"
            ? "Inactivo"
            : "Activo";

    showConfirmModal({

        title:
            nuevoEstado === "Activo"
                ? "Activar trabajador"
                : "Desactivar trabajador",

        message: `

            El trabajador

            <strong>

                ${trabajador.nombres}
                ${trabajador.apellido_paterno}

            </strong>

            será
            <strong>

                ${nuevoEstado.toLowerCase()}

            </strong>.

        `,

        onConfirm: async () => {

            try {

                await workersService.cambiarEstado(
                    id,
                    nuevoEstado
                );
                await cargarTrabajadores();

            }

            catch (error) {

                console.error(error);

                return false;

            }

        }

    });

}
