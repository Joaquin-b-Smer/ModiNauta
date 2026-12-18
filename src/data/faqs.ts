import type { Lang } from "../i18n/translations";

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQS: Record<Lang, FaqItem[]> = {
  es: [
    {
      q: "¿Es realmente gratis y sin registro?",
      a: "Sí. ModiNauta funciona sin crear cuenta, sin tarjeta y sin pedirte tu API key. Usa la cuota diaria gratuita de Cloudflare Workers AI (con el modelo liviano FLUX.2 Klein 4B). Si en algún momento del día se agota el cupo gratuito compartido, se renueva automáticamente al día siguiente.",
    },
    {
      q: "¿Guardan las fotos de mi casa?",
      a: "No. Antes de enviarla, tu navegador reduce y comprime la foto a un tamaño chico (~80–180 KB). El servidor la pasa directo al modelo de IA en memoria y te devuelve el resultado: no usamos base de datos ni almacenamiento de archivos, y el historial de versiones vive únicamente en la pestaña actual de tu navegador.",
    },
    {
      q: "¿Por qué la calidad es liviana y no en 4K?",
      a: "Porque está pensada como una referencia rápida y gratuita para mirar en el celular (y ahorrar datos móviles y neuronas de IA). Trabajar en 512–768 px permite que cada edición tarde apenas unos segundos y que muchas más personas puedan usarla gratis todos los días.",
    },
    {
      q: "¿En qué se diferencia de VeriNauta, ConverNauta, StemNauta y PDFNauta?",
      a: "Esas cuatro herramientas procesan todo 100% dentro de tu dispositivo. En cambio, editar fotos con IA generativa requiere modelos de varios gigabytes que no corren en un celular común, por eso ModiNauta realiza solo el paso de generación de forma remota y efímera.",
    },
    {
      q: "¿Algún consejo para obtener mejores resultados?",
      a: "Sacá la foto con buena luz natural, de frente al sector que querés modificar y evitando que salga movida. Además, describí con claridad el material, el color y dónde querés el cambio (por ejemplo: «una pérgola de madera clara cubriendo toda la terraza» o «pintar solo la pared del fondo de gris cemento»).",
    },
  ],
  en: [
    {
      q: "Is it really free with no sign-up?",
      a: "Yes. ModiNauta requires no account, credit card, or API key. It runs on Cloudflare Workers AI's daily free tier using the lightweight FLUX.2 Klein 4B model. If the shared daily quota runs out, it automatically resets the next day.",
    },
    {
      q: "Do you store photos of my home?",
      a: "No. Your browser first shrinks and compresses the photo (~80–180 KB). The Worker sends it ephemerally to the AI model in memory and returns the result immediately—no database, no file storage, and session history stays solely inside your current browser tab.",
    },
    {
      q: "Why lightweight resolution instead of 4K?",
      a: "ModiNauta is designed as a fast, free reference tool to view on your phone while saving mobile data and AI quota. Using 512–768 px keeps each edit down to a few seconds and lets far more people use it for free every day.",
    },
    {
      q: "How is it different from VeriNauta, ConverNauta, StemNauta, and PDFNauta?",
      a: "Those four tools run 100% locally in your browser. Generative AI photo editing models are several gigabytes and cannot run smoothly on a typical phone, so ModiNauta executes only the AI inference step remotely and ephemerally.",
    },
    {
      q: "Any tips for better results?",
      a: "Take your photo in good daylight, facing the area you want to update, and keep the camera steady. Mentioning specific materials, colors, and placement (e.g. 'light oak pergola covering the patio' or 'paint only the back wall matte sage green') helps the model tremendously.",
    },
  ],
};
