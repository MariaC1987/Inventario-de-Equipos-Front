import React, { useState, useEffect } from 'react';
import { obtenerEstructura, normalizarCampoEquipo } from '../config/estructurasEquipos';
import './VistaGestion.css';

const VistaGestion = ({ equipo, onGuardar, onCancelar }) => {
  const [formData, setFormData] = useState({});
  const [estructura, setEstructura] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [cargando, setCargando] = useState(false);

//-----------------------------------------------------------------------------------------------

  // Función para transformar datos frontend → backend
const transformarDatosParaBackend = (datosFrontend) => {
    console.log('🔄 Transformando datos frontend → backend', datosFrontend);
    
    const datosBackend = { ...datosFrontend };
    
    // ✅ CORRECCIÓN: Limpiar estado si tiene emojis
    if (datosBackend.estado && typeof datosBackend.estado === 'string') {
        // Remover emojis comunes
        const estadoLimpio = datosBackend.estado
            .replace(/[\u{1F7E1}\u{2705}\u{274C}\u{1F6A9}\u{1F527}\u{26A1}\u{1F504}]/gu, '')
            .trim()
            .toUpperCase();
        
        // Si quedó vacío o no es un estado válido, usar PENDIENTE
        if (!estadoLimpio || 
            !['ACTIVO', 'INACTIVO', 'PENDIENTE', 'BAJA', 'MANTENIMIENTO'].includes(estadoLimpio)) {
            datosBackend.estado = 'PENDIENTE';
        } else {
            datosBackend.estado = estadoLimpio;
        }
        
        console.log(`🔧 Estado limpiado: "${datosFrontend.estado}" → "${datosBackend.estado}"`);
    }
    
    // ✅ 1. Mapeo CORREGIDO y SIMPLIFICADO
    const mapeoNombres = {
        // Campos principales (Equipos)
        'serie': 'serie',
        'tipo_equipo': 'tipo_equipo',
        'marca': 'marca',
        'modelo': 'modelo',
        'ubicacion': 'ubicacion',
        'responsable': 'responsable',
        'estado': 'estado',
        'placa': 'placa',
        'foto_url': 'foto_url',
        
        // Campos específicos (para tablas hijas)
        'ubicacion_general': 'ubicacion_general',
        'area_dependiente': 'area_dependiente',
        'nombre_responsable': 'nombre_responsable',
        'usuario_red': 'usuario_red',
        'ip': 'ip',
        'observaciones': 'observaciones',
        'novedad': 'novedad',
        'ubicacion_especifica': 'ubicacion_especifica',
        
        // Campos PC
        'sistema_operativo': 'sistema_operativo',
        'office': 'office',
        'ram': 'ram',
        'disco_duro': 'disco_duro'
    };
    
    // ✅ 2. Aplicar transformaciones CRÍTICAS
    // Sincronizar responsable
    if (datosBackend.responsable && !datosBackend.nombre_responsable) {
        datosBackend.nombre_responsable = datosBackend.responsable;
    }
    if (datosBackend.nombre_responsable && !datosBackend.responsable) {
        datosBackend.responsable = datosBackend.nombre_responsable;
    }
    
    // Sincronizar ubicación
    if (datosBackend.ubicacion && !datosBackend.ubicacion_general) {
        datosBackend.ubicacion_general = datosBackend.ubicacion;
    }
    if (datosBackend.ubicacion_general && !datosBackend.ubicacion) {
        datosBackend.ubicacion = datosBackend.ubicacion_general;
    }
    
    // ✅ 3. Asegurar que campos críticos no sean undefined
    const camposCriticos = [
        'serie', 'tipo_equipo', 'marca', 'modelo', 
        'ubicacion', 'responsable', 'estado'
    ];
    
    camposCriticos.forEach(campo => {
        if (datosBackend[campo] === undefined || datosBackend[campo] === null) {
            datosBackend[campo] = '';
        }
    });
    
    console.log('✅ Datos transformados para backend:', datosBackend);
    return datosBackend;
};

//-----------------------------------------------------------------------------------------------

  useEffect(() => {
    if (equipo) {
      console.log('🔍 Equipo recibido para editar:', equipo);
      
      // ✅ NORMALIZAR ANTES DE USAR
      const equipoNormalizado = normalizarCampoEquipo(equipo);
      console.log('🔍 Equipo normalizado:', equipoNormalizado);
      
      setFormData(equipoNormalizado);
      
      // Obtener estructura según tipo de equipo
      const estructuraEquipo = obtenerEstructura(equipoNormalizado.tipo_equipo);
      console.log('🔍 Estructura encontrada:', estructuraEquipo);
      
      setEstructura(estructuraEquipo);
      setImagenPreview(equipoNormalizado.foto_url || null);
    }
  }, [equipo]);

  const handleInputChange = (campo, valor) => {
    setFormData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const handleImagenChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target.result;
        setImagenPreview(imageUrl);
        setFormData(prev => ({
          ...prev,
          foto_url: imageUrl,
          archivo_imagen: file
        }));
      };
      reader.readAsDataURL(file);
    }
  };

//-----------------------------------------------------------------------------------------------


const handleSubmit = async (e) => {
  e.preventDefault();
  console.log('💾 Iniciando guardado de cambios...');
  
  if (cargando) {
    console.log('⏳ Ya se está guardando, espera...');
    return;
  }
  
  setCargando(true);
  
  try {
    console.log('📋 Datos del formulario (formData):', formData);
    console.log('🔍 DEBUG: Contenido de formData:');
    Object.keys(formData).forEach(key => {
    console.log(`   ${key}: ${formData[key]}`);
    });
    
    // 1. Asegurar que todos los campos del formulario estén en formData
    const todosLosCampos = { ...formData };
    
    // ✅ AGREGAR: Si hay campos que no están en formData pero sí en estructura
    if (estructura) {
      estructura.secciones.forEach(seccion => {
        seccion.campos.forEach(campo => {
          // Si el campo existe en el HTML pero no en formData, agregarlo
          if (!(campo.nombre in todosLosCampos)) {
            // Buscar el elemento en el DOM
            const inputElement = document.querySelector(`[name="${campo.nombre}"]`);
            if (inputElement) {
              todosLosCampos[campo.nombre] = inputElement.value;
            } else if (campo.tipo === 'textarea') {
              const textareaElement = document.querySelector(`textarea[name="${campo.nombre}"]`);
              if (textareaElement) {
                todosLosCampos[campo.nombre] = textareaElement.value;
              }
            }
          }
        });
      });
    }
    
    console.log('📋 Todos los campos capturados:', todosLosCampos);
    
    // 2. Transformar datos para el backend
    const datosTransformados = transformarDatosParaBackend(todosLosCampos);
    
    // 3. Validar datos mínimos
    if (!datosTransformados.serie) {
      throw new Error('El número de serie es obligatorio');
    }
    
    // 4. Preparar datos finales
    const datosFinales = { ...datosTransformados };
    
    // 5. Incluir también campos del equipo original
    const equipoOriginal = equipo || {};
    const camposVacios = [];
    const camposImportantes = [
      'serie', 'tipo_equipo', 'marca', 'modelo', 'ubicacion', 
      'responsable', 'estado', 'placa', 'foto_url', 'ip',
      'observaciones', 'novedad', 'usuario_red', 'sistema_operativo',
      'office', 'ram', 'disco_duro', 'area_dependiente'
    ];
    
    // Agregar campos que existen en el equipo original pero no en datosFinales
    camposImportantes.forEach(campo => {
      if (!formData[campo]) {
        camposVacios.push(campo);
      }
    });
    
    // 6. Sincronizar campos críticos
    if (camposVacios.length > 0) {
      console.warn(`⚠️ Campos importantes vacíos: ${camposVacios.join(', ')}`);
    }

    if (datosFinales.responsable && !datosFinales.nombre_responsable) {
      datosFinales.nombre_responsable = datosFinales.responsable;
    }
    if (datosFinales.nombre_responsable && !datosFinales.responsable) {
      datosFinales.responsable = datosFinales.nombre_responsable;
    }
    
    if (datosFinales.ubicacion && !datosFinales.ubicacion_general) {
      datosFinales.ubicacion_general = datosFinales.ubicacion;
    }
    if (datosFinales.ubicacion_general && !datosFinales.ubicacion) {
      datosFinales.ubicacion = datosFinales.ubicacion_general;
    }
    
    // 7. Convertir undefined/null a string vacío
    Object.keys(datosFinales).forEach(key => {
      const valor = datosFinales[key];
      if (valor === undefined || valor === null) {
        datosFinales[key] = '';
      }
    });
    
    console.log('📤 Datos FINALES para enviar al backend:', {
      cantidadCampos: Object.keys(datosFinales).length,
      primeros10Campos: Object.keys(datosFinales).slice(0, 10),
      datos: datosFinales
    });
    
    // 8. Llamar a onGuardar (pasando por ModalEmergente)
    await onGuardar(datosFinales);
    
    console.log('✅ Datos enviados correctamente');
    
  } catch (error) {
    console.error('❌ Error en handleSubmit:', error);
    alert(`Error al guardar cambios: ${error.message}`);
  } finally {
    setCargando(false);
  }
};

// -----------------------------------------------------------------------------------------------
  
  const renderCampo = (campo) => {
    const valor = formData[campo.nombre] || '';

    const renderInput = () => {
      switch (campo.tipo) {
        case 'textarea':
          return (
            <textarea
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              placeholder={`Ingrese ${campo.etiqueta.toLowerCase()}...`}
              rows="4"
              className="input-editable textarea-large"
              disabled={cargando}
            />
          );

        case 'select':
          return (
            <select
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              className="input-editable"
              disabled={cargando}
            >
              <option value="">Seleccione...</option>
              {campo.opciones?.map(opcion => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
          );

        case 'autocomplete':
          return (
            <>
              <input
                list={`${campo.nombre}-list`}
                value={valor}
                onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
                placeholder={`Seleccione ${campo.etiqueta.toLowerCase()}...`}
                className="input-editable"
                disabled={cargando}
              />
              <datalist id={`${campo.nombre}-list`}>
                {campo.opciones?.map(opcion => (
                  <option key={opcion} value={opcion} />
                ))}
              </datalist>
            </>
          );

        case 'date':
          return (
            <input
              type="date"
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              className="input-editable"
              disabled={cargando}
            />
          );

        case 'file':
          return (
            <div className="file-upload-container">
              {imagenPreview ? (
                <div className="image-preview">
                  <img src={imagenPreview} alt="Vista previa" className="preview-image" />
                  <button 
                    type="button" 
                    className="remove-image-btn"
                    onClick={() => {
                      setImagenPreview(null);
                      handleInputChange(campo.nombre, '');
                    }}
                    disabled={cargando}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="file-upload-area">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagenChange}
                    className="file-input"
                    id={`file-upload-${campo.nombre}`}
                    disabled={cargando}
                  />
                  <label htmlFor={`file-upload-${campo.nombre}`} className="file-upload-label">
                    📷 Subir foto
                  </label>
                </div>
              )}
            </div>
          );

        default:
          return (
            <input
              type="text"
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              placeholder={`Ingrese ${campo.etiqueta.toLowerCase()}...`}
              className="input-editable"
              disabled={cargando}
            />
          );
      }
    };

    return (
      <div key={campo.nombre} className={`campo-gestion ${campo.tipo === 'textarea' ? 'campo-textarea' : ''}`}>
        <span className="etiqueta-gestion">{campo.etiqueta}:</span>
        <div className="valor-gestion">
          {renderInput()}
        </div>
      </div>
    );
  };

  const renderSeccion = (seccion, index) => {
    return (
      <div key={index} className="seccion-gestion">
        <h3 className="titulo-seccion-gestion">{seccion.titulo}</h3>
        <div className="campos-seccion-gestion">
          {seccion.campos.map(renderCampo)}
        </div>
      </div>
    );
  };

  if (!equipo || !estructura) {
    return (
      <div className="cargando-gestion">
        <p>Cargando formulario de edición...</p>
      </div>
    );
  }

  return (
    <div className="vista-gestion-completa">
      {/* HEADER */}
      <div className="header-informacion-mejorado">
        <div className="titulo-principal">
          <h1 className="titulo-superior">EDITAR EQUIPO</h1>
          <h2 className="nombre-equipo">{formData.tipo_equipo || 'Equipo'} - {formData.serie || 'Sin serie'}</h2>
        </div>
      </div>

      {/* FORMULARIO */}
      <form onSubmit={handleSubmit} className="formulario-gestion">
        {/* SECCIONES EDITABLES */}
        <div className="secciones-informacion-mejoradas">
          {estructura.secciones.map(renderSeccion)}
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="botones-accion-gestion">
          <button 
            type="button" 
            onClick={onCancelar} 
            className="btn-cancelar"
            disabled={cargando}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn-guardar"
            disabled={cargando}
          >
            {cargando ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VistaGestion;