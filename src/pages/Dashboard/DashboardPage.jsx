import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/apiService';

const DashboardPage = () => {
    const { user } = useAuth();
    const [estadisticas, setEstadisticas] = useState(null);
    const [equiposPendientes, setEquiposPendientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setLoading(true);
                
                // Cargar estadísticas
                const stats = await apiService.obtenerEstadisticasPendientes();
                setEstadisticas(stats);
                
                // Cargar equipos pendientes
                const equipos = await apiService.obtenerEquiposPendientes();
                setEquiposPendientes(equipos);
                
            } catch (err) {
                console.error('Error cargando dashboard:', err);
                setError('Error al cargar los datos del dashboard');
            } finally {
                setLoading(false);
            }
        };

        cargarDatos();
    }, []);

    // Función para determinar el tipo de pendiente basado en observaciones
    const determinarTipoPendiente = (observaciones, novedad, tipoEquipo) => {
        if (!observaciones && !novedad) return 'SIN ESPECIFICAR';
        
        const obsLower = (observaciones || '').toLowerCase();
        const novedadLower = (novedad || '').toLowerCase();
        const tipoLower = (tipoEquipo || '').toLowerCase();

        // Primero verificar por novedad específica
        if (novedadLower.includes('revisar') || novedadLower === 'pendiente') {
            return 'Pendiente por REVISAR';
        }
        
        // Luego verificar por observaciones
        if (obsLower.includes('revisar') || obsLower.includes('atispar') || obsLower.includes('información') || obsLower.includes('faltante')) {
            return 'Pendiente por REVISAR';
        } else if (obsLower.includes('instalar') || obsLower.includes('zeva') || obsLower.includes('impresora') || obsLower.includes('configurar')) {
            return 'Pendiente por INSTALAR';
        } else if (obsLower.includes('mantenimiento') || obsLower.includes('funcionando') || obsLower.includes('reparar') || obsLower.includes('correctamente')) {
            return 'Pendiente por MANTENIMIENTO';
        } else if (obsLower.includes('baja') || obsLower.includes('reemplazo') || obsLower.includes('sustituir')) {
            return 'Pendiente por BAJA/REEMPLAZO';
        }
        
        // Por defecto según el tipo de equipo
        switch(tipoLower) {
            case 'lector_codigo':
            case 'lector de codigo':
                return 'Pendiente por REVISAR';
            case 'monitor':
                return 'Pendiente por INSTALAR';
            case 'impresora':
            case 'radio':
            case 'tablet':
                return 'Pendiente por MANTENIMIENTO';
            default:
                return 'Pendiente por REVISAR';
        }
    };

    // Función para obtener color según tipo de pendiente
    const obtenerColorPendiente = (tipoPendiente) => {
        switch(tipoPendiente) {
            case 'Pendiente por REVISAR': return '#f59e0b'; // Amarillo/naranja
            case 'Pendiente por INSTALAR': return '#3b82f6'; // Azul
            case 'Pendiente por MANTENIMIENTO': return '#ef4444'; // Rojo
            case 'Pendiente por BAJA/REEMPLAZO': return '#8b5cf6'; // Violeta
            default: return '#6b7280'; // Gris
        }
    };

    if (loading) {
        return (
            <div style={{ padding: "2rem", textAlign: "center" }}>
                <div style={spinnerStyle}></div>
                <p>Cargando dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: "2rem", textAlign: "center", color: "#b91c1c" }}>
                ❌ {error}
            </div>
        );
    }

    return (
        <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "2.5rem", color: "#006633", marginBottom: "0.5rem" }}>
                    ¡Bienvenido al Inventario!
                </h1>
                <p style={{ fontSize: "1.2rem", color: "#555" }}>
                    {user?.username || 'Usuario'}
                </p>
            </div>

            {/* Sección de Equipos Pendientes */}
            <div style={{ 
                background: "white", 
                borderRadius: "10px", 
                padding: "2rem", 
                boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                marginBottom: "2rem"
            }}>
                <h2 style={{ fontSize: "1.8rem", color: "#222", marginBottom: "1.5rem" }}>
                    Equipos Pendientes
                </h2>

                {/* Estadísticas */}
                {estadisticas && (
                    <div style={{ marginBottom: "2rem" }}>
                        <h3 style={{ fontSize: "1.3rem", color: "#444", marginBottom: "1rem" }}>
                            PROGRESO DE EQUIPOS PENDIENTES
                        </h3>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
                            {/* Responsable */}
                            <div style={{ padding: "1rem", background: "#f8f9fa", borderRadius: "8px" }}>
                                <h4 style={{ margin: "0 0 0.5rem 0", color: "#333" }}>Asignación de Responsable:</h4>
                                <p style={{ margin: "0", color: "#006633" }}>Con Responsable: [{estadisticas.con_responsable || 0}]</p>
                                <p style={{ margin: "0", color: "#b91c1c" }}>Sin Responsable: [{estadisticas.sin_responsable || 0}]</p>
                            </div>

                            {/* Información */}
                            <div style={{ padding: "1rem", background: "#f8f9fa", borderRadius: "8px" }}>
                                <h4 style={{ margin: "0 0 0.5rem 0", color: "#333" }}>Información Incompleta:</h4>
                                <p style={{ margin: "0", color: "#006633" }}>Completas: [{estadisticas.completas || 0}]</p>
                                <p style={{ margin: "0", color: "#b91c1c" }}>Incompletas: [{estadisticas.incompletas || 0}]</p>
                            </div>

                            {/* Ubicación */}
                            <div style={{ padding: "1rem", background: "#f8f9fa", borderRadius: "8px" }}>
                                <h4 style={{ margin: "0 0 0.5rem 0", color: "#333" }}>Asignación de Ubicación:</h4>
                                <p style={{ margin: "0", color: "#006633" }}>Con Ubicación: [{estadisticas.con_ubicacion || 0}]</p>
                                <p style={{ margin: "0", color: "#b91c1c" }}>Sin Ubicación: [{estadisticas.sin_ubicacion || 0}]</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recordatorio */}
                <div style={{ 
                    background: "#e7f3ff", 
                    padding: "1rem", 
                    borderRadius: "8px", 
                    borderLeft: "4px solid #006633",
                    marginBottom: "2rem"
                }}>
                    <p style={{ margin: 0, color: "#006633", fontStyle: "italic" }}>
                        Recuerda que estos son los equipos que tienen pendientes!
                    </p>
                </div>

                {/* Lista de Equipos Pendientes */}
                <div>
                    <h3 style={{ fontSize: "1.3rem", color: "#444", marginBottom: "1rem" }}>
                        Equipos con Pendientes ({equiposPendientes.length})
                    </h3>
                    
                    {equiposPendientes.length === 0 ? (
                        <p style={{ textAlign: "center", color: "#666", fontStyle: "italic" }}>
                            No hay equipos pendientes en este momento. ¡Excelente trabajo!
                        </p>
                    ) : (
                        <div style={{ display: "grid", gap: "1rem" }}>
                            {equiposPendientes.map((equipo, index) => {
                                const tipoPendiente = determinarTipoPendiente(
                                    equipo.observaciones, 
                                    equipo.novedad, 
                                    equipo.tipo_equipo
                                );
                                const colorPendiente = obtenerColorPendiente(tipoPendiente);
                                
                                return (
                                    <div key={index} style={{ 
                                        padding: "1rem", 
                                        background: "#fff", 
                                        border: "1px solid #ddd",
                                        borderRadius: "8px",
                                        borderLeft: `4px solid ${colorPendiente}`
                                    }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                                            <h4 style={{ margin: "0 0 0.5rem 0", color: "#222", fontSize: "1.1rem" }}>
                                                {equipo.tipo_equipo?.toUpperCase() || 'EQUIPO'}
                                            </h4>
                                            <span style={{ 
                                                padding: "0.25rem 0.5rem", 
                                                background: colorPendiente, 
                                                color: "white", 
                                                borderRadius: "4px",
                                                fontSize: "0.8rem",
                                                fontWeight: "bold"
                                            }}>
                                                {tipoPendiente}
                                            </span>
                                        </div>
                                        
                                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.5rem" }}>
                                            <p style={{ margin: "0.25rem 0", color: "#555" }}>
                                                <strong>Serial:</strong> {equipo.serie || 'Sin serie'}
                                            </p>
                                            <p style={{ margin: "0.25rem 0", color: "#555" }}>
                                                <strong>Placa:</strong> {equipo.placa || 'No asignada'}
                                            </p>
                                            <p style={{ margin: "0.25rem 0", color: "#555" }}>
                                                <strong>Responsable:</strong> {equipo.responsable || 'No asignado'}
                                            </p>
                                            <p style={{ margin: "0.25rem 0", color: "#555" }}>
                                                <strong>Ubicación:</strong> {equipo.ubicacion || 'No asignada'}
                                            </p>
                                        </div>
                                        
                                        {(equipo.observaciones || equipo.novedad) && (
                                            <div style={{ 
                                                margin: "0.5rem 0 0 0", 
                                                padding: "0.5rem",
                                                background: "#fef3c7",
                                                border: `1px solid ${colorPendiente}`,
                                                borderRadius: "4px"
                                            }}>
                                                {equipo.observaciones && (
                                                    <p style={{ 
                                                        margin: "0 0 0.25rem 0", 
                                                        color: "#92400e", 
                                                        fontStyle: "italic",
                                                        fontSize: "0.9rem"
                                                    }}>
                                                        <strong>Observación:</strong> {equipo.observaciones}
                                                    </p>
                                                )}
                                                {equipo.novedad && equipo.novedad !== 'PENDIENTE' && (
                                                    <p style={{ 
                                                        margin: "0", 
                                                        color: "#92400e", 
                                                        fontStyle: "italic",
                                                        fontSize: "0.9rem"
                                                    }}>
                                                        <strong>Novedad:</strong> {equipo.novedad}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Estilos para el spinner
const spinnerStyle = {
    width: "40px", 
    height: "40px", 
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #006633",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    display: "inline-block"
};



export default DashboardPage;