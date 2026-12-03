import {
  IonButton,
  IonCard,
  IonContent,
  IonHeader,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';

import { CMS_ORIGIN, collections, formatDate, loadEntries, type CmsEntry, type CmsKind } from '../lib/cms';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; entries: CmsEntry[] }
  | { status: 'error'; message: string };

interface StoredList {
  kind: CmsKind;
  state: Exclude<LoadState, { status: 'loading' }>;
}

interface EntryListPageProps {
  kind: CmsKind;
}

function Plate({ entry }: { entry: CmsEntry }) {
  if (entry.imageUrl) {
    return <img className="plate" src={entry.imageUrl} alt="" />;
  }
  const mark = entry.fields.find((field) => !field.imageUrl)?.value || entry.title;
  return (
    <div className="plate plate-fallback" aria-hidden="true">
      {mark}
    </div>
  );
}

const EntryListPage: React.FC<EntryListPageProps> = ({ kind }) => {
  const collection = collections[kind];
  const [stored, setStored] = useState<StoredList | null>(null);
  const state: LoadState = !stored || stored.kind !== kind ? { status: 'loading' } : stored.state;

  const load = (force = false) => {
    return loadEntries(kind, force)
      .then((entries) => {
        setStored({ kind, state: { status: 'ready', entries } });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Could not reach WordPress';
        setStored({ kind, state: { status: 'error', message } });
      });
  };

  useEffect(() => {
    let active = true;
    loadEntries(kind)
      .then((entries) => {
        if (active) setStored({ kind, state: { status: 'ready', entries } });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Could not reach WordPress';
        setStored({ kind, state: { status: 'error', message } });
      });
    return () => {
      active = false;
    };
  }, [kind]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Larder</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher
          slot="fixed"
          onIonRefresh={(event) => {
            void load(true).finally(() => event.detail.complete());
          }}
        >
          <IonRefresherContent />
        </IonRefresher>
        <div className="sheet">
          <header className="masthead">
            <p className="kicker">Headless WordPress</p>
            <h1>{collection.title}</h1>
            <p className="lede">{collection.lede}</p>
            <p className="source">
              {CMS_ORIGIN}/wp-json/wp/v2/{kind}
            </p>
          </header>

          {state.status === 'loading' && (
            <div className="status-block">
              <IonSpinner name="crescent" />
            </div>
          )}

          {state.status === 'error' && (
            <div className="status-block">
              <p className="empty-copy">{state.message}</p>
              <IonButton className="retry" fill="outline" onClick={() => void load(true)}>
                Try again
              </IonButton>
            </div>
          )}

          {state.status === 'ready' && state.entries.length === 0 && (
            <p className="empty-copy">Nothing is published in this post type yet.</p>
          )}

          {state.status === 'ready' &&
            state.entries.map((entry) => (
              <IonCard key={entry.id} className="entry-card" routerLink={`/${collection.path}/${entry.id}`} button>
                <Plate entry={entry} />
                <h2>{entry.title}</h2>
                {entry.date ? <p className="meta-line">{formatDate(entry.date)}</p> : null}
                <div className="chip-row">
                  {entry.fields
                    .filter((field) => !field.imageUrl)
                    .map((field) => (
                      <span className="field-chip" key={field.key}>
                        {field.label}: {field.value}
                      </span>
                    ))}
                </div>
              </IonCard>
            ))}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default EntryListPage;
