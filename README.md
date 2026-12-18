# ModiNauta by JoApps (V1.0)

Aplicación web gratuita y liviana para imaginar modificaciones en cualquier espacio (comedor, habitación, terraza, cocina o baño) a partir de una foto del celular.

Parte del ecosistema **JoApps / Nauta** junto a [VeriNauta](https://verinauta.joapps.com.ar/), [ConverNauta](https://convernauta.joapps.com.ar/), [StemNauta](https://stemnauta.joapps.com.ar/) y [PDFNauta](https://pdfnauta.joapps.com.ar/).

## Cómo funciona

- **Frontend:** Vite + React 19 + TypeScript + Tailwind CSS v4 + `lucide-react`.
- **Backend:** Cloudflare Worker con Workers Static Assets (`@cloudflare/vite-plugin`) y binding `AI` (`env.AI`).
- **Modelo IA:** `@cf/black-forest-labs/flux-2-klein-4b` (edición nativa de imágenes en 4 pasos fijos).
  - La foto se redimensiona y comprime **en el navegador** antes de enviarse (512 px, 640 px o 768 px máx., múltiplos de 64).
  - El Worker procesa la imagen **en memoria** y nunca la guarda (sin R2, KV ni D1).
  - El límite gratuito de Cloudflare Workers AI es de **10.000 neuronas/día** (~100 a 300 ediciones livianas diarias según resolución).

## Requisitos

- Node.js 20+
- Cuenta gratuita de Cloudflare (para usar Workers AI y desplegar).

## Desarrollo local

1. Instalar dependencias:
   ```bash
   npm install
   ```
   > **Nota sobre Google Drive (`H:\`):** `npm install` puede fallar con errores `EBADF` al descomprimir miles de archivos de `node_modules` dentro de una unidad virtual sincronizada. Si te pasa, copiá o cloná la carpeta en un disco local NTFS (por ejemplo `C:\dev\ModiNauta`) para instalar, compilar y ejecutar `npm run deploy`.
2. Iniciar sesión en Cloudflare (necesario para ejecutar el binding remoto de Workers AI en desarrollo):
   ```bash
   npx wrangler login
   ```
3. Generar/actualizar tipos de Wrangler (si modificás `wrangler.jsonc`):
   ```bash
   npm run cf-typegen
   ```
4. Levantar el servidor local:
   ```bash
   npm run dev
   ```

## Compilar y desplegar

```bash
npm run build
npm run deploy
```

Para publicar en `modinauta.joapps.com.ar`, agregá el dominio personalizado desde el dashboard de Cloudflare Workers (`Workers & Pages -> modinauta -> Settings -> Domains & Routes`) o en `wrangler.jsonc` mediante `"routes"`.
