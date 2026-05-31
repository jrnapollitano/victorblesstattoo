const sharp = require('sharp');

(async () => {
  const meta = await sharp('logo.png').metadata();
  const { width: W, height: H } = meta;

  // Solid-colour silhouette using the logo alpha as a mask (dest-in)
  const silhouette = async (rgb, out) => {
    await sharp({ create: { width: W, height: H, channels: 4, background: { ...rgb, alpha: 1 } } })
      .composite([{ input: 'logo.png', blend: 'dest-in' }])
      .png()
      .toFile(out);
    console.log('wrote', out);
  };

  await silhouette({ r: 255, g: 255, b: 255 }, 'logo-white.png');
  await silhouette({ r: 33,  g: 33,  b: 33  }, 'logo-black.png');
  await silhouette({ r: 197, g: 160, b: 89  }, 'logo-gold.png');

  console.log('variants done', W + 'x' + H);
})();
