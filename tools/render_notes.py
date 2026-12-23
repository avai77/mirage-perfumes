"""
Renders the six "scent family" objects for the home page: citrus, flower,
fruit, spices, sweets, wood. Each is a cut-out on a transparent background,
so the site can colour the sky and move the sun behind it (see .family in global.css).
You do NOT need this to run or edit the site.

  python tools/render_notes.py OUT_DIR          # all six, writes public/notes/*.webp too
  python tools/render_notes.py OUT_DIR wood     # one of them
"""
import math
import os
import random
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_bottles import camera, loft, material, reset, rgb, rounded, sky, softbox  # noqa: E402

PUBLIC = Path(__file__).resolve().parent.parent / 'public' / 'notes'


# --------------------------------------------------------------- materials

def surface(color, rough=.4, coat=0.0, sss=0.0, sss_color=None, trans=0.0, ior=1.45, color2=None, noise=6, stretch=(1, 1, 1),
            bump=0.0, bump_scale=30, rings=None):
    """Principled material. `color2` mixes in through noise, `rings` draws tree rings, `bump` roughens the skin."""
    def b(nt):
        new, link = nt.nodes.new, nt.links.new
        n = new('ShaderNodeBsdfPrincipled')
        n.inputs['Base Color'].default_value = rgb(color)
        n.inputs['Roughness'].default_value = rough
        n.inputs['Coat Weight'].default_value = coat
        n.inputs['Coat Roughness'].default_value = .08
        n.inputs['Transmission Weight'].default_value = trans
        n.inputs['IOR'].default_value = ior
        n.inputs['Subsurface Weight'].default_value = sss
        n.inputs['Subsurface Scale'].default_value = .12
        if sss_color:
            n.inputs['Subsurface Radius'].default_value = rgb(sss_color)[:3]
        tc = new('ShaderNodeTexCoord')
        mp = new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = stretch
        link(tc.outputs['Object'], mp.inputs[0])
        if color2:
            if rings:
                t = new('ShaderNodeTexWave')
                t.wave_type, t.rings_direction = 'RINGS', 'Z'
                t.inputs['Scale'].default_value = rings
                t.inputs['Distortion'].default_value = 3.4
                t.inputs['Detail'].default_value = 3
                t.inputs['Detail Scale'].default_value = .8
            else:
                t = new('ShaderNodeTexNoise')
                t.inputs['Scale'].default_value = noise
                t.inputs['Detail'].default_value = 5
            link(mp.outputs[0], t.inputs['Vector'])
            r = new('ShaderNodeValToRGB')
            lo, hi = (.0, .9) if rings else (.36, .64)
            r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = lo, rgb(color)
            r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = hi, rgb(color2)
            link(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], r.inputs[0])
            link(r.outputs[0], n.inputs['Base Color'])
        if bump:
            nz = new('ShaderNodeTexNoise')
            nz.inputs['Scale'].default_value = bump_scale
            nz.inputs['Detail'].default_value = 4
            bp = new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .03
            link(mp.outputs[0], nz.inputs['Vector'])
            link(nz.outputs[0], bp.inputs['Height'])
            link(bp.outputs[0], n.inputs['Normal'])
        return n
    return material('surface', b)


# ---------------------------------------------------------------- geometry

def mesh(name, verts, faces, mat, smooth=True, thick=0.0, sub=0, bevel=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if thick:
        ob.modifiers.new('t', 'SOLIDIFY').thickness = thick
    if bevel:
        m = ob.modifiers.new('b', 'BEVEL')
        m.width, m.segments = bevel, 5
    if sub:
        m = ob.modifiers.new('s', 'SUBSURF')
        m.levels = m.render_levels = sub
    return ob


def sheet(name, f, nu, nv, mat, **kw):
    """A surface from f(u, v), u in -1..1, v in 0..1. Petals, leaves, cinnamon bark."""
    vs = [f(-1 + 2 * i / (nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]
    fs = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
    return mesh(name, vs, fs, mat, **kw)


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    """Moves several objects together. Angles in degrees."""
    m = Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Scale(scale, 4)
    for o in objs:
        o.matrix_world = m @ o.matrix_world
    bpy.context.view_layer.update()
    return objs


def ball(r, mat, loc=(0, 0, 0), squash=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=loc)
    o = bpy.context.object
    o.scale[2] = squash
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    bpy.context.view_layer.update()
    return o


def leaf(length, width, mat, bend=.5, fold=.25, serrated=0.0):
    def f(u, v):
        w = width * math.sin(math.pi * v ** .8) ** .85 * (1 + serrated * abs(math.sin(v * 42)) * abs(u))
        vein = .012 * math.cos((v * 9 - abs(u) * 2.2) * 2 * math.pi) * abs(u) ** .5 * width * 2
        return (u * w, v * length, abs(u) * w * fold - bend * length * v * v * .5 + vein)
    return sheet('leaf', f, 41, 90, mat, thick=.008)


# ----------------------------------------------------------------- objects

def citrus():
    rind = surface('#f58206', .36, .35, .25, '#ff9a30', bump=.35, bump_scale=55)
    pith = surface('#fff3d6', .6, 0, .5, '#ffd9a0')
    pulp = surface('#ff6a08', .2, .6, .45, '#ff5a10', color2='#ff9420', noise=9, bump=.45, bump_scale=26)
    half = []
    # Half an orange: a bowl of rind, a disc of pith, ten juicy segments
    bowl = [(.62 * math.sin(a), -.62 * math.cos(a)) for a in (math.pi / 2 * i / 40 for i in range(41))]
    bowl[0] = (.0001, bowl[0][1])
    half.append(loft('rind', bowl + [(.585, .012), (.0001, .012)], 1, 2, rind))
    half.append(loft('pith', rounded([(.0001, .0), (.585, .0), (.585, .022), (.0001, .022)], .015), 1, 2, pith))
    n = 10
    for k in range(n):
        a0, half_a = 2 * math.pi * k / n, math.pi / n
        c = Vector((math.cos(a0), math.sin(a0), 0))
        s = Vector((-math.sin(a0), math.cos(a0), 0))

        def f(u, v, c=c, s=s):
            r = .055 + .475 * v
            lim = max(r * math.tan(half_a) - .013, .002) * (1 - max(0, (v - .86) / .14) ** 2.2 * .55)
            edge = (1 - abs(u) ** 5) * (1 - abs(2 * v - 1) ** 9)
            return tuple(c * (r * math.cos(u * half_a * .5)) + s * (u * lim) + Vector((0, 0, .018 + .036 * edge)))
        half.append(sheet('segment', f, 21, 40, pulp))
    group(half, (-.12, -.25, .02), (72, 0, 14))
    whole = [ball(.5, rind, squash=.95)]
    group(whole, (.42, .55, .12))
    green = surface('#3f8f3a', .32, .4, .35, '#9be04a', color2='#6fb84a', noise=5)
    group([leaf(.62, .19, green, .5, .3)], (.40, .1, .56), (28, 10, -62))
    group([leaf(.5, .16, green, .6, .3)], (.36, .1, .56), (34, -8, 18))


def flower():
    random.seed(4)
    colors = [surface(c, .5, 0, .55, '#ff8fa8', bump=.08, bump_scale=14) for c in ('#c01f55', '#d93a6e', '#ea5f88', '#f387a4')]
    objs, n = [], 46
    for i in range(n):
        t = i / (n - 1)
        a, r0 = i * math.radians(137.5), .015 + .13 * t
        length = .36 + .34 * t ** .8
        lean = math.radians(-6 + 74 * t ** 1.25)        # inner petals stand, outer ones lie open
        width = .22 + .24 * t
        ph, curl = random.uniform(0, 6.28), random.uniform(.5, 1.0) * (.35 + t)

        def f(u, v, a=a, r0=r0, length=length, lean=lean, width=width, ph=ph, curl=curl):
            rho, z, steps = r0, 0, 14
            for k in range(steps):                      # walk along the petal, bending as we go
                q = v * (k + .5) / steps
                th = lean * (1.25 - .5 * q) - .55 * math.sin(math.pi * q) * (1 - lean) + curl * max(0, q - .68) * 3.2
                rho += math.sin(th) * v * length / steps
                z += math.cos(th) * v * length / steps
            w = width * (math.sin(math.pi * min(v, .999) ** .62 * .80 + .2)) ** .6
            phi = min(w / max(rho, .13), 1.5)
            edge = .010 * math.sin(u * 3 + ph) * v * v
            z -= .10 * u * u * v * length * 1.4
            return ((rho + edge) * math.cos(a + u * phi), (rho + edge) * math.sin(a + u * phi), z + edge)
        objs.append(sheet('petal', f, 25, 26, colors[min(3, int(t * 4 + random.uniform(-.3, .5)))], thick=.007, sub=1))
    green = surface('#4d7d3a', .4, .2, .3, '#9be04a', color2='#6c9a4c', noise=5)
    for a in (200, 330, 80):
        objs += group([leaf(.62, .2, green, .35, .25)], (.25 * math.cos(math.radians(a + 90)), .25 * math.sin(math.radians(a + 90)), .04), (8, 0, a))
    group(objs, (0, 0, -.12), (46, 0, 12), 1.08)


def fruit():
    skin = surface('#b3122a', .22, .8, .15, '#ff5040', color2='#e2502f', noise=2.2, stretch=(2.2, 2.2, .5))
    prof = []
    for i in range(81):                                 # apple outline with dimples at both ends
        a = math.pi * i / 80
        r = .5 * (1 + .10 * math.cos(a) * -1) * math.sin(a) ** .82
        z = -.47 * math.cos(a) - .20 * math.exp(-(r / .13) ** 2) * (1 if a > math.pi / 2 else -.6)
        prof.append((max(r, .0001), z))
    apple = [loft('apple', prof, 1, 2, skin)]
    stem = surface('#4b2d18', .6)
    apple.append(loft('stem', [(.0001, .22), (.022, .22), (.018, .45), (.028, .60), (.0001, .605)], 1, 2, stem, seg=24))
    green = surface('#4c8c33', .32, .4, .35, '#9be04a', color2='#77ad4c', noise=5)
    apple += group([leaf(.52, .16, green, .5, .3)], (.0, 0, .42), (30, 0, -68))
    group(apple, (-.16, .15, .08), (10, 7, 0), 1.12)
    # Blackcurrants in front
    berry = surface('#2a0d2c', .16, .9, .1, '#a03060', color2='#4a1238', noise=3)
    dry = surface('#5d4630', .8)
    for x, y, z, r in ((.42, -.42, -.30, .165), (.66, -.25, -.12, .155), (.22, -.62, -.36, .145), (.60, -.55, -.42, .14)):
        ball(r, berry, (x, y, z))
        group([loft('crown', [(.012, 0), (.03, .02), (.045, .06)], 1, 2, dry, seg=7)], (x + r * .25, y - r * .62, z + r * .70), (42, 18, 0))


def spices():
    bark = surface('#8a4a22', .62, .05, .1, '#ff7a30', color2='#b9703a', noise=5, stretch=(9, 9, .8), bump=.5, bump_scale=9)

    def stick(length, r):
        def f(u, v):                                    # bark rolled from both edges towards the middle
            s = abs(u)
            ang = math.copysign(1, u) * (s * 8.2)
            rr = r * (1 - .58 * s) * (1 + .04 * math.sin(v * 9 + u * 3))
            cx = math.copysign(1, u) * r * .50 * min(1, s * 2.2)
            return (cx + rr * math.sin(ang) * .62, -rr * math.cos(ang) + r * .2, (v - .5) * length + .012 * math.sin(u * 23))
        return [sheet('cinnamon', f, 220, 40, bark, thick=.014)]
    group(stick(1.5, .17), (-.10, .18, .06), (0, 38, 10))
    group(stick(1.45, .16), (.08, -.08, .10), (0, -44, -8))
    group(stick(1.3, .15), (.0, .42, .12), (0, 4, 0))
    # Star anise
    pod = surface('#7a3b1c', .5, .15, color2='#a85c2e', noise=7, bump=.5, bump_scale=22)
    seed = surface('#5a2410', .12, 1)
    star = []
    for k in range(8):
        def f(u, v):
            w = .072 * math.sin(math.pi * v ** .75) ** .7
            return (u * w * (1 - .25 * u * u), .05 + v * .36, -.075 * (1 - u * u) * math.sin(math.pi * v ** .7) + .05 * v * v)
        o = [sheet('pod', f, 15, 30, pod, thick=.014)]
        s = ball(.043, seed, (0, .20, -.012), .8)
        s.scale[1] = 1.35
        bpy.context.view_layer.update()
        star += group(o + [s], rot=(0, 0, k * 45 + 7))
    group(star, (.20, -.52, -.24), (62, 0, -12), 1.02)
    # Peppercorns
    pepper = surface('#2a1a12', .55, .2, color2='#4b3021', noise=12, bump=1, bump_scale=16)
    for x, y, z, r in ((-.42, -.5, -.42, .072), (-.26, -.62, -.50, .066), (-.52, -.45, -.27, .06), (.60, -.45, -.44, .066)):
        ball(r, pepper, (x, y, z))


def sweets():
    dark = surface('#3a1a0e', .26, .35, .1, '#a04020')
    milk = surface('#7d4524', .28, .35, .15, '#c06030')
    caramel = surface('#d9851f', .14, .8, .6, '#ff8a1c', trans=.25, ior=1.4)

    def piece(mat, s=.62, h=.27):
        """A chocolate with a raised pyramid-cut top."""
        return [loft('choc', rounded([(.0001, 0), (s * .5, 0), (s * .47, h * .72), (s * .40, h * .78), (s * .34, h), (.0001, h)], .02), 1, 14, mat)]
    group(piece(dark, .82, .32), (-.02, .1, -.52), (0, 0, 22))
    group(piece(caramel, .74, .27), (.02, .08, -.205), (0, 0, 40))
    group(piece(milk, .68, .29), (-.02, .06, .06), (0, 0, 14))
    # Caramel poured over the top
    drip = [loft('pour', rounded([(.0001, 0), (.27, 0), (.25, .035), (.0001, .045)], .02), 1, 5, caramel)]
    for x, l in ((-.17, .20), (.02, .30), (.17, .14)):
        drip.append(loft('drop', [(.0001, -l), (.034, -l + .02), (.044, -l + .055), (.03, -l + .11), (.034, 0), (.036, .02), (.0001, .03)], 1, 2, caramel, seg=32))
        drip[-1].location = (x, -.285, 0)
    bpy.context.view_layer.update()
    group(drip, (-.02, .06, .345), (0, 0, 14))
    # Vanilla pods and cocoa beans
    vanilla = surface('#2a150c', .34, .5, bump=.5, bump_scale=6, stretch=(6, 6, 1))
    for dx, bend, rz in ((0, .34, 24), (.10, .26, 16)):
        def f(u, v, bend=bend):
            a = math.pi * u
            r = .030 * (math.sin(math.pi * (.04 + .92 * v)) ** .3) * (1 + .12 * math.sin(a * 5))
            return (r * math.cos(a) + bend * (4 * (v - .5) ** 2), r * math.sin(a), (v - .5) * 1.55)
        group([sheet('vanilla', f, 40, 60, vanilla)], (.30 + dx, -.36 + dx * .4, .02), (0, rz, 0))
    bean = surface('#6b3019', .45, .2, color2='#8a4726', noise=5, bump=.4, bump_scale=14)
    for x, y, z, rz in ((-.46, -.42, -.44, 30), (-.22, -.58, -.50, -25)):
        b = ball(.13, bean)
        b.scale = (1.35, .8, .62)
        bpy.context.view_layer.update()
        group([b], (x, y, z), (20, 10, rz))


def wood():
    cut = surface('#e2b277', .55, .05, .1, '#ff9a50', color2='#c08a52', rings=8.5, bump=.12, bump_scale=30)
    bark = surface('#3a2416', .85, color2='#6b452b', noise=6, stretch=(1.6, 1.6, .45), bump=1, bump_scale=11)
    rnd = random.Random(2)

    def log(r, length, s):
        rnd.seed(s)
        ph = [rnd.uniform(0, 6.28) for _ in range(4)]

        def wob(a):
            return 1 + .025 * math.sin(2 * a + ph[0]) + .018 * math.sin(3 * a + ph[1]) + .01 * math.sin(7 * a + ph[2])
        rough = lambda u, v: .022 * abs(math.sin(u * 34 + 2.2 * math.sin(v * 7 + ph[3])))
        side = sheet('bark', lambda u, v: ((r * wob(math.pi * u) + rough(u, v)) * math.cos(math.pi * u),
                                           (r * wob(math.pi * u) + rough(u, v)) * math.sin(math.pi * u), (v - .5) * length), 260, 40, bark)
        ends = [sheet('cut', lambda u, v, z=z: ((r * wob(math.pi * u) * .955) * v * math.cos(math.pi * u),
                                                (r * wob(math.pi * u) * .955) * v * math.sin(math.pi * u), z), 120, 24, cut) for z in (length / 2, -length / 2)]
        rim = sheet('rim', lambda u, v: ((r * wob(math.pi * u) * (.955 + .045 * v) + rough(u, 1) * v) * math.cos(math.pi * u),
                                         (r * wob(math.pi * u) * (.955 + .045 * v) + rough(u, 1) * v) * math.sin(math.pi * u), length / 2), 260, 3, bark)
        return [side, rim, *ends]
    group(log(.40, .95, 1), (-.27, .1, -.18), (80, 0, 22))
    group(log(.33, .85, 5), (.44, .22, -.26), (80, 0, 10))
    group(log(.31, .8, 9), (.12, .2, .39), (80, 0, 30))
    # Drops of amber resin
    amber = surface('#ffab3a', .03, .5, trans=1, ior=1.5)
    for x, y, z, r, q in ((.10, -.62, -.44, .15, .8), (.36, -.55, -.50, .10, .85), (-.12, -.66, -.52, .075, .85)):
        ball(r, amber, (x, y, z), q)


# name: (object, sky colours for the reflections, colour of the back light)
NOTES = {
    'fresh':  (citrus, ('#f4f1dc', '#8cc4b8', '#2f6f73'), '#eafff6'),
    'floral': (flower, ('#ffe1d4', '#e08aa2', '#6d2546'), '#ffe3ea'),
    'fruit':  (fruit, ('#ffe0c4', '#e0785c', '#6b1c26'), '#ffe6d0'),
    'spice':  (spices, ('#f8c98a', '#b9562e', '#3f1310'), '#ffd49a'),
    'sweet':  (sweets, ('#fbdca4', '#c98a45', '#4a2612'), '#ffe0ac'),
    'wood':   (wood, ('#dfe3e0', '#7f97a6', '#20344a'), '#ffe6c4'),
}


def render(name, out, size, samples):
    build, colors, back = NOTES[name]
    sc = reset()
    sc.render.film_transparent = True
    sky(sc, *colors, .75)
    build()
    softbox((-2.4, -2.6, 2.6), (0, 0, 0), (1.6, 1.6), 95)          # key
    softbox((2.8, -.4, .6), (0, 0, 0), (.6, 2.4), 60, back)        # rim, right
    softbox((-1.2, 2.8, 1.8), (0, 0, 0), (1.8, 1.8), 130, back)    # the sun behind
    softbox((0, -6, .2), (0, 0, 0), (3, 1.2), 45)                  # fill
    camera(sc, (0, -7.4, 1.5), (0, 0, -.02), 128, size, size)
    sc.cycles.samples = samples
    sc.render.image_settings.color_mode = 'RGBA'
    path = os.path.join(out, f'note-{name}.png')
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    draft = bool(os.environ.get('DRAFT'))
    for n in sys.argv[2:] or NOTES:
        p = render(n, out, 320 if draft else 880, 32 if draft else 128)
        if not draft:
            PUBLIC.mkdir(parents=True, exist_ok=True)
            Image.open(p).resize((720, 720), Image.LANCZOS).save(PUBLIC / f'{n}.webp', quality=88, method=6)
