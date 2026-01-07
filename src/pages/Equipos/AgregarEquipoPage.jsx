import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { obtenerEstructura } from '../Dashboard/components/config/estructurasEquipos';
import './AgregarEquipoPage.css';

import apiService from '../../services/apiService';  // <-- ¡AQUÍ FALTA!

const AgregarEquipoPage = () => {
  const [formData, setFormData] = useState({});
  const [estructura, setEstructura] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [tipoEquipo, setTipoEquipo] = useState('PC');
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Inicializar estructura cuando cambia el tipo de equipo
  useEffect(() => {
    const estructuraEquipo = obtenerEstructura(tipoEquipo);
    setEstructura(estructuraEquipo);
    
    // Inicializar datos básicos
    setFormData({
      tipo_equipo: tipoEquipo,
      estado: 'ACTIVO',
      novedad: 'ACTIVO',
      verificado_por_activos: 'NO'
    });
  }, [tipoEquipo]);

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

// 

//---------------------------------------------------------------------------


const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setMensaje('');

  try {
    console.log('📝 Preparando datos para registro universal...');
    
    // ✅ 1. Validar campos mínimos
    if (!formData.serie) {
      throw new Error('El campo "Número de Serie" es obligatorio');
    }
    if (!tipoEquipo) {
      throw new Error('Debe seleccionar un tipo de equipo');
    }

    // ✅ 2. Preparar datos COMPLETOS para enviar
    const datosCompletos = {
      // Campos básicos obligatorios
      serie: formData.serie,
      tipo_equipo: tipoEquipo,
      marca: formData.marca || '',
      modelo: formData.modelo || '',
      ubicacion: formData.ubicacion_general || '',
      ubicacion_general: formData.ubicacion_general || '',
      
      // Campos de estado por defecto
      estado: formData.estado || 'ACTIVO',
      novedad: formData.novedad || 'ACTIVO',
      verificado_por_activos: formData.verificado_por_activos || 'NO',
      estado_registro: 'COMPLETO',
      
      // Otros campos del formulario
      ...formData,
      
      // Campos específicos por tipo (si existen)
      responsable: formData.responsable || '',
      area_dependiente: formData.area_dependiente || '',
      foto_url: formData.foto_url || null,
      
      // Fecha de creación
      fecha_creacion: new Date().toISOString().split('T')[0]
    };

    // ✅ 3. Limpiar datos (remover undefined, null, strings vacíos que no sean necesarios)
    Object.keys(datosCompletos).forEach(key => {
      if (datosCompletos[key] === undefined || datosCompletos[key] === null) {
        delete datosCompletos[key];
      }
    });

    console.log('🚀 Datos completos a enviar:', datosCompletos);

    // ✅ 4. Llamar al NUEVO endpoint universal
    const resultado = await apiService.registrarEquipoUniversal(datosCompletos);
    
    console.log('✅ Registro exitoso:', resultado);

    // ✅ 5. Mostrar mensaje de éxito
    setMensaje(`✅ ${resultado.message}`);
    
    // ✅ 6. Limpiar formulario completamente
    setTimeout(() => {
      // Resetear a valores iniciales
      setFormData({
        tipo_equipo: tipoEquipo,
        estado: 'ACTIVO',
        novedad: 'ACTIVO',
        verificado_por_activos: 'NO',
        ubicacion_general: ''
      });
      setImagenPreview(null);
      setMensaje('');
      
      // Opcional: Mostrar mensaje adicional
      alert(`🎉 Equipo ${datosCompletos.serie} registrado exitosamente!\n\nPuedes editarlo en cualquier momento desde la página de equipos.`);
      
    }, 2000);

  } catch (error) {
    console.error('❌ Error al guardar equipo:', error);
    setMensaje(`❌ ${error.message}`);
    
    // Mostrar error detallado en consola
    if (error.response) {
      console.error('Detalles del error:', error.response.data);
    }
  } finally {
    setLoading(false);
  }
};


//---------------------------------------------------------------------------

// Función para diagnosticar qué campos se están enviando
const diagnosticarEnvio = (data, tipo) => {
    console.log('🔍 DIAGNÓSTICO DE ENVÍO:');
    console.log(`📋 Tipo: ${tipo}`);
    console.log(`📦 Total campos: ${Object.keys(data).length}`);
    
    // Mostrar campos específicos por tipo
    const camposEspeciales = Object.keys(data).filter(key => {
        const camposBasicos = ['serie', 'tipo_equipo', 'marca', 'modelo', 'ubicacion_general'];
        return !camposBasicos.includes(key) && data[key];
    });
    
    console.log('🎯 Campos especiales enviados:', camposEspeciales);
    
    // Verificar campos obligatorios por tipo
    const errores = [];
    if (!data.serie) errores.push('❌ FALTA: serie');
    if (!data.tipo_equipo) errores.push('❌ FALTA: tipo_equipo');
    if (!data.marca) errores.push('⚠️ ADVERTENCIA: marca (puede estar vacío)');
    if (!data.modelo) errores.push('⚠️ ADVERTENCIA: modelo (puede estar vacío)');
    
    if (tipo === 'PC' && !data.ip) console.warn('⚠️ PC sin IP (se puede agregar después)');
    if (['RADIO', 'IMPRESORA', 'TELEFONO', 'TABLET'].includes(tipo) && !data.responsable) 
        console.warn(`⚠️ ${tipo} sin responsable (agregar después)`);
    
    if (errores.length > 0) {
        console.log('🚨 Errores/Advertencias:', errores);
    }
    
    return errores.length === 0;
};

//---------------------------------------------------------------------------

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
              className="input-agregar-pagina textarea-agregar-pagina"
            />
          );

        case 'select':
          return (
            <select
              value={valor}
              onChange={(e) => handleInputChange(campo.nombre, e.target.value)}
              className="input-agregar-pagina"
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
                className="input-agregar-pagina"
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
              className="input-agregar-pagina"
            />
          );

        case 'file':
          return (
            <div className="file-upload-container-agregar-pagina">
              {imagenPreview ? (
                <div className="image-preview-agregar-pagina">
                  <img src={imagenPreview} alt="Vista previa" className="preview-image-agregar-pagina" />
                  <button 
                    type="button" 
                    className="remove-image-btn-agregar-pagina"
                    onClick={() => {
                      setImagenPreview(null);
                      handleInputChange(campo.nombre, '');
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="file-upload-area-agregar-pagina">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagenChange}
                    className="file-input-agregar-pagina"
                    id={`file-upload-${campo.nombre}`}
                  />
                  <label htmlFor={`file-upload-${campo.nombre}`} className="file-upload-label-agregar-pagina">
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
              className="input-agregar-pagina"
            />
          );
      }
    };

    return (
      <div key={campo.nombre} className={`campo-agregar-pagina ${campo.tipo === 'textarea' ? 'campo-textarea-agregar-pagina' : ''}`}>
        <label className="etiqueta-agregar-pagina">
          {campo.etiqueta}:
          {campo.tipo !== 'file' && <span className="requerido"> *</span>}
        </label>
        <div className="valor-agregar-pagina">
          {renderInput()}
        </div>
      </div>
    );
  };

  const renderSeccion = (seccion, index) => {
    return (
      <div key={index} className="seccion-agregar-pagina">
        <h3 className="titulo-seccion-agregar-pagina">{seccion.titulo}</h3>
        <div className="campos-seccion-agregar-pagina">
          {seccion.campos.map(renderCampo)}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="agregar-equipo-container">
        <div className="agregar-equipo-header">
          <h1 className="agregar-equipo-title">📝 Agregar Nuevo Equipo</h1>
          <p className="agregar-equipo-subtitle">
            Complete todos los campos para registrar un nuevo equipo en el inventario
          </p>
        </div>

        {mensaje && (
          <div className={`mensaje-alerta ${mensaje.includes('✅') ? 'mensaje-exito' : 'mensaje-error'}`}>
            {mensaje}
          </div>
        )}

        <div className="agregar-equipo-content">
          <form onSubmit={handleSubmit} className="form-agregar-equipo-pagina">
            
            {/* Selector de Tipo de Equipo */}
            <div className="selector-tipo-agregar-pagina">
              <label className="label-tipo-agregar">Tipo de Equipo:</label>
              <select 
                value={tipoEquipo}
                onChange={(e) => setTipoEquipo(e.target.value)}
                className="select-tipo-agregar-pagina"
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

            {/* Secciones Dinámicas */}
            {estructura && (
              <div className="secciones-agregar-pagina">
                {estructura.secciones.map(renderSeccion)}
              </div>
            )}

            {/* Botones de Acción */}
            <div className="botones-accion-agregar-pagina">
              <button 
                type="button" 
                onClick={() => {
                    setFormData({
                        tipo_equipo: tipoEquipo,
                        estado: 'ACTIVO',
                        novedad: 'ACTIVO',
                        verificado_por_activos: 'NO',
                        ubicacion_general: '' // ← Agregar esto
                    });
                    setImagenPreview(null);
                    setMensaje('');
                }} 
                className="btn-cancelar-agregar-pagina"
                disabled={loading}
                >
                🔄 Limpiar
            </button>
              <button 
                type="submit" 
                className="btn-guardar-agregar-pagina"
                disabled={loading}
              >
                {loading ? '⏳ Guardando...' : '✅ Agregar Equipo'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AgregarEquipoPage;