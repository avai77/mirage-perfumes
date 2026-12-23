"""
Renders the illustrative bottle pictures and the hero scene with Blender.
-------------------------------------------------------------------------
You do NOT need this to run or edit the site. It is only here so the pictures
can be re-made (for example: a new perfume without a photo yet).

  pip install bpy==5.2.6 pillow        # Python 3.13
  python tools/render_bottles.py OUT_DIR              # everything
  python tools/render_bottles.py OUT_DIR lattafa-asad # one picture

The bottles are generic shapes on purpose: they illustrate the mood of a
perfume and do not copy the real brand's bottle. Use real photos when ready.
"""
import math
import os
import sys

import bpy
from PIL import Image


def rgb(hex_, k=1.0):
    """'#aabbcc' -> linear RGBA for Blender."""
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) * k for c in v) + (1.0,)


# ---------------------------------------------------------------- geometry

def rounded(points, r, steps=8):
    """Rounds the corners of a (width, z) profile with small arcs."""
    out = [points[0]]
    for i in range(1, len(points) - 1):
        p0, p, p1 = points[i - 1], points[i], points[i + 1]
        a = (p0[0] - p[0], p0[1] - p[1])
        b = (p1[0] - p[0], p1[1] - p[1])
        la, lb = math.hypot(*a), math.hypot(*b)
        k = min(r, la * 0.45, lb * 0.45)
        s = (p[0] + a[0] / la * k, p[1] + a[1] / la * k)
        e = (p[0] + b[0] / lb * k, p[1] + b[1] / lb * k)
        for t in (j / steps for j in range(steps + 1)):
            out.append(((1 - t) ** 2 * s[0] + 2 * t * (1 - t) * p[0] + t * t * e[0],
                        (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * p[1] + t * t * e[1]))
    out.append(points[-1])
    return out


def loft(name, profile, depth, n, mat, seg=160, facets=0):
    """Sweeps a profile around a superellipse. n=2 is round, n=8 is a rounded box."""
    verts, faces = [], []
    seg = facets or seg
    for w, z in profile:
        for i in range(seg):
            a = 2 * math.pi * (i + (0.5 if facets else 0)) / seg
            c, s = math.cos(a), math.sin(a)
            e = 2 / n
            verts.append((w * math.copysign(abs(c) ** e, c), w * depth * math.copysign(abs(s) ** e, s), z))
    for r in range(len(profile) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            faces.append((r * seg + i, r * seg + j, (r + 1) * seg + j, (r + 1) * seg + i))
    faces.append(tuple(reversed(range(seg))))
    faces.append(tuple(range((len(profile) - 1) * seg, len(profile) * seg)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(20 if facets else 38))
    ob.select_set(False)
    return ob


# --------------------------------------------------------------- materials

def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(build(nt).outputs[0], out.inputs['Surface'])
    return m


def glass(color, ior, rough=0.0):
    def b(nt):
        n = nt.nodes.new('ShaderNodeBsdfGlass')
        n.inputs['Color'].default_value = color
        n.inputs['IOR'].default_value = ior
        n.inputs['Roughness'].default_value = rough
        return n
    return material('glass', b)


def principled(color, metallic=0.0, rough=0.3, coat=0.0):
    def b(nt):
        n = nt.nodes.new('ShaderNodeBsdfPrincipled')
        n.inputs['Base Color'].default_value = color
        n.inputs['Metallic'].default_value = metallic
        n.inputs['Roughness'].default_value = rough
        n.inputs['Coat Weight'].default_value = coat
        return n
    return material('pbr', b)


def emission(color, strength):
    def b(nt):
        n = nt.nodes.new('ShaderNodeEmission')
        n.inputs['Color'].default_value = color
        n.inputs['Strength'].default_value = strength
        return n
    return material('emit', b)


# ----------------------------------------------------------------- bottles

GOLD = lambda: principled(rgb('#e6bd74'), 1, 0.27)
BLACK = lambda: principled(rgb('#0d0c0b'), 0, 0.12, 1)
SILVER = lambda: principled(rgb('#cfd2d6'), 1, 0.16)
WOOD = lambda: principled(rgb('#4a2714'), 0, 0.42, 0.25)
IVORY = lambda: principled(rgb('#efe3d0'), 0, 0.25, 0.6)

# profile: (half-width, height) from bottom to top; depth: thickness ratio; n: roundness of the plan
SHAPES = {
    'logo':   dict(p=[(.0, 0), (.33, 0), (.47, .95), (.40, 1.04), (.0, 1.04)], depth=.55, n=5, r=.07, neck=.13),
    'column': dict(p=[(.0, 0), (.33, 0), (.33, 1.18), (.0, 1.18)], depth=1, n=2, r=.06, neck=.15),
    'block':  dict(p=[(.0, 0), (.41, 0), (.41, 1.12), (.0, 1.12)], depth=.52, n=9, r=.045, neck=.13),
    'squat':  dict(p=[(.0, 0), (.55, 0), (.55, .80), (.0, .80)], depth=.5, n=6, r=.12, neck=.14),
    'dome':   dict(p=[(.0, 0), (.42, 0), (.46, .35), (.44, .72), (.30, .98), (.16, 1.06), (.0, 1.06)], depth=.95, n=2, r=.16, neck=.12),
    'facet':  dict(p=[(.0, 0), (.36, 0), (.42, .12), (.42, .88), (.27, 1.06), (.0, 1.06)], depth=.95, n=2, r=.012, neck=.13, facets=8),
    'waist':  dict(p=[(.0, 0), (.38, 0), (.40, .18), (.29, .60), (.38, .98), (.30, 1.10), (.0, 1.10)], depth=.72, n=2.6, r=.18, neck=.12),
    'orb':    dict(p=[(.0, 0), (.22, 0), (.46, .20), (.55, .50), (.46, .80), (.22, 1.0), (.0, 1.0)], depth=.5, n=2.2, r=.17, neck=.12),
}

CAPS = {
    'flare': dict(p=[(0, 0), (.15, 0), (.23, .27), (0, .27)], n=5, d=.75, r=.03),
    'cyl':   dict(p=[(0, 0), (.19, 0), (.19, .36), (0, .36)], n=2, d=1, r=.025),
    'box':   dict(p=[(0, 0), (.20, 0), (.20, .32), (0, .32)], n=9, d=.8, r=.025),
    'ball':  dict(p=[(0, 0), (.10, 0), (.20, .10), (.22, .20), (.18, .32), (.09, .39), (0, .40)], n=2, d=1, r=.08),
    'tall':  dict(p=[(0, 0), (.14, 0), (.14, .52), (0, .52)], n=2, d=1, r=.02),
    'slab':  dict(p=[(0, 0), (.30, 0), (.30, .17), (0, .17)], n=7, d=.62, r=.03),
}


def inset(profile, t, z0, z1):
    """The hollow inside of the bottle: the same outline, `t` thinner, cut between z0 and z1."""
    def width(z):
        for (w0, a), (w1, b) in zip(profile, profile[1:]):
            if a <= z <= b and b > a:
                return w0 + (w1 - w0) * (z - a) / (b - a)
        return profile[len(profile) // 2][0]
    pts = [(0.0001, z0)]
    steps = 40
    for i in range(steps + 1):
        z = z0 + (z1 - z0) * i / steps
        pts.append((max(width(z) - t, .02), z))
    pts.append((0.0001, z1))
    return rounded(pts, .03, 4)


def bottle(shape, liquid, cap, cap_mat, glass_tint='#ffffff', fill=.8, rot=0, x=0, y=0, z=0):
    s = SHAPES[shape]
    prof = rounded([(max(w, .0001), z) for w, z in s['p']], s['r'])
    top = s['p'][-1][1]
    facets = s.get('facets', 0)
    objs = [loft('body', prof, s['depth'], s['n'], glass(rgb(glass_tint), 1.46), facets=facets)]
    # Liquid and the air above it sit inside solid glass, so their IOR is relative to glass.
    z0, zt = .10, top - .07
    zf = z0 + (zt - z0) * fill
    objs.append(loft('liquid', inset(prof, .055, z0, zf), s['depth'] * .93, s['n'], glass(rgb(liquid), .93), facets=facets))
    objs.append(loft('air', inset(prof, .055, zf + .004, zt), s['depth'] * .93, s['n'], glass((1, 1, 1, 1), .70), facets=facets))
    # Dip tube, collar, cap
    objs.append(loft('tube', [(.012, z0 + .02), (.012, zt)], 1, 2, glass((1, 1, 1, 1), 1.06), seg=24))
    nk = s['neck']
    objs.append(loft('collar', rounded([(.0001, top - .005), (nk + .02, top - .005), (nk + .02, top + .06), (.0001, top + .06)], .01), 1, 2, GOLD()))
    c = CAPS[cap]
    objs.append(loft('cap', rounded([(max(w, .0001), z + top + .06) for w, z in c['p']], c['r']), c['d'], c['n'], cap_mat()))
    e = bpy.data.objects.new('bottle', None)
    bpy.context.collection.objects.link(e)
    for o in objs:
        o.parent = e
    e.rotation_euler[2] = math.radians(rot)
    e.location = (x, y, z + 0.002)


# ------------------------------------------------------------------- scene

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.device = 'CPU'
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.03
    cy.use_denoising = True
    cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 18
    cy.transmission_bounces = 16
    cy.glossy_bounces = 6
    cy.caustics_reflective = False
    cy.sample_clamp_indirect = 6
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    return sc


def sky(sc, horizon, mid, zenith, strength=1.0):
    """Vertical gradient sky. Also what the water and the glass reflect."""
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    bg = nt.nodes.new('ShaderNodeBackground')
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs[0])
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.0, rgb(horizon)
    el[1].position, el[1].color = 0.42, rgb(zenith)
    m = el.new(0.13)
    m.color = rgb(mid)
    bg.inputs['Strength'].default_value = strength


def water(tint, ripple=.05, scale=5):
    """Mirror-like shallow water with soft ripples."""
    def b(nt):
        n = nt.nodes.new('ShaderNodeBsdfPrincipled')
        n.inputs['Base Color'].default_value = rgb(tint)
        n.inputs['Metallic'].default_value = 1
        n.inputs['Roughness'].default_value = .035
        tc = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (scale * .35, scale, 1)
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Detail'].default_value = 2
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = ripple
        nt.links.new(tc.outputs['Object'], mp.inputs[0])
        nt.links.new(mp.outputs[0], nz.inputs['Vector'])
        nt.links.new(nz.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], n.inputs['Normal'])
        return n
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    bpy.context.object.data.materials.append(material('water', b))


def sun_disc(x, z, r, color, strength, y=30):
    """A big soft sun that melts into the haze towards the horizon."""
    def b(nt):
        tc = nt.nodes.new('ShaderNodeTexCoord')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.interpolation = 'EASE'
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = .30, (0, 0, 0, 1)
        ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = .98, (1, 1, 1, 1)
        em = nt.nodes.new('ShaderNodeEmission')
        em.inputs['Color'].default_value = rgb(color)
        em.inputs['Strength'].default_value = strength
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        mix = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0])
        nt.links.new(sep.outputs['Y'], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], mix.inputs[0])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        return mix
    bpy.ops.mesh.primitive_circle_add(vertices=256, radius=r, fill_type='NGON', location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(material('sun', b))


def softbox(loc, target, size, power, color='#fff4e2', cam=False):
    l = bpy.data.lights.new('l', 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = size
    l.energy = power
    l.color = rgb(color)[:3]
    o = bpy.data.objects.new('l', l)
    bpy.context.collection.objects.link(o)
    o.location = loc
    from mathutils import Vector
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = cam


def camera(sc, loc, target, lens, w, h):
    from mathutils import Vector
    c = bpy.data.cameras.new('c')
    c.lens = lens
    o = bpy.data.objects.new('c', c)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y = w, h
    return o


def save(sc, path, samples, quality=86):
    sc.cycles.samples = samples
    sc.render.filepath = path + '.png'
    sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(write_still=True)
    Image.open(path + '.png').convert('RGB').save(path + '.webp', quality=quality, method=6)


# --------------------------------------------------------------- pictures
# sky = (horizon, middle, top). Colours come from the notes of each perfume.
PRODUCTS = {
    # Used for any perfume that has neither a photo nor its own picture
    'default':                   dict(shape='logo', cap='flare', mat=GOLD, liquid='#f3d3a0', sky=('#f6e3c4', '#cfa884', '#7c5442'), sun='#fff3da'),
    'dior-sauvage-edp':          dict(shape='column', cap='cyl', mat=BLACK, liquid='#6f9fd0', sky=('#e9b98c', '#5b7fa6', '#1b2f52'), sun='#ffe2b8'),
    'chanel-allure-homme-sport': dict(shape='block', cap='box', mat=SILVER, liquid='#dcecf1', sky=('#f3e4d0', '#a9c3cc', '#5d8494'), sun='#fff5e4'),
    'versace-eros-edt':          dict(shape='squat', cap='slab', mat=GOLD, liquid='#6fcfc6', sky=('#f0d9a4', '#4fa79e', '#0f4a50'), sun='#fff0c4'),
    'creed-aventus':             dict(shape='block', cap='box', mat=BLACK, liquid='#f0dc92', sky=('#ecd9a0', '#8d8a72', '#2c2f2e'), sun='#fff0b8'),
    'tom-ford-tobacco-vanille':  dict(shape='column', cap='tall', mat=WOOD, liquid='#d08a45', sky=('#efb469', '#a4522a', '#3a1710'), sun='#ffdf9c'),
    'lattafa-asad':              dict(shape='facet', cap='flare', mat=BLACK, liquid='#b0602c', sky=('#d98a45', '#6b3423', '#17100e'), sun='#ffc677'),
    'lattafa-khamrah':           dict(shape='squat', cap='ball', mat=GOLD, liquid='#e07a48', sky=('#f0a35c', '#a83c2a', '#3f1019'), sun='#ffd79a'),
    'lattafa-yara':              dict(shape='orb', cap='ball', mat=IVORY, liquid='#fbbccb', sky=('#ffe0c4', '#eda0ad', '#b0607f'), sun='#fff1dc'),
    'chanel-coco-mademoiselle':  dict(shape='block', cap='slab', mat=GOLD, liquid='#f9d5b8', sky=('#fbe0bd', '#e0a288', '#93504f'), sun='#fff3da'),
    'pdm-delina':                dict(shape='dome', cap='flare', mat=GOLD, liquid='#f8aabb', sky=('#ffd3c0', '#d9718a', '#6d2546'), sun='#ffe9d6'),
    'versace-dylan-blue-femme':  dict(shape='waist', cap='ball', mat=GOLD, liquid='#7c9fe6', sky=('#f6c9b0', '#7c86c4', '#28367e'), sun='#ffe6d0'),
    'creed-silver-mountain-water': dict(shape='dome', cap='cyl', mat=SILVER, liquid='#d8efe9', sky=('#eef0e2', '#a5c4c0', '#4c7480'), sun='#ffffff'),
}


def light_rig(tgt=(0, 0, .6), x=0):
    softbox((x - 2.6, -1.2, 1.5), tgt, (.5, 2.6), 60)
    softbox((x + 2.6, .4, 1.4), tgt, (.35, 2.4), 75, '#ffe6c4')
    softbox((x + .5, -3.4, 3.2), tgt, (1.6, 1.0), 38)
    softbox((x, -9, 5.8), tgt, (5, 2.4), 260)  # catches the sloped gold caps


# Each scent family gets its own stage, so the catalog doesn't repeat one picture.
#   sun = (left/right, height, radius) or None; cam = (height, distance); at = point the camera looks at
#   ripple = how restless the water is; plinth = what the bottle stands on
STAGES = {
    'fresh':  dict(sun=(4.0, 2.0, 1.15), cam=(2.3, 7.4), at=.62, ripple=.16, plinth=None),
    'floral': dict(sun=(0, 2.35, 3.65), cam=(1.02, 7.2), at=.50, ripple=.03, plinth=None),
    'spice':  dict(sun=(-3.6, .9, 2.9), cam=(.95, 7.9), at=.80, ripple=.05, plinth='block'),
    'sweet':  dict(sun=(0, 5.2, 6.4), cam=(1.5, 8.2), at=.78, ripple=.03, plinth='disc'),
    'wood':   dict(sun=(3.4, 3.6, 2.2), cam=(1.1, 7.6), at=.86, ripple=.05, plinth='steps'),
}
STAGE_OF = {
    'default': 'floral', 'pdm-delina': 'floral', 'lattafa-yara': 'floral', 'chanel-coco-mademoiselle': 'wood',
    'dior-sauvage-edp': 'fresh', 'chanel-allure-homme-sport': 'fresh', 'creed-silver-mountain-water': 'fresh',
    'lattafa-asad': 'spice', 'lattafa-khamrah': 'spice', 'tom-ford-tobacco-vanille': 'sweet', 'versace-eros-edt': 'sweet',
    'creed-aventus': 'wood', 'versace-dylan-blue-femme': 'floral',
}


def plinth(kind, color):
    """Stone the bottle stands on. Returns the height of its top."""
    stone = principled(rgb(color), 0, .38, .2)
    if kind == 'block':
        loft('stone', rounded([(.0001, -.2), (.95, -.2), (.95, .34), (.0001, .34)], .02), .7, 12, stone)
        return .34
    if kind == 'disc':
        loft('stone', rounded([(.0001, -.2), (.92, -.2), (.92, .22), (.0001, .22)], .025), 1, 2, stone)
        return .22
    if kind == 'steps':
        loft('stone', rounded([(.0001, -.2), (1.15, -.2), (1.15, .16), (.0001, .16)], .015), .75, 12, stone)
        loft('stone', rounded([(.0001, .16), (.74, .16), (.74, .36), (.0001, .36)], .015), .85, 12, stone)
        return .36
    return 0


def render_product(slug, out, w=800, h=1000, samples=112):
    c, st = PRODUCTS[slug], STAGES[STAGE_OF[slug]]
    sc = reset()
    sky(sc, *c['sky'])
    water('#d8d8d8', st['ripple'], 4)
    sx, sz, sr = st['sun']
    sun_disc(sx, sz, sr, c['sun'], 2.6)
    z = plinth(st['plinth'], c['sky'][1])
    bottle(c['shape'], c['liquid'], c['cap'], c['mat'], rot=c.get('rot', 14), z=z)
    light_rig((0, 0, .6 + z))
    height, dist = st['cam']
    camera(sc, (0, -dist, height), (0, 0, st['at']), 85, w, h)
    save(sc, os.path.join(out, slug), samples)


def render_hero(out, name, w, h, x, lens, target_z, dist, sz, sr, samples=128):
    """The logo's bottle standing in a mirage at dusk."""
    sc = reset()
    sky(sc, '#d9812f', '#5a2212', '#0b0b0a', .7)
    water('#e2d2c0', .05, 3)
    sun_disc(x * (dist + 30) / dist, sz, sr, '#ffbf62', 2.6)
    bottle('logo', '#f0ae52', 'flare', GOLD, rot=12, x=x)
    light_rig((x, 0, .6), x)
    camera(sc, (0, -dist, .92), (0, 0, target_z), lens, w, h)
    save(sc, os.path.join(out, name), samples, 84)


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    draft = os.environ.get('DRAFT')  # DRAFT=1 -> small and fast, to check composition
    k = .35 if draft else 1
    sm = 40 if draft else None
    for t in sys.argv[2:] or [*PRODUCTS, 'hero-wide', 'hero-tall']:
        if t == 'hero-wide':
            render_hero(out, t, int(2400 * k), int(1350 * k), 1.5, 62, .9, 10.5, 2.2, 4.0, sm or 128)
        elif t == 'hero-tall':
            render_hero(out, t, int(1080 * k), int(1620 * k), 0, 74, .86, 9, 4.0, 4.9, sm or 128)
        else:
            render_product(t, out, int(800 * k), int(1000 * k), sm or 112)
