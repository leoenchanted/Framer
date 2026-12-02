// exif-js 2.3 uses implicit variables when decoding strings. Its original
// classic-script scope is isolated here from Vite's strict ES modules.
self.onmessage = ({ data }) => {
  try {
    importScripts(data.libraryUrl);
    const tags = self.EXIF.readFromBinaryFile(data.buffer) || {};
    self.postMessage({
      Make: tags.Make,
      Model: tags.Model,
      ISOSpeedRatings: tags.ISOSpeedRatings,
      FNumber: Number(tags.FNumber),
      FocalLength: Number(tags.FocalLength),
      ExposureTime: Number(tags.ExposureTime),
    });
  } catch {
    self.postMessage({});
  }
};
