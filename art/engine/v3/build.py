"""Rebuild the review locomotive from the repo root with Blender 4.3."""
import os
from math import pi, sin, cos, radians
import bpy
import bmesh
from mathutils import Vector, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
X, Y, Z = (0, pi/2, 0), (pi/2, 0, 0), (0, 0, 0)
parts = {}
materials = []

def paint(name, hexcode, metal, rough, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes["Principled BSDF"]
    rgb = [((int(hexcode[i:i+2],16)/255 + .055)/1.055)**2.4 for i in (0,2,4)]
    shader.inputs["Base Color"].default_value = (*rgb,1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rough
    if emission:
        shader.inputs["Emission Color"].default_value = (*rgb,1)
        shader.inputs["Emission Strength"].default_value = emission
    if name in ("Claret", "Merlot"):
        shader.inputs["Coat Weight"].default_value = .45
        shader.inputs["Coat Roughness"].default_value = .2
    materials.append(mat)
    return len(materials)-1

red = paint("Claret","661328",.1,.27)
wine = paint("Merlot","46091A",.14,.32)
gold = paint("Brass","E5AB50",.95,.24)
rim = paint("Champagne","FFCD73",.88,.2)
iron = paint("Gunmetal","282329",.65,.42)
steel = paint("Steel","A69D91",.9,.30)
black = paint("Recess","160F16",.18,.55)
spoke = paint("Crimson","982238",.24,.26)
amber = paint("Amber","FF850C",.08,.26,.92)
lens = paint("Lens","FFDC76",.08,.15,4)
drivers = (1.55,2.61,3.67)
axles = (*drivers,5,6.12)
sides = (-1,1)

def assembly(name, origin=Z):
    global mesh, pivot
    mesh = bmesh.new()
    pivot = Vector(origin)
    parts[name] = mesh,pivot

def emit(shape, material, pos, rot=Z, smooth=False, bevel=0):
    mat = Euler(rot).to_matrix()
    offset = Vector(pos)-pivot
    if bevel:
        bmesh.ops.bevel(shape,geom=list(shape.edges),offset=bevel,segments=1,
                        affect='EDGES',clamp_overlap=True)
    for v in shape.verts:
        v.co = mat @ v.co + offset
    # Copy only this component, preserving flat ends on turned parts.
    verts = {v:mesh.verts.new(v.co) for v in shape.verts}
    for face in shape.faces:
        f = mesh.faces.new([verts[v] for v in face.verts])
        f.material_index = material
        f.smooth = smooth and len(f.verts)==4
    shape.free()

def box(a,x,y,z,w,d,h,r=.006,rot=Z):
    geom = bmesh.new()
    bmesh.ops.create_cube(geom,size=1)
    for v in geom.verts:
        v.co.x *= w
        v.co.y *= d
        v.co.z *= h
    emit(geom,a,(x,y,z),rot,bevel=r)

def cyl(a,x,y,z,r,h,axis=Z,n=32,edge=.004,top=None):
    if r < .14:
        edge = 0
        n = min(n,16)
    geom = bmesh.new()
    bmesh.ops.create_cone(geom,cap_ends=True,cap_tris=False,segments=n,
                          radius1=r,radius2=top or r,depth=h)
    emit(geom,a,(x,y,z),axis,True,edge)

def bead(a,x,y,z,r,n=8):
    geom = bmesh.new()
    bmesh.ops.create_uvsphere(geom,u_segments=n,v_segments=max(4,n//2),radius=r)
    emit(geom,a,(x,y,z),smooth=True)

def bar(a,start,end,r):
    p,q = Vector(start),Vector(end)
    v = q-p
    cyl(a,*((p+q)/2),r,v.length,v.to_track_quat('Z','Y').to_euler(),10,0)

def hoop(a,x,y,z,r,t,axis=Y,n=40):
    geom = bmesh.new()
    loops = []
    for i in range(n):
        angle = i*2*pi/n
        loop = []
        for j in range(6):
            radius = r+t*cos(j*pi/3)
            loop.append(geom.verts.new((radius*cos(angle),radius*sin(angle),t*sin(j*pi/3))))
        loops.append(loop)
    for i in range(n):
        for j in range(6):
            geom.faces.new([loops[i-1][j-1],loops[i][j-1],loops[i][j],loops[i-1][j]])
    emit(geom,a,(x,y,z),axis,True)

def window(origin, rear=False):
    def pane(a,u,v,w,h,depth,offset):
        x,y,z = origin
        if rear:
            box(a,x-offset,y+u,z+v,depth,w,h,.008)
        else:
            box(a,x+u,y+(1 if y>0 else -1)*offset,z+v,w,depth,h,.008)
    pane(black,0,0,.523,.664,.04,0)
    pane(gold,0,0,.49,.63,.035,.024)
    pane(wine,0,0,.45,.59,.024,.045)
    pane(amber,0,0,.396,.54,.01,.059)
    for j in range(2):
        for k in sides:
            pane(gold,k*(.168-j*.021),0,.014,.52,.012,.067)
    pane(gold,0,0,.02,.55,.025,.072)
    pane(gold,0,0,.405,.022,.025,.072)
    for s in sides:
        pane(rim,s*.19,0,.019,.53,.014,.068)

def seal(x,y,z,rear=False):
    def pt(u,v):
        if rear:
            return (x,y+u,z+v)
        return (x+u,y,z+v)
    for s in sides:
        hoop(rim,*pt(s*.052,0),.09,.012,X if rear else Y,24)
        bar(gold,pt(-.56,s*.21),pt(.56,s*.21),.01)
        bar(gold,pt(s*.59,-.18),pt(s*.59,.18),.01)
        for k in sides:
            bead(rim,*pt(s*.568,k*.184),.024)
        bar(rim,pt(s*.18,-.026),pt(s*.295,.023),.009)
        bead(gold,*pt(s*.3,.023),.018)

def arch(a, x, length, rise):
    geom = bmesh.new()
    previous = []
    for i in range(33):
        y = (i - 16)/16
        z = rise - .217*y*y
        section = [geom.verts.new((x+dx,y,z+dz))
                   for dx,dz in [(0,0),(length,0),(length,-.085),(0,-.085)]]
        if previous:
            for j in range(4):
                geom.faces.new((previous[j-1],previous[j],section[j],section[j-1]))
        if i in (0,32):
            geom.faces.new(section)
        previous = section
    bmesh.ops.recalc_face_normals(geom,faces=list(geom.faces))
    emit(geom,a,Z)

def roof():
    arch(wine,.037,2.426,2.56)
    for x in (0,2.463):
        arch(gold,x,.037,2.56)
    for s in sides:
        cyl(rim,1.25,s*.997,2.302,.025,2.49,X,16)
    for i in range(8):
        for s in sides:
            bead(gold,.596+.196*i,s*.849,2.24,.012)
    for x in (.91,1.49):
        box(iron,x,0,2.556,.33,.36,.064,.021)
        box(gold,x,0,2.594,.35,.38,.024,.01)

def cabin():
    box(red,1.28,0,1.672,1.62,1.59,1.52,.036)
    box(wine,1.28,0,.928,1.72,1.71,.095,.018)
    for s in sides:
        box(wine,1.28,s*.8,1.245,1.25,.025,.478,.01)
        seal(1.28,s*.822,1.245)
        for x in (.947,1.61):
            window((x,s*.8,1.885))
        for x in (.527,2.03):
            cyl(gold,x,s*.808,1.63,.018,1.285,Z,12,0)
            for j in range(6):
                bead(gold,x+.04,s*.808,1.06+j*.215,.012)
        bar(rim,(.32,s*.815,1.02),(.32,s*.815,1.71),.021)
        for z in (1.02,1.71):
            bar(gold,(.32,s*.815,z),(.51,s*.815,z),.022)
            bead(rim,.32,s*.815,z,.042)
        window((.46,s*.343,1.89),True)
        box(red,.32,s*.63,.57,.15,.17,.29)
    seal(.459,0,1.244,True)
    box(wine,.35,0,.742,.26,1.82,.179)
    box(iron,.22,0,.65,.44,.22,.138)
    roof()

def boiler():
    cyl(red,3.75,0,1.59,.54,3.48,X,64,.016)
    for x in (2.21,3.12,4.47):
        cyl(gold,x,0,1.59,.556,.067,X,64)
        hoop(rim,x-.026,0,1.59,.555,.009,X)
    for s in sides:
        bar(gold,(2.13,s*.63,1.68),(6.05,s*.63,1.68),.022)
        for x in (2.31,3.88,5.42,6.04):
            bar(iron,(x,s*.52,1.68),(x,s*.63,1.68),.021)
            bead(rim,x,s*.63,1.68,.046,12)
        bar(gold,(2.12,s*.62,1.146),(5.16,s*.62,1.146),.024)
        for x in (2.48,3.7,4.8):
            cyl(rim,x,s*.62,1.146,.033,.035,X,12,0)
        for x in (2.39,2.545):
            cyl(gold,x,.14*s,2.185,.048,.25)
            cyl(rim,x,.14*s,2.314,.067,.036)
    for x,r,h in [(3.92,.302,2.42),(5.076,.145,2.256)]:
        cyl(gold,x,0,(2.07+h)/2,r,h-2.07)
        bead(gold,x,0,h,r,24)
        for z in (2.14,h):
            cyl(rim,x,0,z,r+.024,.048)
        bead(rim,x,0,h+r,.038)
    cyl(iron,5.948,0,1.59,.555,1.09,X,64,.019)
    for x in (5.45,6.4):
        cyl(gold,x,0,1.59,.566,.039,X,64)
    for z,r,h,a in [(2.16,.32,.082,iron),(2.4,.233,.46,iron),(2.634,.274,.126,gold),
                     (2.716,.313,.061,iron),(2.758,.34,.045,gold),(2.778,.249,.004,black)]:
        cyl(a,5.9,0,z,r,h,Z,40)
    hoop(rim,5.9,0,2.765,.327,.014,Z)
    lamp()

def lamp():
    for x,r,h,a in [(6.492,.547,.122,iron),(6.552,.476,.044,gold),(6.586,.453,.072,iron),
                    (6.636,.363,.088,gold),(6.7,.314,.072,rim),(6.742,.275,.028,lens)]:
        cyl(a,x,0,1.59,r,h,X,56,.01)
    for i in range(20):
        angle = pi*i/10
        bead(gold,6.557,.506*cos(angle),1.59+.506*sin(angle),.021)
        for x in (5.53,6.321):
            bead(steel,x,.555*cos(angle),1.59+.555*sin(angle),.019)
    for r in (.125,.21,.284):
        hoop(rim,6.755,0,1.59,r,.011,X)
    box(iron,6.38,0,2.17,.09,.08,.16)
    cyl(gold,6.38,0,2.286,.132,.117,X)
    cyl(amber,6.442,0,2.286,.098,.012,X)

def running_gear():
    for x in axles:
        height = .5 if x in drivers else .25
        cyl(steel,x,0,height,.085,1.29,Y,20)
    box(iron,5.555,0,.34,1.59,.896,.17)
    for s in sides:
        for x in axles[3:]:
            box(iron,x,s*.476,.472,.184,.18,.483)
            bar(steel,(x-.33,s*.506,.697),(x,s*.506,.32),.043)
            bar(steel,(x+.33,s*.506,.697),(x,s*.506,.32),.043)
        for x in drivers:
            box(iron,x,s*.48,.702,.23,.19,.453)
        for x in (2.08,3.14,4.22):
            for j in range(3):
                box(steel,x,s*.559,.844+j*.029,.329-.046*j,.075,.018,0)
            box(gold,x,s*.57,.865,.036,.093,.11)
        for x in (4.512,4.594):
            cyl(gold,x,s*.724,.93,.027,.167,Z,12,0)
        for x in (.84,1.64):
            bar(gold,(x,s*.665,.832),(x,s*.665,.624),.031)
        box(iron,.763,s*.726,.444,.44,.265,.068)
        box(gold,.763,s*.726,.487,.438,.267,.026)
        box(iron,.762,s*.635,.646,.174,.067,.377)

def chassis():
    running_gear()
    box(iron,3.51,0,.885,5.94,1.148,.26)
    box(iron,4.14,0,1.036,4.11,1.638,.092)
    box(gold,4.14,0,1.09,4.12,1.646,.021)
    box(iron,4.14,0,1.104,4.09,1.604,.014,0)
    for s in sides:
        bar(rim,(6.19,s*.82,1.087),(6.443,s*.82,.805),.017)
        cyl(iron,5.566,s*.72,.755,.245,.888,X)
        cyl(gold,5.566,s*.72,.755,.249,.588,X)
        for x in (5.199,5.278,5.86,5.939):
            cyl(gold,x,s*.72,.755,.254,.043,X)
        cyl(gold,5.16,s*.72,.755,.078,.39,X)
        bar(gold,(4.46,s*.728,.865),(5.21,s*.728,.865),.019)
        bar(gold,(4.46,s*.728,.642),(5.21,s*.728,.642),.019)
    pilot()

# Dimensions in driving wheel diameters above the rail head.
PILOT_CLEARANCE = .135
BEAM_HEIGHT = .096
BEAM_Z = PILOT_CLEARANCE + BEAM_HEIGHT/2

def pilot_beam(material, x, depth, height, width, rake, edge):
    # Split the box before bending it, so both wings share the center vertices.
    geom = bmesh.new()
    bmesh.ops.create_cube(geom,size=1)
    bmesh.ops.bisect_plane(geom,geom=list(geom.edges)+list(geom.faces),
                          plane_co=Z,plane_no=(0,1,0),dist=1e-6)
    for v in geom.verts:
        v.co.y *= 2*width
        v.co.x = v.co.x*depth - rake*abs(v.co.y)/.96
        v.co.z *= height
    emit(geom,material,(x,0,BEAM_Z),bevel=edge)

def pilot():
    # The front beam sits directly below the lamp. Leave the grille open.
    box(iron,6.49,0,.647,.31,1.41,.226,.018)
    box(black,6.46,0,.377,.173,1.38,.378,.014)
    box(red,6.565,0,.731,.426,1.88,.141,.018)
    box(wine,6.775,0,.724,.025,1.812,.081,.009)
    box(gold,6.563,0,.805,.401,1.849,.012,.004)
    box(wine,6.561,0,.814,.38,1.815,.012,.004)
    # A shallow V spreads the bars in profile and deflects debris to the sides.
    rake = .29
    pilot_beam(red,7.33,.132,BEAM_HEIGHT,.96,rake,.009)
    pilot_beam(wine,7.396,.008,.049,.929,rake,.003)
    for i in range(-4,5):
        start = Vector((6.698,i*.191,.688))
        end = Vector((7.316-rake*abs(i*.225)/.96,i*.225,BEAM_Z+.022))
        delta = end-start
        rotation = delta.to_track_quat('X','Z').to_euler()
        box(red,*((start+end)/2),delta.length,.086,.052,.009,rotation)
    for s in sides:
        # Side brackets, with brass edging continuous with the running board.
        bar(iron,(6.18,s*.773,1.044),(6.452,s*.773,.775),.06)
        bar(gold,(6.398,s*.426,.94),(6.562,s*.426,.94),.028)
        bead(gold,6.562,s*.426,.94,.032)
        cyl(gold,6.562,s*.426,.874,.028,.13,Z,12)
        cyl(iron,6.562,s*.426,.823,.053,.043,Z,16)
        for x,z,y in [(6.788,.725,.826),(7.33-rake*.902/.96+.07,BEAM_Z,.902)]:
            cyl(rim,x,s*y,z,.018,.008,X,8,0)

def wheel(i,x,s):
    r = .5 if i<3 else .25
    assembly(f'Wheel_{i}_{s}',(x,s*.64,r))
    cyl(iron,x,s*.64,r,r,.114,Y,48,0)
    cyl(wine,x,s*.703,r,.906*r,.028,Y,40)
    hoop(gold,x,s*.723,r,.89*r,.013)
    hoop(spoke,x,s*.722,r,.796*r,.012)
    for k in range(8):
        box(spoke,x,s*.736,r,1.555*r,.038,r*.086,.004,(0,k*pi/8,0))
    cyl(red,x,s*.752,r,.233*r,.056,Y,24)
    cyl(gold,x,s*.782,r,.175*r,.037,Y,24)
    cyl(steel,x,s*.807,r,.093*r,.021,Y,8,0)
    if i < 3:
        box(spoke,x+.1,s*.758,r,.221,.047,.119,.012)
        cyl(steel,x+.18,s*.793,r,.048,.061,Y,16,0)

def motion(s):
    # Zero rotation at export. The web rig sets both crank phases at load.
    assembly(f'Link_{s}',(1.55,s*.852,.5))
    box(gold,2.61,s*.852,.5,2.12,.054,.083,.012)
    box(wine,2.61,s*.881,.5,2.07,.007,.023,0)
    for x in drivers:
        cyl(gold,x,s*.846,.5,.099,.127,Y,24)
        cyl(rim,x,s*.913,.5,.073,.021,Y,24)
        cyl(steel,x,s*.928,.5,.039,.02,Y,8)
    assembly(f'Rod_{s}',(3.67,s*.958,.5))
    box(steel,4.22,s*.958,.5,1.1,.055,.078,.009)
    box(gold,4.22,s*.99,.5,1.1,.014,.024,0)
    for x in (3.67,4.77):
        cyl(gold,x,s*.965,.5,.086,.079,Y,24)
        cyl(iron,x,s*1.009,.5,.04,.021,Y,8)
    assembly(f'Slider_{s}',(4.77,s*.72,.755))
    box(gold,4.77,s*.809,.755,.118,.238,.199)
    cyl(steel,5.058,s*.72,.755,.039,.576,X,16)
    box(steel,4.77,s*.894,.624,.094,.061,.316)
    cyl(rim,4.77,s*.935,.5,.055,.074,Y,16)

def export(filename='engine-v3.glb', anchors=(('Exhaust',(5.9,0,2.78)),('Hitch',(0,0,.65)))):
    for name,(bm,origin) in parts.items():
        data = bpy.data.meshes.new(name)
        used = sorted(set(f.material_index for f in bm.faces))
        for index in used:
            data.materials.append(materials[index])
        for f in bm.faces:
            f.material_index = used.index(f.material_index)
        bm.to_mesh(data)
        bm.free()
        obj = bpy.data.objects.new(name,data)
        obj.location = origin
        scene.collection.objects.link(obj)
    for name,loc in anchors:
        obj = bpy.data.objects.new(name,None)
        obj.location = loc
        scene.collection.objects.link(obj)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/'+filename),export_format='GLB')

if __name__ == "__main__":
    assembly("Body")
    chassis()
    cabin()
    boiler()
    for side in sides:
        for index,axle in enumerate(axles):
            wheel(index,axle,side)
        motion(side)
    export()
