"""Run from repository root with blender -b -t 4 --python-exit-code 1 -P art/engine/build.py."""
import bpy as b, math as m, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
P=m.pi
X=(0,P/2,0)
Y=(P/2,0,0)
O=(0,0,0)
def paint(name,c,metal=.0,rough=.32):
    a=b.data.materials.new(name)
    a.diffuse_color=(*c,1)
    a.metallic=metal
    a.roughness=rough
    a.use_nodes=True
    shader=a.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value=(*c,1)
    shader.inputs["Metallic"].default_value=metal
    shader.inputs["Roughness"].default_value=rough
    return a
red=paint('Claret',(.105,.004,.012),.52,.23)
wine=paint('Oxblood',(.068,.005,.012),.31)
gold=paint('Brass',(.93,.47,.105),.82,.24)
rim=paint('Champagne',(1,.72,.28),.73,.21)
iron=paint('Gunmetal',(.026,.022,.027),.65)
steel=paint('Steel',(.27,.24,.21),.8)
glass=paint('Smoked glass',(.018,.045,.052),.45,.13)
light=paint('Ivory lens',(1,.78,.29))
light.use_nodes=True
bs=light.node_tree.nodes.get('Principled BSDF')
bs.inputs['Emission Color'].default_value=(1,.48,.09,1)
bs.inputs['Emission Strength'].default_value=7
group='Body'
def finish(a,r=0,smooth=True):
    obj=b.context.object
    obj.data.materials.append(a)
    obj['assembly']=group
    if smooth:
        for f in obj.data.polygons:
            f.use_smooth=len(f.vertices)==4
    if r:
        mod=obj.modifiers.new('Round','BEVEL')
        mod.width=r
        mod.segments=2
        mod.harden_normals=True
    return obj
def box(a,x,y,z,w,d,h,r=.015,rot=O):
    b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot)
    ob=b.context.object
    for v in ob.data.vertices:
        v.co.x*=w
        v.co.y*=d
        v.co.z*=h
    return finish(a,r,False)
def cyl(a,x,y,z,r,h,axis=O,n=32,edge=.009):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z),rotation=axis)
    return finish(a,edge)
def ball(a,x,y,z,r,n=16):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=8,radius=r,location=(x,y,z))
    return finish(a)
def bar(a,start,end,r):
    p,q=Vector(start),Vector(end)
    v=q-p
    cyl(a,*((p+q)/2),r,v.length,v.to_track_quat('Z','Y').to_euler(),12,0)
def ring(a,x,y,z,r,t,axis=Y):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=48,minor_segments=8,location=(x,y,z),rotation=axis)
    finish(a)
def frame(x,y,z,w,h,t=.021):
    for s in [-1,1]:
        box(gold,x+s*w/2,y,z,t,t,h,.005)
        box(gold,x,y,z+s*h/2,w,t,t,.005)
def wheel(x,s,r):
    global group
    group=f'Wheel_{x}_{s}'
    y=s*.82
    cyl(iron,x,y,r,r,.17,Y,48)
    cyl(wine,x,s*.918,r,r*.88,.05,Y)
    ring(gold,x,s*.95,r,r*.85,.025)
    for i in range(8):
        box(red,x,s*.96,r,r*1.64,.065,.063,.012,(0,i*P/8,0))
    cyl(gold,x,s*.997,r,r*.3,.09,Y)
    cyl(steel,x,s*1.05,r,r*.18,.045,Y)
    group='Body'
def undercarriage():
    global group
    box(iron,-.13,0,1.12,5.65,1.36,.43)
    box(wine,-.1,0,1.415,5.94,2.08,.17,.045)
    box(gold,-.1,0,1.51,5.98,2.1,.05)
    for s in [-1,1]:
        for x in [-2.26,-.87,.52]:
            wheel(x,s,.67)
        for x in [1.45,2.33]:
            wheel(x,s,.39)
        group='Link'+str(s)
        box(gold,-.87,s*1.1,.38,2.85,.095,.112,.03)
        box(iron,-.87,s*1.154,.38,2.32,.012,.034,.005)
        for x in [-2.26,-.87,.52]:
            cyl(rim,x,s*1.1,.38,.128,.15,Y)
            cyl(steel,x,s*1.19,.38,.067,.045,Y,8)
        group='Body'
        cyl(wine,1.61,s*.86,1.04,.23,.75,X)
        for x in [1.26,1.95]:
            cyl(gold,x,s*.86,1.04,.24,.04,X)
        bar(steel,(.52,s*1.19,.73),(1.37,s*.94,1.04),.044)
    box(red,2.81,0,1.12,.23,2.22,.32,.04)
    box(gold,3.36,0,.16,.14,2.32,.1)
    for i in range(-6,7):
        bar(red,(2.85,i*.145,.98),(3.36,i*.18,.18),.056)
    for s in [-1,1]:
        bar(rim,(2.85,s*.91,1),(3.36,s*1.13,.18),.039)
def cabin():
    box(red,-2.04,0,2.43,1.82,1.9,1.87,.075)
    for s in [-1,1]:
        frame(-2.04,s*.957,1.92,1.56,.54)
        for x in [-2.43,-1.65]:
            box(gold,x,s*.965,2.78,.677,.08,.87,.039)
            box(glass,x,s*1.01,2.78,.59,.03,.78,.014)
            box(gold,x,s*1.03,3.02,.61,.026,.027)
        for x in [-2.88,-1.2]:
            cyl(gold,x,s*.96,2.45,.032,1.72)
        for x in [-2.11,-1.97]:
            ring(rim,x,s*.975,1.92,.114,.016)
        for i in range(9):
            ball(gold,-2.83+.2*i,s*1.047,1.41,.026,8)
    for i in range(-10,11):
        y=i*.11
        z=3.57-.145*y*y
        box(wine,-2.04,y,z,2.25,.126,.11,.015,(-.28*y,0,0))
        for x in [-3.16,-.92]:
            box(gold,x,y,z,.043,.13,.075,.009,(-.28*y,0,0))
    for s in [-1,1]:
        cyl(gold,-2.04,s*1.15,3.38,.042,2.32,X)
def boiler():
    cyl(red,.65,0,2.27,.787,3.69,X,64,.04)
    for x in [-1.02,-.43,.77,1.71,2.37]:
        cyl(gold,x,0,2.27,.804,.068,X,64)
    for s in [-1,1]:
        bar(gold,(-1.12,s*.858,2.29),(2.4,s*.858,2.29),.024)
        for x in [-.96,.1,1.17,2.32]:
            ball(rim,x,s*.859,2.29,.05)
        cyl(gold,.59,s*.76,1.67,.05,3.51,X)
    for x,r,a in [(2.48,.799,iron),(2.56,.753,gold),(2.605,.69,wine),(2.67,.51,iron),(2.74,.433,gold),(2.82,.34,light)]:
        cyl(a,x,0,2.27,r,.11,X,64,.022)
    ring(rim,2.86,0,2.27,.355,.032,X)
    for i in range(16):
        ball(gold,2.67,.61*m.cos(i*P/8),2.27+.61*m.sin(i*P/8),.035,8)
    for x,r in [(-.64,.18),(.18,.27),(1.18,.2)]:
        cyl(gold,x,0,3.12,r,.38)
        ball(gold,x,0,3.29,r)
        cyl(rim,x,0,3.07,r+.045,.057)
    for z,r,h,a in [(3.08,.32,.14,gold),(3.47,.23,.73,iron),(3.8,.285,.1,gold),(3.93,.335,.18,iron),(4.04,.36,.06,gold),(4.075,.287,.026,iron)]:
        cyl(a,2.04,0,z,r,h)
undercarriage()
cabin()
boiler()
def batch():
    objs=list(S.objects)
    b.ops.object.select_all(action='SELECT')
    b.ops.object.convert(target='MESH')
    for name in sorted({o['assembly'] for o in objs}):
        b.ops.object.select_all(action='DESELECT')
        items=[o for o in S.objects if o['assembly']==name]
        for o in items:
            o.select_set(True)
        b.context.view_layer.objects.active=items[0]
        b.ops.object.join()
        items[0].name=name
batch()
b.ops.export_scene.gltf(filepath=os.path.abspath('public/engine.glb'),export_format='GLB')
floor=paint('Sage',(.18,.218,.154),0,.79)
box(floor,0,0,-.32,200,200,.1)
for i in range(-11,12):
    box(wine,i*.54,0,-.216,.32,2.58,.1)
for s in [-1,1]:
    box(steel,0,s*.82,-.08,14,.145,.16)
S.world=b.data.worlds.new('Studio')
S.world.color=(.42,.39,.36)
def point(o):
    o.rotation_euler=(Vector((0,0,1.85))-o.location).to_track_quat('-Z','Y').to_euler()
for pos,power,size,tint in [((4,3,6),1800,4,(1,.76,.42)),((-3,-4,7),880,5,(1,.88,.75)),((6,-6,4),440,3,(1,.9,.74))]:
    b.ops.object.light_add(type='AREA',location=pos)
    lamp=b.context.object
    point(lamp)
    lamp.data.energy=power*.7
    lamp.data.size=size
    lamp.data.shape="RECTANGLE"
    lamp.data.size_y=1.5
    lamp.data.color=tint
b.ops.object.camera_add(location=(8,-17,4.8))
S.camera=b.context.object
point(S.camera)
S.camera.data.lens=80
S.render.engine='CYCLES'
S.cycles.samples=18
S.cycles.use_denoising=False
S.render.resolution_x=1200
S.render.resolution_y=750
S.render.filepath=os.path.abspath('art/engine/studio.png')
b.ops.render.render(write_still=True)
