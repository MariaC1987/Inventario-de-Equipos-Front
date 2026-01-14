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
    
    // ✅ CAMBIADO: Ahora cargamos TODOS los equipos, no solo pendientes
    const [todosLosEquipos, setTodosLosEquipos] = useState([]);
    const [equiposConProblemas, setEquiposConProblemas] = useState([]);
    const [estadisticas, setEstadisticas] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Estados para modales
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [modoModal, setModoModal] = useState('');
    
    // Estados para modal de estadísticas
    const [modalEstadisticaAbierto, setModalEstadisticaAbierto] = useState(false);
    const [tipoEstadistica, setTipoEstadistica] = useState('');
    const [equiposFiltradosEstadistica, setEquiposFiltradosEstadistica] = useState([]);
    const [tituloModalEstadistica, setTituloModalEstadistica] = useState('');

    // ✅ FUNCIÓN: Detectar tipo de problema basado en campos
    const determinarTipoProblema = (equipo) => {
        const tipo = (equipo.tipo_equipo || '').toUpperCase();
        
        // Equipos que NO requieren responsable
        const equiposSinResponsablePermitido = [
            'RADIOS_SEGURIDAD', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 
            'NV_DVR', 'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH'
        ];
        
        const necesitaResponsable = !equiposSinResponsablePermitido.includes(tipo);
        
        // Verificar campos obligatorios
        const camposObligatorios = ['serie', 'marca', 'modelo', 'tipo_equipo', 'ubicacion'];
        if (necesitaResponsable) {
            camposObligatorios.push('responsable');
        }
        
        // Verificar si tiene algún problema
        const problemas = [];
        
        camposObligatorios.forEach(campo => {
            const valor = equipo[campo];
            if (!valor || 
                valor.toString().trim() === '' ||
                valor.toString().toLowerCase() === 'null' ||
                valor.toString().toLowerCase() === 'undefined') {
                
                if (campo === 'responsable') {
                    problemas.push('SIN_RESPONSABLE');
                } else if (campo === 'ubicacion') {
                    problemas.push('SIN_UBICACION');
                } else {
                    problemas.push('INFORMACION_INCOMPLETA');
                }
            }
        });
        
        // Si tiene observaciones con palabras clave
        if (equipo.observaciones) {
            const obsLower = equipo.observaciones.toLowerCase();
            if (obsLower.includes('instalar') || obsLower.includes('configurar') || 
                obsLower.includes('software') || obsLower.includes('zeus')) {
                problemas.push('PENDIENTE_INSTALACION');
            } else if (obsLower.includes('mantenimiento') || obsLower.includes('reparar') || 
                     obsLower.includes('dañado') || obsLower.includes('averiado')) {
                problemas.push('PENDIENTE_MANTENIMIENTO');
            } else if (obsLower.includes('baja') || obsLower.includes('reemplazo') || 
                     obsLower.includes('obsoleto')) {
                problemas.push('PENDIENTE_BAJA');
            }
        }
        
        // Si tiene novedad pendiente
        if (equipo.novedad && equipo.novedad.toUpperCase() === 'PENDIENTE') {
            problemas.push('CON_NOVEDAD');
        }
        
        return problemas.length > 0 ? problemas[0] : 'COMPLETO';
    };

    // ✅ FUNCIÓN: Obtener color según tipo de problema
    const obtenerColorProblema = (tipoProblema) => {
        switch(tipoProblema) {
            case 'SIN_RESPONSABLE': return '#ef4444';
            case 'SIN_UBICACION': return '#f97316';
            case 'INFORMACION_INCOMPLETA': return '#fdee67ff';
            case 'PENDIENTE_INSTALACION': return '#42c4f8ff';
            case 'PENDIENTE_MANTENIMIENTO': return '#8b5cf6';
            case 'PENDIENTE_BAJA': return '#dc2626';
            case 'CON_NOVEDAD': return '#f163f1ff';
            case 'COMPLETO': return '#10b981';
            default: return '#6b7280';
        }
    };

    // ✅ FUNCIÓN: Texto para tipo de problema
    const obtenerTextoProblema = (tipoProblema) => {
        switch(tipoProblema) {
            case 'SIN_RESPONSABLE': return 'Sin Responsable';
            case 'SIN_UBICACION': return 'Sin Ubicación';
            case 'INFORMACION_INCOMPLETA': return 'Información Incompleta';
            case 'PENDIENTE_INSTALACION': return 'Pendiente Instalación';
            case 'PENDIENTE_MANTENIMIENTO': return 'Pendiente Mantenimiento';
            case 'PENDIENTE_BAJA': return 'Pendiente Baja';
            case 'CON_NOVEDAD': return 'Con Novedad';
            case 'COMPLETO': return 'Completo';
            default: return 'Revisar';
        }
    };

    // ✅ EFECTO: Redirigir si no está autenticado
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, authLoading, navigate]);

    // ✅ EFECTO: Cargar TODOS los equipos
    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }
        cargarTodosLosEquipos();
    }, [isAuthenticated, authLoading]);

    // ✅ FUNCIÓN: Cargar TODOS los equipos (no solo pendientes)
    const cargarTodosLosEquipos = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('🔍 Cargando TODOS los equipos desde API...');
            const todosEquipos = await apiService.obtenerTodosLosEquipos();
            console.log('✅ Total equipos cargados:', todosEquipos?.length || 0);
            
            setTodosLosEquipos(Array.isArray(todosEquipos) ? todosEquipos : []);
            
            // Calcular estadísticas COMPLETAS
            const stats = calcularEstadisticasCompletas(todosEquipos || []);
            setEstadisticas(stats);
            
            // Identificar equipos con problemas
            const equiposConProblemasArr = (todosEquipos || []).filter(equipo => {
                const tipoProblema = determinarTipoProblema(equipo);
                return tipoProblema !== 'COMPLETO';
            });
            setEquiposConProblemas(equiposConProblemasArr);
            
            console.log('📊 Dashboard actualizado:', {
                total: (todosEquipos || []).length,
                conProblemas: equiposConProblemasArr.length,
                completos: stats.completas,
                incompletos: stats.incompletas
            });
            
        } catch (err) {
            console.error('❌ Error cargando equipos:', err);
            setError('Error al cargar los equipos: ' + err.message);
            
            // Datos de ejemplo
            const equiposEjemplo = generarDatosEjemplo();
            const statsEjemplo = calcularEstadisticasCompletas(equiposEjemplo);
            setTodosLosEquipos(equiposEjemplo);
            setEstadisticas(statsEjemplo);
            setEquiposConProblemas(equiposEjemplo.filter(e => determinarTipoProblema(e) !== 'COMPLETO'));
        } finally {
            setLoading(false);
        }
    };

    // ✅ FUNCIÓN: Calcular estadísticas CORRECTAMENTE
    const calcularEstadisticasCompletas = (equipos) => {
        if (!Array.isArray(equipos) || equipos.length === 0) {
            return {
                total_equipos: 0,
                con_responsable: 0,
                sin_responsable: 0,
                con_ubicacion: 0,
                sin_ubicacion: 0,
                completas: 0,
                incompletas: 0,
                equipos_sin_responsable: [],
                equipos_sin_ubicacion: [],
                equipos_incompletos: [],
                equipos_completos: []
            };
        }

        const equiposSinResponsablePermitido = [
            'RADIOS_SEGURIDAD', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 
            'NV_DVR', 'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH'
        ];

        let conResponsable = 0;
        let sinResponsable = 0;
        let conUbicacion = 0;
        let sinUbicacion = 0;
        let completas = 0;
        let incompletas = 0;
        
        const equiposSinResponsableArr = [];
        const equiposSinUbicacionArr = [];
        const equiposIncompletosArr = [];
        const equiposCompletosArr = [];

        equipos.forEach(equipo => {
            const tipo = (equipo.tipo_equipo || '').toUpperCase();
            const necesitaResponsable = !equiposSinResponsablePermitido.includes(tipo);
            
            // Campos obligatorios BASE
            const camposObligatorios = ['serie', 'marca', 'modelo', 'tipo_equipo', 'ubicacion'];
            if (necesitaResponsable) {
                camposObligatorios.push('responsable');
            }
            
            // Verificar cada campo
            const tieneTodosCampos = camposObligatorios.every(campo => {
                const valor = equipo[campo];
                return valor && 
                       valor.toString().trim() !== '' &&
                       valor.toString().toLowerCase() !== 'null' &&
                       valor.toString().toLowerCase() !== 'undefined';
            });
            
            // Verificar responsable específicamente
            const tieneResponsable = necesitaResponsable 
                ? equipo.responsable && 
                  equipo.responsable.toString().trim() !== '' &&
                  !equipo.responsable.toString().toLowerCase().includes('sin') &&
                  !equipo.responsable.toString().toLowerCase().includes('no asignado')
                : true;

            // Verificar ubicación específicamente
            const tieneUbicacion = equipo.ubicacion && 
                                   equipo.ubicacion.toString().trim() !== '' &&
                                   !equipo.ubicacion.toString().toLowerCase().includes('sin') &&
                                   !equipo.ubicacion.toString().toLowerCase().includes('no asignada');

            // Contar estadísticas
            if (tieneResponsable) {
                conResponsable++;
            } else if (necesitaResponsable) {
                sinResponsable++;
                equiposSinResponsableArr.push(equipo);
            }
            
            if (tieneUbicacion) {
                conUbicacion++;
            } else {
                sinUbicacion++;
                equiposSinUbicacionArr.push(equipo);
            }
            
            if (tieneTodosCampos) {
                completas++;
                equiposCompletosArr.push(equipo);
            } else {
                incompletas++;
                equiposIncompletosArr.push(equipo);
            }
        });

        console.log('🧮 CÁLCULO FINAL:', {
            total: equipos.length,
            completas,
            incompletas,
            suma: completas + incompletas,
            coincide: (completas + incompletas) === equipos.length
        });

        return {
            total_equipos: equipos.length,
            con_responsable: conResponsable,
            sin_responsable: sinResponsable,
            con_ubicacion: conUbicacion,
            sin_ubicacion: sinUbicacion,
            completas: completas,
            incompletas: incompletas,
            equipos_sin_responsable: equiposSinResponsableArr,
            equipos_sin_ubicacion: equiposSinUbicacionArr,
            equipos_incompletos: equiposIncompletosArr,
            equipos_completos: equiposCompletosArr
        };
    };

    // ✅ FUNCIÓN: Abrir modal de estadística
    const abrirModalEstadistica = (tipo, titulo) => {
        let equiposFiltrados = [];
        
        switch(tipo) {
            case 'sin_responsable':
                equiposFiltrados = estadisticas?.equipos_sin_responsable || [];
                break;
            case 'sin_ubicacion':
                equiposFiltrados = estadisticas?.equipos_sin_ubicacion || [];
                break;
            case 'incompletos':
                equiposFiltrados = estadisticas?.equipos_incompletos || [];
                break;
            case 'completos':
                equiposFiltrados = estadisticas?.equipos_completos || [];
                break;
            case 'todos_con_problemas':
                equiposFiltrados = equiposConProblemas || [];
                break;
            default:
                equiposFiltrados = [];
        }
        
        setTipoEstadistica(tipo);
        setEquiposFiltradosEstadistica(equiposFiltrados);
        setTituloModalEstadistica(titulo);
        setModalEstadisticaAbierto(true);
    };

    // ✅ FUNCIÓN: Cerrar modal de estadística
    const cerrarModalEstadistica = () => {
        setModalEstadisticaAbierto(false);
        setEquiposFiltradosEstadistica([]);
        setTituloModalEstadistica('');
    };

    // ✅ FUNCIÓN: Datos de ejemplo
    const generarDatosEjemplo = () => {
        return [
            { tipo_equipo: 'PC', serie: 'SN-001', marca: 'Dell', modelo: 'OptiPlex', 
              responsable: 'Juan Pérez', ubicacion: 'Oficina 1', estado: 'ACTIVO' },
            { tipo_equipo: 'IMPRESORA', serie: 'SN-002', marca: 'HP', modelo: 'LaserJet', 
              responsable: '', ubicacion: 'Oficina 2', estado: 'ACTIVO' },
            { tipo_equipo: 'MONITOR', serie: 'SN-003', marca: 'Samsung', modelo: 'S24F', 
              responsable: 'María García', ubicacion: '', estado: 'ACTIVO' },
            { tipo_equipo: 'RADIOS_SEGURIDAD', serie: 'SN-004', marca: 'Motorola', modelo: 'CP200', 
              responsable: null, ubicacion: 'Bodega', estado: 'ACTIVO' },
            { tipo_equipo: 'PC', serie: 'SN-005', marca: 'Lenovo', modelo: 'ThinkPad', 
              responsable: 'Carlos López', ubicacion: 'Oficina 3', estado: 'ACTIVO' },
        ];
    };

    // ✅ FUNCIONES PARA MODALES DE EQUIPOS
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

//-------------------------------------------------------------------------------------------
const handleGuardarCambios = async (equipoActualizado) => {
    try {
        console.log('💾 DashboardPage: Guardando cambios recibidos:', equipoActualizado);
        

// ✅ TEMPORAL: Verificar campos específicos
        console.log('🔍 VERIFICACIÓN DE CAMPOS:', {
            tieneUbicacion: 'ubicacion' in equipoActualizado,
            ubicacionValor: equipoActualizado.ubicacion,
            tieneUbicacionGeneral: 'ubicacion_general' in equipoActualizado,
            ubicacionGeneralValor: equipoActualizado.ubicacion_general,
            tieneMarca: 'marca' in equipoActualizado,
            tieneModelo: 'modelo' in equipoActualizado,
            tieneTipoEquipo: 'tipo_equipo' in equipoActualizado,
            totalCampos: Object.keys(equipoActualizado).length,
            listaCampos: Object.keys(equipoActualizado)
        });


        // Validar que tenemos datos
        if (!equipoActualizado) {
            throw new Error('No se recibieron datos para guardar');
        }
        
        // Obtener la serie del equipo (puede venir de diferentes formas)
        const serie = equipoActualizado.serie || equipoSeleccionado?.serie;
        
        if (!serie) {
            console.error('❌ No se puede determinar la serie del equipo:', {
                datosRecibidos: equipoActualizado,
                equipoSeleccionado: equipoSeleccionado
            });
            throw new Error('No se pudo determinar el número de serie del equipo');
        }
        
        console.log(`📤 Actualizando equipo ${serie}...`);
        
        // Preparar datos para el backend
        const datosParaBackend = { ...equipoActualizado };
        
        // Asegurar que la serie sea consistente
        datosParaBackend.serie = serie;
        
        // Limpiar datos: convertir undefined/null a string vacío
        Object.keys(datosParaBackend).forEach(key => {
            const valor = datosParaBackend[key];
            if (valor === undefined || valor === null) {
                datosParaBackend[key] = '';
            }
        });
        
        console.log(`🚀 Enviando al backend:`, {
            serie: serie,
            endpoint: `/api/equipos/${serie}`,
            datos: datosParaBackend,
            cantidadCampos: Object.keys(datosParaBackend).length
        });
        
        // Llamar al servicio API para actualizar
        const resultado = await apiService.actualizarEquipo(serie, datosParaBackend);
        
        console.log('✅ Equipo actualizado exitosamente:', resultado);
        
        // Mostrar mensaje de éxito
        alert('✅ Equipo actualizado correctamente');
        
        // Recargar TODOS los equipos para actualizar la vista
        await cargarTodosLosEquipos();
        
        // Cerrar el modal
        cerrarModal();
        
        return resultado;
        
    } catch (err) {
        console.error('❌ Error en handleGuardarCambios:', {
            error: err.message,
            stack: err.stack,
            datosRecibidos: equipoActualizado
        });
        
        setError(`No se pudieron guardar los cambios: ${err.message}`);
        
        // NO cerrar el modal si hay error, para que el usuario pueda corregir
        // Solo lanzamos el error para que ModalEmergente lo maneje
        throw err;
    }
};

//---------------------------------------------------------------------------

    // ✅ Loading states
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

    if (loading) {
        return (
            <DashboardLayout>
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Cargando todos los equipos del sistema...</p>
                </div>
            </DashboardLayout>
        );
    }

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
                <h1 className="equipos-title">📊 Equipos Pendientes </h1>
                <p className="equipos-subtitle">
                    Estado general de todos los equipos en el inventario
                    {user && ` - Bienvenido/a ${user.nombre_completo || user.username}`}
                </p>

                <div className="dashboard-page-content">
                    {error && (
                        <div className="error-banner">
                            <p>❌ {error}</p>
                            <button className="btn-reintentar" onClick={cargarTodosLosEquipos}>
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* ✅ Progress Section CORREGIDA */}
                    <section className="progress-section">
                        <h2>ESTADO GENERAL DEL INVENTARIO</h2>
                        
                        <div className="progress-grid">
                            {/* Responsable */}
                            <div className="progress-card clickable" 
                                 onClick={() => abrirModalEstadistica('sin_responsable', 'Equipos sin Responsable')}>
                                <h3>Asignación de Responsable</h3>
                                <div className="progress-bar-container">
                                    <div className="progress-bar" style={{
                                        width: estadisticas && estadisticas.total_equipos > 0 
                                            ? `${(estadisticas.con_responsable / estadisticas.total_equipos) * 100}%`
                                            : '0%'
                                    }}></div>
                                </div>
                                <div className="progress-stats">
                                    <span>Con Responsable: <strong>[{estadisticas?.con_responsable || 0}]</strong></span>
                                    <span className="clickable-text">Sin Responsable: <strong>[{estadisticas?.sin_responsable || 0}]</strong> 👁️</span>
                                </div>
                                <div className="porcentaje-info">
                                    {estadisticas && estadisticas.total_equipos > 0 ? 
                                        `${Math.round((estadisticas.con_responsable / estadisticas.total_equipos) * 100)}% con responsable` : 
                                        'Sin datos'
                                    }
                                </div>
                            </div>

                            {/* ✅ Información Completa - AHORA CON TOTAL CORRECTO */}
                            <div className="progress-card clickable" 
                                 onClick={() => abrirModalEstadistica('incompletos', 'Equipos con Información Incompleta')}>
                                <h3>Estado de Información</h3>
                                <div className="progress-bar-container">
                                    <div className="progress-bar" style={{
                                        width: estadisticas && estadisticas.total_equipos > 0 
                                            ? `${(estadisticas.completas / estadisticas.total_equipos) * 100}%`
                                            : '0%'
                                    }}></div>
                                </div>
                                <div className="progress-stats">
                                    <span>✅ Completos: <strong>[{estadisticas?.completas || 0}]</strong></span>
                                    <span className="clickable-text">⚠️ Incompletos: <strong>[{estadisticas?.incompletas || 0}]</strong> 👁️</span>
                                </div>
                                <div className="porcentaje-info">
                                    {estadisticas && estadisticas.total_equipos > 0 ? 
                                        `${Math.round((estadisticas.completas / estadisticas.total_equipos) * 100)}% completos` : 
                                        'Sin datos'
                                    }
                                </div>
                            </div>

                            {/* Ubicación */}
                            <div className="progress-card clickable" 
                                 onClick={() => abrirModalEstadistica('sin_ubicacion', 'Equipos sin Ubicación')}>
                                <h3>Asignación de Ubicación</h3>
                                <div className="progress-bar-container">
                                    <div className="progress-bar" style={{
                                        width: estadisticas && estadisticas.total_equipos > 0 
                                            ? `${(estadisticas.con_ubicacion / estadisticas.total_equipos) * 100}%`
                                            : '0%'
                                    }}></div>
                                </div>
                                <div className="progress-stats">
                                    <span>Con Ubicación: <strong>[{estadisticas?.con_ubicacion || 0}]</strong></span>
                                    <span className="clickable-text">Sin Ubicación: <strong>[{estadisticas?.sin_ubicacion || 0}]</strong> 👁️</span>
                                </div>
                                <div className="porcentaje-info">
                                    {estadisticas && estadisticas.total_equipos > 0 ? 
                                        `${Math.round((estadisticas.con_ubicacion / estadisticas.total_equipos) * 100)}% con ubicación` : 
                                        'Sin datos'
                                    }
                                </div>
                            </div>

                            {/* ✅ Total CORREGIDO */}
                            <div className="total-card">
                                <h3>Total Equipos en Sistema</h3>
                                <div className="total-number">{estadisticas?.total_equipos || 0}</div>
                                <div className="total-subinfo">
                                    <div>✅ {estadisticas?.completas || 0} completos</div>
                                    <div>⚠️ {estadisticas?.incompletas || 0} incompletos</div>
                                    <div>🔧 {equiposConProblemas.length} con problemas</div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Equipos que Requieren Atención */}
                    <section className="pendientes-section">
                        <div className="section-header">
                            <h2>Equipos que Requieren Atención ({equiposConProblemas.length})</h2>
                            <p className="reminder">
                                {equiposConProblemas.length > 0 
                                    ? `¡Hay ${equiposConProblemas.length} equipos que necesitan tu atención!`
                                    : '¡Excelente! Todos los equipos están completos y correctos.'
                                }
                            </p>
                        </div>

                        <div className="equipos-grid">
                            {equiposConProblemas.length === 0 ? (
                                <div className="no-equipos">
                                    <div className="success-icon">🎉</div>
                                    <p>No hay equipos con problemas en este momento.</p>
                                    <p className="sub-message">¡Todo está correcto!</p>
                                </div>
                            ) : (
                                equiposConProblemas.slice(0, 6).map((equipo, index) => {
                                    const tipoProblema = determinarTipoProblema(equipo);
                                    const colorProblema = obtenerColorProblema(tipoProblema);
                                    const textoProblema = obtenerTextoProblema(tipoProblema);
                                    
                                    return (
                                        <div key={equipo.serie || index} className="equipo-card">
                                            <div className="equipo-header">
                                                <h3>{equipo.tipo_equipo || 'EQUIPO'}</h3>
                                                <span className="estado-badge" style={{ backgroundColor: colorProblema }}>
                                                    {textoProblema}
                                                </span>
                                            </div>
                                            
                                            <div className="equipo-info">
                                                <div className="info-row">
                                                    <span className="label">Serial:</span>
                                                    <span className="value">{equipo.serie || 'N/A'}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="label">Marca/Modelo:</span>
                                                    <span className="value">{equipo.marca || 'N/A'} {equipo.modelo || 'N/A'}</span>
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
                                                    <strong>Observaciones:</strong>
                                                    <p>📝 {equipo.observaciones}</p>
                                                </div>
                                            )}

                                            <div className="equipo-actions">
                                                <button className="btn-ver" onClick={() => abrirModalVer(equipo)}>
                                                    👁️ Ver
                                                </button>
                                                <button className="btn-gestionar" onClick={() => abrirModalGestionar(equipo)}>
                                                    ✏️ Gestionar
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            
                            {equiposConProblemas.length > 6 && (
                                <div className="ver-todos-card">
                                    <div className="ver-todos-content">
                                        <h3>📋 Hay {equiposConProblemas.length - 6} equipos más con problemas</h3>
                                        <p>Para ver todos los equipos, usa los filtros en la página principal.</p>
                                        <button className="btn-ver-todos" 
                                                onClick={() => abrirModalEstadistica('todos_con_problemas', 'Todos los Equipos con Problemas')}>
                                            👁️ Ver Todos ({equiposConProblemas.length})
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Modal para ver/editar equipo */}
                <ModalEmergente
                    isOpen={modalAbierto}
                    onClose={cerrarModal}
                    equipo={equipoSeleccionado}
                    modo={modoModal}
                    onGuardar={handleGuardarCambios}
                />

                {/* Modal para estadísticas */}
                {modalEstadisticaAbierto && (
                    <div className="modal-estadistica-overlay">
                        <div className="modal-estadistica-contenedor">
                            <div className="modal-estadistica-header">
                                <h3>{tituloModalEstadistica} ({equiposFiltradosEstadistica.length})</h3>
                                <button className="btn-cerrar-modal" onClick={cerrarModalEstadistica}>×</button>
                            </div>
                            
                            <div className="modal-estadistica-body">
                                {equiposFiltradosEstadistica.length === 0 ? (
                                    <div className="sin-equipos">
                                        <p>🎉 ¡Excelente! No hay equipos en esta categoría.</p>
                                    </div>
                                ) : (
                                    <div className="lista-equipos-estadistica">
                                        {equiposFiltradosEstadistica.map((equipo, index) => {
                                            const tipoProblema = determinarTipoProblema(equipo);
                                            const colorProblema = obtenerColorProblema(tipoProblema);
                                            const textoProblema = obtenerTextoProblema(tipoProblema);
                                            
                                            return (
                                                <div key={index} className="equipo-item-estadistica">
                                                    <div className="equipo-item-header">
                                                        <h4>{equipo.tipo_equipo || 'EQUIPO'}</h4>
                                                        <span className="badge-estadistica" style={{ backgroundColor: colorProblema }}>
                                                            {textoProblema}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="equipo-item-info">
                                                        <div><strong>Serial:</strong> {equipo.serie || 'N/A'}</div>
                                                        <div><strong>Marca/Modelo:</strong> {equipo.marca || 'N/A'} {equipo.modelo || 'N/A'}</div>
                                                        <div><strong>Responsable:</strong> {equipo.responsable || 'No asignado'}</div>
                                                        <div><strong>Ubicación:</strong> {equipo.ubicacion || 'No asignada'}</div>
                                                        {equipo.observaciones && (
                                                            <div><strong>Observaciones:</strong> {equipo.observaciones}</div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="equipo-item-actions">
                                                        <button className="btn-accion-pequeno"
                                                            onClick={() => {
                                                                cerrarModalEstadistica();
                                                                abrirModalGestionar(equipo);
                                                            }}>
                                                            ✏️ Editar
                                                        </button>
                                                        <button className="btn-accion-pequeno"
                                                            onClick={() => {
                                                                cerrarModalEstadistica();
                                                                abrirModalVer(equipo);
                                                            }}>
                                                            👁️ Ver
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            
                            <div className="modal-estadistica-footer">
                                <button className="btn-cerrar" onClick={cerrarModalEstadistica}>
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout> 
    );
};

export default DashboardPage;