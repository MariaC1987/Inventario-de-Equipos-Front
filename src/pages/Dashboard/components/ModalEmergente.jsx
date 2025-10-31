// src/pages/Dashboard/components/ModalEmergente.jsx
import React from 'react';
import VistaInformacion from './vistas/VistaInformacion';
import VistaGestion from './vistas/VistaGestion';
import './ModalEmergente.css';

const ModalEmergente = ({ 
  isOpen, 
  onClose, 
  equipo, 
  modo, // 'ver' o 'gestionar'
  onGuardar 
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay-estatico" onClick={onClose}>
      <div 
        className="modal-contenido-estatico" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal - Fijo */}
        <div className="modal-header-estatico">
          <h2>
            {modo === 'ver' ? 'Información del Equipo' : 'Editar Equipo'}
          </h2>
          <button className="modal-cerrar-estatico" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Contenido con scroll interno */}
        <div className="modal-body-estatico">
          {modo === 'ver' ? (
            <VistaInformacion equipo={equipo} />
          ) : (
            <VistaGestion 
              equipo={equipo} 
              onGuardar={onGuardar}
              onCancelar={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalEmergente;