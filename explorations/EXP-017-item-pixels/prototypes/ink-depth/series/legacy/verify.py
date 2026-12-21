"""Reopen the packed model set in Blender 4.5. Pass -- --sheet to render it."""
from pathlib import Path
import sys
import bmesh
import bpy

root = Path(__file__).resolve().parent
assert Path(bpy.data.filepath).resolve() == root / "legacy.blend"
images = [i for i in bpy.data.images if i.source == 'FILE']
meshes = [o.data for o in bpy.data.objects if o.type == 'MESH']
ids = {f'{kind}-{i:04d}' for kind, n in [('VSL', 14), ('RLC', 3)] for i in range(1, n + 1)}
assert {Path(i.name).stem for i in images} == ids
assert {c.name.split(' ')[0] for c in bpy.data.collections} == ids
assert len(meshes) == 58 and len(images) == 17
for im in images:
    assert im.packed_file and im.size[0] >= 500 and im.size[1] >= 1500, im.name
for mesh in meshes:
    assert mesh.uv_layers.active
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(edge.is_manifold for edge in bm.edges), mesh.name
    assert bm.calc_volume(signed=True) > 0, mesh.name
    bm.free()
print(len(images), 'textures,', len(meshes), 'meshes,', sum(len(m.polygons) for m in meshes), 'faces')
if '--sheet' in sys.argv:
    scene = bpy.context.scene
    scene.render.filepath = str(root.parents[3] / 'records' / 'ink-legacy-models.png')
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.cycles.samples = 12
    bpy.ops.render.render(write_still=True)
