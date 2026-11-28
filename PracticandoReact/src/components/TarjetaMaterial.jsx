import { obtenerInformacion, disponibilidad } from "../utils/materiales";

function TarjetaMaterial({ material, onVerDetalle, onCambiarReserva }) {
    return (
        <div>
            <h3>{material.nombre}</h3>
            <p>{obtenerInformacion(material)}</p>
            <p>Categoria: {material.categoria}</p>
            <p>Disponibilidad: {disponibilidad(material) ? "Disponible" : "Reservado"}</p>

            <button onClick={() => onVerDetalle(material.id)}>
                Ver detalle
            </button>

            <button onClick={() => onCambiarReserva(material.id)}>
                {material.reservado ? "Liberar" : "Reservar"}
            </button>
        </div>
    );
}

export default TarjetaMaterial;

