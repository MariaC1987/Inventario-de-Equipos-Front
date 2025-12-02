import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import VistaInformacion from './components/vistas/VistaInformacion';
import ModalEmergente from './components/ModalEmergente';
import DashboardLayout from '../../components/layout/DashboardLayout';
import './DashboardPage.css';

const DashboardPage = () => {
    const { isAuthenticated, user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [estadisticas, setEstadisticas] = useState(null);
    const [equiposPendientes, setEquiposPendientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [modoModal, setModoModal] = useState('');

    // ✅ EFECTO: Redirigir si no está autenticado
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            console.log('🔐 No autenticado, redirigiendo a login...');
            navigate('/login');
        }
    }, [isAuthenticated, authLoading, navigate]);

    // ✅ EFECTO: Cargar datos SOLO cuando esté autenticado
    useEffect(() => {
        // No cargar si aún está verificando autenticación
        if (authLoading) return;
        
        // No cargar si no está autenticado
        if (!isAuthenticated) {
            console.log('🔐 Usuario no autenticado, no se cargan equipos');
            setLoading(false);
            return;
        }

        // ✅ SOLO cargar datos cuando esté autenticado
        console.log('✅ Usuario autenticado, cargando equipos pendientes...');
        cargarEquiposPendientes();
    }, [isAuthenticated, authLoading]);

    // ✅ FUNCIÓN: Cargar equipos pendientes desde API
    const cargarEquiposPendientes = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('🔍 Cargando equipos pendientes desde API...');
            
            // 1. Obtener estadísticas desde la API
            const statsResponse = await apiService.obtenerEstadisticasPendientes();
            console.log('📊 Estadísticas recibidas:', statsResponse);
            
            // 2. Obtener lista de equipos pendientes desde la API
            const equiposResponse = await apiService.obtenerEquiposPendientes();
            console.log('📋 Equipos pendientes recibidos:', equiposResponse);
            
            // 3. Actualizar el estado con los datos reales
            setEstadisticas(statsResponse);
            setEquiposPendientes(Array.isArray(equiposResponse) ? equiposResponse : []);
            
            console.log('✅ Datos cargados exitosamente desde API');
            
        } catch (err) {
            console.error('❌ Error cargando equipos pendientes desde API:', err);
            setError('Error al cargar los equipos pendientes: ' + err.message);
            
            // Datos de ejemplo como fallback
            setEstadisticas({
                total_pendientes: 0,
                con_responsable: 0,
                sin_responsable: 0,
                completas: 0,
                incompletas: 0,
                con_ubicacion: 0,
                sin_ubicacion: 0
            });
            setEquiposPendientes([]);
        } finally {
            setLoading(false);
        }
    };

    // ✅ FUNCIONES PARA MODALES (se mantienen igual)
    const abrirModalVer = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('ver');
        setModalAbierto(true);
    };

    const abrirModalGestionar = (equipo) => {
        setEquipoSeleccionado(equipo);
        setModoModal('gestionar');
        setModalAbierto(true);
    };

    const cerrarModal = () => {
        setModalAbierto(false);
        setEquipoSeleccionado(null);
        setModoModal('');
    };

    const handleGuardarCambios = async (equipoActualizado) => {
        try {
            console.log('💾 Guardando cambios en equipo pendiente via API:', equipoActualizado);
            
            // Actualizar usando la API real
            if (equipoActualizado.serie) {
                const resultado = await apiService.actualizarEquipo(
                    equipoActualizado.serie, 
                    equipoActualizado
                );
                
                console.log('✅ Equipo actualizado via API:', resultado);
                
                // Recargar la lista de pendientes
                await cargarEquiposPendientes();
                
                cerrarModal();
                alert('✅ Equipo actualizado correctamente');
            } else {
                throw new Error('No se puede actualizar equipo sin serie');
            }
            
        } catch (err) {
            console.error('❌ Error al guardar cambios via API:', err);
            setError('No se pudieron guardar los cambios: ' + err.message);
        }
    };

    // ✅ Loading de autenticación
    if (authLoading) {
        return (
            <DashboardLayout>
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Verificando autenticación...</p>
                </div>
            </DashboardLayout>
        );
    }

    // ✅ Loading de datos
    if (loading) {
        return (
            <DashboardLayout>
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Cargando equipos pendientes desde el servidor...</p>
                </div>
            </DashboardLayout>
        );
    }

    // ✅ Si no está autenticado (aunque debería haber redirigido)
    if (!isAuthenticated) {
        return (
            <DashboardLayout>
                <div className="error-container">
                    <h2>No autenticado</h2>
                    <p>Redirigiendo al login...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="equipos-container">
                <h1 className="equipos-title">⚠️ Equipos Pendientes ⚠️</h1>
                <p className="equipos-subtitle">
                    Revisa y gestiona los equipos que requieren atención inmediata
                    {user && ` - Bienvenido/a ${user.nombre_completo || user.username}`}
                </p>

                <div className="dashboard-page-content">
                    {error && (
                        <div className="error-banner">
                            <p>❌ {error}</p>
                            <button 
                                className="btn-reintentar"
                                onClick={cargarEquiposPendientes}
                            >
                                Reintentar
                            </button>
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
                                            width: estadisticas && estadisticas.total_pendientes > 0 
                                                ? `${(estadisticas.con_responsable / estadisticas.total_pendientes) * 100}%`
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
                                <h3>Información Completa</h3>
                                <div className="progress-bar-container">
                                    <div 
                                        className="progress-bar" 
                                        style={{
                                            width: estadisticas && estadisticas.total_pendientes > 0 
                                                ? `${(estadisticas.completas / estadisticas.total_pendientes) * 100}%`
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
                                            width: estadisticas && estadisticas.total_pendientes > 0 
                                                ? `${(estadisticas.con_ubicacion / estadisticas.total_pendientes) * 100}%`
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
                                <div className="total-number">{estadisticas?.total_pendientes || 0}</div>
                            </div>
                        </div>
                    </section>

                    {/* Equipos Pendientes Section */}
                    <section className="pendientes-section">
                        <div className="section-header">
                            <h2>Equipos con Pendientes ({equiposPendientes.length})</h2>
                            <p className="reminder">
                                {equiposPendientes.length > 0 
                                    ? '¡Estos equipos requieren tu atención inmediata!'
                                    : '¡Excelente! No hay equipos pendientes en este momento.'
                                }
                            </p>
                        </div>

                        <div className="equipos-grid">
                            {equiposPendientes.length === 0 ? (
                                <div className="no-equipos">
                                    <div className="success-icon">🎉</div>
                                    <p>No hay equipos pendientes en este momento.</p>
                                    <p className="sub-message">¡Todo está al día!</p>
                                </div>
                            ) : (
                                equiposPendientes.map((equipo, index) => {
                                    const tipoPendiente = equipo.tipo_pendiente || 'Pendiente por REVISAR';
                                    const colorPendiente = '#6b7280'; // Color por defecto
                                    
                                    return (
                                        <div key={equipo.serie || index} className="equipo-card">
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
                                                    <span className="label">Serial:</span>
                                                    <span className="value">{equipo.serie || 'N/A'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Placa:</span>
                                                    <span className="value">{equipo.placa || 'No asignada'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Marca/Modelo:</span>
                                                    <span className="value">
                                                        {equipo.marca || 'N/A'} {equipo.modelo || 'N/A'}
                                                    </span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Responsable:</span>
                                                    <span className="value">{equipo.responsable || 'No asignado'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Ubicación:</span>
                                                    <span className="value">{equipo.ubicacion || 'No asignada'}</span>
                                                </div>
                                            </div>

                                            {equipo.observaciones && (
                                                <div className="observaciones">
                                                    <strong>Detalles del pendiente:</strong>
                                                    <p>📝 {equipo.observaciones}</p>
                                                </div>
                                            )}

                                            <div className="equipo-actions">
                                                <button 
                                                    className="btn-ver" 
                                                    onClick={() => abrirModalVer(equipo)}
                                                >
                                                    👁️ Ver Detalles
                                                </button>
                                                <button 
                                                    className="btn-gestionar"
                                                    onClick={() => abrirModalGestionar(equipo)}
                                                >
                                                    ✏️ Gestionar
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
            </div>
        </DashboardLayout> 
    );
};

export default DashboardPage;