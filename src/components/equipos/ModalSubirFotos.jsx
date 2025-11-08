import React, { useState } from 'react';
import './ModalSubirFotos.css';

const ModalSubirFotos = ({ isOpen, onClose, equipos, onFotosSubidas }) => {
  const [fotosSeleccionadas, setFotosSeleccionadas] = useState({});
  const [subiendo, setSubiendo] = useState(false);

  // ✅ CORRECCIÓN: Manejo mejorado de archivos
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

  // ✅ CORRECCIÓN: Función mejorada para subir fotos
  const handleSubirFotos = async () => {
    if (Object.keys(fotosSeleccionadas).length === 0) {
      alert('Por favor selecciona al menos una foto');
      return;
    }

    setSubiendo(true);
    try {
      console.log('📸 Iniciando subida de fotos para equipos:', Object.keys(fotosSeleccionadas));

      // ✅ SIMULAR SUBIDA (reemplaza con tu API real)
      const fotosSubidas = await Promise.all(
        Object.values(fotosSeleccionadas).map(async (fotoData) => {
          // Simular delay de subida
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // En producción, aquí subirías el archivo a tu servidor/cloud
          const urlSimulada = URL.createObjectURL(fotoData.file); // Usamos la URL local como ejemplo
          
          return {
            equipoId: fotoData.equipoId,
            url: urlSimulada,
            nombre: fotoData.file.name,
            archivo: fotoData.file
          };
        })
      );

      console.log('✅ Fotos procesadas:', fotosSubidas);
      
      // ✅ NOTIFICAR AL PADRE CON LA ESTRUCTURA CORRECTA
      onFotosSubidas(fotosSubidas);
      
      alert(`✅ ${fotosSubidas.length} foto(s) procesadas exitosamente`);
      onClose();
      
    } catch (error) {
      console.error('❌ Error subiendo fotos:', error);
      alert('Error al procesar las fotos: ' + error.message);
    } finally {
      setSubiendo(false);
    }
  };

  // ✅ CORRECCIÓN: Función para eliminar foto
  const eliminarFoto = (equipoId) => {
    setFotosSeleccionadas(prev => {
      const nuevasFotos = { ...prev };
      // Liberar la URL del objeto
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
            {subiendo ? `🔄 Subiendo...` : `Subir Fotos (${Object.keys(fotosSeleccionadas).length})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalSubirFotos;