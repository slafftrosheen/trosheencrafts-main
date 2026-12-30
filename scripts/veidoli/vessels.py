"""Parametric studies for the Veidoli web viewer. Millimetres, front +Z, up +Y.

These meshes depict the cast surfaces. They are separate from the workshop's
print files, registration keys and silicone moulds. See docs/set-studio.md.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter
from numpy import pi, sin, cos, exp

HERE = Path(__file__).resolve().parent
SETS = HERE.parents[1] / "client/public/sets"


def ease(x, lo, hi):
    u = np.clip((x - lo) / (hi - lo), 0, 1)
    return u * u * (3 - 2 * u)


def bell(x, centre, width):
    return exp(-((x - centre) / width) ** 2)


def profile(x, *knots):
    at, value = np.reshape(knots, (-1, 2)).T
    return PchipInterpolator(at, value)(np.clip(x, at[0], at[-1]))


def turn(a):
    return (a + pi) % (2 * pi) - pi


def portrait(x, h):
    """Model the planes of the face in arc length and height above the foot."""
    a = np.sqrt(x * x + .018)
    # Underlying mask, cheekbone, chin and the short hollow below the mouth.
    r = 3.8 * bell(x, 0, 24) * bell(h, 25, 28)
    r += 2.6 * bell(a, 16, 11) * bell(h, 42, 12)
    r += 4.7 * bell(x, 0, 11.6) * bell(h, 11.5, 6.7)
    r -= 1.35 * bell(x, 0, 8.2) * bell(h, 18.9, 2.45)
    r += 2.35 * bell(x, 0, 15.1) * bell(h, 26, 10.1)
    # One softly closed eye. The low side of the opening cuts away its partner.
    e = x - 16.3
    lid = h - (54.65 + .069 * e + .018 * e**2)
    extent = ease(11.4 - abs(e), 0, 4.1)
    r -= 3.05 * bell(e, 0, 10.8) * bell(h, 56.9, 7.6)
    r += 2.7 * bell(e, 0, 8.4) * bell(lid, 2.8, 3.9)
    r += .86 * bell(e, 0, 8.4) * bell(lid, -1.78, 2.65)
    r -= (2.05 * bell(lid, 0, .44) + .36 * bell(lid, .2, 1.2)) * extent
    r += 1.25 * bell(e, 0, 13) * bell(lid, 9.2, 4.4)
    # Nose. The columella and wings project separately from the bridge.
    bridge = profile(h, 33, 0, 36, 1.65, 38.8, 6.4, 41, 8.6,
                     44, 8, 55, 4, 61, 2.6, 70, .2)
    r += bridge * bell(a, 0, 4.65 + .063 * (h - 40).clip(0, 25))
    r += 3.03 * bell(a, 0, 4.13) * bell(h, 41.5, 3.35)
    r += 4.34 * bell(a, 5.1, 2.92) * bell(h, 39.05, 3.02)
    r += 2.51 * bell(x, 0, 1.89) * bell(h, 36.83, 2.8)
    r -= 6.34 * bell(a, 4.12, 1.32) * bell(h, 39.14 + .15 * (a - 4.1), 1.04)
    r -= .65 * bell(a, 8.3, .97) * bell(h, 39.36, 2.6)
    r += .68 * bell(a, 2.07, 1.12) * bell(h, 33, 3.1)
    r -= .48 * bell(x, 0, 1.54) * bell(h, 33, 2.8)
    # Taper the lips into the cheeks, with a slight dip between the peaks.
    mouth = 26.62 - .039 * x - .005 * a**2 - .23 * bell(a, 0, 2.6) + .11 * bell(a, 5, 2.8)
    taper = ease(11.42 - a, 0, 6.25)
    v = (h - mouth) / (.67 + .33 * taper)
    upper = (2.43 + 1.65 * bell(a, 3.45, 3.72)) * bell(v, 1.99 + .87 * bell(a, 2.72, 2.24), 2.12)
    lower = 4.37 * bell(v, -2.56, 2.48) * bell(a, 0, 8.3)
    gap = 1.39 + 1.92 * bell(a, 1.27, 6.79)
    r += taper * (upper + lower - gap * bell(v, 0, 1.18))
    r -= .52 * bell(a, 9.92, 1.67) * bell(v, 0, 1.72)
    return r


def veil(a, s):
    # The low point sits over the left cheek. A second, taller wave at
    # the back catches light through the opening behind the wood wick.
    knot = [-pi, -2.64, -2.31, -1.78, -1.28, -.93, -.65, -.41, -.17, .01, .20,
            .40, .79, 1.15, 1.60, 1.93, 2.38, 2.89, pi]
    heights = [73, 70, 71, 66, 64.5, 62, 56, 46, 45, 50.5, 61, 66.3,
               69, 71, 73.1, 76.9, 79, 75.5, 73]
    top = CubicSpline(knot, heights, bc_type="periodic")(a)
    h = s * top
    body = profile(h, 0, 32.3, .46, 33.25, 1.5, 33.98, 4, 34.96,
                   11, 37.6, 26, 41.5, 46, 42.6, 57, 42.15, 74, 43.4, 82, 43.3)
    r = body * (1.0 - .041 * cos(2 * a) - .013 * cos(4 * a))
    r += ease(h, 3, 31) * (1.03 * sin(3 * a + .04 * h) + .58 * cos(5 * a - .06 * h))
    x = 43.2 * turn(a - .165 + .0013 * (h - 34))
    # Two distinct folds, one framing the cheek and one running from
    # just below the chin all the way to the high side of the rim.
    left = x + 23.2 + .017 * (h - 40)**2
    right = x - profile(h, 0, -8, 6, 4, 15, 15, 28, 26, 46, 33, 63, 35, 73, 43)
    mask = ease(h, 1, 11) * ease(-right, -1, 6) * ease(left, -5, 4)
    r += portrait(x, h + .022 * x) * mask * ease(top - h, -.4, 6)
    r += ease(h, 17, 40) * (3.55 * bell(left, -2.75, 4.25) - 3.92 * bell(left, 1, 2.25))
    r += ease(h, 0, 5) * (3.08 * bell(right, 2.7, 3.52) - 3.83 * bell(right, -1.1, 2.4))
    r += 1.68 * bell(top - h, 0, 3.5) * ease(abs(x), 9, 31)
    # Tuck the crest in above the right fold. The outer sweep clears the
    # rolled cuff of Adījums at the neighbouring Orbīta position.
    r -= 1.55 * bell(a, 1.165, .16) * ease(h, 59, 70)
    return h, r, 4.35 + .5 * cos(3 * a), 1.85


def embrace(a, s):
    # Thumbs meet at centre front, little fingers at the back. The two
    # hands lean towards one another as they narrow above the knuckles.
    step = pi / 5
    i = np.floor(a / step).astype(int) % 10
    u = (a / step % 1) * 2 - 1
    tips = np.array([96, 108.5, 114, 110, 97.8, 96.2, 109.2, 113, 108.1, 95])[i]
    join = np.array([84, 87.6, 99.7, 102.2, 90.1, 86.9, 89.2, 101.9, 98.3, 86.8, 84])
    edge = (join[i] + join[i+1]) * .5 + (join[i+1] - join[i]) * u * .5
    dome = np.sqrt(np.maximum(.001, 1.0 - u**2))
    peak = tips - 3.7
    top = peak - 7.7 * (1 - dome) + (edge - peak + 7.7) * u**8
    top += .78 * sin(a * 2) * u * (1-u**2)
    top = gaussian_filter(top, 1.6, mode="wrap")
    h = s * top
    body = profile(h, 0, 24.9, .8, 27.1, 3, 30.96, 8, 35.9, 16, 40.8, 26, 43.79,
                   35, 44.65, 43, 43.87, 53, 40.9, 71, 34.7, 87, 32.18, 98, 32.57,
                   109, 33.46, 116, 34.8)
    separation = profile(h, 0, 1.3, 3, 3.5, 14, 6.54, 30, 7.68, 51, 6.5,
                         74, 5.5, 91, 4.86, 116, 4.36)
    # In cross section each pad is elliptical. Soften the valley, retaining
    # the deeper separation between the two thumbs and the two little fingers.
    relief = np.sqrt(1.032 - u**2) - 1
    r = body + separation * relief
    r -= 1.24 * bell(1 - abs(u), 0, .104)
    r += .62 * cos(a*2) + .57 * sin(a*3 + h*.044)
    r += ease(h, 38, 85) * np.array([.88, -.5, .76, .27, -.77, -.89, .0, .85, -.48, .67])[i]
    r -= 1.36 * (bell(a, 0, .074) + bell(turn(a - pi), 0, .067))
    # Soft nail beds with a recessed cuticle. Vary width, tilt and length.
    thumb = (i == 0) | (i == 9)
    width = np.where(thumb, .62, .539)
    v = (h - tips + 9.3 + .62 * sin(a) * u) / np.where(thumb, 6.43, 6.1)
    length = ((abs(u) / width)**2.82 + abs(v)**2.82)**(1/2.82)
    r += .21 * ease(1 - length, -.01, .38) - .42 * bell(length, 1, .085) * ease(1 - v, -.1, .55)
    return h, r, 5.4 + 5.5 * dome, 2.25 + 1.45 * dome


def mesh(name, n=720, rows=370):
    a = np.arange(n) * (2 * pi / n) - pi
    s = np.linspace(0, 1, rows)[:, None]
    face = name == "76_Plivurs"
    h, outer, lip, rise = (veil if face else embrace)(a, s)
    outer = gaussian_filter(outer, (.62, .74), mode=("nearest", "wrap"))
    top, rim = h[-1], outer[-1]
    inner = rim - lip
    inner = gaussian_filter(inner, 3.7 if face else 4.8, mode="wrap")
    rings = list(zip(h, outer))
    # Rounded lip followed by a hollow well. At the wax line the well
    # is circular, so the interactive fill can meet the whole perimeter.
    for t in np.linspace(0, pi, 23)[1:]:
        rings.append((top + rise * sin(t), inner + (rim - inner) * (.5 + .5 * cos(t))))
    level = 39 if face else 78
    radius = 33.6 if face else 20.25
    for t in np.linspace(1, 0, 36)[1:]:
        rings.append((level + (top - level) * t, radius + (inner - radius) * ease(t, 0, 1)))
    # Keep only the endpoints of the straight wall below the wax. Splitting
    # this line gives the simplifier nearly collinear triangles.
    rings.append((12, radius - .82))
    for t in np.linspace(0, pi / 2, 10)[1:]:
        rings.append((12 - 3 * sin(t), radius - .82 - 3 * (1 - cos(t))))
    y, r = (np.array(np.broadcast_arrays(*values)) for values in zip(*rings))
    theta = a if face else a + .087 * sin(a * 2) * ease(y, 4, 84) + .035 * sin(.052 * y)
    xyz = np.stack((r * sin(theta), y, r * cos(theta)), axis=-1).reshape(-1, 3)
    # Retain the established Plīvurs bounding dimensions and a circular well.
    if face:
        target = [95.9, 80.98, 95.11]
        scale = np.array(target) / np.ptp(xyz, axis=0)
        xyz[:rows*n] *= scale
        for j in range(1, 23):
            xyz[(rows+j-1)*n:(rows+j)*n, [0,2]] *= 1 + (scale[[0,2]]-1) * (.5 + .5 * cos(j*pi/22))
        xyz[rows*n:,1] *= scale[1]
    verts = np.vstack((xyz, [[0, 0, 0], [0, xyz[-1,1], 0]])).astype("f")
    ids = np.arange(len(xyz)).reshape(-1, n)
    base, next_base = ids[0], np.roll(ids[0], -1)
    last = ids[-1]
    p, q = ids[:-1].ravel(), np.roll(ids[:-1], -1, axis=1).ravel()
    tri = np.vstack((np.c_[p, q, p+n], np.c_[q, q+n, p+n],
                     np.c_[next_base, base, np.full(n, len(xyz))],
                     np.c_[last, np.roll(last, -1), np.full(n, len(xyz)+1)]))
    return verts, tri.astype("I")


def unit(x):
    return x / np.maximum(1e-10, np.linalg.norm(x, axis=1, keepdims=True))


def normals(v, f):
    # Weight by the corner angle so tessellation density doesn't affect light.
    a, b, c = v[f].astype("d").transpose(1, 0, 2)
    face = unit(np.cross(b - a, c - a))
    normal = np.zeros_like(v, dtype="d")
    for j in range(3):
        angle = np.arccos(np.clip(np.sum(unit(b-a)*unit(c-a), axis=1), -1, 1))
        np.add.at(normal, f[:,j], angle[:,None] * face)
        a,b,c = b,c,a
    return unit(normal).astype("f")


def visibility(v, f, normal, count=160):
    """Cosine-weighted ambient visibility at the dry surface, without a floor."""
    scene = rtcore_scene.EmbreeScene()
    geometry = TriangleMesh(scene, v, f.astype("i"))
    origins = (v + .048 * normal).astype("f")
    total = np.zeros(len(v))
    occluded = np.zeros(len(v))
    for j in range(count):
        y = 1 - (2*j+1) / count
        ring = np.sqrt(1-y*y)
        phi = j * 2.39996323
        d = np.array([ring*sin(phi), y, ring*cos(phi)], "f")
        weight = normal @ d
        mask = weight > .001
        rays = np.broadcast_to(d, (mask.sum(),3)).copy()
        hits = scene.run(origins[mask], rays, output=1)
        w = weight[mask]
        total[mask] += w
        occluded[mask] += w * (hits["primID"] >= 0) * (.34+.66*exp(-hits["tfar"].clip(0,1000)/24))
    if not np.all(total > 0):
        raise ValueError("Degenerate shading normal")
    return np.clip(1 - occluded / total, .08, 1)


def build(name):
    v, f = mesh(name)
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        def run(action):
            subprocess.run(["node", str(HERE / "pack.mjs"), action, work, name, str(SETS)], check=True)
        v.tofile(folder / "points")
        f.tofile(folder / "indices")
        run("simplify")
        tri = np.fromfile(folder / "reduced", "I").reshape(-1, 3)
        # A collapsed fold can leave two coincident triangles with opposite
        # winding. Drop the entire fin, then check every half-edge has a twin.
        _, idx, count = np.unique(np.sort(tri, axis=1), axis=0, return_inverse=True, return_counts=True)
        tri = tri[count[idx.ravel()] == 1]
        ids, new = np.unique(tri, return_inverse=True)
        # Preserve the continuous high-resolution surface normals across
        # narrow triangles introduced by simplification, especially on the lips.
        n = normals(v, f)[ids]
        v = v[ids]
        f = new.reshape(-1, 3).astype("I")
        u, w = f.ravel().astype("i8"), np.roll(f, 1, axis=1).ravel()
        edges = np.sort(u*len(v) + w)
        assert np.all(np.diff(edges) > 0) and np.array_equal(edges, np.sort(w.astype("i8")*len(v) + u))
        assert len(v) - len(edges)//2 + len(f) == 2
        ao = visibility(v, f, n)
        color = np.broadcast_to((255 * ao + .5).astype("B")[:,None], (len(v),4)).copy()
        color[:,3] = 255
        print(name, "triangles", len(f), "mm", np.ptp(v, axis=0), "visibility", ao.min(), ao.mean())
        v.tofile(folder / "points")
        np.c_[n * 32767, np.zeros(len(v))].round().astype("i2").tofile(folder / "normals")
        color.tofile(folder / "color")
        f.tofile(folder / "indices")
        bounds = dict(min=v.min(axis=0).tolist(), max=v.max(axis=0).tolist())
        (folder / "bounds.json").write_text(json.dumps(bounds))
        run("encode")


if __name__ == "__main__":
    designs = ("76_Plivurs", "82_Skaviens")
    keys = sys.argv[1:] or designs
    if not all(key in designs for key in keys):
        sys.exit("Specify 76_Plivurs, 82_Skaviens or omit the ID to rebuild both.")
    for key in keys:
        build(key)
