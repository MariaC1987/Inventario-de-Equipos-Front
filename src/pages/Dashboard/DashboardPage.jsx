import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import VistaInformacion from './components/vistas/VistaInformacion';
import ModalEmergente from './components/ModalEmergente';
import DashboardLayout from '../../components/layout/DashboardLayout';
import './DashboardPage.css';

const DashboardPage = () => {
    const { isAuthenticated, user, loading: authLoading, getToken } = useAuth();
    const navigate = useNavigate();
    const [estadisticas, setEstadisticas] = useState(null);
    const [equiposPendientes, setEquiposPendientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [modoModal, setModoModal] = useState('');

    // ✅ FUNCIÓN: Determinar tipo de pendiente
    const determinarTipoPendiente = (observaciones, novedad, tipoEquipo) => {
        if (!observaciones && !novedad) return 'SIN ESPECIFICAR';
        
        const obsLower = (observaciones || '').toLowerCase();
        const novedadLower = (novedad || '').toLowerCase();
        const tipoLower = (tipoEquipo || '').toLowerCase();

        if (
            obsLower.includes('instalar') || 
            obsLower.includes('zeus') || 
            obsLower.includes('zeva') ||
            obsLower.includes('office') ||
            obsLower.includes('postouch') ||
            obsLower.includes('software') ||
            obsLower.includes('programa') ||
            obsLower.includes('aplicación') ||
            obsLower.includes('aplicacion') ||
            obsLower.includes('configurar') ||
            obsLower.includes('setup') ||
            obsLower.includes('activar') ||
            obsLower.includes('licencia') ||
            obsLower.includes('antivirus') ||
            obsLower.includes('sistema operativo') ||
            obsLower.includes('windows') ||
            obsLower.includes('driver') ||
            obsLower.includes('controlador') ||
            obsLower.includes('aplicativo')
        ) {
            return 'Pendiente por INSTALAR';
        }
        if (
            obsLower.includes('reparar') || 
            obsLower.includes('revisar') || 
            obsLower.includes('mantenimiento') ||
            obsLower.includes('falla') ||
            obsLower.includes('error') ||
            obsLower.includes('problema') ||
            obsLower.includes('dañado')
        ) {
            return 'Pendiente por REPARAR';
        }
        if (
            obsLower.includes('información') || 
            obsLower.includes('datos') || 
            obsLower.includes('completa') ||
            obsLower.includes('documento') ||
            obsLower.includes('formulario')
        ) {
            return 'Información INCOMPLETA';
        }
        return 'Otro pendiente';
    };

    // ✅ FUNCIÓN: Obtener color según tipo de pendiente
    const obtenerColorPendiente = (tipoPendiente) => {
        const colores = {
            'Pendiente por INSTALAR': '#f59e0b',      // Ámbar
            'Pendiente por REPARAR': '#ef4444',        // Rojo
            'Información INCOMPLETA': '#8b5cf6',       // Púrpura
            'SIN ESPECIFICAR': '#6b7280',              // Gris
            'Otro pendiente': '#3b82f6'                // Azul
        };
        return colores[tipoPendiente] || '#6b7280';
    };

    // ✅ FUNCIÓN: Obtener valor para mostrar (con valor por defecto)
    const obtenerValorParaMostrar = (equipo, campo) => {
        const valores = {
            'serie': equipo.numero_serie || equipo.serie || 'N/A',
            'placa': equipo.placa || 'N/A',
            'responsable': equipo.responsable || 'Sin asignar',
            'ubicacion': equipo.ubicacion || 'Sin asignar'
        };
        return valores[campo] || 'N/A';
    };

    // ✅ FUNCIÓN: Abrir modal en modo "ver"
    const abrirModalVer = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('ver');
        setModalAbierto(true);
    };

    // ✅ FUNCIÓN: Abrir modal en modo "gestionar"
    const abrirModalGestionar = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('gestionar');
        setModalAbierto(true);
    };

    // ✅ FUNCIÓN: Cerrar modal
    const cerrarModal = () => {
        setModalAbierto(false);
        setEquipoSeleccionado(null);
        setModoModal('');
    };

    // ✅ FUNCIÓN: Guardar cambios desde el modal
    const handleGuardarCambios = async (equipoActualizado) => {
        try {
            // Aquí puedes hacer una petición POST/PUT a tu backend
            console.log('Guardando cambios:', equipoActualizado);
            // await apiService.actualizarEquipo(equipoActualizado);
            cerrarModal();
            // Opcionalmente, recarga los equipos pendientes
            // await cargarEquiposPendientes();
        } catch (err) {
            console.error('Error al guardar cambios:', err);
            setError('No se pudieron guardar los cambios');
        }
    };

    // ✅ FUNCIÓN: Cargar datos al montar el componente
    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setLoading(true);
                // Aquí deberías llamar a tu API real
                // const datos = await apiService.obtenerEstadisticas();
                // setEstadisticas(datos.estadisticas);
                // setEquiposPendientes(datos.equipos);
                
                // Datos de ejemplo para desarrollo
                setEstadisticas({
                    total: 12,
                    con_responsable: 8,
                    sin_responsable: 4,
                    completas: 10,
                    incompletas: 2,
                    con_ubicacion: 9,
                    sin_ubicacion: 3
                });
                setEquiposPendientes([
                    {
                        id: 1,
                        tipo_equipo: 'COMPUTADORA',
                        numero_serie: 'SN123456',
                        serie: 'SN123456',
                        placa: 'PLACA001',
                        responsable: 'Juan Pérez',
                        ubicacion: 'Oficina A',
                        observaciones: 'Instalar software Zeus',
                        novedad: 'PENDIENTE'
                    }
                ]);
            } catch (err) {
                console.error('Error cargando datos:', err);
                setError('No se pudieron cargar los datos');
            } finally {
                setLoading(false);
            }
        };
        cargarDatos();
    }, []);

    if (loading) return <div>Cargando...</div>;

    return (
        <DashboardLayout>
            <div className="dashboard-page-content">
                {error && (
                    <div className="warning-banner">
                        <p>⚠️ {error}</p>
                    </div>
                )}

                {/* Progress Section */}
                <section className="progress-section">
                    <h2>PROGRESO DE EQUIPOS PENDIENTES</h2>
                    
                    <div className="progress-grid">
                        <div className="progress-card">
                            <h3>Asignación de Responsable</h3>
                            <div className="progress-bar-container">
                                <div 
                                    className="progress-bar" 
                                    style={{
                                        width: estadisticas && estadisticas.total > 0 
                                            ? `${(estadisticas.con_responsable / estadisticas.total) * 100}%`
                                            : '0%'
                                    }}
                                ></div>
                            </div>
                            <div className="progress-stats">
                                <span>Con Responsable: <strong>[{estadisticas?.con_responsable || 0}]</strong></span>
                                <span>Sin Responsable: <strong>[{estadisticas?.sin_responsable || 0}]</strong></span>
                            </div>
                        </div>

                        <div className="progress-card">
                            <h3>Información Incompleta</h3>
                            <div className="progress-bar-container">
                                <div 
                                    className="progress-bar" 
                                    style={{
                                        width: estadisticas && estadisticas.total > 0 
                                            ? `${(estadisticas.completas / estadisticas.total) * 100}%`
                                            : '0%'
                                    }}
                                ></div>
                            </div>
                            <div className="progress-stats">
                                <span>Completas: <strong>[{estadisticas?.completas || 0}]</strong></span>
                                <span>Incompletas: <strong>[{estadisticas?.incompletas || 0}]</strong></span>
                            </div>
                        </div>

                        <div className="progress-card">
                            <h3>Asignación de Ubicación</h3>
                            <div className="progress-bar-container">
                                <div 
                                    className="progress-bar" 
                                    style={{
                                        width: estadisticas && estadisticas.total > 0 
                                            ? `${(estadisticas.con_ubicacion / estadisticas.total) * 100}%`
                                            : '0%'
                                    }}
                                ></div>
                            </div>
                            <div className="progress-stats">
                                <span>Con Ubicación: <strong>[{estadisticas?.con_ubicacion || 0}]</strong></span>
                                <span>Sin Ubicación: <strong>[{estadisticas?.sin_ubicacion || 0}]</strong></span>
                            </div>
                        </div>

                        <div className="total-card">
                            <h3>Total Equipos Pendientes</h3>
                            <div className="total-number">{estadisticas?.total || equiposPendientes.length}</div>
                        </div>
                    </div>
                </section>

                {/* Equipos Pendientes Section */}
                <section className="pendientes-section">
                    <div className="section-header">
                        <h2>Equipos con Pendientes ({equiposPendientes.length})</h2>
                        <p className="reminder">¡Recuerda que estos son los equipos que tienen pendientes!</p>
                    </div>

                    <div className="equipos-grid">
                        {equiposPendientes.length === 0 ? (
                            <div className="no-equipos">
                                <p>No hay equipos pendientes en este momento. ¡Excelente trabajo!</p>
                            </div>
                        ) : (
                            equiposPendientes.map((equipo, index) => {
                                const tipoPendiente = determinarTipoPendiente(
                                    equipo.observaciones, 
                                    equipo.novedad, 
                                    equipo.tipo_equipo
                                );
                                const colorPendiente = obtenerColorPendiente(tipoPendiente);
                                
                                return (
                                    <div key={index} className="equipo-card">
                                        <div className="equipo-header">
                                            <h3>{equipo.tipo_equipo || 'EQUIPO'}</h3>
                                            <span 
                                                className="estado-badge"
                                                style={{ backgroundColor: colorPendiente }}
                                            >
                                                {tipoPendiente}
                                            </span>
                                        </div>
                                        
                                        <div className="equipo-info">
                                            <div className="info-row">
                                                <span className="label">Número de serie:</span>
                                                <span className="value">{obtenerValorParaMostrar(equipo, 'serie')}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">Placa:</span>
                                                <span className="value">{obtenerValorParaMostrar(equipo, 'placa')}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">Responsable:</span>
                                                <span className="value">{obtenerValorParaMostrar(equipo, 'responsable')}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">Ubicación:</span>
                                                <span className="value">{obtenerValorParaMostrar(equipo, 'ubicacion')}</span>
                                            </div>
                                        </div>

                                        {(equipo.observaciones || equipo.novedad) && (
                                            <div className="observaciones">
                                                {equipo.observaciones && (
                                                    <p><strong>Observación:</strong> {equipo.observaciones}</p>
                                                )}
                                                {equipo.novedad && equipo.novedad !== 'PENDIENTE' && (
                                                    <p><strong>Novedad:</strong> {equipo.novedad}</p>
                                                )}
                                            </div>
                                        )}

                                        <div className="equipo-actions">
                                            <button 
                                                className="btn-ver" 
                                                onClick={() => abrirModalVer(equipo)}
                                            >
                                                Ver Detalles
                                            </button>
                                            <button 
                                                className="btn-gestionar"
                                                onClick={() => abrirModalGestionar(equipo)}
                                            >
                                                Editar o Completar
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </div>

            <ModalEmergente
                isOpen={modalAbierto}
                onClose={cerrarModal}
                equipo={equipoSeleccionado}
                modo={modoModal}
                onGuardar={handleGuardarCambios}
            />
        </DashboardLayout> 
    );
};

export default DashboardPage;