import materialesIniciales from "./data/materiales";
import Encabezado from "./components/Encabezado";
import TarjetaMaterial from "./components/TarjetaMaterial";
import FormularioMaterial from "./components/FormularioMaterial";
import FiltrosMateriales from "./components/FiltrosMateriales";
import DetalleMaterial from "./components/DetalleMaterial";
import { normalizarTexto } from "./utils/materiales";
import { useState, useEffect } from "react";

function App() {
    const [materiales, setMateriales] = useState(() => {
        const datosGuardados = localStorage.getItem("materiales");

        if (datosGuardados) {
            try {
                return JSON.parse(datosGuardados);
            } catch {
                return materialesIniciales;
            }
        }

        return materialesIniciales;
    });

    const [busqueda, setBusqueda] = useState("");
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
    const [soloDisponibles, setSoloDisponibles] = useState(false);

    const [materialSeleccionado, setMaterialSeleccionado] = useState(null);
    const [reinicio, setReinicio] = useState(0);

    useEffect(() => {
        localStorage.setItem("materiales", JSON.stringify(materiales));
    }, [materiales]);

    function agregarMaterial(nuevoMaterial) {
        setMateriales([...materiales, nuevoMaterial]);
    }

    function limpiarFiltros() {
        setBusqueda("");
        setCategoriaSeleccionada("");
        setSoloDisponibles(false);
    }

    function verDetalle(id) {
        setMaterialSeleccionado(id);
    }

    function cerrarDetalle() {
        setMaterialSeleccionado(null);
    }

    function cambiarReserva(id) {
        setMateriales(materiales.map((material) =>
            material.id === id
                ? { ...material, reservado: !material.reservado }
                : material
        ));
    }

    function restablecerDatos() {
        const materialesRestablecidos = materialesIniciales.map((material) => ({
            ...material,
            reservado: false
        }));

        setMateriales(materialesRestablecidos);
        setMaterialSeleccionado(null);
        limpiarFiltros();
        setReinicio(reinicio + 1);
    }

    const materialDetalle = materiales.find(
        (material) => material.id === materialSeleccionado
    );

    const materialesFiltrados = materiales.filter((material) => {
        const coincideNombre = normalizarTexto(material.nombre)
            .includes(normalizarTexto(busqueda));

        const coincideCategoria =
            categoriaSeleccionada === "" ||
            material.categoria === categoriaSeleccionada;

        const coincideDisponibilidad =
            !soloDisponibles || !material.reservado;

        return coincideNombre &&
            coincideCategoria &&
            coincideDisponibilidad;
    });

    const totalMateriales = materiales.length;

    const totalDisponibles = materiales.filter(
        (material) => !material.reservado
    ).length;

    const totalReservados = materiales.filter(
        (material) => material.reservado
    ).length;

    const totalResultados = materialesFiltrados.length;

    return (
        <div>
            <Encabezado />

            <FormularioMaterial
                key={reinicio}
                onAgregarMaterial={agregarMaterial}
                materiales={materiales}
            />

            <FiltrosMateriales
                busqueda={busqueda}
                setBusqueda={setBusqueda}
                categoriaSeleccionada={categoriaSeleccionada}
                setCategoriaSeleccionada={setCategoriaSeleccionada}
                soloDisponibles={soloDisponibles}
                setSoloDisponibles={setSoloDisponibles}
                limpiarFiltros={limpiarFiltros}
            />

            <section>
                <h2>Resumen de materiales</h2>

                <p>Total registrados: {totalMateriales}</p>
                <p>Disponibles: {totalDisponibles}</p>
                <p>Reservados: {totalReservados}</p>
                <p>Resultados actuales: {totalResultados}</p>

                {totalDisponibles === 0 && (
                    <p>No hay materiales disponibles.</p>
                )}

                <button onClick={restablecerDatos}>
                    Restablecer datos iniciales
                </button>
            </section>

            <h2>Materiales disponibles</h2>

            {materialesFiltrados.length > 0 ? (
                materialesFiltrados.map((material) => (
                    <TarjetaMaterial
                        key={material.id}
                        material={material}
                        onVerDetalle={verDetalle}
                        onCambiarReserva={cambiarReserva}
                    />
                ))
            ) : (
                <p>No hay materiales que coincidan con los filtros.</p>
            )}

            <DetalleMaterial
                material={materialDetalle}
                onCerrar={cerrarDetalle}
                onCambiarReserva={cambiarReserva}
                idSeleccionado={materialSeleccionado}
            />
        </div>
    );
}

export default App;



