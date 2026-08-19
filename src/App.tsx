import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { BathPage } from '@/pages/bath/BathPage';
import { NurseShiftPage } from '@/pages/nurseShift/NurseShiftPage';
import { OrderPage } from '@/pages/order/OrderPage';
import { RoutinePage } from '@/pages/routine/RoutinePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/ordem" replace />} />
          <Route path="/ordem" element={<OrderPage />} />
          <Route path="/rotinas" element={<RoutinePage />} />
          <Route path="/banhos" element={<BathPage />} />
          <Route path="/enfermeiros" element={<NurseShiftPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
