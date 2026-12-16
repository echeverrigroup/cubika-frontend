
import { supabase } from "../../../js/supabaseClient.js";

export const causalesFiniquitoService = {

    async getCausales() {

        const { data, error } = await supabase
            .from("causales_termino_laboral")
            .select(`
                id,
                codigo,
                nombre,
                articulo
            `)
            .eq("activo", true)
            .order("orden");

        if (error) {
            console.error(
                "Error al obtener causales de término:",
                error
            );

            throw error;
        }

        return data;
    },


    async getSubcausales(causalId) {

        if (!causalId) {
            return [];
        }

        const { data, error } = await supabase
            .from("subcausales_termino_laboral")
            .select(`
                id,
                codigo,
                nombre,
                descripcion
            `)
            .eq("causal_id", causalId)
            .eq("activo", true)
            .order("orden");

        if (error) {
            console.error(
                "Error al obtener subcausales:",
                error
            );

            throw error;
        }

        return data;
    }

};
