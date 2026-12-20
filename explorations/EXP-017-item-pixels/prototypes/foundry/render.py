"""Run from Blender in background mode. All assets are generated locally."""
import argparse
from pathlib import Path
import runpy
import sys
import bpy

root = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(root))
import studio

parser = argparse.ArgumentParser()
items=('lamp','crab','axe','bell','whale')
levels={'half':.5,'full':1,'empty':0}
parser.add_argument('--items', nargs='+', choices=items, default=items)
parser.add_argument('--views', nargs='+', choices=levels, default=list(levels))
parser.add_argument('--size', type=int)
parser.add_argument('--samples', type=int)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--optix', action='store_true')
parser.add_argument('--save', action='store_true')
parser.add_argument('--png', action='store_true')
mode=parser.add_mutually_exclusive_group()
mode.add_argument('--sequence', action='store_true')
mode.add_argument('--inventory', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
size,samples=(480,22) if args.sequence else (344,48) if args.inventory else (1344,96)
args.size=args.size or size
args.samples=args.samples or samples
dest=args.output.resolve()
dest.mkdir(exist_ok=True,parents=True)

for item in args.items:
    for view in args.views:
        studio.init()
        # Rebind material handles after each reset of the scene.
        env=runpy.run_path(str(root/(item+'.py')),init_globals=vars(studio))
        yaw,pitch,span,target=env['build'](levels[view])
        if args.inventory:
            # Fixed icon cameras. Lift the spiral above the middle row's immersion line.
            yaw,pitch,span,target={
                'crab':(-7,-5,4.43,(0,-.12,.19)),
                'lamp':(10,9,4.06,(0,0,0)),
                'axe':(-11,9,5.36,(.07,-.11,0)),
                'bell':(9,-10,3.93,(0,0,0)),
                'whale':(-6,6,8.76,(0,.025,0))
            }[item]
        scene=studio.studio(target,yaw,pitch,span,args.size,args.size,args.samples,args.optix)
        if item=='whale':
            # A narrow rectangular light would mirror across the cylindrical belly.
            fill=bpy.data.lights['Cool fill']
            fill.shape,fill.size,fill.size_y='ELLIPSE',3.2,2.1
            fill.energy=126
        if args.inventory:
            scene.view_settings.exposure=.56
            scene.world.color=(.25,.25,.3)
            for obj in studio.group.objects:
                if obj.type=='LIGHT' and obj.name in ['Blade kicker','Cool fill','Strip']:
                    obj.data.energy*=1.56
            for node in studio.blood.node_tree.nodes:
                if node.type=='BSDF_PRINCIPLED':
                    node.inputs['Emission Strength'].default_value=.49
                    node.inputs['Coat Weight'].default_value=.035
        if args.png:
            scene.render.image_settings.file_format='PNG'
        suffix='-icon' if args.inventory else ''
        scene.render.filepath=str(dest/(item+'-'+view+suffix+('.png' if args.png else '.webp')))
        print('SPECIMEN',item,view,len(bpy.data.objects),'objects',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),'polygons',flush=True)
        if args.save and view=='half' and not args.sequence and not args.inventory:
            path=scene.render.filepath
            scene.render.filepath='//'+Path(path).name
            bpy.ops.wm.save_as_mainfile(filepath=str(dest/(item+'.blend')),compress=True)
            scene.render.filepath=path
        if args.sequence:
            from math import radians
            from mathutils import Matrix
            # Camera and studio orbit as a rigid unit. Liquid levels remain horizontal.
            pivot=studio.xyz(target)
            bpy.context.view_layer.update()
            rig={ob:ob.matrix_world.copy() for ob in studio.group.objects}
            for i in range(36):
                transform=Matrix.Translation(pivot) @ Matrix.Rotation(radians(10*i),4,'Z') @ Matrix.Translation(-pivot)
                for ob,original in rig.items():
                    ob.matrix_world=transform@original
                scene.render.image_settings.file_format='PNG'
                scene.render.filepath=str(dest/f'{item}-{view}-{i:02d}.png')
                bpy.ops.render.render(write_still=True)
        else:
            bpy.ops.render.render(write_still=True)
