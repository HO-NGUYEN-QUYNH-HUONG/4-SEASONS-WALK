import { useCallback, useEffect, useRef, useState } from 'react';
import { FishLogModal } from './components/FishLogModal/FishLogModal';
import { MemoryScrapbook } from './components/MemoryScrapbook/MemoryScrapbook';
import { ParkCanvas } from './components/ParkCanvas/ParkCanvas';
import { PhoneBoothView } from './components/PhoneBoothView/PhoneBoothView';
import { SeasonActivityModal } from './components/SeasonActivityModal/SeasonActivityModal';
import { SeasonHud } from './components/SeasonHud/SeasonHud';
import { SpringPaintingView } from './components/SpringPaintingView/SpringPaintingView';
import { TouchControls } from './components/TouchControls/TouchControls';
import { WeatherWidget } from './components/WeatherWidget/WeatherWidget';
import { WinterBonfireView } from './components/WinterBonfireView/WinterBonfireView';
import { BOOK_QUOTES } from './constants/seasons';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useIdleTimer } from './hooks/useIdleTimer';
import { useParkLoop } from './hooks/useParkLoop';
import type { SeasonId } from './types/park';

function App() {
  const [currentSeason, setCurrentSeason] = useState<SeasonId>('spring');
  const [showSeasonBanner, setShowSeasonBanner] = useState(true);
  const [showLapBanner, setShowLapBanner] = useState(false);
  const [phoneMessageIndex, setPhoneMessageIndex] = useState<number | null>(null);
  const [bookQuoteIndex, setBookQuoteIndex] = useState<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const lapTimerRef = useRef<number | null>(null);
  const isIdle = useIdleTimer(3000);

  const rainProxyRef = useRef(false);
  const [isRainingView, setIsRainingView] = useState(false);

  const {
    isEnabled: audioEnabled,
    musicEnabled,
    toggleAudio,
    toggleMusic,
    playFootstep,
    playSkateRoll,
    playWindChime,
    playRotaryTicks,
    playPhoneRing,
    playPhoneDial,
    playPageFlip,
    playBrushStroke,
    playFireCrackle,
    playChime,
  } = useAmbientAudio(currentSeason, isRainingView);

  const handleDialPhone = useCallback(() => {
    playPhoneDial();
    setBookQuoteIndex(null);
    setPhoneMessageIndex((prev) => (prev === null ? 0 : prev + 1));
  }, [playPhoneDial]);

  const handleOpenBook = useCallback(() => {
    playPageFlip();
    setBookQuoteIndex((prev) => (prev === null ? 0 : (prev + 1) % BOOK_QUOTES.length));
  }, [playPageFlip]);

  const handlePrevBook = useCallback(() => {
    playPageFlip();
    setBookQuoteIndex((prev) =>
      prev === null ? 0 : (prev - 1 + BOOK_QUOTES.length) % BOOK_QUOTES.length,
    );
  }, [playPageFlip]);

  const handleCloseBook = useCallback(() => {
    setBookQuoteIndex(null);
  }, []);

  const triggerBanner = useCallback(() => {
    setShowSeasonBanner(false);
    window.requestAnimationFrame(() => {
      setShowSeasonBanner(true);
    });
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setShowSeasonBanner(false);
    }, 3400);
  }, []);

  const handleLapComplete = useCallback(() => {
    setShowLapBanner(false);
    window.requestAnimationFrame(() => {
      setShowLapBanner(true);
    });
    if (lapTimerRef.current !== null) {
      window.clearTimeout(lapTimerRef.current);
    }
    lapTimerRef.current = window.setTimeout(() => {
      setShowLapBanner(false);
    }, 4300);
    playChime();
  }, [playChime]);

  const handleSeasonChange = useCallback(
    (nextSeason: SeasonId) => {
      setCurrentSeason(nextSeason);
      triggerBanner();
      playChime();
    },
    [playChime, triggerBanner],
  );

  const handleInteractSound = useCallback(() => {
    playChime();
  }, [playChime]);

  const {
    snapshot,
    interactWithSpot,
    toggleAutoWalk,
    jumpToSeason,
    cycleTimeOfDay,
    toggleRain,
    setTouchDirection,
    closeModal,
    confirmIceCream,
    confirmPastry,
    confirmCocoa,
    drawAnotherFlower,
    confirmFlower,
    sipTea,
    paintNextStroke,
    resetPainting,
    roastMarshmallow,
    openFishLog,
    toggleScrapbook,
    toggleGazeboView,
    cycleKiteStyle,
  } = useParkLoop({
    onFootstep: playFootstep,
    onSeasonChange: handleSeasonChange,
    onInteract: handleInteractSound,
    onLapComplete: handleLapComplete,
    onWindChime: playWindChime,
    onBrushStroke: playBrushStroke,
    onFireCrackle: playFireCrackle,
  });

  useEffect(() => {
    if (rainProxyRef.current !== snapshot.isRaining) {
      rainProxyRef.current = snapshot.isRaining;
      setIsRainingView(snapshot.isRaining);
    }
  }, [snapshot.isRaining]);

  useEffect(() => {
    bannerTimerRef.current = window.setTimeout(() => {
      setShowSeasonBanner(false);
    }, 3400);
    return () => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (lapTimerRef.current !== null) {
        window.clearTimeout(lapTimerRef.current);
      }
    };
  }, []);

  const handleSelectSeason = useCallback(
    (season: SeasonId) => {
      jumpToSeason(season);
    },
    [jumpToSeason],
  );

  const hideUi = isIdle && snapshot.activeModal === null;

  return (
    <>
      <ParkCanvas
        snapshot={snapshot}
        showSeasonBanner={showSeasonBanner}
        showLapBanner={showLapBanner}
        onSkatePass={playSkateRoll}
        onSipTea={sipTea}
        onOpenFishLog={openFishLog}
        onToggleGazeboView={toggleGazeboView}
        onCycleKiteStyle={cycleKiteStyle}
        onInteractSpot={interactWithSpot}
      />

      <SeasonHud
        season={snapshot.season}
        timeOfDay={snapshot.timeOfDay}
        isRaining={snapshot.isRaining}
        playerAction={snapshot.playerAction}
        autoWalk={snapshot.autoWalk}
        audioEnabled={audioEnabled}
        musicEnabled={musicEnabled}
        memoryCount={snapshot.unlockedMemories.length}
        isHidden={hideUi}
        onSelectSeason={handleSelectSeason}
        onToggleAutoWalk={toggleAutoWalk}
        onToggleAudio={toggleAudio}
        onToggleMusic={toggleMusic}
        onOpenScrapbook={toggleScrapbook}
      />

      <WeatherWidget
        season={snapshot.season}
        timeOfDay={snapshot.timeOfDay}
        dayCycleProgress={snapshot.dayCycleProgress}
        isRaining={snapshot.isRaining}
        isHidden={hideUi}
        onCycleTimeOfDay={cycleTimeOfDay}
        onToggleRain={toggleRain}
      />

      <TouchControls
        season={snapshot.season}
        timeOfDay={snapshot.timeOfDay}
        playerAction={snapshot.playerAction}
        nearbySpot={snapshot.nearbySpot}
        fishingBite={snapshot.fishingBite}
        gazeboViewMode={snapshot.gazeboViewMode}
        isHidden={hideUi}
        onMoveChange={setTouchDirection}
        onInteract={() => interactWithSpot()}
        onSipTea={sipTea}
        onToggleGazeboView={toggleGazeboView}
        onCycleKiteStyle={cycleKiteStyle}
        onOpenFishLog={openFishLog}
        onPhoneDial={handleDialPhone}
        onPhoneBook={handleOpenBook}
        onPaintNext={() => paintNextStroke()}
        onRoastMarshmallow={roastMarshmallow}
      />

      {snapshot.playerAction === 'painting' && (
        <SpringPaintingView
          timeOfDay={snapshot.timeOfDay}
          paintingStage={snapshot.paintingStage}
          paintingTint={snapshot.paintingTint}
          onPaintNext={paintNextStroke}
          onReset={resetPainting}
        />
      )}

      {snapshot.playerAction === 'bonfire' && (
        <WinterBonfireView
          timeOfDay={snapshot.timeOfDay}
          marshmallowStage={snapshot.marshmallowStage}
          onRoast={roastMarshmallow}
        />
      )}

      {snapshot.playerAction === 'phone_booth' && (
        <PhoneBoothView
          timeOfDay={snapshot.timeOfDay}
          phoneMessageIndex={phoneMessageIndex}
          bookQuoteIndex={bookQuoteIndex}
          onDial={handleDialPhone}
          onRotaryTick={playRotaryTicks}
          onRing={playPhoneRing}
          onOpenBook={handleOpenBook}
          onPrevBook={handlePrevBook}
          onCloseBook={handleCloseBook}
        />
      )}

      <SeasonActivityModal
        mode={
          snapshot.activeModal === 'ice_cream' ||
          snapshot.activeModal === 'bakery' ||
          snapshot.activeModal === 'flower_card' ||
          snapshot.activeModal === 'cocoa'
            ? snapshot.activeModal
            : null
        }
        pendingFlower={snapshot.pendingFlower}
        initialIceCream={snapshot.heldIceCream}
        initialPastry={snapshot.heldPastry}
        initialCocoa={snapshot.heldCocoa}
        onConfirmIceCream={confirmIceCream}
        onConfirmPastry={confirmPastry}
        onConfirmCocoa={confirmCocoa}
        onDrawAnotherFlower={drawAnotherFlower}
        onConfirmFlower={confirmFlower}
        onClose={closeModal}
      />

      <FishLogModal
        isOpen={snapshot.activeModal === 'fish_log'}
        caughtTypes={snapshot.caughtTypes}
        onClose={closeModal}
      />

      <MemoryScrapbook
        isOpen={snapshot.activeModal === 'scrapbook'}
        unlockedMemories={snapshot.unlockedMemories}
        onClose={closeModal}
      />
    </>
  );
}

export default App;
