// Screens.
import { HomeScreen, InvoiceGeneratorScreen, ItemMasterScreen, LocationMasterScreen } from '@/screens';

// Interfaces.
import type { RouteObject } from 'react-router-dom';

// Routes object.
const routes = (): Array<RouteObject> => [
  {
    path: '/',
    element: <HomeScreen />,
  },
  {
    path: '/generator',
    element: <InvoiceGeneratorScreen />,
  },
  {
    path: '/item-master',
    element: <ItemMasterScreen />,
  },
  {
    path: '/location-master',
    element: <LocationMasterScreen />,
  },
];

export default routes;
