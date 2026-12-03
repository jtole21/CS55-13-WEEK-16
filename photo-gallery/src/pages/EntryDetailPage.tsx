import {
  IonBackButton,
  IonButtons,
  IonButton,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { collections, formatDate, kindFromPath, loadEntry, type CmsEntry } from '../lib/cms';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; entry: CmsEntry }
  | { status: 'missing' }
  | { status: 'error'; message: string };

interface StoredDetail {
  key: string;
  state: Exclude<LoadState, { status: 'loading' }>;
}

const EntryDetailPage: React.FC = () => {
  const { section, id } = useParams();
  const kind = kindFromPath(section);
  const requestKey = kind && id ? `${kind}:${id}` : '';
  const [stored, setStored] = useState<StoredDetail | null>(null);
  const state: LoadState = !requestKey
    ? { status: 'missing' }
    : !stored || stored.key !== requestKey
      ? { status: 'loading' }
      : stored.state;

  useEffect(() => {
    if (!kind || !id) return;
    const key = `${kind}:${id}`;
    let active = true;
    loadEntry(kind, id)
      .then((entry) => {
        if (!active) return;
        setStored({
          key,
          state: entry ? { status: 'ready', entry } : { status: 'missing' },
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Could not reach WordPress';
        setStored({ key, state: { status: 'error', message } });
      });
    return () => {
      active = false;
    };
  }, [kind, id]);

  const backHref = kind ? `/${collections[kind].path}` : '/recipes';
  const title = state.status === 'ready' ? state.entry.title : kind ? collections[kind].singular : 'Larder';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref={backHref} text="" />
          </IonButtons>
          <IonTitle>{title}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="sheet">
          {state.status === 'loading' && (
            <div className="status-block">
              <IonSpinner name="crescent" />
            </div>
          )}

          {state.status === 'missing' && (
            <div className="status-block">
              <p className="empty-copy">That entry is not in the live JSON.</p>
              <IonButton routerLink={backHref} fill="outline">
                Back
              </IonButton>
            </div>
          )}

          {state.status === 'error' && (
            <div className="status-block">
              <p className="empty-copy">{state.message}</p>
            </div>
          )}

          {state.status === 'ready' && (
            <>
              {state.entry.imageUrl ? (
                <img className="plate detail-plate" src={state.entry.imageUrl} alt="" />
              ) : (
                <div className="plate detail-plate plate-fallback" aria-hidden="true">
                  {state.entry.title}
                </div>
              )}
              {state.entry.fields.some((field) => field.imageUrl) ? <p className="caption">Photo</p> : null}
              <header className="masthead">
                <p className="kicker">{kind ? collections[kind].singular : 'Entry'}</p>
                <h1 className="detail-title">{state.entry.title}</h1>
                {state.entry.date ? <p className="meta-line">{formatDate(state.entry.date)}</p> : null}
              </header>
              <dl className="field-list">
                {state.entry.fields
                  .filter((field) => !field.imageUrl)
                  .map((field) => (
                    <div key={field.key}>
                      <dt>{field.label}</dt>
                      <dd>{field.value}</dd>
                    </div>
                  ))}
              </dl>
              <div className="prose" dangerouslySetInnerHTML={{ __html: state.entry.html }} />
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default EntryDetailPage;
