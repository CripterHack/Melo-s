"""Prepara el ZIP autónomo que se ofrece en la presentación de Melo’s."""

import argparse
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


RAIZ = Path(__file__).resolve().parents[1]
PROPUESTAS = RAIZ / "propuestas"
PRESENTACION = "https://cripterhack.github.io/Melo-s/"


class Pagina(HTMLParser):
    def __init__(self, archivo):
        super().__init__()
        self.archivo = archivo
        self.tarjetas = []
        self.cambios = []
        self.ids = set()
        self.modulos = set()
        self.consultas = set()
        self.texto = archivo.read_bytes().decode("utf-8")
        self.feed(self.texto)
        self.close()

    def handle_starttag(self, etiqueta, atributos):
        datos = dict(atributos)
        if "id" in datos:
            self.ids.add(datos["id"])
        self.modulos.update(nombre for nombre in datos if nombre.startswith("data-"))
        if etiqueta != "a":
            return
        if datos.get("data-consulta"):
            self.consultas.add(datos["data-consulta"])
        url = urlsplit(datos.get("href") or "")
        if url.scheme or url.netloc or not url.path:
            return
        destino = (self.archivo.parent / url.path).resolve()
        if "concepto" in datos.get("class", "").split():
            self.tarjetas.append((datos.get("id"), destino))
        if destino not in (RAIZ, RAIZ / "index.html"):
            return

        # Sólo cambia la etiqueta de apertura del enlace a la presentación.
        # El resto del HTML, incluidos los metadatos, se conserva byte a byte.
        href = urlsplit(PRESENTACION)._replace(query=url.query, fragment=url.fragment).geturl()
        partes = []
        for nombre, valor in atributos:
            if nombre == "href":
                valor = href
            partes.append(nombre if valor is None else f'{nombre}="{escape(valor, quote=True)}"')
        linea, columna = self.getpos()
        self.cambios.append((linea - 1, columna, len(self.get_starttag_text()), "<a " + " ".join(partes) + ">"))

    def contenido(self):
        if not self.cambios:
            return self.texto.encode("utf-8")
        # HTMLParser cuenta las líneas con LF, también en archivos CRLF.
        inicios = [0]
        inicios.extend(i + 1 for i, caracter in enumerate(self.texto) if caracter == "\n")
        texto = self.texto
        for linea, columna, longitud, enlace in reversed(self.cambios):
            inicio = inicios[linea] + columna
            texto = texto[:inicio] + enlace + texto[inicio + longitud:]
        return texto.encode("utf-8")


def empaquetar(salida):
    galeria = Pagina(PROPUESTAS / "comparar.html")
    if not galeria.tarjetas or galeria.tarjetas != Pagina(RAIZ / "index.html").tarjetas:
        raise ValueError("La presentación y el comparador deben enlazar las mismas propuestas en el mismo orden.")

    secciones = {"menu", "visita", "servicios", "contacto", "galeria", "comunidad", "stories", "juego"}
    modulos = {"data-menu", "data-visit", "data-contact", "data-feed-melos", "data-juego-melos", "data-copy-handle", "data-stories-editor"}
    for _, destino in galeria.tarjetas:
        propuesta = Pagina(destino if destino.is_file() else destino / "index.html")
        faltantes = (secciones - propuesta.ids) | (modulos - propuesta.modulos)
        faltantes |= {"catering", "personalizado"} - propuesta.consultas
        if faltantes:
            raise ValueError(f"{destino.relative_to(RAIZ)}: faltan {', '.join(sorted(faltantes))}")

    salida = salida.resolve()
    salida.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=salida.parent) as temporal:
        copia = Path(temporal) / "propuestas.zip"
        with ZipFile(copia, "w") as zip_publico:
            for archivo in sorted(PROPUESTAS.rglob("*")):
                if not archivo.is_file() or archivo in (salida, copia):
                    continue
                nombre = archivo.relative_to(PROPUESTAS).as_posix()
                entrada = ZipInfo(nombre, date_time=(1980, 1, 1, 0, 0, 0))
                entrada.create_system = 3
                entrada.external_attr = 0o100644 << 16
                contenido = Pagina(archivo).contenido() if archivo.suffix == ".html" else archivo.read_bytes()
                zip_publico.writestr(entrada, contenido, compress_type=ZIP_DEFLATED, compresslevel=9)
        copia.replace(salida)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--salida", "--output", type=Path, default=RAIZ / "archivos" / "Propuestas-web.zip")
    empaquetar(parser.parse_args().salida)
