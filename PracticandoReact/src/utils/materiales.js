// funcion declarada
export function obtenerInformacion(material) {
    return material.nombre + " - " + material.ubicacion;
}

// funcion flecha con retorno implicito
export const disponibilidad = (material) => !material.reservado;

// funcion flecha con return explicito
export const normalizarTexto = (texto) => {
    return texto.trim().toLowerCase();
};
