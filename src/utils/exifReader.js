import EXIF from 'exif-js';

export function readExif(file) {
  return new Promise((resolve) => {
    if (!EXIF) {
      resolve('');
      return;
    }
    EXIF.getData(file, function () {
      const make = EXIF.getTag(this, 'Make') || '';
      const model = EXIF.getTag(this, 'Model') || '';
      const fstop = EXIF.getTag(this, 'FNumber')
        ? `f/${EXIF.getTag(this, 'FNumber')}`
        : '';
      let exposure = EXIF.getTag(this, 'ExposureTime') || '';
      if (exposure && exposure < 1) {
        exposure = `1/${Math.round(1 / exposure)}s`;
      } else if (exposure) {
        exposure = `${exposure}s`;
      }
      const iso = EXIF.getTag(this, 'ISOSpeedRatings')
        ? `ISO ${EXIF.getTag(this, 'ISOSpeedRatings')}`
        : '';
      const focal = EXIF.getTag(this, 'FocalLength')
        ? `${parseInt(EXIF.getTag(this, 'FocalLength'))}mm`
        : '';

      const parts = [make, model, focal, fstop, exposure, iso].filter(
        (p) => p.trim() !== ''
      );
      resolve(parts.join('  |  ') || 'SHOT ON FRAME.OS // DIGITAL ARCHIVE');
    });
  });
}
