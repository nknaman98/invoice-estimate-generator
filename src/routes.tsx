// Screens.
import { HomeScreen, InvoiceGeneratorScreen, ItemMasterScreen } from '@/screens';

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
];

export default routes;
