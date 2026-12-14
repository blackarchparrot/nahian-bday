import {LangCode} from '../../config/birthday.config';
import {HologramStage} from '../HolographicAI/HologramStage';
import {LifeMetersCard} from './LifeMetersCard';
import {FriendRoastCard} from './FriendRoastCard';
import {HeroBanner} from './HeroBanner';
import {ExploreGuideRail} from './ExploreGuideRail';
import {FirebaseErrorBoundary} from '../Guestbook/FirebaseErrorBoundary';
import {WebsiteRatingCard} from '../Guestbook/WebsiteRatingCard';
import {GuestbookSection} from '../Guestbook/GuestbookSection';

interface WorkstationViewProps {
  lang: LangCode;
  celebrationActive: boolean;
  uid: string | null;
  authReady: boolean;
  authError: string | null;
  isAdmin: boolean;
  onQuickCelebrate: () => void;
  onTriggerPopup: () => void;
}

export function WorkstationView({
  lang,
  celebrationActive,
  uid,
  authReady,
  authError,
  isAdmin,
  onQuickCelebrate,
  onTriggerPopup,
}: WorkstationViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-3.5 py-5 sm:px-6">
      <HeroBanner lang={lang} celebrationActive={celebrationActive} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.08fr_276px_1.08fr]">
        <div className="order-2 lg:order-1">
          <LifeMetersCard lang={lang} />
        </div>

        <div className="order-1 lg:order-2">
          <HologramStage
            lang={lang}
            celebrationActive={celebrationActive}
            onQuickCelebrate={onQuickCelebrate}
          />
        </div>

        <div className="order-3">
          <FriendRoastCard lang={lang} onTriggerSurprisePopup={onTriggerPopup} />
        </div>
      </div>

      <div className="mt-6 space-y-6">
        <FirebaseErrorBoundary lang={lang}>
          <WebsiteRatingCard
            lang={lang}
            uid={uid}
            authReady={authReady}
            authError={authError}
          />
          <GuestbookSection
            lang={lang}
            uid={uid}
            authReady={authReady}
            authError={authError}
            isAdmin={isAdmin}
          />
        </FirebaseErrorBoundary>
      </div>

      <ExploreGuideRail lang={lang} />
    </div>
  );
}
