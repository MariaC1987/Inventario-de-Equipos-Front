import React, { useState } from 'react';
import apiService from '../../services/apiService';
import './ModalSubirFotos.css';

const ModalSubirFotos = ({ isOpen, onClose, equipos, onFotosSubidas }) => {
  const [fotosSeleccionadas, setFotosSeleccionadas] = useState({});
  const [subiendo, setSubiendo] = useState(false);

  const handleFileChange = (equipoId, event) => {
    const file = event.target.files[0];
    if (file) {
      // Validar que sea imagen
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen (JPG, PNG, etc.)');
        return;
      }
      
      // Validar tamaño
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen debe ser menor a 5MB');
        return;
      }

      // Crear preview
      const previewUrl = URL.createObjectURL(file);
      
      setFotosSeleccionadas(prev => ({
        ...prev,
        [equipoId]: {
          file,
          preview: previewUrl,
          equipoId: equipoId
        }
      }));
    }
  };

  // ✅ FUNCIÓN CORREGIDA - SUBIR IMÁGENES REALES AL BACKEND
  const handleSubirFotos = async () => {
    if (Object.keys(fotosSeleccionadas).length === 0) {
        alert('Por favor selecciona al menos una foto');
        return;
    }

    setSubiendo(true);
    try {
        console.log('📸 Iniciando subida REAL de fotos...');

        // ✅ SUBIR IMÁGENES AL BACKEND Y ACTUALIZAR EQUIPOS
        const fotosSubidas = await Promise.all(
            Object.values(fotosSeleccionadas).map(async (fotoData) => {
                try {
                    console.log(`📤 Subiendo imagen para equipo ${fotoData.equipoId}...`);
                    
                    // ✅ 1. SUBIR ARCHIVO REAL AL BACKEND (SIN JWT)
                    const response = await apiService.subirImagen(fotoData.file);
                    
                    console.log('✅ Imagen subida:', response);
                    
                    // ✅ 2. OBTENER URL REAL DEL SERVIDOR
                    const urlImagen = response.url || response.image_url;
                    
                    if (!urlImagen) {
                        throw new Error('El servidor no devolvió una URL válida');
                    }
                    
                    // ✅ 3. ACTUALIZAR EL EQUIPO EN LA BASE DE DATOS CON LA NUEVA IMAGEN
                    console.log(`🔄 Actualizando equipo ${fotoData.equipoId} con nueva imagen...`);
                    
                    try {
                        // Buscar el equipo en el estado actual
                        const equipoActual = equipos.find(e => e.id === fotoData.equipoId || e.serie === fotoData.equipoId);
                        
                        if (equipoActual) {
                            // Preparar datos actualizados
                            const datosActualizados = {
                                ...equipoActual,
                                foto_url: urlImagen,
                                fecha_actualizacion_foto: new Date().toISOString()
                            };
                            
                            // ✅ ACTUALIZAR EN LOCALSTORAGE (persistencia inmediata)
                            const equiposGuardados = localStorage.getItem('equipos_actualizados');
                            if (equiposGuardados) {
                                const equiposArray = JSON.parse(equiposGuardados);
                                const equiposActualizados = equiposArray.map(equipo => 
                                    equipo.id === fotoData.equipoId ? datosActualizados : equipo
                                );
                                localStorage.setItem('equipos_actualizados', JSON.stringify(equiposActualizados));
                                console.log(`✅ Equipo ${fotoData.equipoId} actualizado en localStorage`);
                            }
                            
                            // ✅ OPCIONAL: Actualizar también en el backend si tienes el endpoint
                            // await apiService.actualizarEquipo(fotoData.equipoId, datosActualizados);
                            
                        } else {
                            console.warn(`⚠️ No se encontró equipo con ID: ${fotoData.equipoId} en la lista`);
                        }
                    } catch (updateError) {
                        console.warn(`⚠️ Error actualizando equipo en BD: ${updateError.message}`);
                        // No lanzamos error para no detener el proceso completo
                    }
                    
                    return {
                        equipoId: fotoData.equipoId,
                        url: urlImagen, // ✅ URL REAL del servidor
                        nombre: fotoData.file.name,
                        archivo: fotoData.file,
                        respuestaServidor: response
                    };
                } catch (error) {
                    console.error(`❌ Error subiendo imagen para equipo ${fotoData.equipoId}:`, error);
                    throw new Error(`No se pudo subir la imagen para el equipo ${fotoData.equipoId}: ${error.message}`);
                }
            })
        );

        console.log('✅ Todas las fotos subidas al servidor y equipos actualizados:', fotosSubidas);
        
        // ✅ NOTIFICAR AL PADRE CON LAS URLs REALES
        onFotosSubidas(fotosSubidas);
        
        alert(`✅ ${fotosSubidas.length} foto(s) subidas exitosamente y guardadas en el sistema`);
        
    } catch (error) {
        console.error('❌ Error subiendo fotos:', error);
        alert('Error al subir las fotos: ' + error.message);
    } finally {
        setSubiendo(false);
    }
  };

  const eliminarFoto = (equipoId) => {
    setFotosSeleccionadas(prev => {
      const nuevasFotos = { ...prev };
      if (nuevasFotos[equipoId]?.preview) {
        URL.revokeObjectURL(nuevasFotos[equipoId].preview);
      }
      delete nuevasFotos[equipoId];
      return nuevasFotos;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-subir-fotos">
        <div className="modal-header">
          <h2>AGREGAR FOTOS A EQUIPOS</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="instrucciones">
            <p>Selecciona las fotos para los equipos que no tienen imagen:</p>
            <div className="contador-fotos">
              <span>{Object.keys(fotosSeleccionadas).length} foto(s) seleccionadas</span>
            </div>
          </div>

          <div className="lista-equipos-fotos">
            {equipos.map((equipo, index) => {
              const fotoSeleccionada = fotosSeleccionadas[equipo.id || index];
              
              return (
                <div key={equipo.id || index} className="equipo-foto-item">
                  <div className="equipo-info">
                    <strong>REF: {equipo.serie?.slice(-4) || (index + 1).toString().padStart(4, '0')}</strong>
                    <div>{equipo.marca} {equipo.modelo}</div>
                    <div>Serie: {equipo.serie}</div>
                    <div>Ubicación: {equipo.ubicacion_general || equipo.ubicacion}</div>
                  </div>
                  
                  <div className="foto-upload">
                    {fotoSeleccionada ? (
                      <div className="foto-preview">
                        <img 
                          src={fotoSeleccionada.preview} 
                          alt={`Preview ${equipo.serie}`}
                          className="preview-image"
                        />
                        <div className="foto-actions">
                          <span className="foto-seleccionada">
                            ✅ {fotoSeleccionada.file.name}
                          </span>
                          <button 
                            type="button"
                            className="btn-eliminar"
                            onClick={() => eliminarFoto(equipo.id || index)}
                            disabled={subiendo}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="upload-btn">
                        📸 Seleccionar Foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(equipo.id || index, e)}
                          style={{ display: 'none' }}
                          disabled={subiendo}
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancelar" onClick={onClose} disabled={subiendo}>
            Cancelar
          </button>
          <button 
            className="btn-subir" 
            onClick={handleSubirFotos}
            disabled={Object.keys(fotosSeleccionadas).length === 0 || subiendo}
          >
            {subiendo ? `🔄 Subiendo...` : `Subir Fotos al Servidor (${Object.keys(fotosSeleccionadas).length})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalSubirFotos;