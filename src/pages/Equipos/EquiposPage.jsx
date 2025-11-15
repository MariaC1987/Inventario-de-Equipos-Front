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

const EquiposPage = () => {
    // Estados principales
    const [equipos, setEquipos] = useState([]);
    const [tipoSeleccionado, setTipoSeleccionado] = useState('MONITOR');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // ✅ ACTUALIZADO: Agregar filtro IP al estado
    const [filtros, setFiltros] = useState({
        area: '',
        ubicacion: '',
        responsable: '',
        serie: '',
        ip: '' // ✅ NUEVO FILTRO PARA IP
    });
    
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);

    // ✅ ESTADOS PARA LOS MODALES
    const [modalAbierto, setModalAbierto] = useState(false);
    const [equipoEditando, setEquipoEditando] = useState(null);
    const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);

    // ✅ NUEVOS ESTADOS PARA IMPRESIÓN - CORREGIDOS
    const [showModalSeleccion, setShowModalSeleccion] = useState(false);
    const [showModalOpciones, setShowModalOpciones] = useState(false);
    const [showModalSubirFotos, setShowModalSubirFotos] = useState(false);
    const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
    const [equiposParaSubirFotos, setEquiposParaSubirFotos] = useState([]);
    const [isGenerandoActa, setIsGenerandoActa] = useState(false);

    // ✅ NUEVA FUNCIÓN: Determinar si el tipo de equipo tiene campo IP
    const tipoEquipoTieneIP = () => {
        const tiposConIP = ['PC', 'LAPTOP', 'SERVIDOR', 'IMPRESORA', 'ROUTER_INTERNET', 'SWITCH', 'TELEFONO'];
        return tiposConIP.includes(tipoSeleccionado);
    };

    // ActionMenu
    const ActionMenu = ({ onView, onEdit, onPrint, itemId, itemData }) => {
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
                  onEdit(itemId, itemData);
                  setIsOpen(false); 
                }}
                className="action-menu-item"
              >
                ✏️ Editar
              </button>
              <button 
                onClick={() => { onPrint(itemId, itemData); setIsOpen(false); }}
                className="action-menu-item"
              >
                🚩 Dar de Baja 
              </button>
            </div>
          )}
        </div>
      );
    };

    // ✅ FUNCIONES PARA EL MODAL DE EDICIÓN
    const handleViewEquipo = (itemId, itemData) => {
        console.log('Ver equipo:', itemId, itemData);
    };

    // ✅ FUNCIÓN FALTANTE AGREGADA
    const handlePrintEquipo = (itemId, itemData) => {
        console.log('🚩 Dar de baja equipo:', itemId, itemData);
        alert(`Función "Dar de baja" para equipo: ${itemData.serie}`);
    };  

    const handleEditEquipo = (itemId, itemData) => {
    console.log('🔄 Abriendo modal para editar equipo');
    
    // Obtener la estructura COMPLETA del tipo de equipo
    const estructuraCompleta = obtenerEstructuraPorTipo(tipoSeleccionado);
    
    // BUSCAR el equipo COMPLETO en la lista original usando múltiples criterios
    const equipoCompleto = equipos.find(equipo => {
        // Buscar por ID (más confiable)
        if (equipo.id && itemData.id && equipo.id === itemData.id) return true;
        // Buscar por serie + tipo
        if (equipo.serie && itemData.serie && equipo.serie === itemData.serie) return true;
        // Buscar por placa + tipo  
        if (equipo.placa && itemData.placa && equipo.placa === itemData.placa) return true;
        return false;
    });

    let equipoParaEditar;

    if (equipoCompleto) {
        console.log('✅ Equipo COMPLETO encontrado en lista original');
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

        // Campos básicos obligatorios por si acaso
        equipoParaEditar.tipo_equipo = tipoSeleccionado;
        equipoParaEditar.nombre_responsable = equipoParaEditar.nombre_responsable || '';
        equipoParaEditar.ubicacion_general = equipoParaEditar.ubicacion_general || '';
        equipoParaEditar.area_dependiente = equipoParaEditar.area_dependiente || '';
        equipoParaEditar.serie = equipoParaEditar.serie || '';
        equipoParaEditar.marca = equipoParaEditar.marca || '';
        equipoParaEditar.modelo = equipoParaEditar.modelo || '';
        equipoParaEditar.observaciones = equipoParaEditar.observaciones || '';
        equipoParaEditar.novedad = equipoParaEditar.novedad || '';
        equipoParaEditar.estado = equipoParaEditar.estado || 'PENDIENTE';
        equipoParaEditar.foto_url = equipoParaEditar.foto_url || null;
    }

    // DEBUG: Verificar campos de identificación física
    console.log('🔍 Verificando campos de identificación física:');
    const camposIdentificacion = ['placa', 'placa_2014', 'placa_homologa'];
    camposIdentificacion.forEach(campo => {
        console.log(`   ${campo}:`, equipoParaEditar[campo]);
    });

    console.log('✅ Equipo listo para editar:', equipoParaEditar);
    
    setEquipoEditando(equipoParaEditar);
    setModalAbierto(true);
};

    const handleCerrarModal = () => {
        setModalAbierto(false);
        setEquipoEditando(null);
    };

    // ✅ CORREGIDA: Función para guardar equipo con persistencia
    const handleGuardarEquipo = (equipoActualizado) => {
        console.log('💾 Guardando equipo actualizado:', equipoActualizado);
        
        setEquipos(prevEquipos => {
            const nuevosEquipos = prevEquipos.map(equipo => 
                equipo.id === equipoActualizado.id ? equipoActualizado : equipo
            );
            
            // ✅ GUARDAR EN localStorage PARA PERSISTENCIA
            console.log('💾 Guardando en localStorage...');
            localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
            
            return nuevosEquipos;
        });
        
        handleCerrarModal();
        alert('✅ Equipo actualizado correctamente - Los cambios se mantendrán al recargar');
    };

    // ✅ CORREGIDA: Función para agregar equipo con persistencia
    const handleAgregarEquipo = (nuevoEquipo) => {
        console.log('🆕 NUEVO EQUIPO RECIBIDO:', nuevoEquipo);
        console.log('📍 Ubicación del nuevo equipo:', nuevoEquipo.ubicacion_general);

        setEquipos(prev => {
            const nuevosEquipos = [...prev, nuevoEquipo];
            console.log('📊 Total de equipos después de agregar:', nuevosEquipos.length);
            
            // ✅ GUARDAR EN localStorage
            localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
            
            return nuevosEquipos;
        });

        setModalAgregarAbierto(false);
        alert('✅ Equipo agregado correctamente - Los cambios se mantendrán al recargar');
    };

    // ✅ NUEVA FUNCIÓN: Validación robusta de imágenes
    const tieneImagenValida = (fotoUrl) => {
        if (!fotoUrl) return false;
        if (typeof fotoUrl !== 'string') return false;
        if (fotoUrl === 'null' || fotoUrl === 'undefined' || fotoUrl === '') return false;
        
        // Verificar si es una URL válida (relativa o absoluta)
        const urlPattern = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
        const esUrlValida = urlPattern.test(fotoUrl) || fotoUrl.startsWith('/') || fotoUrl.startsWith('http') || fotoUrl.startsWith('blob:');
        
        console.log(`🔍 Validando imagen: "${fotoUrl}" -> ${esUrlValida}`);
        return esUrlValida;
    };

    // ✅ CORREGIDA: Función mejorada para subir fotos con persistencia
    const handleFotosSubidas = async (fotosSubidas) => {
        try {
            console.log('🔄 Procesando fotos subidas:', fotosSubidas);

            if (!fotosSubidas || fotosSubidas.length === 0) {
                console.log('⚠️ No hay fotos subidas, continuando sin imágenes');
                await imprimirActaFinalConEquipos(equiposSeleccionados, false);
                return;
            }

            // ✅ ACTUALIZAR AMBOS ESTADOS DE FORMA SINCRONIZADA
            const equiposActualizados = equiposSeleccionados.map(equipo => {
                const fotoSubida = fotosSubidas.find(foto => foto.equipoId === equipo.id);
                if (fotoSubida && fotoSubida.url) {
                    console.log(`✅ Actualizando foto para equipo ${equipo.id}:`, fotoSubida.url);
                    return {
                        ...equipo,
                        foto_url: fotoSubida.url,
                        fecha_actualizacion_foto: new Date().toISOString()
                    };
                }
                return equipo;
            });

            console.log('📋 Equipos actualizados:', equiposActualizados);
            
            // ✅ ACTUALIZAR ESTADO PRINCIPAL Y localStorage
            setEquipos(prevEquipos => {
                const nuevosEquipos = prevEquipos.map(equipo => {
                    const equipoActualizado = equiposActualizados.find(e => e.id === equipo.id);
                    return equipoActualizado || equipo;
                });
                
                // ✅ GUARDAR EN localStorage
                localStorage.setItem('equipos_actualizados', JSON.stringify(nuevosEquipos));
                
                return nuevosEquipos;
            });

            // ✅ ACTUALIZAR EQUIPOS SELECCIONADOS
            setEquiposSeleccionados(equiposActualizados);
            
            // ✅ CERRAR modal de subir fotos
            setShowModalSubirFotos(false);
            
            console.log('✅ Fotos actualizadas, mostrando formulario del responsable...');
            
            // ✅ CORREGIDO: Ahora mostramos el formulario del responsable después de subir fotos
            setShowModalOpciones(true);
            
        } catch (error) {
            console.error('❌ Error procesando fotos:', error);
            alert('Error al procesar las fotos: ' + error.message);
        }
    };

    // ✅ NUEVA FUNCIÓN: Imprimir acta con equipos específicos (sin depender del estado)
    const imprimirActaFinalConEquipos = async (equiposParaImprimir, conImagenes = true) => {
        try {
            setIsGenerandoActa(true);
            
            // ✅ USAR los equipos pasados como parámetro, no el estado
            console.log('🖨️ Generando acta con equipos proporcionados:', {
                totalEquipos: equiposParaImprimir.length,
                conImagenes,
                equiposConImagen: equiposParaImprimir.filter(e => tieneImagenValida(e.foto_url)).length
            });

            // ✅ PREPARAR DATOS MEJORADOS PARA EL BACKEND
            const equiposParaPDF = equiposParaImprimir.map(equipo => {
                return {
                    ...equipo,
                    // Campos críticos que apiService necesita
                    placa: equipo.placa || equipo.placa_2014 || equipo.placa_homologa || `PLACA-${equipo.serie || 'TEMP'}`,
                    descripcion: `${equipo.tipo_equipo || 'EQUIPO'} ${equipo.marca || ''} ${equipo.modelo || ''}`.trim(),
                    marca: equipo.marca || 'MARCA NO ESPECIFICADA',
                    modelo: equipo.modelo || 'MODELO NO ESPECIFICADO',
                    serie: equipo.serie || `SERIE-${equipo.id || 'TEMP'}`,
                    estado: equipo.estado || 'BUENO',
                    // Mantener la foto URL original para el PDF
                    foto_url: conImagenes ? equipo.foto_url : null
                };
            });

            console.log('✅ Equipos preparados para PDF:', equiposParaPDF);

            // Preparar datos para el backend
            const opcionesImpresion = {
                responsable: 'FUNCIONARIO RESPONSABLE',
                area: 'SISTEMAS',
                email: 'funcionario@empresa.com',
                cedula: '123456789',
                cargo: 'EMPLEADO',
                extension: '101',
                ubicacion: 'SEDE PRINCIPAL',
                observaciones: conImagenes 
                    ? `Acta generada el ${new Date().toLocaleDateString()}. Incluye ${equiposParaImprimir.filter(e => tieneImagenValida(e.foto_url)).length} equipos con imágenes.` 
                    : `Acta generada el ${new Date().toLocaleDateString()}. Sin imágenes adjuntas.`
            };

            // ✅ LLAMAR AL SERVICIO CON LOS EQUIPOS PREPARADOS
            await apiService.imprimirActaEquipos(equiposParaPDF, opcionesImpresion);
            
            alert(`✅ Acta generada exitosamente ${conImagenes ? 'con imágenes' : 'sin imágenes'}`);
            
            // Limpiar estados después de imprimir
            setEquiposSeleccionados([]);
            setShowModalOpciones(false);
            setShowModalSubirFotos(false);
            
        } catch (error) {
            console.error('❌ Error imprimiendo acta final:', error);
            let mensajeError = '❌ Error al generar el acta: ';
            
            if (error.message.includes('No hay equipos seleccionados')) {
                mensajeError += 'No se detectaron equipos seleccionados. ';
                mensajeError += 'Por favor, seleccione los equipos nuevamente.';
            } else if (error.message.includes('timeout')) {
                mensajeError += 'El servidor está tardando demasiado en responder. ';
            } else if (error.message.includes('Network Error')) {
                mensajeError += 'Error de conexión. Verifique su internet. ';
            } else if (error.response?.status === 500) {
                mensajeError += 'Error interno del servidor. ';
            }
            
            mensajeError += error.message || 'Intente nuevamente.';
            alert(mensajeError);
        } finally {
            setIsGenerandoActa(false);
        }
    };

    // ✅ FUNCIÓN MEJORADA PARA IMPRIMIR ACTA (mantener por compatibilidad)
    const imprimirActaFinal = async (conImagenes = true) => {
        await imprimirActaFinalConEquipos(equiposSeleccionados, conImagenes);
    };

    // ✅ NUEVAS FUNCIONES MEJORADAS PARA IMPRESIÓN
    const handleImprimirClick = () => {
        if (equiposFiltrados.length === 0) {
            alert('No hay equipos para imprimir con los filtros actuales');
            return;
        }
        setShowModalSeleccion(true);
    };

    // ✅ NUEVA FUNCIÓN PARA CANCELAR PROCESO DE IMPRESIÓN
    const handleCancelarImpresion = () => {
        setEquiposSeleccionados([]);
        setShowModalSeleccion(false);
        setShowModalOpciones(false);
        setShowModalSubirFotos(false);
        setIsGenerandoActa(false);
    };

    // ✅ SOLUCIÓN DEFINITIVA: Usar callback de React para asegurar actualización
    const handleConfirmarSeleccion = (equiposSeleccionadosModal) => {
    console.log('🔴🔴🔴 DEBUG handleConfirmarSeleccion INICIADO');
    console.log('🔴 Equipos recibidos:', equiposSeleccionadosModal);
    
    if (!equiposSeleccionadosModal || equiposSeleccionadosModal.length === 0) {
        alert('Por favor selecciona al menos un equipo para imprimir');
        return;
    }

    // Verificar si hay equipos sin imagen
    const equiposSinImagen = equiposSeleccionadosModal.filter(equipo => 
        !equipo.foto_url || 
        equipo.foto_url === '' || 
        equipo.foto_url === 'null' || 
        equipo.foto_url === null
    );

    console.log('🔴 Total equipos:', equiposSeleccionadosModal.length);
    console.log('🔴 Equipos sin imagen:', equiposSinImagen.length);
    console.log('🔴 Todos tienen imagen?', equiposSinImagen.length === 0);

    setEquiposSeleccionados(equiposSeleccionadosModal);
    setShowModalSeleccion(false);
    
    // ✅ CORREGIDO: Si hay equipos sin imagen, mostrar modal de opciones
    if (equiposSinImagen.length > 0) {
        console.log('🔴 MOSTRANDO ModalOpciones (hay equipos sin imagen)');
        setShowModalOpciones(true);
    } else {
        // ✅ CORREGIDO: Si todos tienen imagen, mostrar FORMULARIO primero
        console.log('🔴 MOSTRANDO ModalOpciones en MODO FORMULARIO DIRECTO');
        
        setEquiposSeleccionados(equiposSeleccionadosModal);
        setShowModalSeleccion(false);
        
        // ✅ FORZAR que se muestre el formulario
        setTimeout(() => {
            console.log('🔴 Abriendo ModalOpciones con modoFormularioDirecto=true');
            setShowModalOpciones(true);
        }, 100);
    }
};

    // ✅ FUNCIONES CORREGIDAS PARA LOS BOTONES DEL MODAL DE OPCIONES
    const handleImprimirConImagenes = () => {
        console.log('📸 Usuario eligió AGREGAR FOTOS faltantes');
        
        // Filtrar solo los equipos que NO tienen imagen
        const equiposSinFoto = equiposSeleccionados.filter(equipo => 
            !equipo.foto_url || 
            equipo.foto_url === '' || 
            equipo.foto_url === 'null' || 
            equipo.foto_url === null
        );
        
        console.log('📋 Equipos que necesitan foto:', equiposSinFoto);
        
        // Cerrar modal de opciones
        setShowModalOpciones(false);
        
        // Mostrar modal para SUBIR FOTOS
        setEquiposParaSubirFotos(equiposSinFoto);
        setShowModalSubirFotos(true);
    };

    const handleImprimirSinImagenes = () => {
        console.log('🖨️ Usuario eligió imprimir SIN IMÁGENES');
        
        // Cerrar modal de opciones
        setShowModalOpciones(false);
        
        // ✅ CORRECCIÓN: Usar la nueva función que recibe equipos directamente
        imprimirActaFinalConEquipos(equiposSeleccionados, false);
    };

    // ✅ ACTUALIZADA: Función para limpiar filtros (incluye IP)
    const limpiarFiltros = () => {
        setFiltros({
            area: '',
            ubicacion: '',
            responsable: '',
            serie: '',
            ip: '' // ✅ LIMPIAR TAMBIÉN EL FILTRO IP
        });
        setBusqueda('');
        setPaginaActual(1);
    };

    // ✅ BONUS: Función para limpiar datos (útil para pruebas)
    const limpiarDatosGuardados = () => {
        if (confirm('¿Estás seguro de que quieres limpiar todos los datos guardados? Esto eliminará todas las actualizaciones que hayas hecho.')) {
            localStorage.removeItem('equipos_actualizados');
            alert('Datos limpiados. La página se recargará.');
            window.location.reload();
        }
    };

    // ✅ CORREGIDO: Obtener todos los equipos con persistencia
    useEffect(() => {
        const cargarEquipos = async () => {
            try {
                setLoading(true);
                
                // ✅ PRIMERO: Intentar cargar desde localStorage (si existe)
                const equiposGuardados = localStorage.getItem('equipos_actualizados');
                if (equiposGuardados) {
                    console.log('📂 Cargando equipos desde localStorage');
                    const equiposParseados = JSON.parse(equiposGuardados);
                    setEquipos(equiposParseados);
                    setLoading(false);
                    return;
                }
                
                // ✅ SEGUNDO: Si no hay en localStorage, cargar del servidor
                const todosLosEquipos = await apiService.obtenerTodosLosEquipos();
                if (todosLosEquipos.length === 0) {
                    setError('No se pudieron cargar los equipos del servidor. Mostrando datos de ejemplo.');
                    const datosEjemplo = generarDatosEjemplo();
                    setEquipos(datosEjemplo);
                    // Guardar los datos de ejemplo en localStorage
                    localStorage.setItem('equipos_actualizados', JSON.stringify(datosEjemplo));
                } else {
                    setEquipos(todosLosEquipos);
                    // Guardar los datos del servidor en localStorage
                    localStorage.setItem('equipos_actualizados', JSON.stringify(todosLosEquipos));
                }
            } catch (err) {
                console.error('Error cargando equipos:', err);
                setError('Error al cargar los equipos. Mostrando datos de ejemplo.');
                const datosEjemplo = generarDatosEjemplo();
                setEquipos(datosEjemplo);
                localStorage.setItem('equipos_actualizados', JSON.stringify(datosEjemplo));
            } finally {
                setLoading(false);
            }
        };

        cargarEquipos();
    }, []);

    // Tipos de equipos disponibles
    const tiposEquipos = [
        'PC', 'RADIO', 'RADIOS_SEGURIDAD', 'IMPRESORA', 'MONITOR', 
        'UPS', 'DECODIFICADOR', 'VARIOS', 'CAMARA', 'NV_DVR',
        'HUB_RECEPTOR_VIDEO', 'RAICECOM', 'ROUTER_INTERNET', 'SWITCH',
        'TELEFONO', 'TABLET', 'LECTOR_CODIGOS'
    ];

    // Función para formatear valores dinámicos según el tipo
    const formatearValorDinamico = (valor, tipo = 'texto') => {
        if (valor === null || valor === undefined || valor === '' || valor === 'N/A' || valor === 'No especificado') {
            switch(tipo) {
                case 'fecha':
                    return <span className="texto-vacio">Sin fecha</span>;
                case 'boolean':
                    return <span className="badge-boolean no">NO</span>;
                case 'estado':
                    return <span className="badge-estado pendiente">PENDIENTE</span>;
                case 'imagen':
                    return <span className="texto-vacio">Sin imagen</span>;
                default:
                    return <span className="texto-vacio">-</span>;
            }
        }
        
        switch(tipo) {
            case 'boolean':
                const valorBoolean = typeof valor === 'string' 
                    ? valor.toLowerCase() === 'true' || valor.toLowerCase() === 'si' || valor.toLowerCase() === 'sí' || valor === 'SI'
                    : Boolean(valor);
                return <span className={`badge-boolean ${valorBoolean ? 'si' : 'no'}`}>
                    {valorBoolean ? 'SÍ' : 'NO'}
                </span>;
                
            case 'estado':
                return <span className={`badge-estado ${String(valor).toLowerCase().replace(/\s+/g, '-')}`}>
                    {valor}
                </span>;
                
            case 'fecha':
                try {
                    const fecha = new Date(valor);
                    if (!isNaN(fecha.getTime())) {
                        return fecha.toLocaleDateString('es-ES');
                    }
                } catch (e) {}
                return valor;
                
            case 'imagen':
                return (
                    <div className="imagen-miniatura">
                        <img src={valor} alt="Equipo" className="img-thumbnail" />
                    </div>
                );
                
            default:
                return valor;
        }
    };

    // Función para formatear valores vacíos
    const formatearValor = (valor, tipo = 'texto') => {
        return formatearValorDinamico(valor, tipo);
    };

    // ✅ ACTUALIZADA: Filtrar equipos por tipo seleccionado y filtros (incluye IP)
    const equiposFiltrados = equipos.filter(equipo => {
        if (equipo.tipo_equipo !== tipoSeleccionado) return false;
        
        if (busqueda) {
            const termino = busqueda.toLowerCase();
            return (
                (equipo.area_dependiente && equipo.area_dependiente.toLowerCase().includes(termino)) ||
                (equipo.ubicacion_general && equipo.ubicacion_general.toLowerCase().includes(termino)) ||
                (equipo.ubicacion && equipo.ubicacion.toLowerCase().includes(termino)) ||
                (equipo.nombre_responsable && equipo.nombre_responsable.toLowerCase().includes(termino)) ||
                (equipo.serie && equipo.serie.toLowerCase().includes(termino)) ||
                (equipo.marca && equipo.marca.toLowerCase().includes(termino)) ||
                (equipo.modelo && equipo.modelo.toLowerCase().includes(termino)) ||
                (equipo.ip && equipo.ip.toLowerCase().includes(termino)) // ✅ BUSCAR TAMBIÉN EN IP
            );
        }

        if (filtros.area && equipo.area_dependiente && !equipo.area_dependiente.toLowerCase().includes(filtros.area.toLowerCase())) return false;
        if (filtros.ubicacion && equipo.ubicacion_general && !equipo.ubicacion_general.toLowerCase().includes(filtros.ubicacion.toLowerCase())) return false;
        if (filtros.ubicacion && equipo.ubicacion && !equipo.ubicacion.toLowerCase().includes(filtros.ubicacion.toLowerCase())) return false;
        if (filtros.responsable && equipo.nombre_responsable && !equipo.nombre_responsable.toLowerCase().includes(filtros.responsable.toLowerCase())) return false;
        if (filtros.serie && equipo.serie && !equipo.serie.toLowerCase().includes(filtros.serie.toLowerCase())) return false;
        
        // ✅ NUEVO FILTRO PARA IP
        if (filtros.ip && equipo.ip && !equipo.ip.toLowerCase().includes(filtros.ip.toLowerCase())) return false;

        return true;
    });

    // Calcular estadísticas para el tipo seleccionado
    const calcularEstadisticas = () => {
        const equiposDelTipo = equiposFiltrados;
        
        const informacionIncompleta = equiposDelTipo.filter(equipo => 
            !equipo.nombre_responsable || 
            (!equipo.ubicacion_general && !equipo.ubicacion) || 
            !equipo.serie || 
            !equipo.marca
        ).length;

        const responsablesPendientes = equiposDelTipo.filter(equipo => 
            !equipo.nombre_responsable || 
            equipo.nombre_responsable === 'PENDIENTE RESPONSABLE'
        ).length;

        const ubicacionesPendientes = equiposDelTipo.filter(equipo => 
            (!equipo.ubicacion_general && !equipo.ubicacion) || 
            (equipo.ubicacion_general === 'SIN UBICACION' || equipo.ubicacion === 'SIN UBICACION')
        ).length;

        return {
            total: equiposDelTipo.length,
            informacionIncompleta,
            responsablesPendientes,
            ubicacionesPendientes
        };
    };

    // Paginación
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const equiposPaginados = equiposFiltrados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(equiposFiltrados.length / itemsPorPagina);

    const cambiarPagina = (numeroPagina) => {
        setPaginaActual(numeroPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ✅ CORRECCIÓN: Función para generar datos de ejemplo COMPLETOS
    const generarDatosEjemplo = () => {
        return [
            {
                id: 1,
                tipo_equipo: 'RADIO',
                area_dependiente: 'ALMACEN GENERAL',
                ubicacion_general: 'SIN UBICACION',
                nombre_responsable: 'Elmo Muppet Plaza Sésamo',
                serie: 'QP63153642280159',
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                placa: 'PLACA-001',
                placa_2014: 'PL2014-001', 
                placa_homologa: 'PLH-001',
                estado: 'ACTIVO',
                verificado_por_activos: 'SI',
                observaciones: 'Equipo en buen estado, requiere mantenimiento preventivo',
                novedad: 'PENDIENTE',
                foto_url: '/static/images/equipo.jpg' // ✅ IMAGEN POR DEFECTO
            },
            {
                id: 2,
                tipo_equipo: 'UPS',
                area_dependiente: 'ALMACEN GENERAL', 
                ubicacion_general: 'COCINA - OFICINA CALIDAD ALIMENTARIA',
                nombre_responsable: 'Elmo Muppet Plaza Sésamo',
                serie: 'QP63153642280159',
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                placa: 'PLACA-002',
                placa_2014: 'PL2014-002',
                placa_homologa: 'PLH-002',
                estado: 'ACTIVO',
                verificado_por_activos: 'SI',
                observaciones: 'Funcionando correctamente',
                novedad: 'ACTIVO',
                foto_url: null // ✅ SIN IMAGEN
            },
            {
                id: 3,
                tipo_equipo: 'DECODIFICADOR',
                area_dependiente: 'ALMACEN GENERAL',
                ubicacion_general: 'COCINA - OFICINA CALIDAD ALIMENTARIA',
                nombre_responsable: 'PENDIENTE RESPONSABLE',
                serie: 'QP63153642280159', 
                marca: 'LENOVO',
                modelo: 'THINKVISION 20T',
                placa: 'PLACA-003',
                placa_2014: 'PL2014-003',
                placa_homologa: 'PLH-003',
                estado: 'PENDIENTE',
                verificado_por_activos: 'NO',
                observaciones: 'Falta asignar responsable y ubicación definitiva',
                novedad: 'PENDIENTE',
                foto_url: null
            },
            {
                id: 4,
                tipo_equipo: 'PC',
                area_dependiente: 'OFICINA SISTEMAS',
                ubicacion_general: 'OFICINA PRINCIPAL',
                nombre_responsable: 'Admin Sistemas',
                serie: 'SN-PC-001',
                marca: 'DELL',
                modelo: 'OPTIPLEX 7070',
                placa: 'PLACA-004',
                placa_2014: 'PL2014-004',
                placa_homologa: 'PLH-004',
                ip: '192.168.1.100',
                sistema_operativo: 'Windows 10',
                ram: '16GB',
                disco_duro: '512GB SSD',
                estado: 'ACTIVO',
                antivirus: 'SI',
                software_zeus: 'SI',
                observaciones: 'Equipo de trabajo para administración de sistemas',
                novedad: 'ACTIVO',
                foto_url: '/static/images/pc-default.jpg' // ✅ IMAGEN POR DEFECTO
            },
            ...Array.from({ length: 15 }, (_, i) => ({
                id: i + 5,
                tipo_equipo: 'MONITOR',
                area_dependiente: `AREA ${i + 1}`,
                ubicacion_general: i % 3 === 0 ? 'SIN UBICACION' : `UBICACION ${i + 1}`,
                nombre_responsable: i % 4 === 0 ? 'PENDIENTE RESPONSABLE' : `RESPONSABLE ${i + 1}`,
                serie: `SERIE-${i + 1000}`,
                marca: i % 2 === 0 ? 'LENOVO' : 'DELL',
                modelo: `MODELO-${i + 1}`,
                placa: `PLACA-${i + 1000}`,
                placa_2014: `PL2014-${i + 1000}`,
                placa_homologa: `PLH-${i + 1000}`,
                estado: i % 5 === 0 ? 'PENDIENTE' : 'ACTIVO',
                verificado_por_activos: i % 3 === 0 ? 'NO' : 'SI',
                observaciones: i % 3 === 0 ? 'Requiere verificación de estado' : 'Equipo operativo',
                novedad: i % 5 === 0 ? 'PENDIENTE' : 'ACTIVO',
                foto_url: i % 4 === 0 ? '/static/images/equipo.jpg' : null // Algunos con imagen por defecto
            }))
        ];
    };

    // ✅ FUNCIÓN MEJORADA: Exportar a Excel con formato profesional
const exportarAExcel = async () => {
    try {
        // Verificar si hay datos
        if (equiposFiltrados.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Importar dinámicamente para evitar problemas de carga
        const ExcelJS = (await import('exceljs')).default;
        const workbook = new ExcelJS.Workbook();
        
        // Configurar propiedades del documento
        workbook.creator = 'Sistema de Inventario';
        workbook.lastModifiedBy = 'Sistema';
        workbook.created = new Date();
        workbook.modified = new Date();
        
        // Crear hoja de trabajo
        const worksheet = workbook.addWorksheet(`Equipos ${tipoSeleccionado}`);

        // Obtener estructura de columnas
        const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
        
        // ✅ DEFINIR ESTILOS PROFESIONALES CON TUS COLORES
        const styles = {
            header: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF0D4014' } // Verde oscuro de tu tema
                },
                font: {
                    color: { argb: 'FFFFFFFF' },
                    bold: true,
                    size: 11,
                    name: 'Arial'
                },
                border: {
                    top: { style: 'thin', color: { argb: 'FF728C14' } },
                    left: { style: 'thin', color: { argb: 'FF728C14' } },
                    bottom: { style: 'thin', color: { argb: 'FF728C14' } },
                    right: { style: 'thin', color: { argb: 'FF728C14' } }
                },
                alignment: {
                    vertical: 'middle',
                    horizontal: 'center'
                }
            },
            normalRow: {
                font: {
                    size: 10,
                    name: 'Arial'
                },
                border: {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
                }
            },
            pendienteRow: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFF9E6' } // Amarillo claro para pendientes
                },
                font: {
                    size: 10,
                    name: 'Arial',
                    color: { argb: 'FF92400E' }
                }
            },
            highlight: {
                fill: {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF0F4F8' } // Gris azulado claro
                }
            }
        };

        // ✅ CONFIGURAR ANCHO DE COLUMNAS
        const columnWidths = {
            'NOMBRE RESPONSABLE': 25,
            'UBICACIÓN GENERAL': 20,
            'SERIAL': 15,
            'MARCA': 12,
            'MODELO': 15,
            'ESTADO': 12,
            'OBSERVACIONES': 30,
            'default': 15
        };

        // ✅ AGREGAR ENCABEZADOS
        const headers = estructura.map(col => col.label);
        const headerRow = worksheet.addRow(headers);
        
        // Aplicar estilos a los encabezados
        headerRow.eachCell((cell, colNumber) => {
            cell.style = styles.header;
        });

        // ✅ AGREGAR DATOS CON FORMATO CONDICIONAL
        equiposFiltrados.forEach((equipo, rowIndex) => {
            const rowData = estructura.map(columna => {
                const valor = equipo[columna.campo] || '';
                
                // Formatear valores especiales
                if (columna.tipo === 'boolean') {
                    return valor === true || valor === 'SI' || valor === 'Si' || valor === 'si' ? 'SÍ' : 'NO';
                }
                
                if (columna.tipo === 'fecha' && valor) {
                    try {
                        return new Date(valor).toLocaleDateString('es-ES');
                    } catch {
                        return valor;
                    }
                }
                
                return valor;
            });
            
            const row = worksheet.addRow(rowData);
            
            // ✅ APLICAR ESTILOS CONDICIONALES
            const esPendiente = !equipo.nombre_responsable || 
                               equipo.nombre_responsable === 'PENDIENTE RESPONSABLE' ||
                               (!equipo.ubicacion_general && !equipo.ubicacion);
            
            // Estilo base para la fila
            row.eachCell((cell, colNumber) => {
                cell.style = esPendiente ? { ...styles.normalRow, ...styles.pendienteRow } : styles.normalRow;
                
                // Resaltar filas pares
                if (rowIndex % 2 === 0 && !esPendiente) {
                    cell.style = { ...cell.style, ...styles.highlight };
                }
                
                // Alineación específica por tipo de dato
                const columna = estructura[colNumber - 1];
                if (columna.tipo === 'boolean' || columna.tipo === 'estado') {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' };
                }
            });
        });

        // ✅ CONFIGURAR ANCHOS DE COLUMNA
        worksheet.columns = headers.map((header, index) => {
            const width = columnWidths[header] || columnWidths.default;
            return { 
                width, 
                style: styles.normalRow 
            };
        });

        // ✅ CONGELAR PANEL (encabezados siempre visibles)
        worksheet.views = [
            {
                state: 'frozen',
                xSplit: 0,
                ySplit: 1,
                activeCell: 'A2'
            }
        ];

        // ✅ AGREGAR INFORMACIÓN ADICIONAL
        const infoRow = worksheet.addRow([]);
        const infoCell = worksheet.mergeCells(`A${worksheet.rowCount + 1}:${String.fromCharCode(64 + headers.length)}${worksheet.rowCount + 1}`);
        const infoRowFinal = worksheet.addRow([]);
        const infoCellFinal = worksheet.mergeCells(`A${worksheet.rowCount}:${String.fromCharCode(64 + headers.length)}${worksheet.rowCount}`);
        
        worksheet.getCell(`A${worksheet.rowCount - 1}`).value = `Reporte generado el ${new Date().toLocaleDateString('es-ES')} - Total de equipos: ${equiposFiltrados.length}`;
        worksheet.getCell(`A${worksheet.rowCount - 1}`).font = { 
            italic: true, 
            size: 9, 
            color: { argb: 'FF666666' } 
        };
        worksheet.getCell(`A${worksheet.rowCount - 1}`).alignment = { horizontal: 'center' };

        // ✅ GENERAR Y DESCARGAR ARCHIVO
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Inventario_${tipoSeleccionado}_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Excel exportado exitosamente');
        
    } catch (error) {
        console.error('❌ Error exportando a Excel:', error);
        alert('Error al exportar a Excel: ' + error.message);
        
        // ✅ FALLBACK: Exportar como CSV si falla Excel
        exportarComoCSV();
    }
};

// ✅ FUNCIÓN DE FALLBACK: Exportar como CSV (tu función original)
const exportarComoCSV = () => {
    const estructura = obtenerEstructuraPorTipo(tipoSeleccionado);
    const datosParaExportar = equiposFiltrados.map(equipo => {
        const fila = {};
        estructura.forEach(columna => {
            fila[columna.label] = equipo[columna.campo] || '';
        });
        return fila;
    });

    if (datosParaExportar.length === 0) {
        alert('No hay datos para exportar');
        return;
    }

    const cabeceras = Object.keys(datosParaExportar[0]).join(',');
    const filas = datosParaExportar.map(obj => 
        Object.values(obj).map(val => `"${val}"`).join(',')
    ).join('\n');
    
    const csv = `${cabeceras}\n${filas}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `equipos_${tipoSeleccionado}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
};

    const estadisticas = calcularEstadisticas();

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

                    {/* ✅ ACTUALIZADA: Barra de Búsqueda y Filtros (CON FILTRO IP) */}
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
                            
                            {/* ✅ NUEVO FILTRO PARA IP - SOLO SE MUESTRA PARA EQUIPOS CON IP */}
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

                    {/* Lista de Equipos - TABLA CON ALTURA FIJA */}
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
                                <p>Cargando equipos...</p>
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
                                                    (!equipo.nombre_responsable || equipo.nombre_responsable === 'PENDIENTE RESPONSABLE') ? 'fila-pendiente' : ''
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
                                                                itemId={equipo.id || equipo.serie}  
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

                {/* ✅ MODALES EXISTENTES */}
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

                {/* ✅ NUEVOS MODALES DE IMPRESIÓN MEJORADOS */}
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
                    )} // ✅ NUEVO: Mostrar formulario directo si TODOS tienen imagen
                />

                {/* ✅ NUEVO MODAL PARA SUBIR FOTOS MEJORADO */}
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