"""Blender 4.5. Generate a small mesh study, including morph targets."""
import bpy, json, sys
from pathlib import Path
from math import sin, cos, pi
out = Path(__file__).resolve().parent
export_only = '--export-only' in sys.argv
if not export_only:
    if (out/'spout.blend').exists():
        raise RuntimeError("Existing .blend protected. Use --export-only or build in a fresh folder.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
for name, color in [('Glass',(.15,.37,.49)),('Rim',(.48,.77,.81)),('Brass',(.65,.31,.08)),('Drop',(.04,.43,.99))]:
    if export_only:
        continue
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, .38 if name=='Glass' else 1)
    mats[name]=mat

def part(name, material, profile, sides=32, shape=False):
    verts, faces, morph = [], [], []
    for row, (r,z) in enumerate(profile):
        for col in range(sides):
            a = 2*pi*col/sides
            x,y,h = r*cos(a),r*sin(a),z
            lip=max(0,min(1,(z-5)/6)) if shape else 0
            tip=max(0,cos(a))**16 * lip
            ear=max(0,-cos(a))**10 * lip
            v=(x+4*tip-2*ear,y,h+1.7*tip+6*ear)
            verts.append(v)
            morph.append((v[0]+6*tip,y,v[2]+2*tip))
            if row:
                i=(row-1)*sides+col
                j=(row-1)*sides+(col+1)%sides
                faces.append((i,j,j+sides,i+sides))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.materials.append(mats[material])
    if shape:
        obj.shape_key_add(name="Basis")
        key=obj.shape_key_add(name="Pour length")
        for p,v in zip(key.data,morph): p.co=v
        key.value=.8
    return obj

def build():
    part('01 Hollow bowl','Glass',[(.1,-9),(7,-9),(10,-7),(13,-2),(15,5),(16,11),(14.6,11),(13.6,5),(11.6,-2),(9,-6),(6,-7),(.1,-7)],shape=True)
    part('02 Rolled glass lip','Rim',[(14.6,10),(16.6,10),(16.8,11.2),(16,12),(14.5,12),(14.3,11),(14.6,10)],shape=True)
    part('03 Gilt edge','Brass',[(15.5,8),(16.3,8),(16.4,9.2),(15.5,9.2)],shape=True)
    part('04 Fluted foot','Brass',[(.1,-17),(10,-17),(11,-16),(10,-14.5),(7,-14),(4,-12),(4,-10),(7,-9),(7,-8),(.1,-8)],16)
    part('05 Blue collar','Rim',[(4,-13),(5.5,-12),(5.5,-11),(4,-10.5)],16)
    part('06 Bezel','Brass',[(8,-9),(10,-8),(11,-6),(10,-5.5)],24)
    part('07 Cold clot','Drop',[(.03,-4),(2.5,-3),(3.6,-1),(3.6,1),(2.8,3),(1,5),(.04,8)],9)
    bpy.context.scene.unit_settings.system='NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'spout.blend'),compress=True)

def export():
    data=[]
    for obj in sorted(bpy.context.scene.objects,key=lambda ob:ob.name):
        if obj.type!='MESH':continue
        m=obj.data
        m.calc_loop_triangles()
        target=m.shape_keys.key_blocks.get('Pour length') if m.shape_keys else None
        points=[]
        for p in m.vertices:
            a=obj.matrix_world@p.co
            b=obj.matrix_world@target.data[p.index].co if target else a
            points.append([round(v,4) for v in (*a,*(b-a))])
        data.append([m.materials[0].name,points,[list(t.vertices) for t in m.loop_triangles]])
    if not data:
        raise ValueError("Load spout.blend before exporting.")
    (out/'mesh.js').write_text('const mesh='+json.dumps(data,separators=(',',':'))+';\n',encoding='utf8')
    print('PARTS', len(data), 'TRIANGLES',sum(len(a[2]) for a in data))

if not export_only:
    build()
export()
