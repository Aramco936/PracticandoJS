import { useState } from "react";
import { normalizarTexto } from "../utils/materiales";

function FormularioMaterial({ onAgregarMaterial, materiales }) {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [categoria, setCategoria] = useState("");
    const [ubicacion, setUbicacion] = useState("");
    const [mensaje, setMensaje] = useState("");

    function manejarEnvio(e) {
        e.preventDefault();
        setMensaje("");

        if ( !nombre.trim() || !descripcion.trim() || !categoria.trim() ||!ubicacion.trim()) 
        {
            setMensaje("Completa todos los campos.");
            return;
        }

        const duplicado = materiales.some((material) =>
            normalizarTexto(material.nombre) === normalizarTexto(nombre) &&
            normalizarTexto(material.ubicacion) === normalizarTexto(ubicacion)
        );

        if (duplicado) {
            setMensaje("Ya existe un material con ese nombre y ubicación.");
            return;
        }

        const nuevoMaterial = {
            id: "mat-" + Date.now(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            categoria,
            ubicacion: ubicacion.trim(),
            reservado: false
        };

        onAgregarMaterial(nuevoMaterial);

        setNombre("");
        setDescripcion("");
        setCategoria("");
        setUbicacion("");
        setMensaje("¡Material registrado correctamente!");
    }

    return (
        <form onSubmit={manejarEnvio}>
            <h2>Registrar material</h2>

            <label>Nombre:</label>
            <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
            />

            <label>Descripcion:</label>
            <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
            />

            <label>Categoria:</label>
            <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
            >
                <option value="">Selecciona una categoria</option>
                <option value="Madera">Madera</option>
                <option value="Cartón">Cartón</option>
                <option value="Tela">Tela</option>
                <option value="Plástico">Plástico</option>
                <option value="Papel">Papel</option>
            </select>

            <label>Ubicacion:</label>
            <input
                type="text"
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
            />

            <button type="submit">
                Registrar material
            </button>

            {mensaje && (
                <p style={{ color: mensaje.includes("correctamente") ? "green" : "red" }}>
                    {mensaje}
                </p>
            )}
        </form>
    );
}

export default FormularioMaterial;

