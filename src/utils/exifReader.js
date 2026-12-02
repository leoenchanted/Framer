import exifLibrary from 'exif-js/exif.js?url';
import workerUrl from './exifWorker.js?url&no-inline';

function parseExif(buffer) {
  return new Promise(resolve => {
    const worker = new Worker(workerUrl);
    function finish(tags) {
      clearTimeout(timeout);
      worker.terminate();
      resolve(tags);
    }
    const timeout = setTimeout(() => finish({}), 5000);
    worker.onmessage = event => finish(event.data);
    worker.onerror = () => finish({});
    worker.postMessage({ libraryUrl: new URL(exifLibrary, document.baseURI).href, buffer }, [
      buffer,
    ]);
  });
}

function formatShutter(seconds) {
  if (!(seconds > 0)) return '';
  const reciprocal = 1 / seconds;
  const denominator = Math.round(reciprocal);
  if (seconds < 1 && Math.abs(reciprocal - denominator) < reciprocal * 0.015) {
    return '1/' + denominator;
  }
  return String(Number(seconds.toPrecision(5)));
}

export const exifFields = [
  ['make', '品牌'],
  ['model', '机型'],
  ['iso', 'ISO'],
  ['shutter', '快门'],
  ['aperture', '光圈'],
  ['focal', '焦距'],
];

export async function readPhotoExif(file) {
  // JPEG metadata precedes the image data. Walk the headers to read only APP1,
  // even when earlier segments contain large ICC profiles or thumbnails.
  try {
    const word = async offset =>
      new DataView(await file.slice(offset, offset + 2).arrayBuffer()).getUint16(0);
    if ((await word(0)) !== 0xffd8) return {};
    let offset = 2;
    while (offset + 4 <= file.size) {
      const marker = await word(offset);
      if (marker === 0xffda || marker === 0xffd9 || marker >> 8 !== 255) break;
      const length = await word(offset + 2);
      if (length < 2 || offset + 2 + length > file.size) break;
      if (marker === 0xffe1) {
        const segment = await file.slice(offset, offset + 2 + length).arrayBuffer();
        if (new DataView(segment).getUint32(4) === 0x45786966) {
          const jpeg = new Uint8Array(segment.byteLength + 4);
          jpeg.set([255, 216]);
          jpeg.set(new Uint8Array(segment), 2);
          jpeg.set([255, 217], jpeg.length - 2);
          const tags = await parseExif(jpeg.buffer);
          const seconds = Number(tags.ExposureTime);
          return {
            make: String(tags.Make || '').trim(),
            model: String(tags.Model || '').trim(),
            iso: String(tags.ISOSpeedRatings || ''),
            shutter: formatShutter(seconds),
            aperture: tags.FNumber ? String(Number(tags.FNumber)) : '',
            focal: tags.FocalLength ? String(Number(tags.FocalLength)) : '',
          };
        }
      }
      offset += 2 + length;
    }
  } catch {
    /* Missing or invalid metadata still permits a photo-only print. */
  }
  return {};
}

export function exposureLabels({ iso, shutter, aperture, focal } = {}) {
  return [
    focal && (/mm$/i.test(focal) ? focal : focal + 'mm'),
    aperture && (/^f/i.test(aperture) ? aperture : 'f/' + aperture),
    shutter && (/s$/i.test(shutter) ? shutter : shutter + 's'),
    iso && (/^iso/i.test(iso) ? iso : 'ISO ' + iso),
  ].filter(Boolean);
}

export function formatExif(tags = {}) {
  return [tags.make, tags.model, ...exposureLabels(tags)].filter(Boolean).join('  |  ');
}

export async function readExif(file) {
  return formatExif(await readPhotoExif(file));
}
