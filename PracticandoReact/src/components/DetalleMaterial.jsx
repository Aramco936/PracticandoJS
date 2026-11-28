
function DetalleMaterial({ material, onCerrar, onCambiarReserva, idSeleccionado }) {
    if (idSeleccionado === null) {
        return (
            <section>
                <h2>Detalle del material</h2>
                <p>Selecciona un material para consultar sus datos.</p>
            </section>
        );
    }

    if (!material) {
        return (
            <section>
                <h2>Detalle del material</h2>
                <p>El material seleccionado ya no existe.</p>

                <button onClick={onCerrar}>
                    Cerrar detalle
                </button>
            </section>
        );
    }

    return (
        <section>
            <h2>Detalle del material</h2>

            <p><strong>Nombre:</strong> {material.nombre}</p>
            <p><strong>Descripcion:</strong> {material.descripcion}</p>
            <p><strong>Categoria:</strong> {material.categoria}</p>
            <p><strong>Ubicacion:</strong> {material.ubicacion}</p>
            <p><strong>Disponibilidad:</strong> {material.reservado ? "Reservado" : "Disponible"}</p>

            <button onClick={() => onCambiarReserva(material.id)}>
                {material.reservado ? "Liberar material" : "Reservar material"}
            </button>

            <button onClick={onCerrar}>
                Cerrar detalle
            </button>
        </section>
    );
}

export default DetalleMaterial;

