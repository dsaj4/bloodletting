"""Blender 4.5, Cycles. Coordinates in the sketches are right, up, toward the viewer."""
import bpy
import bmesh
from math import pi, tau, cos, sin, radians, exp, sqrt
from mathutils import Vector, Matrix
from random import Random

V = Vector
def xyz(p):
    return V((p[0], -p[2], p[1]))

def section(name):
    global group
    group = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)

def link(name, data):
    ob = bpy.data.objects.new(name, data)
    group.objects.link(ob)
    return ob

def rgb(hexcode):
    return tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)

def shader(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    def node(kind, pos, **props):
        n = tree.nodes.new('ShaderNode'+kind)
        n.location = (pos[0]*220, pos[1]*220)
        for key, value in props.items():
            if hasattr(value, 'node'):
                tree.links.new(value, n.inputs[key.replace('_',' ')])
            else:
                n.inputs[key.replace('_',' ')].default_value = value
        return n
    def ramp(pos, value, stops):
        n = node('ValToRGB', pos, Fac=value)
        elements = n.color_ramp.elements
        elements.remove(elements[1])
        for i, (fraction, color) in enumerate(stops):
            e = elements.new(fraction) if i else elements[0]
            e.position = fraction
            e.color = rgb(color) if isinstance(color,str) else (color,)*3+(1,)
        return n.outputs[0]
    def out(signal):
        node('OutputMaterial',(5,0),Surface=signal)
        return mat
    return node, ramp, out

def metal(name, colors, metallic, roughness, bump, frequency=2.1, scale=(1,1,1), coat=0, crack=False):
    node, ramp, out = shader(name)
    coords = node('TexCoord',(-6,0)).outputs['Object']
    vec = node('VectorMath',(-5,0),Vector=coords)
    vec.operation = 'MULTIPLY'
    vec.inputs[1].default_value = scale
    def noise(pos, freq, detail):
        return node('TexNoise',pos,Vector=vec.outputs[0],Scale=freq,Detail=detail,Roughness=.64).outputs[0]
    clouds = noise((-4,2),frequency,6)
    grain = noise((-4,-1),frequency*15,3)
    patina = noise((-4,-3),frequency*4.3,3)
    col = ramp((-3,2),clouds, list(zip([.23,.425,.56,.71],colors)))
    polish = ramp((-2,0),patina,[(.26, min(roughness+.28,.9)),(.53,roughness),(.74,max(.075,roughness-.13))])
    height = grain
    if crack:
        vor = node('TexVoronoi',(-3,-3))
        vor.feature = 'DISTANCE_TO_EDGE'
        vor.inputs['Scale'].default_value = 4.4
        vor.id_data.links.new(vec.outputs[0],vor.inputs['Vector'])
        ink = ramp((-2,-3),vor.outputs[0],[(0,.07),(.007,.65),(.013,1)])
        blend = node('MixRGB',(0,2),Fac=.58,Color1=col,Color2=ink)
        blend.blend_type='MULTIPLY'
        col = blend.outputs[0]
        height = node('MixRGB',(-1,-2),Fac=.5,Color1=grain,Color2=ink).outputs[0]
    n = node('Bump',(0,-2),Height=height,Strength=bump,Distance=.028)
    coarse = node('Bump',(1,-1),Height=patina,Normal=n.outputs[0],Strength=bump*.52,Distance=.035)
    bs = node('BsdfPrincipled',(3,1),Base_Color=col,Metallic=metallic,Roughness=polish,
              Normal=coarse.outputs[0],Coat_Weight=coat,Coat_Roughness=.17)
    return out(bs.outputs[0])

def clear_shell():
    # A thin-film reflection over the inner reservoir keeps the liquid legible at icon size.
    node, ramp, out = shader('Blown quartz | clear outer wall')
    fresnel = node('Fresnel',(-3,1),IOR=1.47).outputs[0]
    mask = ramp((-2,1),fresnel,[(.03,.038),(.34,.36),(1,.86)])
    clear = node('BsdfTransparent',(-1,0),Color=rgb('f1f4f6'))
    reflection = node('BsdfAnisotropic',(-1,-1),Color=rgb('f5ffff'), Roughness=.075)
    mix = node('MixShader',(2,0),Fac=mask)
    for i, src in enumerate((clear,reflection)):
        mix.id_data.links.new(src.outputs[0],mix.inputs[i+1])
    return out(mix.outputs[0])

def liquid():
    node, ramp, out = shader('Arterial lacquer | chamber')
    tc = node('TexCoord',(-5,0))
    grain = node('TexNoise',(-4,-1),Vector=tc.outputs['Object'],Scale=4,Detail=5,Roughness=.67)
    veil = ramp((-2,-1),grain.outputs[0],[(.24,'390007'),(.44,'9a0010'),(.54,'ea0015'),(.76,'ff5229')])
    f = node('LayerWeight',(-3,2),Blend=.48)
    tone = ramp((-2,2),f.outputs['Facing'],[(0,'dc0015'),(.23,'a5000a'),(.5,'45000b'),(.95,'0d0004')])
    color = node('MixRGB',(0,1),Color1=tone,Color2=veil,Fac=.44)
    color.blend_type='MULTIPLY'
    p = node('BsdfPrincipled',(2,1), Base_Color=color.outputs[0], Roughness=.19,
             IOR=1.38, Coat_Weight=.25, Coat_Roughness=.1,
             Emission_Color=color.outputs[0],Emission_Strength=.32)
    return out(p.outputs[0])

def init():
    global rng, dark, gold, bronze, iron, steel, edge, leather, cord, enamel, china, horn, eye, glass, blood, lip, oak
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rng = Random(79)
    dark = metal('Soot',['060507','0b0a0c','1c1617','352221'],.35,.59,.32)
    gold = metal('Rubbed brass',['4c2814','a96932','d79751','ffe4a2'],.9,.275,.19,4.5)
    bronze = metal('Verdigris',['133131','31271d','784227','c78440'],.83,.37,.31,3.15)
    iron = metal('Blackened iron',['140f10','242123','413938','877765'],.77,.46,.42,2.8)
    steel = metal('Bloom steel',['211f20','343437','65666b','9d9a90'],.87,.37,.32,3,(1,2.7,1))
    edge = metal('Honed bevel',['483938','878883','babbb9','f9eedb'],.94,.255,.165,4,(1,3,1))
    leather = metal('Oxhide',['1c0f0d','381b11','642e1a','aa663a'],.06,.53,.58,4)
    cord = metal('Worn braid',['432510','704627','b27a4d','efc692'],.1,.59,.43,8)
    oak = metal('Black oak',['130f0d','362114','683b24','96553a'],.14,.44,.36,3,(.26,5,6))
    enamel = metal('Peacock enamel',['05181f','073039','10505a','46817c'],.38,.22,.115,3,coat=.58)
    china = metal('Crazed ivory porcelain',['5f4631','beab89','e0cfac','fff5dd'],.07,.31,.13,1.65,coat=.54,crack=True)
    horn = metal('Baleen',['28140e','5e3c25','caa171','ffdeb0'],.08,.44,.37,2.4,(3,.6,3))
    eye = metal('Obsidian',['090508','0d0609','1c1317','503730'],.33,.095,.035,coat=.7)
    glass, blood = clear_shell(), liquid()
    lip = metal('Liquid surface',['5b0004','960010','ce0014','fc3718'],.23,.13,.04,5,coat=.55)

def mesh(name, pts, faces, mat, smooth=True, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata([xyz(p) for p in pts],[],faces)
    data.update()
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(data)
    bm.free()
    ob = link(name, data)
    data.materials.append(mat)
    if smooth:
        data.polygons.foreach_set('use_smooth',[True]*len(data.polygons))
    if bevel:
        mod=ob.modifiers.new('Rounded arrises','BEVEL')
        mod.width,mod.segments,mod.harden_normals=bevel,3,True
        ob.modifiers.new('Facet normals','WEIGHTED_NORMAL')
    return ob

def loft(name, rows, mat, closed=False, bevel=0, smooth=True):
    n = len(rows[0])
    faces=[(k*n+i, k*n+(i+1)%n, j*n+(i+1)%n, j*n+i)
           for k in range(len(rows) if closed else len(rows)-1)
           for j in [(k+1)%len(rows)] for i in range(n)]
    if not closed:
        faces.extend([tuple(range(n-1,-1,-1)),tuple(range((len(rows)-1)*n,len(rows)*n))])
    return mesh(name,[p for row in rows for p in row],faces,mat,smooth,bevel)

def basis(axis):
    a=V(axis).normalized()
    u=V((1,0,0)) if abs(a.x)<.9 else V((0,1,0))
    v=a.cross(u).normalized()
    return v.cross(a).normalized(),v,a

def lathe(name,mat,profile,origin=(0,0,0),axis=(0,1,0),n=64,flute=0):
    u,v,a=basis(axis)
    return loft(name,[[V(origin)+a*h+(cos(t)*u+sin(t)*v)*r*(1+flute*cos(t*12))
                       for t in (tau*i/n for i in range(n))] for h,r in profile],mat)

def ball(mat, center, r, n=24, name='Boss', rot=0):
    rx,ry,rz=(r,r,r) if isinstance(r,(int,float)) else r
    rows=[]
    for j in range(n//2+1):
        b=(j/(n//2)-.5)*(pi-.01)
        row=[]
        for i in range(n):
            t=i*tau/n
            x,y,z=rx*cos(b)*cos(t),ry*sin(b),rz*cos(b)*sin(t)
            row.append(V(center)+V((cos(rot)*x-sin(rot)*y,cos(rot)*y+sin(rot)*x,z)))
        rows.append(row)
    return loft(name,rows,mat)

def ring(mat,center,r,w,axis=(0,1,0),n=56,minor=10,name='Moulding'):
    u,v,a=basis(axis)
    return loft(name,[[V(center)+(u*cos(t)+v*sin(t))*(r+w*cos(q))+a*w*sin(q)
                       for q in (tau*i/minor for i in range(minor))] for t in (tau*j/n for j in range(n))],mat,True)

def catmull(knots, steps):
    p=[V(k) for k in knots]
    result=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(steps):
            t=j/steps
            result.append(b+((c-a)+(2*a-5*b+4*c-d+(3*b-a-3*c+d)*t)*t)*(.5*t))
    return result+[p[-1]]

def tube(mat,points,r=None,n=10,steps=1,name='Chased wire',flat=1):
    path=[(*p,r) if len(p)==3 else p for p in points]
    p=catmull(path,steps) if steps>1 else [V(a) for a in path]
    rows=[]
    for j,pt in enumerate(p):
        a=(p[min(len(p)-1,j+1)]-p[max(j-1,0)]).to_3d().normalized()
        if j==0:
            v=V((0,0,1)) if abs(a.z)<.96 else V((0,1,0))
        u=v.cross(a).normalized()
        v=a.cross(u).normalized()
        rows.append([pt.to_3d()+(cos(t)*u+sin(t)*v*flat)*max(.0004,pt[3]) for t in (tau*i/n for i in range(n))])
    return loft(name,rows,mat)

def plate(mat, outline, back, front, bevel=.015,name='Relief'):
    return loft(name,[[(x,y,d) for x,y in outline] for d in [back,front]],mat,bevel=bevel,smooth=False)

def pin(x,y,z,r):
    ring(iron,(x,y,z),r,r*.25,(0,0,1),24,8)
    ball(gold,(x,y,z),(r*.88,r*.88,r*.55),16,'Rivet')
    tube(dark,[(x-r*.51,y-r*.19,z+r*.466),(x+r*.51,y+r*.19,z+r*.466)],r*.08,6)

def charge(globe, level, shrink=(.95,.96,.93), center=None):
    """Build a separate closed liquid volume and cut it at a common horizontal plane."""
    ob=link('Blood | '+globe.name,globe.data.copy())
    ob.data.materials.clear()
    ob.data.materials.append(blood)
    ob.data.materials.append(lip)
    bm=bmesh.new()
    bm.from_mesh(ob.data)
    v=bm.verts
    c=xyz(center) if center else V(tuple((min(p.co[i] for p in v)+max(p.co[i] for p in v))*.5 for i in range(3)))
    for p in v:
        delta=p.co-c
        p.co=c+V((delta.x*shrink[0],delta.y*shrink[2],delta.z*shrink[1]))
    if level<max(p.co.z for p in v):
        cut=bmesh.ops.bisect_plane(bm,geom=v[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,level),
                                  plane_no=(0,0,1),dist=1e-6,clear_outer=True)
        edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_boundary]
        if edges:
            caps=bmesh.ops.holes_fill(bm,edges=edges,sides=0)['faces']
            for f in caps:
                f.material_index=1
                f.smooth=False
    if len(bm.faces)==0:
        bpy.data.objects.remove(ob,do_unlink=True)
    else:
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(ob.data)
    bm.free()
    return ob

def studio(target, yaw, pitch, span, width, height, samples, gpu):
    section('Studio')
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=samples
    scene.cycles.max_bounces=6
    scene.cycles.transparent_max_bounces=16
    scene.cycles.use_denoising=True
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.016
    scene.cycles.sample_clamp_indirect=4
    scene.render.film_transparent=True
    scene.render.resolution_percentage=100
    scene.render.resolution_x,scene.render.resolution_y=width,height
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=94
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    if gpu:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type='OPTIX'
        prefs.refresh_devices()
        has_gpu=False
        for d in prefs.devices:
            d.use=d.type=='OPTIX'
            has_gpu|=d.use
        if has_gpu:
            scene.cycles.device='GPU'
            scene.cycles.denoiser='OPTIX'
    scene.world=bpy.data.worlds.new('Soft skylight')
    scene.world.color=(.115,.119,.137)
    target=xyz(target)
    def aim(ob,p):
        ob.location=p
        ob.rotation_euler=(target-p).to_track_quat('-Z','Y').to_euler()
    cam=link('Catalogue',bpy.data.cameras.new('Orthographic'))
    scene.camera=cam
    cam.data.type='ORTHO'
    cam.data.ortho_scale=span
    a,b=radians(yaw),radians(pitch)
    aim(cam,target+xyz((16*sin(a)*cos(b),16*sin(b),16*cos(a)*cos(b))))
    # Same framing for the editable file and all orthographic plates.
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.color_type='SINGLE'
            space.shading.single_color=(.58,.54,.48)
            space.shading.show_cavity=True
            space.region_3d.view_location=target
            space.region_3d.view_distance=span*1.3
            space.region_3d.view_perspective='CAMERA'
    # Light directions are relative to the lens, independent of the specimen's pose.
    def box(name,pos,power,color,w,h):
        l=bpy.data.lights.new(name,'AREA')
        l.shape='RECTANGLE'
        l.energy=power
        l.color=rgb(color)[:3]
        l.size,l.size_y=w,h
        aim(link(name,l), target+Matrix.Rotation(a,3,'Z')@xyz(pos))
    box('Warm key',(-3.8,5.8,4.4),716,'ffecd6',4.1,3.5)
    box('Silver edge',(3.4,3.5,-3.3),1050,'cce7ff',2.4,5)
    box('Strip',(-4,.2,-1),390,'f7d5bd',.66,4.1)
    box('Cool fill',(3,1,5.5),167,'d6e8ff',.86,4.1)
    box('Ember',(.8,-4,.1),80,'ff9062',2.8,.7)
    box('Blade kicker',(2.9,-1.7,4.3),95,'d0dfff',2.7,.46)
    return scene


def vein(points,level,name='Blood conduit',facets=18):
    """Use the same centre line on both wall and liquid to preserve bore on bends."""
    tube(glass,points,n=facets,name=name)
    if level > min(y-r for x,y,z,r in points):
        core=tube(blood,[(x,y,z,r*.91) for x,y,z,r in points],n=facets,name=name+' | bore')
        charge(core,level,(1,1,1),(0,0,0))
        bpy.data.objects.remove(core,do_unlink=True)
