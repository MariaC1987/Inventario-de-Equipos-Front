import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import VistaInformacion from './components/vistas/VistaInformacion';
import ModalEmergente from './components/ModalEmergente';
import Sidebar from '../../components/layout/Sidebar';
import './DashboardPage.css';

const DashboardPage = () => {
    const { isAuthenticated, user, loading: authLoading, getToken } = useAuth();
    const navigate = useNavigate();
    const [estadisticas, setEstadisticas] = useState(null);
    const [equiposPendientes, setEquiposPendientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // ✅ ESTADOS PARA EL MODAL
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [modoModal, setModoModal] = useState(''); // 'ver' o 'gestionar'

    // ✅ FUNCIÓN MEJORADA CON VOCABULARIO EXPANDIDO
    const determinarTipoPendiente = (observaciones, novedad, tipoEquipo) => {
        if (!observaciones && !novedad) return 'SIN ESPECIFICAR';
        
        const obsLower = (observaciones || '').toLowerCase();
        const novedadLower = (novedad || '').toLowerCase();
        const tipoLower = (tipoEquipo || '').toLowerCase();

        // ✅ VOCABULARIO EXPANDIDO - PRIORIDAD 1: OBSERVACIONES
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
        else if (
            obsLower.includes('mantenimiento') || 
            obsLower.includes('funcionando') || 
            obsLower.includes('reparar') || 
            obsLower.includes('correctamente') ||
            obsLower.includes('dañado') ||
            obsLower.includes('averiado') ||
            obsLower.includes('roto') ||
            obsLower.includes('no enciende') ||
            obsLower.includes('no prende') ||
            obsLower.includes('falla') ||
            obsLower.includes('error') ||
            obsLower.includes('problema técnico') ||
            obsLower.includes('tecnico') ||
            obsLower.includes('revisión técnica') ||
            obsLower.includes('revision tecnica') ||
            obsLower.includes('servicio técnico') ||
            obsLower.includes('servicio tecnico') ||
            obsLower.includes('garantía') ||
            obsLower.includes('garantia') ||
            obsLower.includes('limpieza') ||
            obsLower.includes('calibración') ||
            obsLower.includes('calibracion') ||
            obsLower.includes('ajustar') ||
            obsLower.includes('optimizar')
        ) {
            return 'Pendiente por MANTENIMIENTO';
        }
        else if (
            obsLower.includes('baja') || 
            obsLower.includes('reemplazo') || 
            obsLower.includes('sustituir') ||
            obsLower.includes('obsoleto') ||
            obsLower.includes('viejo') ||
            obsLower.includes('antiguo') ||
            obsLower.includes('desuso') ||
            obsLower.includes('desechar') ||
            obsLower.includes('retirar') ||
            obsLower.includes('desincorporar') ||
            obsLower.includes('inservible') ||
            obsLower.includes('chatarra') ||
            obsLower.includes('scrap') ||
            obsLower.includes('cambiar por nuevo') ||
            obsLower.includes('renovar') ||
            obsLower.includes('modernizar')
        ) {
            return 'Pendiente por BAJA/REEMPLAZO';
        }
        else if (
            obsLower.includes('ubicación') ||
            obsLower.includes('ubicacion') ||
            obsLower.includes('localización') ||
            obsLower.includes('localizacion') ||
            obsLower.includes('lugar') ||
            obsLower.includes('sitio') ||
            obsLower.includes('posición') ||
            obsLower.includes('posicion') ||
            obsLower.includes('area') ||
            obsLower.includes('zona') ||
            obsLower.includes('departamento') ||
            obsLower.includes('oficina') ||
            obsLower.includes('piso') ||
            obsLower.includes('edificio') ||
            obsLower.includes('sector') ||
            obsLower.includes('ambiente')
        ) {
            return 'Pendiente por UBICACIÓN';
        }
        else if (
            obsLower.includes('responsable') ||
            obsLower.includes('asignar a') ||
            obsLower.includes('usuario') ||
            obsLower.includes('persona a cargo') ||
            obsLower.includes('encargado') ||
            obsLower.includes('empleado') ||
            obsLower.includes('funcionario') ||
            obsLower.includes('quien lo usa') ||
            obsLower.includes('asignación personal') ||
            obsLower.includes('asignacion personal')
        ) {
            return 'Pendiente por RESPONSABLE';
        }
        else if (
            obsLower.includes('revisar') || 
            obsLower.includes('asignar') || 
            obsLower.includes('información') || 
            obsLower.includes('informacion') ||
            obsLower.includes('faltante') ||
            obsLower.includes('completar') ||
            obsLower.includes('datos') ||
            obsLower.includes('formulario') ||
            obsLower.includes('documentación') ||
            obsLower.includes('documentacion') ||
            obsLower.includes('formato') ||
            obsLower.includes('registro') ||
            obsLower.includes('actualizar') ||
            obsLower.includes('verificar') ||
            obsLower.includes('validar') ||
            obsLower.includes('chequear') ||
            obsLower.includes('pendiente de datos') ||
            obsLower.includes('sin información') ||
            obsLower.includes('sin informacion') ||
            obsLower.includes('campo vacío') ||
            obsLower.includes('campo vacio') ||
            obsLower.includes('firma') ||
            obsLower.includes('autorización') ||
            obsLower.includes('autorizacion')
        ) {
            return 'Pendiente por REVISAR';
        }

        // ✅ PRIORIDAD 2: NOVEDADES ESPECÍFICAS
        else if (
            novedadLower.includes('revisar') || 
            novedadLower === 'pendiente' ||
            novedadLower.includes('verificar') ||
            novedadLower.includes('completar') ||
            novedadLower.includes('asignar')
        ) {
            return 'Pendiente por REVISAR';
        }

        // ✅ PRIORIDAD 3: TIPO DE EQUIPO COMO FALLBACK INTELIGENTE
        else {
            switch(tipoLower) {
                case 'pc':
                case 'computadora':
                case 'laptop':
                case 'portátil':
                case 'portatil':
                    return 'Pendiente por INSTALAR';
                    
                case 'impresora':
                case 'scanner':
                case 'escaner':
                case 'multifuncional':
                case 'plotter':
                    return 'Pendiente por MANTENIMIENTO';
                    
                case 'radio':
                case 'walkie talkie':
                case 'comunicación':
                case 'comunicacion':
                    return 'Pendiente por MANTENIMIENTO';
                    
                case 'tablet':
                case 'ipad':
                case 'dispositivo móvil':
                case 'dispositivo movil':
                    return 'Pendiente por INSTALAR';
                    
                case 'lector_codigos':
                case 'lector de códigos':
                case 'lector de codigos':
                case 'barcode':
                case 'qr':
                    return 'Pendiente por REVISAR';
                    
                case 'telefono':
                case 'teléfono':
                case 'voip':
                    return 'Pendiente por INSTALAR';
                    
                case 'camara':
                case 'cámara':
                case 'videovigilancia':
                    return 'Pendiente por INSTALAR';
                    
                case 'switch':
                case 'router':
                case 'hub':
                case 'access point':
                    return 'Pendiente por INSTALAR';
                    
                default:
                    return 'Pendiente por REVISAR';
            }
        }
    };

    // ✅ FUNCIÓN DE COLORES ACTUALIZADA
    const obtenerColorPendiente = (tipoPendiente) => {
        switch(tipoPendiente) {
            case 'Pendiente por REVISAR': return '#f59e0b';
            case 'Pendiente por INSTALAR': return '#3b82f6';  
            case 'Pendiente por MANTENIMIENTO': return '#8b5cf6';
            case 'Pendiente por BAJA/REEMPLAZO': return '#ef4444';
            case 'Pendiente por UBICACIÓN': return '#10b981';
            case 'Pendiente por RESPONSABLE': return '#f97316';
            default: return '#6b7280';
        }
    };

    // ✅ FUNCIÓN MEJORADA PARA CALCULAR ESTADÍSTICAS (MÁS ROBUSTA)
    const calcularEstadisticasDesdeEquipos = (equipos) => {
        // ✅ Asegurar que equipos sea siempre un array
        if (!equipos || !Array.isArray(equipos)) {
            console.warn('⚠️ equipos no es array en calcularEstadisticas:', equipos);
            return {
                con_responsable: 0,
                sin_responsable: 0,
                con_ubicacion: 0,
                sin_ubicacion: 0,
                completas: 0,
                incompletas: 0,
                total: 0
            };
        }

        if (equipos.length === 0) {
            return {
                con_responsable: 0,
                sin_responsable: 0,
                con_ubicacion: 0,
                sin_ubicacion: 0,
                completas: 0,
                incompletas: 0,
                total: 0
            };
        }

        // ✅ Filtrar solo elementos válidos
        const equiposValidos = equipos.filter(equipo => equipo && typeof equipo === 'object');
        
        const conResponsable = equiposValidos.filter(e => 
            (e.nombre_responsable && e.nombre_responsable.trim() !== '') || 
            (e.responsable && e.responsable.trim() !== '')
        ).length;
        const sinResponsable = equiposValidos.length - conResponsable;
        
        const conUbicacion = equiposValidos.filter(e => 
            (e.ubicacion_general && e.ubicacion_general.trim() !== '') || 
            (e.ubicacion && e.ubicacion.trim() !== '')
        ).length;
        const sinUbicacion = equiposValidos.length - conUbicacion;
        
        const completas = equiposValidos.filter(e => 
            ((e.nombre_responsable && e.nombre_responsable.trim() !== '') || (e.responsable && e.responsable.trim() !== '')) && 
            ((e.ubicacion_general && e.ubicacion_general.trim() !== '') || (e.ubicacion && e.ubicacion.trim() !== ''))
        ).length;
        const incompletas = equiposValidos.length - completas;

        return {
            con_responsable: conResponsable,
            sin_responsable: sinResponsable,
            con_ubicacion: conUbicacion,
            sin_ubicacion: sinUbicacion,
            completas: completas,
            incompletas: incompletas,
            total: equiposValidos.length
        };
    };



    // ✅ DATOS DE EJEMPLO ACTUALIZADOS
    const generarDatosEjemplo = () => {
    return [
        {
            tipo_equipo: 'LECTOR_CODIGOS',
            marca: 'Zebra',
            modelo: 'DS8178',
            serie: 'SN-001',
            placa: 'PL-001',
            nombre_responsable: 'Freddy Fazbear',
            ubicacion_general: 'Bodega A',
            ubicacion_especifica: 'Estante 1',
            observaciones: 'Le hace falta asignar ubicación, Le hace falta información reciente',
            novedad: 'PENDIENTE',
            estado: 'ACTIVO',
            verificado_por_activos: 'SI'
        },
        {
            tipo_equipo: 'PC',
            nombre_equipo: 'PC-OFICINA-01',
            marca: 'Dell',
            modelo: 'Optiplex 7070',
            serie: 'SN-002',
            placa: 'PL-002',
            nombre_responsable: 'Poppy Playtime Inc.',
            ubicacion_general: 'Oficina 1',
            ram: '16GB',
            disco_duro: '512GB SSD',
            sistema_operativo: 'Windows 10',
            observaciones: 'Le falta instalar el Zeva y las impresoras para aceitar',
            novedad: 'PENDIENTE'
        },
        {
            tipo_equipo: 'IMPRESORA',
            marca: 'HP',
            modelo: 'LaserJet Pro',
            serie: 'SN-003',
            placa: 'PL-003',
            nombre_responsable: 'Undertale',
            ubicacion_general: 'Área de producción',
            ubicacion_especifica: 'Mesa de impresión',
            observaciones: 'No está funcionando correctamente, necesita mantenimiento urgente',
            novedad: 'PENDIENTE',
            estado: 'EN REPARACIÓN'
        },
        {
            tipo_equipo: 'RADIO',
            marca: 'Motorola',
            modelo: 'CP200',
            serie: 'SN-004', 
            placa: 'PL-004',
            observaciones: 'Equipo obsoleto, requiere baja y reemplazo',
            novedad: 'PENDIENTE',
            estado: 'BAJA/REEMPLAZO'
        },
        {
            tipo_equipo: 'TABLET',
            marca: 'Samsung',
            modelo: 'Galaxy Tab A',
            serie: 'SN-005',
            placa: 'PL-005', 
            nombre_responsable: 'Bendy and the Ink Machine',
            ubicacion_general: 'Almacén B',
            ubicacion_especifica: 'Gaveta de tablets',
            observaciones: 'Requiere configuración de software especializado',
            novedad: 'PENDIENTE',
            estado: 'CONFIGURACIÓN'
        },
        {
            tipo_equipo: 'Monitor',
            marca: 'Samsung',
            modelo: 'Galaxy Tab A',
            serie: 'SN-006',
            placa: 'PL-006', 
            nombre_responsable: 'Bendy and the Ink Machine',
            ubicacion_general: 'Almacén B',
            ubicacion_especifica: 'Gaveta de tablets',
            observaciones: 'Requiere configuración de software especializado',
            novedad: 'PENDIENTE',
            estado: 'CONFIGURACIÓN'
        }
    ];
};



    // ✅ FUNCIONES PARA EL MODAL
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

    // ✅ FUNCIÓN PARA GUARDAR CAMBIOS
    const handleGuardarCambios = async (datosActualizados) => {
        try {
            console.log('💾 Guardando cambios:', datosActualizados);
            
            setEquiposPendientes(prev => 
                prev.map(equipo => 
                    equipo.serie === datosActualizados.serie ? datosActualizados : equipo
                )
            );
            
            const nuevasEstadisticas = calcularEstadisticasDesdeEquipos(
                equiposPendientes.map(equipo => 
                    equipo.serie === datosActualizados.serie ? datosActualizados : equipo
                )
            );
            setEstadisticas(nuevasEstadisticas);
            
            cerrarModal();
        } catch (error) {
            console.error('❌ Error al guardar cambios:', error);
            setError('Error al guardar los cambios: ' + error.message);
        }
    };

    // ✅ FUNCIÓN PARA OBTENER VALOR A MOSTRAR EN LAS TARJETAS
    const obtenerValorParaMostrar = (equipo, campo) => {
        switch(campo) {
            case 'responsable':
                return equipo.nombre_responsable || equipo.responsable || 'No asignado';
            case 'ubicacion':
                return equipo.ubicacion_general || equipo.ubicacion || 'No asignada';
            case 'serie':
                return equipo.serie || 'Sin serie';
            case 'placa':
                return equipo.placa || 'No asignada';
            default:
                return equipo[campo] || 'No especificado';
        }
    };



    // ✅ useEffect MEJORADO PARA CARGAR DATOS
    useEffect(() => {
        const cargarDatos = async () => {
            if (authLoading) {
            console.log('⏳ Dashboard - Esperando autenticación...');
            return;
            }

        if (!isAuthenticated) {
            console.log('❌ Dashboard - Usuario no autenticado');
            setError('Usuario no autenticado');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError('');
            
            console.log('🔄 Dashboard - Cargando datos...');

            let equiposCargados = [];
            let usandoEjemplos = false;
            
            try {
                // ✅ INTENTAR CARGAR DATOS REALES
                const response = await apiService.obtenerEquiposPendientes();
                
                // Verificar si la respuesta es válida
                if (Array.isArray(response) && response.length > 0) {
                    equiposCargados = response;
                    console.log('✅ Equipos pendientes REALES cargados:', equiposCargados.length);
                } else {
                    // Si no hay datos o array vacío, usar ejemplos
                    throw new Error('No hay datos reales disponibles');
                }
                
            } catch (equiposError) {
                console.error('❌ Error cargando equipos reales:', equiposError);
                // ✅ USAR EJEMPLOS CUANDO HAY ERROR
                equiposCargados = generarDatosEjemplo();
                usandoEjemplos = true;
                setError('No se pudieron cargar los datos reales. Mostrando datos de ejemplo.');
                console.log('📋 Usando datos de ejemplo:', equiposCargados.length);
            }
            
            // ✅ Asegurar que siempre sea un array
            if (!Array.isArray(equiposCargados)) {
                console.warn('⚠️ equiposCargados no es array, usando ejemplos');
                equiposCargados = generarDatosEjemplo();
                usandoEjemplos = true;
            }

            // ✅ Si después de todo no hay equipos, usar ejemplos
            if (equiposCargados.length === 0 && !usandoEjemplos) {
                console.log('📋 Array vacío, usando datos de ejemplo');
                equiposCargados = generarDatosEjemplo();
                usandoEjemplos = true;
                setError('No hay equipos pendientes. Mostrando datos de ejemplo.');
            }
            
            setEquiposPendientes(equiposCargados);
            const statsCalculadas = calcularEstadisticasDesdeEquipos(equiposCargados);
            setEstadisticas(statsCalculadas);
            console.log('✅ Estadísticas calculadas:', statsCalculadas);
            
        } catch (err) {
            console.error('❌ Error general cargando dashboard:', err);
            // ✅ EN CASO DE ERROR GENERAL, USAR EJEMPLOS
            const equiposEjemplo = generarDatosEjemplo();
            setEquiposPendientes(equiposEjemplo);
            setEstadisticas(calcularEstadisticasDesdeEquipos(equiposEjemplo));
            setError('Error al cargar el dashboard. Mostrando datos de ejemplo.');
        } finally {
            setLoading(false);
        }
    };

    cargarDatos();
}, [user, isAuthenticated, authLoading, getToken]);


    // ✅ MANTENER LOS MISMOS ESTADOS DE CARGA
    if (authLoading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Verificando autenticación...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="auth-error">
                <h2>No autenticado</h2>
                <p>Por favor, inicia sesión para acceder al dashboard.</p>
                <button 
                    onClick={() => navigate('/login')}
                    className="btn-login"
                >
                    Ir al Login
                </button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Cargando dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            {/* ✅ USAR EL COMPONENTE SIDEBAR */}
            <Sidebar />
            
            {/* Main Content */}
            <div className="main-content">
                <header className="dashboard-header">
                    <h1>¡Bienvenido al Inventario!</h1>
                    <div className="user-info-main">
                        <span>Usuario: {user?.username || 'Admin'}</span>
                    </div>
                </header>

                <div className="content-area">
                    {/* ✅ MOSTRAR ADVERTENCIA SI SON DATOS DE EJEMPLO */}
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
            </div>

            <ModalEmergente
                isOpen={modalAbierto}
                onClose={cerrarModal}
                equipo={equipoSeleccionado}
                modo={modoModal}
                onGuardar={handleGuardarCambios}
            />
        </div>
    );
};

export default DashboardPage;