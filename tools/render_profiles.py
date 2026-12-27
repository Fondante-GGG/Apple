"""Студийные 3D-рендеры профилей из сечений seed.json (Blender, Cycles).

flatpak run org.blender.Blender -b --factory-startup --python-exit-code 1 -P "$PWD/tools/render_profiles.py" -- ПАПКА [--scale 50] [--samples 128] ЗАДАНИЕ...
Задания: products | decors | decor-slug | hero | hero-tall | slug товара
"""
import json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
SEED = json.loads((ROOT / 'backend/catalog/data/seed.json').read_text('utf-8'))
PRODUCTS = {p['slug']: p for p in SEED['products']}
argv = sys.argv[sys.argv.index('--') + 1:]
out = Path(argv.pop(0)).resolve()
def flag(name, default):
    if name in argv:
        i = argv.index(name); v = int(argv[i + 1]); del argv[i:i + 2]; return v
    return default
SCALE, SAMPLES = flag('--scale', 100), flag('--samples', 128)
K = .01  # 1 мм сечения = 0.01 единицы

def lin(hex_):
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)

def material(name, color, rough, metal=0, coat=0, wood=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .12
    if wood:
        tc, mp, no, ramp = (n.new('ShaderNode' + t) for t in ('TexCoord', 'Mapping', 'TexNoise', 'ValToRGB'))
        mp.inputs['Scale'].default_value = (14, .5, 14)
        no.inputs['Detail'].default_value = 8; no.inputs['Distortion'].default_value = .6
        ramp.color_ramp.elements[0].position = .38; ramp.color_ramp.elements[0].color = wood
        ramp.color_ramp.elements[1].position = .62; ramp.color_ramp.elements[1].color = color
        l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs[0])
        l.new(no.outputs[0], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color'])
    return m

def fillet(pts, r):
    """Скругляет углы контура: у настоящего ПВХ нет острых рёбер."""
    pts = [p for i, p in enumerate(pts) if math.dist(p, pts[i - 1]) > 1e-6]
    res = []
    for i, p in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % len(pts)]
        la, lb = math.dist(p, a), math.dist(p, b)
        ua, ub = [(a[k] - p[k]) / la for k in (0, 1)], [(b[k] - p[k]) / lb for k in (0, 1)]
        d = min(r, la * .45, lb * .45)
        s, e = [p[k] + ua[k] * d for k in (0, 1)], [p[k] + ub[k] * d for k in (0, 1)]
        for j in range(6):
            t = j / 5
            res.append([(1 - t) ** 2 * s[k] + 2 * t * (1 - t) * p[k] + t * t * e[k] for k in (0, 1)])
    return res

def extrude(name, contours, length, y0, mat, r):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    c.extrude = length / 2; c.bevel_depth = .003; c.bevel_resolution = 2; c.offset = -.003
    for pts in contours:
        q = fillet(pts, r)
        s = c.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = True
        for sp, (x, y) in zip(s.points, q): sp.co = (x * K, -y * K, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, y0 + length / 2, 0)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    mesh.transform(o.matrix_world)
    m = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(m)
    bpy.data.objects.remove(o)
    mesh.materials.clear(); mesh.materials.append(mat)
    for f in mesh.polygons: f.use_smooth = True
    mesh.set_sharp_from_angle(angle=math.radians(35))
    return m

def seg_dist(p, a, b):
    ab = [b[0] - a[0], b[1] - a[1]]; L = ab[0] ** 2 + ab[1] ** 2 or 1
    t = max(0, min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L))
    return math.dist(p, (a[0] + ab[0] * t, a[1] + ab[1] * t))

def build(product, length, decor=None, logo=True, logo_at=None, logo_k=.34):
    s = product['shape']; outer = s['outer']
    metal = s.get('metal')
    body = material('steel', lin('#b9c0c2'), .28, metal=1) if metal else material('pvc', lin('#eceeed'), .3, coat=.35)
    objs = [extrude('body', [outer, *s.get('holes', [])], length, 0, body, 1.6)]
    rubber = material('rubber', lin('#17191a'), .55)
    for i, seal in enumerate(s.get('seals', [])): objs.append(extrude(f'seal{i}', [seal], length, 0, rubber, .8))
    dark = False
    if decor:
        wood = decor.get('wood')
        film = material('film', lin(decor['color']), .42, coat=.15, wood=lin(wood) if wood else None)
        dark = bool(wood) or sum(lin(decor['color'])[:3]) < .9
        me = objs[0].data; me.materials.append(film)
        for f in me.polygons:
            if abs(f.normal.y) < .6:
                p = (f.center.x / K, -f.center.z / K)
                if min(seg_dist(p, outer[i - 1], outer[i]) for i in range(len(outer))) < .7: f.material_index = 1
    if logo and not metal:
        best = None
        area = sum(outer[i - 1][0] * outer[i][1] - outer[i][0] * outer[i - 1][1] for i in range(len(outer)))
        for i in range(len(outer)):
            a, b = outer[i - 1], outer[i]; L = math.dist(a, b)
            nx, ny = (b[1] - a[1]) / L, -(b[0] - a[0]) / L
            if area < 0: nx, ny = -nx, -ny
            n = Vector((nx, 0, -ny)); face = n.dot(Vector((.72, 0, .6)))
            if n.x > .9 and L > 10 and (not best or L * face > best[0]): best = (L * face, a, b, L, n)
        if best:
            _, a, b, L, n = best
            h = min(L * K * logo_k, length * .4 * 385 / 1500); w = h * 1500 / 385
            mid = Vector(((a[0] + b[0]) / 2 * K, length * .5 if logo_at is None else logo_at, -(a[1] + b[1]) / 2 * K)) + n * .0015
            up = Vector((0, 1, 0)).cross(n) * -1
            if up.z < 0: up = -up
            right = up.cross(n)
            vs = [mid + right * x * w / 2 + up * y * h / 2 for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            me = bpy.data.meshes.new('logo'); me.from_pydata(vs, [], [(0, 1, 2, 3)])
            uv = me.uv_layers.new()
            for lp, c in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): lp.uv = c
            m = bpy.data.materials.new('logo'); m.use_nodes = True
            t = m.node_tree; img = t.nodes.new('ShaderNodeTexImage'); bs = t.nodes['Principled BSDF']
            img.image = bpy.data.images.load(str(ROOT / 'frontend/public' / ('logo-white.png' if dark else 'logo.png')))
            bs.inputs['Roughness'].default_value = .4
            t.links.new(img.outputs[0], bs.inputs['Base Color']); t.links.new(img.outputs[1], bs.inputs['Alpha'])
            me.materials.append(m)
            o = bpy.data.objects.new('logo', me); bpy.context.collection.objects.link(o); objs.append(o)
    low = min(v.co.z for o in objs for v in o.data.vertices)
    for o in objs: o.location.z -= low
    bpy.context.view_layer.update()
    return objs

def light(loc, target, size, power, color=(1, 1, 1), size_y=None):
    d = bpy.data.lights.new('area', 'AREA'); d.shape = 'RECTANGLE'; d.size = size; d.size_y = size_y or size
    d.energy = power; d.color = color
    o = bpy.data.objects.new('area', d); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def scene(w, h, transparent, world, strength, exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = SAMPLES; s.cycles.use_denoising = True; s.cycles.max_bounces = 8
    s.render.threads_mode = 'FIXED'; s.render.threads = 6
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, SCALE
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.view_settings.view_transform = 'Standard' if transparent else 'AgX'; s.view_settings.exposure = exposure
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = world; bg.inputs[1].default_value = strength
    return s

def camera(s, direction, lens, objs, margin=1.0, shift=(0, 0)):
    c = bpy.data.cameras.new('cam'); c.lens = lens
    o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o); s.camera = o
    o.rotation_euler = (-Vector(direction)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.view_layer.update()
    co = [x for ob in objs for v in ob.data.vertices for x in (ob.matrix_world @ v.co)]
    loc, _ = o.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), co)
    xs, ys, zs = co[::3], co[1::3], co[2::3]
    mid = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (min(zs) + max(zs)) / 2))
    o.location = mid + (loc - mid) * margin
    c.shift_x, c.shift_y = shift
    return o

def render(s, name):
    s.render.filepath = str(out / f'{name}.png'); bpy.ops.render.render(write_still=True); print('ГОТОВО', name, flush=True)

def floor(mat=None, catcher=False, size=60):
    bpy.ops.mesh.primitive_plane_add(size=size); f = bpy.context.object
    if mat: f.data.materials.append(mat)
    f.is_shadow_catcher = catcher
    return f

VIEW = (.80, -1, .62)
def product(slug, decor=None, name=None):
    p = PRODUCTS[slug]
    xs, ys = zip(*p['shape']['outer']); big = max(max(xs) - min(xs), max(ys) - min(ys)) * K
    s = scene(900, 900, True, (.86, .93, .93, 1), .55)
    objs = build(p, big * 1.75, decor)
    u = big
    light((-2.2 * u, -2.6 * u, 3.2 * u), (0, .4 * u, .3 * u), 2.4 * u, 62 * u * u)
    light((3.6 * u, .2 * u, 1.8 * u), (0, .6 * u, .4 * u), 1.6 * u, 24 * u * u, (.93, .98, 1), 3 * u)
    light((.5 * u, 3.5 * u, 3.4 * u), (0, .8 * u, .3 * u), 2 * u, 40 * u * u)
    floor(catcher=True)
    camera(s, VIEW, 85, objs, 1.12)
    render(s, name or slug)

def hero(w, h, name, margin, shift):
    s = scene(w, h, False, lin('#0a4a49'), .25, .45)
    objs = build(PRODUCTS['stvorka-70'], 5.2, logo_at=.68, logo_k=.23)
    floor(material('studio', lin('#07403f'), .38))
    light((-2.2, -2.4, 2.6), (.2, .3, .4), 1.6, 150)
    light((3.2, 1.2, 1.5), (.4, 1.4, .4), .9, 130, (.9, .98, 1), 4)
    light((-.5, 5.5, 2.6), (.4, 2, .4), 2.4, 110, (1, .95, .88))
    front = build(PRODUCTS['stvorka-70'], 1.0, logo=False)
    camera(s, (.86, -1, .5), 70, front, margin, shift)
    for o in front: bpy.data.objects.remove(o)
    render(s, name)

for job in argv:
    if job == 'products': [product(k) for k in PRODUCTS]
    elif job == 'decors': [product('rama-70', d, 'decor-' + d['slug']) for d in SEED['decors']]
    elif job.startswith('decor-'): product('rama-70', next(d for d in SEED['decors'] if 'decor-' + d['slug'] == job), job)
    elif job == 'hero': hero(2000, 1125, 'hero', 1.6, (-.2, .03))
    elif job == 'hero-tall': hero(1000, 1100, 'hero-tall', 1.25, (0, .02))
    else: product(job)
