export function readExif(file) {
  return new Promise((resolve) => {
    if (!window.EXIF) {
      resolve('');
      return;
    }
    window.EXIF.getData(file, function () {
      const make = window.EXIF.getTag(this, 'Make') || '';
      const model = window.EXIF.getTag(this, 'Model') || '';
      const fstop = window.EXIF.getTag(this, 'FNumber')
        ? `f/${window.EXIF.getTag(this, 'FNumber')}`
        : '';
      let exposure = window.EXIF.getTag(this, 'ExposureTime') || '';
      if (exposure && exposure < 1) {
        exposure = `1/${Math.round(1 / exposure)}s`;
      } else if (exposure) {
        exposure = `${exposure}s`;
      }
      const iso = window.EXIF.getTag(this, 'ISOSpeedRatings')
        ? `ISO ${window.EXIF.getTag(this, 'ISOSpeedRatings')}`
        : '';
      const focal = window.EXIF.getTag(this, 'FocalLength')
        ? `${parseInt(window.EXIF.getTag(this, 'FocalLength'))}mm`
        : '';

      const parts = [make, model, focal, fstop, exposure, iso].filter(
        (p) => p.trim() !== ''
      );
      resolve(parts.join('  |  ') || 'SHOT ON FRAME.OS // DIGITAL ARCHIVE');
    });
  });
}
