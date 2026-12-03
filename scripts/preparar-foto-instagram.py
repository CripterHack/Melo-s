"""Prepara una portada WebP del feed a partir de una imagen descargada."""
import argparse
from pathlib import Path
import re

from PIL import Image, ImageOps


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("imagen", type=Path, help="Foto, portada o fotograma ya seleccionado")
    parser.add_argument("codigo", help="Código de la publicación en Instagram")
    parser.add_argument("--lamina", action="store_true", help="Conservar el cartel completo")
    parser.add_argument("--foco", default=0.5, type=float, help="Centro vertical del recorte, de 0 a 1")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", args.codigo):
        parser.error("Indica el código de la publicación, por ejemplo Df8A3iStiYL.")
    if not 0 <= args.foco <= 1:
        parser.error("El punto de encuadre debe estar entre 0 y 1.")

    formato = (540, 675)
    with Image.open(args.imagen) as original:
        foto = ImageOps.exif_transpose(original).convert("RGB")
    if args.lamina:
        portada = Image.new("RGB", formato, foto.getpixel((0, 0)))
        pieza = ImageOps.contain(foto, formato, Image.Resampling.LANCZOS)
        portada.paste(pieza, ((portada.width - pieza.width) // 2, (portada.height - pieza.height) // 2))
    else:
        portada = ImageOps.fit(foto, formato, Image.Resampling.LANCZOS, centering=(0.5, args.foco))
    carpeta = Path(__file__).resolve().parents[1] / "propuestas" / "assets" / "instagram"
    portada.save(carpeta / (args.codigo + ".webp"), quality=80, method=6)
    miniatura = portada.resize((270, 338), Image.Resampling.LANCZOS)
    miniatura.save(carpeta / (args.codigo + "-270.webp"), quality=80, method=6)


if __name__ == "__main__":
    main()
