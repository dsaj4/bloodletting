"""Blender 4.5 authoring view of the browser meshes, UVs and full-blood plates."""
from math import pi, radians
from pathlib import Path
import json
import subprocess
import sys
import bpy
import bmesh
from mathutils import Matrix, Vector

root = Path(__file__).resolve().parent
source = """console.log(JSON.stringify([
  require('./mesh.js'),require('./render.js').palettes
]))"""
next_set = "--series" in sys.argv
if next_set:
    source = source.replace("require('./mesh.js')", "require('./series/sculpt.cjs')()")
legacy = "--legacy" in sys.argv
library = "--library" in sys.argv or legacy
if library:
    root = root / "series" / ("legacy" if legacy else "library")
    art = root / "art"
    command = ["node", "models.cjs"]
    if legacy:
        from tempfile import TemporaryDirectory
        scratch = root.parents[5] / ".tmp"
        scratch.mkdir(exist_ok=True)
        textures = TemporaryDirectory(dir=scratch, prefix="legacy-")
        art = Path(textures.name)
        command.append(str(art))
    process = subprocess.Popen(command, cwd=root, stdout=subprocess.PIPE)
    models = dict(json.loads(line) for line in process.stdout)
    assert process.wait() == 0 and len(models) == (17 if legacy else 48)
    palette = json.loads(subprocess.check_output([
        "node", "-e", "console.log(JSON.stringify(require('./render.js').palettes))"
    ], cwd=root.parent.parent))
else:
    models, palette = json.loads(subprocess.check_output(["node", "-e", source], cwd=root))
if next_set:
    root = root / "series"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = "Bloodletting · Ink"
scene.render.engine = "CYCLES"
scene.cycles.samples = 6
scene.render.resolution_x = 1800
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'
world = scene.world = bpy.data.worlds.new("Charcoal")
world.color = (.035, .03, .035)


def material(name, rgb=None, image=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs['Roughness'].default_value = .87
    shader.inputs['Specular IOR Level'].default_value = .02
    if image:
        paint = nodes.new("ShaderNodeTexImage")
        paint.image = image
        paint.location = (-420, 300)
        nodes.active = paint
        links.new(paint.outputs[0], shader.inputs['Base Color'])
        links.new(paint.outputs[0], shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = .63
    else:
        mat.diffuse_color = (*[(c / 255) ** 2.2 for c in rgb], 1)
        shader.inputs['Base Color'].default_value = mat.diffuse_color
    return mat


sides = {key: material(key, rgb) for key, rgb in palette.items()}


def build_part(part, model, size, collection, mount, materials):
    width, height = model['width'], model['height']
    sx, sy, sz = model['stretch']
    mesh = bpy.data.meshes.new(part['name'])
    vertices, faces, uv, indices = {}, [], [], []
    keys = list(dict.fromkeys(f[3] for f in part['faces']))
    for key in keys:
        mesh.materials.append(materials[key])
    for a, b, c, key in part['faces']:
        face = []
        for x, y, z, u, v in (a, b, c):
            xyz = ((x-width/2)*sx, -z*sz, (height/2-y)*sy)
            co = tuple(round(t * size / max(width, height), 7) for t in xyz)
            face.append(vertices.setdefault(co, len(vertices)))
            uv.append((u/width, 1-v/height))
        faces.append(face)
        indices.append(keys.index(key))
    origin = sum((Vector(co) for co in vertices), Vector()) / len(vertices)
    mesh.from_pydata([Vector(co)-origin for co in vertices], [], faces)
    for poly, index in zip(mesh.polygons, indices):
        poly.material_index = index
    layer = mesh.uv_layers.new(name="Painting")
    for loop, value in zip(layer.data, uv):
        loop.uv = value
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges), part['name']
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(part['name'], mesh)
    collection.objects.link(obj)
    obj.parent = mount
    obj.location = origin


setup = [
        ("bell", "0034 · 小丧钟", -3.0, 1.23, 2.1),
        ("axe", "0028 · 断桅斧", 0, 1.14, 3.75),
        ("crab", "0047 · 白瓷寄居蟹", 3.0, 1.23, 2.1),
        ("lamp", "0018 · 鲸油长灯", -3.05, -1.24, 2.36),
        ("whale", "0053 · 鲸落", .76, -1.24, 6.22)]
if next_set:
    setup = [("buoy", "0035 · 浮标钟", -2.73, 0, 2.54),
             ("medic", "0017 · 船医的提灯", 0, 0, 2.45),
             ("pelican", "0021 · 母鹈鹕", 2.65, 0, 4.06)]

if library:
    scene.render.resolution_y = 1350
    setup = [(key, model["title"], (i % 8 - 3.5) * 2.5, (2.5 - i // 8) * 2.5,
              2.32 if model["cols"] > 1 or model["rows"] > 1 else 2.06)
             for i, (key, model) in enumerate(models.items())]
    fronts = {}

if legacy:
    scene.render.resolution_y = 768
    setup = []
    items = list(models.items())
    for row, entries in enumerate([items[:6], items[6:12], items[12:]]):
        x = -1.25 * sum(m["cols"] for _, m in entries)
        for key, model in entries:
            width = 2.5 * model["cols"]
            setup.append((key, model["title"], x + width / 2, 2.56 * (1 - row), width * .90))
            x += width

for key, name, dx, dz, size in setup:
    model = models[key]
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    mount = bpy.data.objects.new(name, None)
    group.objects.link(mount)
    mount.empty_display_size = .18
    mount.location = (dx, 0, dz)
    pose = Matrix.Rotation(radians(model['pitch']), 4, 'X') @ Matrix.Rotation(radians(model['yaw']), 4, 'Z')
    mount.rotation_euler = pose.to_euler()
    if library:
        letter = model["atlas"]
        if letter not in fronts:
            image = bpy.data.images.load(str(art / (letter + ".png")))
            if legacy:
                image.pack()
                assert image.packed_file and image.size[0] >= 500
            image.filepath_raw = "//art/" + letter + ".png"
            fronts[letter] = material("Ink · " + letter, image=image)
        front = fronts[letter]
    else:
        image = bpy.data.images.load(str(root / "art" / (key + ".png")))
        image.filepath_raw = "//art/" + key + ".png"
        front = material(key + " · full", image=image)
    for part in model["parts"]:
        build_part(part, model, size, group, mount,
                   dict(sides, ink=front, tongue=front, enamel=front))
    print(key, len(model['parts']), sum(len(p['faces']) for p in model["parts"]))

camera = bpy.data.cameras.new("Mounted")
cam = scene.camera = bpy.data.objects.new("Mounted", camera)
scene.collection.objects.link(cam)
cam.location = (0, -14, 0)
cam.rotation_euler.x = pi/2
camera.type = "ORTHO"
camera.ortho_scale = 20.2 if library else 8.7

for name, position, energy in [
        ("Key", (-3, -6, 6), 205), ("Rim", (5, 1, 3), 95)]:
    data = bpy.data.lights.new(name, 'AREA')
    data.energy, data.size = energy, 3
    light = bpy.data.objects.new(name, data)
    scene.collection.objects.link(light)
    light.location = position
    light.rotation_euler = (-Vector(position)).to_track_quat('-Z', 'Y').to_euler()

for area in bpy.context.screen.areas:
    if area.type == "VIEW_3D":
        view = area.spaces.active
        view.region_3d.view_perspective = 'CAMERA'
        view.region_3d.view_camera_zoom = 13
        view.overlay.show_overlays = False
        view.shading.type = 'SOLID'
        view.shading.light = 'FLAT'
        view.shading.color_type = 'TEXTURE'

filename = "siblings.blend" if next_set else "ink-depth.blend"
if library:
    filename = "library.blend"
if legacy:
    filename = "legacy.blend"
    textures.cleanup()
bpy.ops.wm.save_as_mainfile(filepath=str(root / filename),
                            compress=True, relative_remap=False)
