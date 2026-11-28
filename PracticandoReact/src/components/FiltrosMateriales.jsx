
function FiltrosMateriales({
    busqueda,
    setBusqueda,
    categoriaSeleccionada,
    setCategoriaSeleccionada,
    soloDisponibles,
    setSoloDisponibles,
    limpiarFiltros
}) {
    return (
        <section>
            <h2>Buscar materiales</h2>

            <input
                type="text"
                placeholder="Buscar por nombre..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            <select
                value={categoriaSeleccionada}
                onChange={(e) => setCategoriaSeleccionada(e.target.value)}
            >
                <option value="">Todas las categorias</option>
                <option value="Madera">Madera</option>
                <option value="Cartón">Cartón</option>
                <option value="Tela">Tela</option>
                <option value="Plástico">Plástico</option>
                <option value="Papel">Papel</option>
            </select>

            <label>
                <input
                    type="checkbox"
                    checked={soloDisponibles}
                    onChange={(e) => setSoloDisponibles(e.target.checked)}
                />
                Solo disponibles
            </label>

            <button type="button" onClick={limpiarFiltros}>
                Limpiar filtros
            </button>
        </section>
    );
}

export default FiltrosMateriales;


