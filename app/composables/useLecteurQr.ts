type Decodeur = (
  source: HTMLVideoElement | ImageBitmap,
) => Promise<string | null>;
type DetecteurNatif = {
  detect(
    source: HTMLVideoElement | ImageBitmap,
  ): Promise<{ rawValue: string }[]>;
};
type ConstructeurDetecteur = {
  new (options: { formats: string[] }): DetecteurNatif;
  getSupportedFormats?: () => Promise<string[]>;
};

const COTE_MAX = 1280;

async function decodeurNatif(): Promise<Decodeur | null> {
  const Detecteur = (window as { BarcodeDetector?: ConstructeurDetecteur })
    .BarcodeDetector;
  if (!Detecteur) return null;
  try {
    const formats = await Detecteur.getSupportedFormats?.();
    if (formats && !formats.includes("qr_code")) return null;
    const detecteur = new Detecteur({ formats: ["qr_code"] });
    return async (source) =>
      (await detecteur.detect(source))[0]?.rawValue ?? null;
  } catch {
    return null;
  }
}

async function decodeurJsQr(): Promise<Decodeur> {
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const contexte = canvas.getContext("2d", { willReadFrequently: true })!;
  return async (source) => {
    const largeur =
      source instanceof HTMLVideoElement ? source.videoWidth : source.width;
    const hauteur =
      source instanceof HTMLVideoElement ? source.videoHeight : source.height;
    if (!largeur || !hauteur) return null;
    const echelle = Math.min(1, COTE_MAX / Math.max(largeur, hauteur));
    canvas.width = Math.round(largeur * echelle);
    canvas.height = Math.round(hauteur * echelle);
    contexte.drawImage(source, 0, 0, canvas.width, canvas.height);
    const image = contexte.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(image.data, image.width, image.height)?.data ?? null;
  };
}

let decodeur: Promise<Decodeur> | undefined;

export function useLecteurQr() {
  const obtenirDecodeur = () =>
    (decodeur ??= decodeurNatif().then((natif) => natif ?? decodeurJsQr()));

  async function lireImage(fichier: Blob) {
    const image = await createImageBitmap(fichier);
    try {
      return await (
        await obtenirDecodeur()
      )(image);
    } finally {
      image.close();
    }
  }

  async function lireVideo(video: HTMLVideoElement) {
    return (await obtenirDecodeur())(video).catch(() => null);
  }

  return { lireImage, lireVideo };
}
