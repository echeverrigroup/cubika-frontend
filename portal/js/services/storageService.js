import { supabase } from "../../../js/supabaseClient.js";


const BUCKET = "contratos";

export const storageService = {

    async uploadContrato({
    empresaId,
    workerId,
    contratoId,
    pdfBlob,
    nombreArchivo = "contrato.pdf"
}) {
    if (!empresaId) throw new Error("Falta empresaId.");
    if (!workerId) throw new Error("Falta workerId.");
    if (!contratoId) throw new Error("Falta contratoId.");
    if (!pdfBlob) throw new Error("Falta el PDF.");

    const path = `${empresaId}/${workerId}/${contratoId}/${nombreArchivo}`;

    const { data, error } = await supabase
        .storage
        .from(BUCKET)
        .upload(path, pdfBlob, {
            contentType: "application/pdf",
            upsert: true
        });

    if (error) throw error;

    return { path: data.path };
},


    
    async uploadLogoEmpresa({ empresaId, imagen }) {

        if (!empresaId)
            throw new Error("Falta empresaId.");

        if (!imagen)
            throw new Error("Debes seleccionar un logo.");

        if (!["image/jpeg", "image/jpg"].includes(imagen.type))
            throw new Error("El logo debe estar en formato JPG.");

        const path = `${empresaId}/logo.jpg`;

        const { data, error } = await supabase
            .storage
            .from("logos_empresas")
            .upload(path, imagen, {
                contentType: "image/jpeg",
                upsert: true
            });

        if (error)
            throw error;

        return { path: data.path };
    },

    async createSignedUrlLogo(path, expiresIn = 3600) {

        if (!path)
            throw new Error("Falta la ruta del logo.");

        const { data, error } = await supabase
            .storage
            .from("logos_empresas")
            .createSignedUrl(path, expiresIn);

        if (error)
            throw error;

        return data.signedUrl;
    },


    
    async uploadFirmaRepresentante({ empresaId, imagen }) {

        if (!empresaId)
            throw new Error("Falta empresaId.");

        if (!imagen)
            throw new Error("Debes seleccionar una firma.");

        if (!["image/jpeg", "image/jpg"].includes(imagen.type))
            throw new Error("La firma debe estar en formato JPG.");

        const path = `${empresaId}/firma_representante.jpg`;

        const { data, error } = await supabase
            .storage
            .from("logos_empresas")
            .upload(path, imagen, {
                contentType: "image/jpeg",
                upsert: true
            });

        if (error)
            throw error;

        return { path: data.path };
    },


    async createSignedUrlFirmaRepresentante(path, expiresIn = 3600) {

        if (!path)
            throw new Error("Falta la ruta de la firma.");

        const { data, error } = await supabase
            .storage
            .from("logos_empresas")
            .createSignedUrl(path, expiresIn);

        if (error)
            throw error;

        return data.signedUrl;
    },


    async removeFirmaRepresentante(path) {

        if (!path)
            throw new Error("Falta la ruta de la firma.");

        const { error } = await supabase
            .storage
            .from("logos_empresas")
            .remove([path]);

        if (error)
            throw error;

        return true;
    },



    async downloadArchivo(path) {

        if (!path)
            throw new Error("Falta la ruta del archivo.");
    
        const { data, error } =
            await supabase
                .storage
                .from(BUCKET)
                .download(path);
    
        if (error)
            throw error;
    
        return data;
    },
    

    async createSignedUrl(path, expiresIn = 3600) {

        if (!path)
            throw new Error("Falta la ruta del archivo.");

        const { data, error } =
            await supabase
                .storage
                .from(BUCKET)
                .createSignedUrl(
                    path,
                    expiresIn
                );

        if (error)
            throw error;

        return data.signedUrl;
    },


    async remove(path) {

        if (!path)
            throw new Error("Falta la ruta del archivo.");

        const { error } =
            await supabase
                .storage
                .from(BUCKET)
                .remove([path]);

        if (error)
            throw error;

        return true;
    }

};
