import React from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import EquiposPendientes from "../../components/equipos/EquiposPendientes";

const EquiposPendientesPage = () => {
  return (
    <DashboardLayout>
      <EquiposPendientes />
    </DashboardLayout>
  );
};

export default EquiposPendientesPage;