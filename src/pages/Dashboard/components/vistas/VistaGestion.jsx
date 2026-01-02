import React, { useState, useEffect } from 'react';
import { obtenerEstructura, normalizarCampoEquipo } from '../config/estructurasEquipos';
import './VistaGestion.css';

const VistaGestion = ({ equipo, onGuardar, onCancelar }) => {
  const [formData, setFormData] = useState({});
  const [estructura, setEstructura] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [cargando, setCargando] = useState(false);

  // Función para transformar datos frontend → backend
  const transformarDatosParaBackend = (datosFrontend) => {
    console.log('🔄 Transformando datos frontend → backend', datosFrontend);
    
    // Hacer una copia para no modificar el original
    const datosBackend = { ...datosFrontend };
    
    // 1. Mapeo de nombres específicos que el backend espera
    const mapeoNombres = {
      // Campos de la tabla principal (Equipos)
      'ubicacion_general': 'ubicacion',
      'ubicacion': 'ubicacion',
      'responsable': 'responsable',
      'nombre_responsable': 'responsable',
      'area_dependiente': 'area_dependiente',
      
      // Campos para tablas específicas
      'usuario_red': 'usuario_red',
      'ip': 'ip',
      'observaciones': 'observaciones',
      'novedad': 'novedad',
      'ubicacion_especifica': 'ubicacion_especifica',
      
      // Campos PC específicos
      'sistema_operativo': 'sistema_operativo',
      'office': 'office',
      'ram': 'ram',
      'disco_duro': 'disco_duro',
      
      // Campos de placas
      'placa': 'placa',
      'placa_2014': 'placa_2014',
      'placa_homologada': 'placa_homologada',
      'nombre_equipo': 'nombre_equipo',
      
      // Estado y registro
      'estado': 'estado',
      'estado_registro': 'estado_registro'
    };
    
    // 2. Aplicar mapeo de nombres
    Object.keys(mapeoNombres).forEach(frontendKey => {
      if (datosBackend[frontendKey] !== undefined && datosBackend[frontendKey] !== null) {
        const backendKey = mapeoNombres[frontendKey];
        datosBackend[backendKey] = datosBackend[frontendKey];
        
        // Si el nombre es diferente, eliminar el original
        if (frontendKey !== backendKey) {
          delete datosBackend[frontendKey];
        }
      }
    });
    
    // 3. Asegurar que campos críticos no sean undefined/null
    const camposCriticos = [
      'serie', 'tipo_equipo', 'marca', 'modelo', 
      'ubicacion', 'responsable', 'estado'
    ];
    
    camposCriticos.forEach(campo => {
      if (datosBackend[campo] === undefined || datosBackend[campo] === null) {
        datosBackend[campo] = '';
      }
    });
    
    // 4. Convertir valores booleanos a strings si es necesario
    Object.keys(datosBackend).forEach(key => {
      const valor = datosBackend[key];
      if (typeof valor === 'boolean') {
        datosBackend[key] = valor ? 'SI' : 'NO';
      }
    });
    
    // 5. Remover campos que no deben ir al backend
    delete datosBackend.archivo_imagen;
    
    console.log('✅ Datos transformados para backend:', datosBackend);
    return datosBackend;
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('💾 Iniciando guardado de cambios...');
    
    if (cargando) {
      console.log('⏳ Ya se está guardando, espera...');
      return;
    }
    
    setCargando(true);
    
    try {
      // 1. Transformar datos para el backend
      const datosTransformados = transformarDatosParaBackend(formData);
      
      // 2. Validar datos mínimos
      if (!datosTransformados.serie) {
        throw new Error('El número de serie es obligatorio');
      }
      
      // 3. Preparar datos finales (limpiar valores)
      const datosFinales = {};
      Object.keys(datosTransformados).forEach(key => {
        const valor = datosTransformados[key];
        // Solo enviar campos que tienen valor
        if (valor !== undefined && valor !== null && valor !== '') {
          datosFinales[key] = valor;
        }
      });
      
      // 4. Asegurar campos obligatorios
      datosFinales.serie = datosFinales.serie || equipo.serie;
      datosFinales.tipo_equipo = datosFinales.tipo_equipo || equipo.tipo_equipo;
      
      console.log('📤 Datos listos para enviar al backend:', datosFinales);
      console.log('🔑 Serie del equipo:', datosFinales.serie);
      
      // 5. Llamar a onGuardar con los datos transformados
      await onGuardar(datosFinales);
      
      console.log('✅ Datos enviados correctamente');
      
    } catch (error) {
      console.error('❌ Error en handleSubmit:', error);
      alert(`Error al preparar datos: ${error.message}`);
    } finally {
      setCargando(false);
    }
  };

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