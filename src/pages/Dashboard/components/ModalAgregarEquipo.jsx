// src/pages/Dashboard/components/ModalAgregarEquipo.jsx
import React, { useState } from 'react';
import { obtenerEstructura } from './config/estructurasEquipos';
import './ModalAgregarEquipo.css';

const ModalAgregarEquipo = ({ 
  isOpen, 
  onClose, 
  onGuardar,
  tipoEquipoSeleccionado = 'PC'
}) => {
  const [formData, setFormData] = useState({});
  const [estructura, setEstructura] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [tipoActual, setTipoActual] = useState(tipoEquipoSeleccionado); // ✅ Estado separado para el tipo

  // ✅ FUNCIÓN PARA LIMPIAR COMPLETAMENTE EL FORMULARIO
  const limpiarFormulario = () => {
    setFormData({
      tipo_equipo: tipoEquipoSeleccionado,
      estado: 'PENDIENTE',
      novedad: 'PENDIENTE',
      verificado_por_activos: 'NO'
    });
    setImagenPreview(null);
    setTipoActual(tipoEquipoSeleccionado);
  };

  // Inicializar estructura cuando se abre el modal o cambia el tipo
  React.useEffect(() => {
    if (isOpen) {
      const estructuraEquipo = obtenerEstructura(tipoEquipoSeleccionado);
      setEstructura(estructuraEquipo);
      
      // ✅ LIMPIAR FORMULARIO CADA VEZ QUE SE ABRE EL MODAL
      limpiarFormulario();
    }
  }, [isOpen, tipoEquipoSeleccionado]);

  // ✅ EFECTO SEPARADO PARA CUANDO CAMBIA EL TIPO DESDE EL SELECTOR
  React.useEffect(() => {
    if (isOpen) {
      const estructuraEquipo = obtenerEstructura(tipoActual);
      setEstructura(estructuraEquipo);
      
      // ✅ ACTUALIZAR EL TIPO EN EL FORM DATA
      setFormData(prev => ({
        ...prev,
        tipo_equipo: tipoActual
      }));
    }
  }, [tipoActual, isOpen]);

  const handleInputChange = (campo, valor) => {
    console.log(`📝 Cambio en campo ${campo}:`, valor);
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
          archivo_imagen: file,
          foto: imageUrl
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log('📦 Datos del formulario antes de guardar:', formData);
    
    // ✅ Preparar datos completos con valores por defecto
    const datosCompletos = {
      // Datos básicos por defecto
      id: Date.now(),
      fecha_creacion: new Date().toISOString(),
      estado: 'PENDIENTE',
      novedad: 'PENDIENTE',
      verificado_por_activos: 'NO',
      
      // ✅ Sobrescribir con los datos del formulario
      ...formData,
      
      // ✅ Asegurar campos críticos
      tipo_equipo: formData.tipo_equipo || tipoActual,
      
      // ✅ Manejar campos de imagen de manera consistente
      foto_url: formData.foto_url || formData.foto || null,
      foto: formData.foto || formData.foto_url || null,
    };
    
    // ✅ Limpiar campos undefined o null
    Object.keys(datosCompletos).forEach(key => {
      if (datosCompletos[key] === undefined || datosCompletos[key] === null) {
        datosCompletos[key] = '';
      }
    });
    
    console.log('🚀 Datos finales a guardar:', datosCompletos);
    
    // ✅ LIMPIAR FORMULARIO DESPUÉS DE GUARDAR
    limpiarFormulario();
    
    onGuardar(datosCompletos);
  };

  // ✅ FUNCIÓN PARA MANEJAR CAMBIO DE TIPO DESDE EL SELECTOR
  const handleCambioTipo = (nuevoTipo) => {
    console.log(`🔄 Cambiando tipo de equipo a: ${nuevoTipo}`);
    setTipoActual(nuevoTipo);
  };

  const handleCerrarModal = () => {
    // ✅ LIMPIAR FORMULARIO AL CERRAR
    limpiarFormulario();
    onClose();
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
              rows="3"
              className="input-agregar textarea-agregar"
            />
          );

        case 'select':
          return (
            <select
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              className="input-agregar"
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
                onChange={(e) => {
                  console.log(`📍 Cambio en ubicación ${campo.nombre}:`, e.target.value);
                  handleInputChange(campo.nombre, e.target.value);
                }}
                onBlur={(e) => {
                  if (e.target.value) {
                    console.log(`💾 Guardando ubicación ${campo.nombre} onBlur:`, e.target.value);
                    handleInputChange(campo.nombre, e.target.value);
                  }
                }}
                placeholder={`Seleccione ${campo.etiqueta.toLowerCase()}...`}
                className="input-agregar"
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
              className="input-agregar"
            />
          );

        case 'file':
          return (
            <div className="file-upload-container-agregar">
              {imagenPreview ? (
                <div className="image-preview-agregar">
                  <img src={imagenPreview} alt="Vista previa" className="preview-image-agregar" />
                  <button 
                    type="button" 
                    className="remove-image-btn-agregar"
                    onClick={() => {
                      setImagenPreview(null);
                      handleInputChange(campo.nombre, '');
                      handleInputChange('foto_url', '');
                      handleInputChange('foto', '');
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="file-upload-area-agregar">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagenChange}
                    className="file-input-agregar"
                    id={`file-upload-${campo.nombre}`}
                  />
                  <label htmlFor={`file-upload-${campo.nombre}`} className="file-upload-label-agregar">
                    📷 Subir foto del equipo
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
              className="input-agregar"
            />
          );
      }
    };

    return (
      <div key={campo.nombre} className={`campo-agregar ${campo.tipo === 'textarea' ? 'campo-textarea-agregar' : ''}`}>
        <label className="etiqueta-agregar">
          {campo.etiqueta}:
          {campo.tipo !== 'file' && <span className="requerido"> *</span>}
        </label>
        <div className="valor-agregar">
          {renderInput()}
        </div>
      </div>
    );
  };

  const renderSeccion = (seccion, index) => {
    return (
      <div key={index} className="seccion-agregar">
        <h3 className="titulo-seccion-agregar">{seccion.titulo}</h3>
        <div className="campos-seccion-agregar">
          {seccion.campos.map(renderCampo)}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay-agregar" onClick={handleCerrarModal}>
      <div 
        className="modal-contenido-agregar" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal */}
        <div className="modal-header-agregar">
          <h2>➕ Agregar Nuevo Equipo - {estructura?.nombre || tipoActual}</h2>
          <button className="modal-cerrar-agregar" onClick={handleCerrarModal}>
            ✕
          </button>
        </div>

        {/* Contenido con scroll interno */}
        <div className="modal-body-agregar">
          <form onSubmit={handleSubmit} className="form-agregar-equipo">
            
            {/* Selector de Tipo de Equipo */}
            <div className="selector-tipo-agregar">
              <label>Tipo de Equipo:</label>
              <select 
                value={tipoActual} // ✅ Usar el estado separado
                onChange={(e) => handleCambioTipo(e.target.value)} // ✅ Usar la función separada
                className="select-tipo-agregar"
              >
                <option value="PC">Computadora (PC)</option>
                <option value="RADIO">Radio (General)</option>
                <option value="RADIOS_SEGURIDAD">Radio (Seguridad)</option>
                <option value="IMPRESORA">Impresora</option>
                <option value="MONITOR">Monitor</option>
                <option value="UPS">UPS</option>
                <option value="DECODIFICADOR">Decodificador</option>
                <option value="VARIOS">Varios</option>
                <option value="CAMARA">Cámara</option>
                <option value="NV_DVR">NVR / DVR</option>
                <option value="HUB_RECEPTOR_VIDEO">Hub Receptor Video</option>
                <option value="RAICECOM">Raicecom</option>
                <option value="ROUTER_INTERNET">Router Internet</option>
                <option value="SWITCH">Switch</option>
                <option value="TELEFONO">Teléfono</option>
                <option value="TABLET">Tablet</option>
                <option value="LECTOR_CODIGOS">Lector de Códigos</option>
              </select>
            </div>

            {/* Estado del Equipo */}
            <div className="estado-equipo-agregar">
              <label>Estado del Equipo:</label>
              <select 
                value={formData.estado || 'PENDIENTE'}
                onChange={(e) => handleInputChange('estado', e.target.value)}
                className="select-estado-agregar"
              >
                <option value="PENDIENTE">🟡 PENDIENTE</option>
                <option value="ACTIVO">🟢 ACTIVO</option>
                <option value="MANTENIMIENTO">🟪 MANTENIMIENTO</option>
                <option value="BAJA/REEMPLAZO">🔴 BAJA/REEMPLAZO</option>
              </select>
            </div>

            {/* Secciones Dinámicas */}
            {estructura && (
              <div className="secciones-agregar">
                {estructura.secciones.map(renderSeccion)}
              </div>
            )}

            {/* Botones de Acción */}
            <div className="botones-accion-agregar">
              <button type="button" onClick={handleCerrarModal} className="btn-cancelar-agregar">
                Cancelar
              </button>
              <button type="submit" className="btn-guardar-agregar">
                ➕ Agregar Equipo
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ModalAgregarEquipo;