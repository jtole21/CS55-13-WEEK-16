import {
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonPage,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { camera } from 'ionicons/icons';

import { usePhotoGallery } from '../hooks/usePhotoGallery';

const CameraPage: React.FC = () => {
  const { photos, addNewToGallery } = usePhotoGallery();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Larder</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="sheet">
          <header className="masthead">
            <p className="kicker">Device camera</p>
            <h1>Plates</h1>
            <p className="lede">
              Take a picture with the phone camera. Photos stay on the device with the Capacitor camera, filesystem, and
              preferences plugins.
            </p>
          </header>
          {photos.length === 0 ? (
            <p className="empty-copy">No plates yet. Use the camera button to capture one.</p>
          ) : (
            <IonGrid className="camera-grid">
              <IonRow>
                {photos.map((photo, index) => (
                  <IonCol size="6" key={photo.filepath}>
                    <img src={photo.webviewPath} alt={`Plate ${index + 1}`} />
                  </IonCol>
                ))}
              </IonRow>
            </IonGrid>
          )}
        </div>
        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => void addNewToGallery()} aria-label="Take a photo">
            <IonIcon icon={camera} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default CameraPage;
