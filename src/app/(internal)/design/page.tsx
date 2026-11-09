import { BoardHeader } from './_board/board-header';
import { IconsSection } from './_board/icons-section';
import { LogoSection } from './_board/logo-section';
import { MotionSection } from './_board/motion-section';
import { PaletteSection } from './_board/palette-section';
import { PriceSection } from './_board/price-section';
import { ShapesSection } from './_board/shapes-section';
import { TypographySection } from './_board/typography-section';
import { requireDesignGallery } from './gate';
import { loadFontBytes, loadMotionTokens, loadTokenSheet } from './tokens-source';

export default async function DesignPage() {
  await requireDesignGallery();
  const [sheet, motionTokens, fontBytes] = await Promise.all([
    loadTokenSheet(),
    loadMotionTokens(),
    loadFontBytes(),
  ]);
  return (
    <main id="konten-utama" className="board pegboard">
      <div className="board-shell">
        <div className="board-stack">
          <BoardHeader />
          <LogoSection sheet={sheet} />
          <PaletteSection sheet={sheet} />
          <TypographySection sheet={sheet} fontBytes={fontBytes} />
          <ShapesSection />
          <MotionSection tokens={motionTokens} />
          <IconsSection />
          <PriceSection />
        </div>
      </div>
    </main>
  );
}
