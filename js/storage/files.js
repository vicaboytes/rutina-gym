// Entrada y salida de archivos en el navegador.
export async function shareOrDownload(name, text) {
  const file = new File([text], name, { type: 'text/plain' });
  // En el celular se abre el menú de compartir, para guardarlo donde quieras.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'Archivo compartido';
    } catch (error) {
      if (error.name === 'AbortError') return null;
    }
  }
  const url = URL.createObjectURL(file);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'Archivo descargado';
}
