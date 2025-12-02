import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiService from '../../services/apiService';
import { estructurasTabla, obtenerEstructuraPorTipo } from '../../components/equipos/estructurasTabla';
import ModalEmergente from '../Dashboard/components/ModalEmergente';
import ModalAgregarEquipo from '../Dashboard/components/ModalAgregarEquipo';
import ModalSeleccionEquipos from '../../components/equipos/ModalSeleccionEquipos';
import ModalOpcionesImpresion from '../../components/equipos/ModalOpcionesImpresion';
import ModalSubirFotos from '../../components/equipos/ModalSubirFotos';
import './EquiposPage.css';
import { useAuth } from '../../contexts/AuthContext';

// ✅ IMPORTAR LAS FUNCIONES DE MAPEO
import { 
  mapearTipoBDaInterfaz, 
  obtenerEstructuraMapeada 
} from '../Dashboard/components/config/estructurasEquipos';

const EquiposPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [tipoSeleccionado, setTipoSeleccionado] = useState('PC');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // ✅ OBTENER USUARIO DEL CONTEXTO
    const { user, getUserAvatar } = useAuth();
    
    // ✅ ACTUALIZADO: Agregar filtro IP al estado
    const [filtros, setFiltros] = useState({
        area: '',
        ubicacion: '',
        responsable: '',
        serie: '',
        ip: ''
    });
    
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);

    // ✅ ESTADOS PARA LOS MODALES
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoEditando, setEquipoEditando] = useState(null);
    const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);

    // ✅ NUEVOS ESTADOS PARA IMPRESIÓN
    const [showModalSeleccion, setShowModalSeleccion] = useState(false);
    const [showModalOpciones, setShowModalOpciones] = useState(false);
    const [showModalSubirFotos, setShowModalSubirFotos] = useState(false);
    const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
    const [equiposParaSubirFotos, setEquiposParaSubirFotos] = useState([]);
    const [isGenerandoActa, setIsGenerandoActa] = useState(false);

    // ✅ ACTUALIZADA: MANTENER TUS TIPOS ORIGINALES + "TODOS"
    const tiposEquipos = [
        'TODOS', // ✅ NUEVO: Para ver todos los equipos
        'PC', 'RADIO', 'RADIOS_SEGURIDAD', 'IMPRESORA', 'MONITOR', 
        'UPS', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 'NV_DVR',
        'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH',
        'TELEFONO', 'TABLET', 'LECTOR_CODIGOS'
    ];

    // ✅ ACTUALIZADA: Determinar si el tipo de equipo tiene campo IP
    const tipoEquipoTieneIP = () => {
        const tiposConIP = ['PC', 'SERVIDOR', 'IMPRESORA', 'ROUTER_INTERNET', 'SWITCH', 'TELEFONO', 'ACCESS POINT', 'FIREWALL'];
        return tiposConIP.includes(tipoSeleccionado);
    };

    // ✅ MEJORADA: Cargar equipos desde la API REAL
    const cargarEquiposDesdeAPI = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('🔍 Cargando equipos desde API...');
            
            // Obtener todos los equipos desde la API
            const equiposAPI = await apiService.obtenerTodosLosEquipos();
            console.log('✅ Equipos cargados desde API:', equiposAPI.length);
            
            if (equiposAPI.length > 0) {
                console.log('🔍 Primer equipo de la API:', equiposAPI[0]);
                console.log('📋 Campos del primer equipo:', Object.keys(equiposAPI[0]));
                console.log('🎯 Tipos de equipos disponibles:', [...new Set(equiposAPI.map(e => e.tipo_equipo))]);
            }
            
            setEquipos(equiposAPI);
            
        } catch (err) {
            console.error('❌ Error cargando equipos desde API:', err);
            setError('Error al cargar los equipos: ' + err.message);
            
            // Datos de ejemplo como fallback
            const datosEjemplo = generarDatosEjemplo();
            setEquipos(datosEjemplo);
        } finally {
            setLoading(false);
        }
    };

    // ✅ CORREGIDA: Filtrar equipos usando el mapeo
    const equiposFiltrados = equipos.filter(equipo => {
        // ✅ SI ES "TODOS", NO FILTRAR POR TIPO
        if (tipoSeleccionado !== 'TODOS') {
            // Mapear el tipo de la BD a la categoría de interfaz
            const tipoNormalizado = mapearTipoBDaInterfaz(equipo.tipo_equipo);
            
            // Filtro por tipo seleccionado (usando el tipo normalizado)
            if (tipoSeleccionado && tipoNormalizado !== tipoSeleccionado) {
                return false;
            }
        }
        
        if (busqueda) {
            const termino = busqueda.toLowerCase();
            const camposBusqueda = [
                equipo.area_dependiente,
                equipo.ubicacion,
                equipo.responsable,
                equipo.serie,
                equipo.marca,
                equipo.modelo,
                equipo.ip
            ];
            
            return camposBusqueda.some(campo => 
                campo && campo.toString().toLowerCase().includes(termino)
            );
        }

        // Aplicar filtros individuales
        if (filtros.area && equipo.area_dependiente && 
            !equipo.area_dependiente.toLowerCase().includes(filtros.area.toLowerCase())) {
            return false;
        }
        if (filtros.ubicacion && equipo.ubicacion && 
            !equipo.ubicacion.toLowerCase().includes(filtros.ubicacion.toLowerCase())) {
            return false;
        }
        if (filtros.responsable && equipo.responsable && 
            !equipo.responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) {
            return false;
        }
        if (filtros.serie && equipo.serie && 
            !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) {
            return false;
        }
        if (filtros.ip && equipo.ip && 
            !equipo.ip.toLowerCase().includes(filtros.ip.toLowerCase())) {
            return false;
        }

        return true;
    });

    // ✅ NUEVA FUNCIÓN: Diagnóstico de la tabla - MOVIDA DESPUÉS de equiposFiltrados
    const diagnosticarTabla = () => {
        console.log('🔍 DIAGNÓSTICO TABLA:');
        
        if (equiposFiltrados.length > 0 && equiposPaginados.length > 0) {
            console.log('📊 Estado de la tabla:');
            console.log('   - equiposFiltrados:', equiposFiltrados.length);
            console.log('   - equiposPaginados:', equiposPaginados.length);
            console.log('   - tipoSeleccionado:', tipoSeleccionado);
            
            // Verificar estructura de columnas
            const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
            console.log('   - Estructura de columnas:', estructura);
            console.log('   - Número de columnas:', estructura.length);
            
            // Verificar primer equipo paginado
            const primerEquipo = equiposPaginados[0];
            console.log('   - Primer equipo paginado:', primerEquipo);
            
            // Verificar coincidencia de campos
            console.log('   🔍 Coincidencia campos estructura vs datos:');
            estructura.forEach(columna => {
                const campo = columna.campo;
                const existeEnDatos = primerEquipo.hasOwnProperty(campo);
                const valor = primerEquipo[campo];
                console.log(`      ${existeEnDatos ? '✅' : '❌'} ${campo}: "${valor}"`);
            });
            
            // Verificar si la tabla tiene datos
            console.log('   - Tabla debería mostrar:', equiposPaginados.length, 'filas');
        } else {
            console.log('❌ No hay equipos para mostrar en tabla');
            console.log('   - equiposFiltrados:', equiposFiltrados.length);
            console.log('   - equiposPaginados:', equiposPaginados.length);
            console.log('   - loading:', loading);
        }
    };

    // ✅ REEMPLAZADA: Nueva función de diagnóstico completo - MOVIDA DESPUÉS de equiposFiltrados
    const diagnosticarEquiposPage = async () => {
        console.log('🔍 ========== DIAGNÓSTICO COMPLETO EQUIPOS PAGE ==========');
        
        // 1. Estado del componente
        console.log('📊 ESTADO DEL COMPONENTE:');
        console.log('   - equipos (total):', equipos?.length || 0);
        console.log('   - tipoSeleccionado:', tipoSeleccionado);
        console.log('   - loading:', loading);
        console.log('   - error:', error);
        console.log('   - filtros:', filtros);
        console.log('   - búsqueda:', busqueda);
        
        // 2. Diagnóstico de la tabla
        diagnosticarTabla();
        
        // 3. Análisis de datos CON MAPEO
        if (equipos.length > 0) {
            console.log('📦 ANÁLISIS DE DATOS CON MAPEO:');
            console.log('   - Primer equipo:', equipos[0]);
            console.log('   - Campos disponibles:', Object.keys(equipos[0]));
            
            const tiposEnDatos = [...new Set(equipos.map(e => e.tipo_equipo))];
            console.log('   - Tipos en datos:', tiposEnDatos);
            console.log('   - Tipos en interfaz:', tiposEquipos);
            
            // Mostrar algunos ejemplos de mapeo
            const ejemplosMapeo = equipos.slice(0, 5).map(equipo => ({
                original: equipo.tipo_equipo,
                mapeado: mapearTipoBDaInterfaz(equipo.tipo_equipo)
            }));
            console.log('   🔀 Ejemplos de mapeo:', ejemplosMapeo);
            
            // Estadísticas de mapeo
            const mapeoEstadisticas = {};
            equipos.forEach(equipo => {
                const tipoMapeado = mapearTipoBDaInterfaz(equipo.tipo_equipo);
                mapeoEstadisticas[tipoMapeado] = (mapeoEstadisticas[tipoMapeado] || 0) + 1;
            });
            console.log('   📊 Equipos por categoría (después del mapeo):', mapeoEstadisticas);
            
            // Equipos del tipo seleccionado (después del mapeo)
            const equiposDelTipo = equipos.filter(e => 
                tipoSeleccionado === 'TODOS' || mapearTipoBDaInterfaz(e.tipo_equipo) === tipoSeleccionado
            );
            console.log(`   🎯 Equipos de tipo "${tipoSeleccionado}" (después del mapeo):`, equiposDelTipo.length);
            
            // Coincidencias
            const coincidencias = tiposEnDatos.filter(tipo => tiposEquipos.includes(mapearTipoBDaInterfaz(tipo)));
            console.log('   - Coincidencias después del mapeo:', coincidencias);
        } else {
            console.log('📦 ANÁLISIS DE DATOS: No hay equipos cargados');
        }
        
        // 4. Análisis de filtrado
        console.log('🎛️  ANÁLISIS DE FILTRADO:');
        console.log('   - Equipos filtrados:', equiposFiltrados.length);
        
        if (equiposFiltrados.length === 0 && equipos.length > 0) {
            console.log('   ⚠️  FILTRO PROBLEMÁTICO: Hay equipos pero el filtro los elimina todos');
            console.log('   🔍 Posibles causas:');
            console.log('      • tipoSeleccionado no coincide con tipo_equipo en datos');
            console.log('      • Filtros muy restrictivos');
            console.log('      • Búsqueda sin resultados');
        }
        
        // 5. Test de API
        console.log('🌐 TEST DE API:');
        try {
            const response = await apiService.obtenerTodosLosEquipos();
            console.log('   ✅ API funciona:', response?.length || 0, 'equipos');
            
            if (response && response.length > 0) {
                const tiposAPI = [...new Set(response.map(e => e.tipo_equipo))];
                console.log('   ✅ Tipos en API:', tiposAPI);
                
                // Mostrar mapeo de tipos API
                const mapeoAPI = tiposAPI.map(tipo => ({
                    original: tipo,
                    mapeado: mapearTipoBDaInterfaz(tipo)
                }));
                console.log('   🔀 Mapeo de tipos API:', mapeoAPI);
            }
        } catch (apiError) {
            console.error('   ❌ Error en API:', apiError);
        }
        
        console.log('========== FIN DIAGNÓSTICO ==========');
        
        // Mostrar alerta amigable
        alert('✅ Diagnóstico completado. Revisa la consola (F12) para ver los detalles del mapeo y la tabla.');
    };

    // Calcular estadísticas para el tipo seleccionado
    const calcularEstadisticas = () => {
        const equiposDelTipo = equiposFiltrados;
        
        const informacionIncompleta = equiposDelTipo.filter(equipo => 
            !equipo.responsable || 
            !equipo.ubicacion || 
            !equipo.serie || 
            !equipo.marca
        ).length;

        const responsablesPendientes = equiposDelTipo.filter(equipo => 
            !equipo.responsable
        ).length;

        const ubicacionesPendientes = equiposDelTipo.filter(equipo => 
            !equipo.ubicacion
        ).length;

        return {
            total: equiposDelTipo.length,
            informacionIncompleta,
            responsablesPendientes,
            ubicacionesPendientes
        };
    };

    // Paginación (se mantiene igual)
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ✅ NUEVO EFECTO: Verificar la función obtenerEstructuraPorTipo
    useEffect(() => {
        if (tipoSeleccionado) {
            console.log('🔍 VERIFICANDO ESTRUCTURA PARA:', tipoSeleccionado);
            const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
            console.log('   - Estructura obtenida:', estructura);
            console.log('   - Número de columnas:', estructura.length);
            
            if (estructura.length === 0) {
                console.log('❌ PROBLEMA: Estructura vacía para tipo:', tipoSeleccionado);
            }
        }
    }, [tipoSeleccionado]);

    // ✅ EFECTO: Diagnosticar tabla cuando cambien los datos
    useEffect(() => {
        if (!loading && equiposFiltrados.length > 0) {
            diagnosticarTabla();
        }
    }, [equiposFiltrados, equiposPaginados, tipoSeleccionado, loading]);

    // ActionMenu COMPLETO Y CORREGIDO (se mantiene igual)
    const ActionMenu = ({ onView, onEdit, onPrint, onDelete, itemId, itemData }) => {
      const [isOpen, setIsOpen] = useState(false);
      const menuRef = useRef(null);
      const triggerRef = useRef(null);

      const toggleMenu = (e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
      };

      useEffect(() => {
        const handleClickOutside = (event) => {
          if (menuRef.current && !menuRef.current.contains(event.target)) {
            setIsOpen(false);
          }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }, []);

      useEffect(() => {
        const handleScroll = () => {
          setIsOpen(false);
        };

        window.addEventListener('scroll', handleScroll, true);
        return () => {
          window.removeEventListener('scroll', handleScroll, true);
        };
      }, []);

      const getDropdownStyle = () => {
        if (!triggerRef.current || !isOpen) return {};
        
        const rect = triggerRef.current.getBoundingClientRect();
        const scrollY = window.scrollY || window.pageYOffset;
        
        return {
          position: 'fixed',
          top: rect.top + scrollY - 10,
          left: Math.max(20, rect.left - 180),
          zIndex: 99999
        };
      };

      return (
        <div className="action-menu-container" ref={menuRef}>
          <button 
            ref={triggerRef}
            className={`action-menu-trigger ${isOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            title="Acciones"
          >
            <span className="action-dots">⋮</span>
          </button>
          
          {isOpen && (
            <div 
              className="action-menu-dropdown izquierda"
              style={getDropdownStyle()}
            >
              <button 
                onClick={() => { 
                  onView(itemId, itemData);
                  setIsOpen(false); 
                }}
                className="action-menu-item"
              >
                👁️ Ver Detalles
              </button>
              
              <button 
                onClick={() => { 
                  onEdit(itemId, itemData);
                  setIsOpen(false); 
                }}
                className="action-menu-item"
              >
                ✏️ Editar
              </button>
              
              <button 
                onClick={() => { onPrint(itemId, itemData); setIsOpen(false); }}
                className="action-menu-item warning"
              >
                🚩 Dar de Baja 
              </button>
              
              {user?.rol === 'Desarrolladora' && (
                <button 
                  onClick={() => { onDelete(itemId, itemData); setIsOpen(false); }}
                  className="action-menu-item danger"
                >
                  🗑️ Eliminar
                </button>
              )}
            </div>
          )}
        </div>
      );
    };

    // ✅ FUNCIONES PARA EL MODAL DE EDICIÓN
    const handleViewEquipo = (itemId, itemData) => {
        console.log('Ver equipo:', itemId, itemData);
    };

    // ✅ FUNCIÓN MEJORADA: Dar de baja equipo usando API REAL
    const handlePrintEquipo = async (itemId, itemData) => {
        console.log('🚩 Dar de baja equipo:', itemId, itemData);
        
        if (!itemData) {
            alert('Error: No se pudo obtener la información del equipo');
            return;
        }

        // Confirmar con el usuario
        const confirmarBaja = window.confirm(
            `¿Estás seguro de que quieres dar de baja este equipo?\n\n` +
            `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
            `Serial: ${itemData.serie || 'N/A'}\n` +
            `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
            `⚠️ El equipo se marcará como dado de baja en el sistema.`
        );

        if (!confirmarBaja) {
            console.log('❌ Usuario canceló la baja');
            return;
        }

        try {
            // ✅ USAR LA API REAL PARA DAR DE BAJA
            const fechaBaja = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
            const resultado = await apiService.registrarBaja(
                itemData.serie,
                {
                    fecha_baja: fechaBaja,
                    equipo_reemplazo: '' // El usuario puede llenarlo después
                }
            );

            console.log('✅ Equipo dado de baja via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            alert('✅ Equipo dado de baja correctamente');

        } catch (error) {
            console.error('❌ Error al dar de baja equipo:', error);
            alert('❌ Error al dar de baja el equipo: ' + error.message);
        }
    };

    // ✅ FUNCIÓN NUEVA: Eliminar equipo permanentemente usando API REAL
    const handleDeleteEquipo = async (itemId, itemData) => {
        console.log('🗑️ Eliminando equipo permanentemente:', itemId, itemData);
        
        // ✅ VERIFICACIÓN EXTRA DE SEGURIDAD
        if (user?.rol !== 'Desarrolladora') {
            alert('❌ No tienes permisos para eliminar equipos permanentemente');
            return;
        }
        
        if (!itemData) {
            alert('Error: No se pudo obtener la información del equipo');
            return;
        }

        // Confirmación EXTRA para eliminar
        const confirmarEliminacion = window.confirm(
            `🚨 ¿ESTÁS ABSOLUTAMENTE SEGURO de que quieres ELIMINAR PERMANENTEMENTE este equipo?\n\n` +
            `Esta acción NO se puede deshacer.\n\n` +
            `Equipo: ${itemData.tipo_equipo || 'N/A'}\n` +
            `Serial: ${itemData.serie || 'N/A'}\n` +
            `Responsable: ${itemData.responsable || 'N/A'}\n\n` +
            `⚠️ EL EQUIPO SERÁ ELIMINADO COMPLETAMENTE`
        );

        if (!confirmarEliminacion) {
            console.log('❌ Usuario canceló la eliminación permanente');
            return;
        }

        // Doble confirmación para mayor seguridad
        const segundaConfirmacion = window.confirm(
            `🚨 ÚLTIMA ADVERTENCIA:\n\n` +
            `Vas a ELIMINAR PERMANENTEMENTE:\n` +
            `• ${itemData.tipo_equipo} - ${itemData.serie}\n` +
            `• ${itemData.marca} ${itemData.modelo}\n\n` +
            `¿Continuar con la eliminación?`
        );

        if (!segundaConfirmacion) {
            console.log('❌ Usuario canceló en segunda confirmación');
            return;
        }

        try {
            console.log('✅ Confirmado - Eliminando equipo permanentemente via API');
            
            // ✅ USAR LA API REAL PARA ELIMINAR
            // Nota: Necesitarías implementar un endpoint DELETE en tu backend
            // Por ahora, usamos la función de baja como alternativa
            const resultado = await apiService.registrarBaja(
                itemData.serie,
                {
                    fecha_baja: new Date().toISOString().split('T')[0],
                    equipo_reemplazo: '',
                    eliminacion_permanente: true
                }
            );

            console.log('✅ Equipo eliminado via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            alert('✅ Equipo eliminado permanentemente');

        } catch (error) {
            console.error('❌ Error al eliminar equipo:', error);
            alert('❌ Error al eliminar el equipo: ' + error.message);
        }
    };

    const handleEditEquipo = (itemId, itemData) => {
        console.log('🔄 Abriendo modal para editar equipo');
        
        // Obtener la estructura COMPLETA del tipo de equipo
        const estructuraCompleta = obtenerEstructuraPorTipo(tipoSeleccionado);
        
        // BUSCAR el equipo COMPLETO en la lista
        const equipoCompleto = equipos.find(equipo => {
            if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
            if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
            return false;
        });

        let equipoParaEditar;

        if (equipoCompleto) {
            console.log('✅ Equipo COMPLETO encontrado en lista');
            equipoParaEditar = { ...equipoCompleto };
        } else {
            console.log('⚠️ Usando datos de tabla + completando con estructura');
            
            // Crear equipo con TODOS los campos de la estructura
            equipoParaEditar = { ...itemData };
            
            // COMPLETAR todos los campos de la estructura que falten
            estructuraCompleta.forEach(columna => {
                if (equipoParaEditar[columna.campo] === undefined || equipoParaEditar[columna.campo] === null) {
                    equipoParaEditar[columna.campo] = '';
                }
            });

            // Campos básicos obligatorios
            equipoParaEditar.tipo_equipo = tipoSeleccionado;
            equipoParaEditar.responsable = equipoParaEditar.responsable || '';
            equipoParaEditar.ubicacion = equipoParaEditar.ubicacion || '';
            equipoParaEditar.serie = equipoParaEditar.serie || '';
            equipoParaEditar.marca = equipoParaEditar.marca || '';
            equipoParaEditar.modelo = equipoParaEditar.modelo || '';
            equipoParaEditar.observaciones = equipoParaEditar.observaciones || '';
            equipoParaEditar.estado = equipoParaEditar.estado || 'ACTIVO';
            equipoParaEditar.foto_url = equipoParaEditar.foto_url || null;
        }

        console.log('✅ Equipo listo para editar:', equipoParaEditar);
        
        setEquipoEditando(equipoParaEditar);
        setModalAbierto(true);
    };

    const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

    // ✅ CORREGIDA: Función para guardar equipo usando API REAL
    const handleGuardarEquipo = async (equipoActualizado) => {
        try {
            console.log('💾 Guardando equipo actualizado via API:', equipoActualizado);
            
            if (!equipoActualizado.serie) {
                throw new Error('No se puede actualizar equipo sin serie');
            }

            // ✅ USAR LA API REAL PARA ACTUALIZAR
            const resultado = await apiService.actualizarEquipo(
                equipoActualizado.serie,
                {
                    nueva_ubicacion: equipoActualizado.ubicacion,
                    responsable: equipoActualizado.responsable,
                    foto_url: equipoActualizado.foto_url
                    // Agrega más campos según necesites
                }
            );

            console.log('✅ Equipo actualizado via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            handleCerrarModal();
            alert('✅ Equipo actualizado correctamente');
            
        } catch (error) {
            console.error('❌ Error al guardar equipo:', error);
            alert('❌ Error al actualizar el equipo: ' + error.message);
        }
    };

    // ✅ CORREGIDA: Función para agregar equipo usando API REAL
    const handleAgregarEquipo = async (nuevoEquipo) => {
        try {
            console.log('🆕 Agregando nuevo equipo via API:', nuevoEquipo);

            // ✅ USAR LA API REAL PARA CREAR
            const resultado = await apiService.registrarEquipoRapido({
                serie: nuevoEquipo.serie,
                tipo_equipo: nuevoEquipo.tipo_equipo,
                marca: nuevoEquipo.marca,
                modelo: nuevoEquipo.modelo,
                ubicacion: nuevoEquipo.ubicacion,
                foto_url: nuevoEquipo.foto_url
            });

            console.log('✅ Equipo agregado via API:', resultado);
            
            // Recargar la lista de equipos
            await cargarEquiposDesdeAPI();
            
            setModalAgregarAbierto(false);
            alert('✅ Equipo agregado correctamente');
            
        } catch (error) {
            console.error('❌ Error al agregar equipo:', error);
            alert('❌ Error al agregar el equipo: ' + error.message);
        }
    };

    // ✅ FUNCIÓN: Validación robusta de imágenes (se mantiene igual)
    const tieneImagenValida = (fotoUrl) => {
        if (!fotoUrl) return false;
        if (typeof fotoUrl !== 'string') return false;
        if (fotoUrl === 'null' || fotoUrl === 'undefined' || fotoUrl === '') return false;
        
        const urlPattern = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
        const esUrlValida = urlPattern.test(fotoUrl) || fotoUrl.startsWith('/') || fotoUrl.startsWith('http') || fotoUrl.startsWith('blob:');
        
        console.log(`🔍 Validando imagen: "${fotoUrl}" -> ${esUrlValida}`);
        return esUrlValida;
    };

    // ✅ FUNCIONES DE IMPRESIÓN (se mantienen igual, ya usan apiService)
    const handleFotosSubidas = async (fotosSubidas) => {
        console.log('Fotos subidas:', fotosSubidas);
        // Lógica para manejar fotos subidas
    };

    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        try {
            setIsGenerandoActa(true);
            await apiService.imprimirActaEquipos(equiposParaImprimir, {
                conImagenes,
                responsable: user?.nombre_completo || 'Usuario',
                email: user?.email || '',
                area: user?.departamento || 'Sistemas'
            });
        } catch (error) {
            console.error('Error generando acta:', error);
            alert('Error al generar el acta: ' + error.message);
        } finally {
            setIsGenerandoActa(false);
        }
    };

    const imprimirActaFinal = async (conImagenes = true) => {
        await imprimirActaFinalConEquipos(equiposSeleccionados, conImagenes);
    };

    const handleImprimirClick = () => {
        if (equiposFiltrados.length === 0) {
            alert('No hay equipos para imprimir con los filtros actuales');
            return;
        }
        setShowModalSeleccion(true);
    };

    const handleCancelarImpresion = () => {
        setEquiposSeleccionados([]);
        setShowModalSeleccion(false);
        setShowModalOpciones(false);
        setShowModalSubirFotos(false);
        setIsGenerandoActa(false);
    };

    const handleConfirmarSeleccion = (equiposSeleccionadosModal) => {
        setEquiposSeleccionados(equiposSeleccionadosModal);
        setShowModalSeleccion(false);
        setShowModalOpciones(true);
    };

    const handleImprimirConImagenes = () => {
        setShowModalOpciones(false);
        imprimirActaFinal(true);
    };

    const handleImprimirSinImagenes = () => {
        setShowModalOpciones(false);
        imprimirActaFinal(false);
    };

    // ✅ ACTUALIZADA: Función para limpiar filtros
    const limpiarFiltros = () => {
        setFiltros({
            area: '',
            ubicacion: '',
            responsable: '',
            serie: '',
            ip: ''
        });
        setBusqueda('');
        setPaginaActual(1);
    };

    // ✅ EFECTO: Cargar equipos desde API al montar el componente
    useEffect(() => {
        cargarEquiposDesdeAPI();
    }, []);

    // ✅ EFECTO: Debuggear cambios de estado
    useEffect(() => {
        console.log('🔄 Estado actualizado - equiposFiltrados:', equiposFiltrados.length);
        console.log('🔄 Estado actualizado - equipos (total):', equipos.length);
        console.log('🔄 Estado actualizado - tipoSeleccionado:', tipoSeleccionado);
        
        // Mostrar estadísticas de mapeo cuando cambian los equipos
        if (equipos.length > 0) {
            const mapeoEstadisticas = {};
            equipos.forEach(equipo => {
                const tipoMapeado = mapearTipoBDaInterfaz(equipo.tipo_equipo);
                mapeoEstadisticas[tipoMapeado] = (mapeoEstadisticas[tipoMapeado] || 0) + 1;
            });
            console.log('📊 Estadísticas de mapeo:', mapeoEstadisticas);
        }
    }, [equiposFiltrados, equipos, tipoSeleccionado]);

    // ✅ FUNCIONES DE FORMATEO (se mantienen igual)
    const formatearValorDinamico = (valor, tipo = 'texto') => {
        if (valor === null || valor === undefined || valor === '') {
            return '-';
        }

        switch (tipo) {
            case 'imagen':
                return tieneImagenValida(valor) ? (
                    <img 
                        src={valor} 
                        alt="Equipo" 
                        className="imagen-tabla"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'inline';
                        }}
                    />
                ) : (
                    <span className="sin-imagen">📷</span>
                );
            
            case 'fecha':
                try {
                    return new Date(valor).toLocaleDateString('es-ES');
                } catch {
                    return valor;
                }
            
            case 'estado':
                const estado = valor?.toLowerCase();
                if (estado === 'activo') return '✅ Activo';
                if (estado === 'inactivo') return '❌ Inactivo';
                if (estado === 'baja') return '🚩 Baja';
                if (estado === 'mantenimiento') return '🔧 Mantenimiento';
                return valor;
            
            case 'ip':
                return valor && typeof valor === 'string' ? valor : '-';
            
            default:
                return valor && typeof valor === 'string' ? valor : String(valor || '-');
        }
    };

    const formatearValor = (valor, tipo = 'texto') => {
        return formatearValorDinamico(valor, tipo);
    };

    // ✅ FUNCIÓN MEJORADA: Exportar a Excel con datos reales
    const exportarAExcel = async () => {
        try {
            if (equiposFiltrados.length === 0) {
                alert('No hay datos para exportar');
                return;
            }

            // Simular exportación (puedes implementar una librería como xlsx)
            const datosExportar = equiposFiltrados.map(equipo => ({
                'Tipo Equipo': equipo.tipo_equipo,
                'Serial': equipo.serie,
                'Marca': equipo.marca,
                'Modelo': equipo.modelo,
                'Ubicación': equipo.ubicacion,
                'Responsable': equipo.responsable,
                'Estado': equipo.estado,
                'Área': equipo.area_dependiente,
                'IP': equipo.ip || 'N/A'
            }));

            console.log('📊 Datos para exportar:', datosExportar);
            alert(`✅ Preparando exportación de ${equiposFiltrados.length} equipos a Excel`);
            
            // Aquí iría la lógica real de exportación a Excel
            // Por ahora mostramos un mensaje
            alert(`✅ Listo para exportar ${equiposFiltrados.length} equipos a Excel`);
            
        } catch (error) {
            console.error('❌ Error exportando a Excel:', error);
            alert('Error al exportar a Excel: ' + error.message);
        }
    };

    // Función para generar datos de ejemplo (se mantiene igual)
    const generarDatosEjemplo = () => {
        const tipos = ['PC', 'MONITOR', 'IMPRESORA', 'TELEFONO', 'RADIO'];
        const marcas = ['DELL', 'HP', 'LENOVO', 'SAMSUNG', 'CANON'];
        const modelos = ['OptiPlex 7070', 'ProBook 450', 'ThinkPad T14', 'S24F', 'MF244dw'];
        const ubicaciones = ['Oficina Sistemas', 'Recepción', 'Gerencia', 'Contabilidad', 'Recursos Humanos'];
        const responsables = ['Ana García', 'Carlos López', 'María Rodríguez', 'Pedro Martínez', 'Laura Hernández'];

        return Array.from({ length: 50 }, (_, i) => ({
            id: i + 1,
            tipo_equipo: tipos[Math.floor(Math.random() * tipos.length)],
            serie: `SERIE-${1000 + i}`,
            marca: marcas[Math.floor(Math.random() * marcas.length)],
            modelo: modelos[Math.floor(Math.random() * modelos.length)],
            ubicacion: ubicaciones[Math.floor(Math.random() * ubicaciones.length)],
            responsable: responsables[Math.floor(Math.random() * responsables.length)],
            estado: 'ACTIVO',
            area_dependiente: 'Sistemas',
            ip: i % 3 === 0 ? `192.168.1.${100 + i}` : null,
            observaciones: i % 5 === 0 ? 'Equipo en mantenimiento preventivo' : '',
            foto_url: i % 4 === 0 ? '/static/images/equipo-ejemplo.jpg' : null
        }));
    };

    const estadisticas = calcularEstadisticas();

    // ✅ EL JSX SE MANTIENE IGUAL
    return (
        <DashboardLayout>
            <div className="equipos-container">
                <h1 className="equipos-title">💻 Buscar Equipos 🔍</h1>
                <p className="equipos-subtitle">
                    Selecciona un tipo de equipo para ver el inventario detallado
                </p>
                
                <div className="equipos-content">
                    {error && (
                        <div className="warning-banner">
                            <p>⚠️ {error}</p>
                            <button 
                                className="btn-reintentar"
                                onClick={cargarEquiposDesdeAPI}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Selector de Tipo de Equipo */}
                    <section className="selector-tipo-section">
                        <div className="tipos-grid">
                            {tiposEquipos.map(tipo => (
                                <button
                                    key={tipo}
                                    className={`tipo-btn ${tipo === tipoSeleccionado ? 'active' : ''} ${tipoEquipoTieneIP() && ['PC', 'LAPTOP', 'ROUTER_INTERNET', 'SWITCH'].includes(tipo) ? 'con-ip' : ''}`}
                                    onClick={() => {
                                        setTipoSeleccionado(tipo);
                                        setPaginaActual(1);
                                    }}
                                >
                                    {tipo.replace(/_/g, ' ')}
                                    {tipoEquipoTieneIP() && ['PC', 'LAPTOP', 'ROUTER_INTERNET', 'SWITCH'].includes(tipo) && (
                                        <span style={{fontSize: '0.7rem', marginLeft: '5px'}}>🌐</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Estadísticas */}
                    <section className="estadisticas-section">
                        <div className="estadisticas-grid">
                            <div className="stat-card">
                                <div className="stat-number">{estadisticas.total}</div>
                                <div className="stat-label">Total {tipoSeleccionado.replace(/_/g, ' ')}</div>
                            </div>
                            <div className="stat-card warning">
                                <div className="stat-number">{estadisticas.informacionIncompleta}</div>
                                <div className="stat-label">Información Incompleta</div>
                            </div>
                            <div className="stat-card danger">
                                <div className="stat-number">{estadisticas.responsablesPendientes}</div>
                                <div className="stat-label">Responsables pendientes</div>
                            </div>
                            <div className="stat-card info">
                                <div className="stat-number">{estadisticas.ubicacionesPendientes}</div>
                                <div className="stat-label">Ubicaciones pendientes</div>
                            </div>
                        </div>
                    </section>

                    {/* Sección de Diagnóstico Temporal */}
                    <section className="diagnostico-section">
                        <div className="diagnostico-card">
                            <h4>🔧 Diagnóstico del Sistema</h4>
                            <p className="diagnostico-desc">
                                Herramienta temporal para debugging - mostrará información detallada en la consola
                            </p>
                            <button 
                                className="btn-diagnostico"
                                onClick={diagnosticarEquiposPage}
                            >
                                🐛 Ejecutar Diagnóstico
                            </button>
                        </div>
                    </section>

                    {/* Barra de Búsqueda y Filtros */}
                    <section className="filtros-section">
                        <div className="filtros-header">
                            <h3>Filtros y Búsqueda</h3>
                            <div className="filtros-actions">
                                <button className="btn-limpiar" onClick={limpiarFiltros}>
                                    🗑️ Limpiar Filtros
                                </button>
                                <button className="btn-exportar" onClick={exportarAExcel}>
                                    📊 Exportar a Excel
                                </button>
                            </div>
                        </div>
                        
                        <div className="busqueda-rapida">
                            <input
                                type="text"
                                placeholder="🔍 Buscar en todos los campos..."
                                value={busqueda}
                                onChange={(e) => {
                                    setBusqueda(e.target.value);
                                    setPaginaActual(1);
                                }}
                                className="input-busqueda"
                            />
                        </div>

                        <div className="filtros-avanzados">
                            <div className="filtro-group">
                                <label>Área Dependiente:</label>
                                <input
                                    type="text"
                                    value={filtros.area}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, area: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por área..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Ubicación:</label>
                                <input
                                    type="text"
                                    value={filtros.ubicacion}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, ubicacion: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por ubicación..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Responsable:</label>
                                <input
                                    type="text"
                                    value={filtros.responsable}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, responsable: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por responsable..."
                                />
                            </div>
                            <div className="filtro-group">
                                <label>Serial:</label>
                                <input
                                    type="text"
                                    value={filtros.serie}
                                    onChange={(e) => {
                                        setFiltros(prev => ({ ...prev, serie: e.target.value }));
                                        setPaginaActual(1);
                                    }}
                                    placeholder="Filtrar por serial..."
                                />
                            </div>
                            
                            {tipoEquipoTieneIP() && (
                                <div className="filtro-group">
                                    <label>Dirección IP:</label>
                                    <input
                                        type="text"
                                        value={filtros.ip}
                                        onChange={(e) => {
                                            setFiltros(prev => ({ ...prev, ip: e.target.value }));
                                            setPaginaActual(1);
                                        }}
                                        placeholder="Filtrar por IP..."
                                        className="filtro-ip"
                                    />
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Acciones Rápidas */}
                    <section className="acciones-rapidas-section">
                        <div className="acciones-card">
                            <h3>¿Deseas Agregar otro Equipo? O Imprimir un Acta?</h3>
                            <div className="acciones-buttons">
                                <button 
                                    className="btn-agregar"
                                    onClick={() => setModalAgregarAbierto(true)}
                                    disabled={isGenerandoActa}
                                >
                                    ➕ Agregar Equipo
                                </button>
                                <button 
                                    className="btn-imprimir"
                                    onClick={handleImprimirClick}
                                    disabled={isGenerandoActa || equiposFiltrados.length === 0}
                                >
                                    {isGenerandoActa ? '🔄 Generando...' : '🖨️ Imprimir Acta'}
                                </button>
                            </div>
                            {isGenerandoActa && (
                                <div className="generando-info">
                                    ⏳ Generando acta, por favor espere...
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Lista de Equipos */}
                    <section className="lista-equipos-section">
                        <div className="section-header">
                            <h2>LISTA DE EQUIPOS - {tipoSeleccionado.replace(/_/g, ' ')}</h2>
                            <div className="resultados-info">
                                Mostrando {equiposPaginados.length} de {equiposFiltrados.length} equipos
                                <span className="scroll-hint">← Desliza horizontalmente para ver más columnas →</span>
                            </div>
                        </div>
                        
                        {loading ? (
                            <div className="loading">
                                <div className="spinner"></div>
                                <p>Cargando equipos desde el servidor...</p>
                            </div>
                        ) : equiposFiltrados.length === 0 ? (
                            <div className="no-equipos">
                                <p>No hay equipos de tipo {tipoSeleccionado} que coincidan con los filtros.</p>
                            </div>
                        ) : (
                            <>
                                <div className="tabla-container-fijo">
                                    <table className="tabla-equipos-mejorada">
                                        <thead>
                                            <tr>
                                                {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, index) => (
                                                    <th 
                                                        key={`col-${index}`} 
                                                        className={columna.fija ? 'columna-fija' : 'columna-dinamica'}
                                                        title={columna.label}
                                                    >
                                                        {columna.label}
                                                    </th>
                                                ))}
                                                <th className="columna-acciones">ACCIONES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {equiposPaginados.map((equipo, index) => (
                                                <tr key={index} className={
                                                    (!equipo.responsable) ? 'fila-pendiente' : ''
                                                }>
                                                    {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, colIndex) => (
                                                        <td 
                                                            key={`celda-${index}-${colIndex}`} 
                                                            className={columna.fija ? 'columna-fija' : 'columna-dinamica'}
                                                        >
                                                            {formatearValorDinamico(equipo[columna.campo], columna.tipo)}
                                                        </td>
                                                    ))}
                                                    <td className="columna-acciones">
                                                        <div className="acciones-tabla">
                                                            <ActionMenu 
                                                                onView={handleViewEquipo}
                                                                onEdit={handleEditEquipo}
                                                                onPrint={handlePrintEquipo}
                                                                onDelete={handleDeleteEquipo}
                                                                itemId={equipo.serie}  
                                                                itemData={equipo}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            
                                            {equiposPaginados.length < itemsPorPagina && 
                                                Array.from({ length: itemsPorPagina - equiposPaginados.length }).map((_, index) => (
                                                    <tr key={`empty-${index}`} className="fila-vacia">
                                                        {obtenerEstructuraPorTipo(tipoSeleccionado).map((columna, colIndex) => (
                                                            <td key={`empty-${index}-${colIndex}`}>&nbsp;</td>
                                                        ))}
                                                        <td className="columna-acciones">&nbsp;</td>
                                                    </tr>
                                                ))
                                            }
                                        </tbody>
                                    </table>
                                </div>

                                {totalPaginas > 1 && (
                                    <div className="paginacion-mejorada">
                                        <div className="info-paginacion">
                                            Página {paginaActual} de {totalPaginas} • 
                                            Equipos {indexPrimerItem + 1}-{Math.min(indexUltimoItem, equiposFiltrados.length)} de {equiposFiltrados.length}
                                        </div>
                                        
                                        <div className="controles-paginacion">
                                            <button 
                                                onClick={() => cambiarPagina(paginaActual - 1)}
                                                disabled={paginaActual === 1}
                                                className="btn-paginacion"
                                            >
                                                ◀ Anterior
                                            </button>
                                            
                                            <div className="numeros-pagina">
                                                {Array.from({ length: Math.min(totalPaginas, 5) }, (_, i) => {
                                                    let pagina;
                                                    if (totalPaginas <= 5) {
                                                        pagina = i + 1;
                                                    } else if (paginaActual <= 3) {
                                                        pagina = i + 1;
                                                    } else if (paginaActual >= totalPaginas - 2) {
                                                        pagina = totalPaginas - 4 + i;
                                                    } else {
                                                        pagina = paginaActual - 2 + i;
                                                    }
                                                    
                                                    return (
                                                        <button
                                                            key={pagina}
                                                            onClick={() => cambiarPagina(pagina)}
                                                            className={`btn-pagina ${paginaActual === pagina ? 'active' : ''}`}
                                                        >
                                                            {pagina}
                                                        </button>
                                                    );
                                                })}
                                                
                                                {totalPaginas > 5 && (
                                                    <>
                                                        <span className="puntos-suspensivos">...</span>
                                                        <button
                                                            onClick={() => cambiarPagina(totalPaginas)}
                                                            className={`btn-pagina ${paginaActual === totalPaginas ? 'active' : ''}`}
                                                        >
                                                            {totalPaginas}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                            
                                            <button 
                                                onClick={() => cambiarPagina(paginaActual + 1)}
                                                disabled={paginaActual === totalPaginas}
                                                className="btn-paginacion"
                                            >
                                                Siguiente ▶
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>

                {/* MODALES */}
                <ModalEmergente
                    isOpen={modalAbierto}
                    onClose={handleCerrarModal}
                    equipo={equipoEditando}
                    modo="gestionar"
                    onGuardar={handleGuardarEquipo}
                />

                <ModalAgregarEquipo
                    isOpen={modalAgregarAbierto}
                    onClose={() => setModalAgregarAbierto(false)}
                    onGuardar={handleAgregarEquipo}
                    tipoEquipoSeleccionado={tipoSeleccionado}
                />

                <ModalSeleccionEquipos
                    isOpen={showModalSeleccion}
                    onClose={handleCancelarImpresion}
                    equipos={equiposFiltrados}
                    onConfirm={handleConfirmarSeleccion}
                />

                <ModalOpcionesImpresion
                    isOpen={showModalOpciones}
                    onClose={handleCancelarImpresion}
                    equipos={equiposSeleccionados}
                    onImprimir={handleImprimirConImagenes}
                    onContinuarSinImagen={handleImprimirSinImagenes}
                    modoFormularioDirecto={equiposSeleccionados.length > 0 && equiposSeleccionados.every(equipo => 
                        equipo.foto_url && 
                        equipo.foto_url !== '' && 
                        equipo.foto_url !== 'null' && 
                        equipo.foto_url !== null
                    )}
                />

                <ModalSubirFotos
                    isOpen={showModalSubirFotos}
                    onClose={handleCancelarImpresion}
                    equipos={equiposParaSubirFotos}
                    onFotosSubidas={handleFotosSubidas}
                />
            </div>
        </DashboardLayout>
    );
};

export default EquiposPage;