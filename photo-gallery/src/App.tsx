import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { camera, people, restaurant, storefront } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';

import CameraPage from './pages/CameraPage';
import EntryDetailPage from './pages/EntryDetailPage';
import EntryListPage from './pages/EntryListPage';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
/* System dark mode is left off so the paper-and-ink theme stays put. */

/* Theme variables */
import './theme/variables.css';
import './pages/pages.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route path="/recipes" element={<EntryListPage kind="recipe" />} />
          <Route path="/restaurants" element={<EntryListPage kind="restaurant" />} />
          <Route path="/chefs" element={<EntryListPage kind="chef" />} />
          <Route path="/camera" element={<CameraPage />} />
          <Route path="/:section/:id" element={<EntryDetailPage />} />
          <Route path="/" element={<Navigate to="/recipes" replace />} />
        </IonRouterOutlet>
        <IonTabBar slot="bottom">
          <IonTabButton tab="recipes" href="/recipes">
            <IonIcon aria-hidden="true" icon={restaurant} />
            <IonLabel>Recipes</IonLabel>
          </IonTabButton>
          <IonTabButton tab="restaurants" href="/restaurants">
            <IonIcon aria-hidden="true" icon={storefront} />
            <IonLabel>Rooms</IonLabel>
          </IonTabButton>
          <IonTabButton tab="chefs" href="/chefs">
            <IonIcon aria-hidden="true" icon={people} />
            <IonLabel>Cooks</IonLabel>
          </IonTabButton>
          <IonTabButton tab="camera" href="/camera">
            <IonIcon aria-hidden="true" icon={camera} />
            <IonLabel>Camera</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonReactRouter>
  </IonApp>
);

export default App;
