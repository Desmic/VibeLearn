import bpy, sys, math, mathutils
glb, out = sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
arm = next(o for o in sc.objects if o.type == 'ARMATURE')
act = arm.animation_data.action if arm.animation_data else None
fps = sc.render.fps
f0, f1 = (act.frame_range if act else (1, 1))
print('FPS', fps, 'range', f0, f1)
# ground and light
bpy.ops.mesh.primitive_plane_add(size=12)
bpy.ops.object.light_add(type='SUN', rotation=(0.8, 0.2, 0.6))
cam_d = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.lens = 35
def hips(f):
    sc.frame_set(int(round(f)))
    return arm.matrix_world @ arm.pose.bones['mixamorig:Hips'].head
# height from the rest pose
bb = [arm.matrix_world @ b.head_local for b in arm.data.bones] + [arm.matrix_world @ b.tail_local for b in arm.data.bones]
zmin = min(v.z for v in bb); zmax = max(v.z for v in bb); H = zmax - zmin
print('HEIGHT', round(H, 3), 'zmin', round(zmin, 3))
for o in sc.objects:
    if o.type == 'MESH' and o.name.startswith('Plane'): o.location.z = zmin
p0 = hips(f0); p1 = hips(f1)
print('HIPS start', [round(x, 3) for x in p0], 'end', [round(x, 3) for x in p1])
mid = (p0 + p1) / 2
# figure faces -Y in Blender after glTF import (glTF +Z forward); camera in front, a little to one side, fixed
cam.location = mathutils.Vector((mid.x + H * 0.55, mid.y - H * 1.9, zmin + H * 0.6))
look = mathutils.Vector((mid.x, mid.y, zmin + H * 0.5))
cam.rotation_euler = (look - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'BLENDER_WORKBENCH'
sc.display.shading.light = 'STUDIO'; sc.display.shading.show_shadows = True; sc.display.shading.color_type = 'SINGLE'
sc.render.resolution_x = 480; sc.render.resolution_y = 560; sc.render.film_transparent = False
times = [1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.5, 6.5, 7.9]
dur = (f1 - f0) / fps
print('DUR', round(dur, 3))
feet = []
for t in times:
    f = f0 + min(t, dur) * fps
    sc.frame_set(int(round(f)))
    lf = arm.matrix_world @ arm.pose.bones['mixamorig:LeftFoot'].head; rf = arm.matrix_world @ arm.pose.bones['mixamorig:RightFoot'].head
    hp = arm.matrix_world @ arm.pose.bones['mixamorig:Hips'].head; lh = arm.matrix_world @ arm.pose.bones['mixamorig:LeftHand'].head; rh = arm.matrix_world @ arm.pose.bones['mixamorig:RightHand'].head; print('HANDS %.2f Lhand-hips %s Rhand-hips %s' % (t, [round(x, 2) for x in (lh - hp)], [round(x, 2) for x in (rh - hp)]))
    print('T %.2f hips %s L %s R %s' % (t, [round(x, 2) for x in hp], [round(x, 2) for x in lf], [round(x, 2) for x in rf]))
    sc.render.filepath = '%s/t%05.2f.png' % (out, t)
    bpy.ops.render.render(write_still=True)
# foot slide: per frame, a foot lower than 6% of height above its own lowest point counts as planted; sum its horizontal travel
import collections
low = {}
tr = collections.defaultdict(list)
for f in range(int(f0), int(f1) + 1):
    sc.frame_set(f)
    for n in ('LeftFoot', 'RightFoot'):
        v = arm.matrix_world @ arm.pose.bones['mixamorig:' + n].head
        tr[n].append((f, v.copy()))
for n, L in tr.items():
    zl = min(v.z for _, v in L); slide = 0; planted = 0
    for (fa, a), (fb, b) in zip(L, L[1:]):
        if a.z < zl + 0.03 * H and b.z < zl + 0.03 * H:
            planted += 1; slide += ((a.x - b.x) ** 2 + (a.y - b.y) ** 2) ** .5
    print('SLIDE', n, 'planted frames', planted, 'of', len(L), 'horizontal travel while planted %.3f m (height %.2f m)' % (slide, H))
