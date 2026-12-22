"""Tanıtım menüsünün ürün fotoğraflarını yerel ComfyUI ile üretir (D:\\AI\\gorsel_uret.py, FLUX.2 klein).

Kullanım (sıra kapısından):
  py D:\\AI\\sira.py kafe-menu-gorsel --toplam 22 --klasor D:\\AI\\ComfyUI\\output\\kafe-menu --desen *.png -- py scripts\\gorseller.py
Sonra:  py scripts\\gorseller.py --donustur   (PNG → public/menu/<slug>.webp)
Var olan görsel atlanır; yeniden üretmek için --sadece slug1 slug2.
"""
import argparse, glob, os, subprocess, sys, time

OUT = r"D:\AI\ComfyUI\output\kafe-menu"
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "..", "public", "menu")

STIL = ("Professional cafe menu food photography, shot from a 45 degree angle, on a dark walnut wooden table, "
        "soft warm window light from the left, shallow depth of field, cozy dark brown and caramel background bokeh, "
        "photorealistic, appetizing, high detail, square composition, the product centered and fully in frame. "
        "No text, no logos, no labels, no brand marks, no people, no hands.")

URUNLER = {
    "latte": "A latte in a wide white ceramic cup on a saucer with a rosetta latte art leaf in the foam.",
    "cappuccino": "A cappuccino in a white ceramic cup with thick foam dome and light cocoa dusting.",
    "flat-white": "A flat white in a small matte black ceramic cup with a fine tulip latte art, glossy microfoam.",
    "americano": "A black americano coffee in a white ceramic mug, light crema on top.",
    "espresso": "A double espresso in a small white demitasse cup on a saucer, rich hazelnut crema.",
    "mocha": "A mocha in a clear glass cup, layers of chocolate and coffee, topped with whipped cream and cocoa powder.",
    "turk-kahvesi": "Traditional Turkish coffee in a small white porcelain cup with a thin gold rim, the surface is dark brown coffee covered with fine dense dark brown foam, no milk, no latte art, served a glass of water and two cubes of Turkish delight on a small copper tray.",
    "sicak-cikolata": "A mug of thick hot chocolate topped with small white marshmallows, chocolate shavings around.",
    "salep": "A cup of creamy white salep drink dusted with cinnamon and crushed hazelnuts, cinnamon stick beside it.",
    "cay": "Turkish tea in a traditional clear tulip-shaped tea glass on a small red and white saucer, deep amber tea, sugar cubes beside.",
    "iced-latte": "An iced latte in a tall clear glass with ice cubes, coffee swirling into milk, condensation droplets on the glass.",
    "cold-brew": "Cold brew coffee in a clear tumbler glass with large clear ice cubes, dark amber coffee, condensation droplets.",
    "iced-americano": "An iced americano in a tall clear glass full of ice, dark coffee, condensation droplets.",
    "karamel-frappe": "A caramel frappe in a tall clear glass topped with whipped cream and drizzled caramel sauce, a paper straw.",
    "limonata": "Homemade lemonade in a clear glass jar glass with ice, lemon slices and fresh mint leaves, condensation droplets.",
    "cilekli-milkshake": "A strawberry milkshake in a tall glass, pink, topped with whipped cream and a fresh strawberry, a paper straw.",
    "san-sebastian": "A slice of basque burnt cheesecake with a deeply caramelized dark top and creamy center on a white plate, chocolate sauce in a small pitcher beside it.",
    "tiramisu": "A square portion of tiramisu on a small plate showing creamy mascarpone layers and coffee soaked ladyfingers, dusted with cocoa.",
    "brownie": "A warm chocolate brownie square on a plate with a scoop of vanilla ice cream melting on top.",
    "havuclu-kek": "A slice of carrot cake with cream cheese frosting and walnuts on top on a ceramic plate.",
    "sufle": "A chocolate souffle cake broken open with molten chocolate flowing out, on a white plate, powdered sugar on top.",
}
# Arka plan: sayfanın camın arkasında duran, bulanıklaştırılacak sahne
ARKA = ("Interior of a cozy specialty coffee shop at golden hour, espresso machine on a wooden counter, warm pendant lights, "
        "plants, exposed brick, soft bokeh, photorealistic, moody warm tones of caramel and dark brown. "
        "No text, no logos, no signs, no people.")


def uret(ad, prompt, gen, yuk, seed=7):
    if glob.glob(os.path.join(OUT, ad + "_*.png")):
        return "var"
    r = subprocess.run([sys.executable, r"D:\AI\gorsel_uret.py", prompt, "--gen", str(gen), "--yuk", str(yuk),
                        "--seed", str(seed), "--ad", "kafe-menu/" + ad], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        print(r.stdout[-500:], r.stderr[-1500:], flush=True)
        return "HATA"
    return "tamam"


def donustur():
    from PIL import Image
    os.makedirs(PUB, exist_ok=True)
    for ad in list(URUNLER) + ["arka-plan"]:
        dosyalar = sorted(glob.glob(os.path.join(OUT, ad + "_*.png")))
        if not dosyalar:
            print("eksik:", ad)
            continue
        im = Image.open(dosyalar[-1]).convert("RGB")
        en = 1080 if ad == "arka-plan" else 720
        im.thumbnail((en, en * 2))
        im.save(os.path.join(PUB, ad + ".webp"), "WEBP", quality=80, method=6)
        print("yazıldı:", ad)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--donustur", action="store_true")
    ap.add_argument("--sadece", nargs="*")
    a = ap.parse_args()
    if a.donustur:
        donustur()
        sys.exit()
    import urllib.request
    for _ in range(120):  # ComfyUI açılıyorsa en çok ~6 dk bekle
        try:
            urllib.request.urlopen("http://127.0.0.1:8188/system_stats", timeout=3)
            break
        except Exception:
            time.sleep(3)
    isler = [(k, STIL + " " + v, 1024, 1024) for k, v in URUNLER.items()]
    isler.append(("arka-plan", ARKA, 768, 1344))
    if a.sadece:
        isler = [i for i in isler if i[0] in a.sadece]
        for ad, *_ in isler:
            for f in glob.glob(os.path.join(OUT, ad + "_*.png")):
                os.remove(f)
    for i, (ad, prompt, gen, yuk) in enumerate(isler, 1):
        t0 = time.time()
        durum = uret(ad, prompt, gen, yuk)
        print(f"[{i}/{len(isler)}] {ad} {durum} ({time.time()-t0:.0f} sn)", flush=True)
