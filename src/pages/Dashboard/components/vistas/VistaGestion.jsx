import React, { useState, useEffect } from 'react';
import { obtenerEstructura } from '../config/estructurasEquipos';
import './VistaGestion.css';

const VistaGestion = ({ equipo, onGuardar, onCancelar }) => {
  const [formData, setFormData] = useState({});
  const [estructura, setEstructura] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);

  useEffect(() => {
    if (equipo) {
      setFormData(equipo);
      const estructuraEquipo = obtenerEstructura(equipo.tipo_equipo);
      setEstructura(estructuraEquipo);
      setImagenPreview(equipo.foto_url || null);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar(formData);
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
              rows="4" // ✅ Aumentado de 3 a 4 filas
              className="input-editable textarea-large"
            />
          );

        case 'select':
          return (
            <select
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              className="input-editable"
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
            />
          );

        case 'file': // ✅ NUEVO: Manejo de archivos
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
    const camposConValor = seccion.campos.filter(campo => {
      const valor = formData[campo.nombre];
      return valor || valor === 0 || valor === false || valor === '';
    });

    if (camposConValor.length === 0) return null;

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
    return <div>Cargando formulario...</div>;
  }

  return (
    <div className="vista-gestion-completa">
      {/* HEADER SIMPLIFICADO - SIN FOTO */}
      <div className="header-informacion-mejorado">
        <div className="titulo-principal">
          <h1 className="titulo-superior">GESTIONAR EQUIPO</h1>
          <h2 className="nombre-equipo">{estructura.nombre || equipo.tipo_equipo || 'Equipo'}</h2>
        </div>
      </div>

      {/* ✅ CONTENEDOR DE ESTADO MEJORADO */}
      <div className="contenedor-estado-gestion">
        <div className="badge-estado-global-editable">
          <label className="label-estado">Estado:</label>
          <select 
            value={formData.estado || formData.novedad || 'PENDIENTE'}
            onChange={(e) => handleInputChange('estado', e.target.value)}
            className="select-estado-compacto"
          >
            <option value="PENDIENTE">🟡 PENDIENTE</option>
            <option value="ACTIVO">🟢 ACTIVO</option>
            <option value="MANTENIMENTO">🟪 MANTENIMENTO</option>
            <option value="COMPLETADO">✅ COMPLETADO</option>
            <option value="BAJA/REEMPLAZO">🔴 BAJA/REEMPLAZO</option>
          </select>
        </div>
      </div>

      {/* SECCIONES DINÁMICAS EDITABLES */}
      <div className="secciones-informacion-mejoradas">
        {estructura.secciones.map(renderSeccion)}
      </div>

      {/* BOTONES DE ACCIÓN */}
      <div className="botones-accion-gestion">
        <button type="button" onClick={onCancelar} className="btn-cancelar">
          Cancelar
        </button>
        <button type="button" onClick={handleSubmit} className="btn-guardar">
          Guardar Cambios
        </button>
      </div>
    </div>
  );
};

export default VistaGestion;