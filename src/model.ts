import * as T from "three";

export const ivory = 0xfff5df,
  gold = 0xe3ac54,
  wine = 0x701732,
  pine = 0x22584c;
export const ball = new T.SphereGeometry(0.5, 24, 16);
export const bud = new T.IcosahedronGeometry(0.5, 1);
export const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 20);
export const ring = new T.TorusGeometry(1, 0.06, 10, 48);
const cube = new T.BoxGeometry();
const materials = new Map<number, T.MeshStandardMaterial>();
export type Point = [number, number, number];
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const node = new T.Group();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

export function part(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  shape: T.BufferGeometry = cube,
) {
  if (!materials.has(color)) {
    const metal = color === gold;
    materials.set(
      color,
      new T.MeshStandardMaterial({
        color,
        metalness: metal ? 0.85 : 0,
        roughness: metal ? 0.22 : 0.69,
      }),
    );
  }
  const mesh = new T.Mesh(shape, materials.get(color)!);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}

export function limb(
  parent: T.Group,
  color: number,
  a: Point,
  b: Point,
  width: number,
  shape: T.BufferGeometry = cylinder,
) {
  const start = new T.Vector3(...a);
  const direction = new T.Vector3(...b).sub(start);
  const center = start.addScaledVector(direction, 0.5);
  const mesh = part(
    parent,
    color,
    center.x,
    center.y,
    center.z,
    width,
    direction.length() + 0.012,
    width,
    shape,
  );
  mesh.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    direction.normalize(),
  );
  return mesh;
}

// Collapse rigid decorative assemblies, keeping the parent free to move.
export function batch(root: T.Group) {
  const sets = new Map<
    T.BufferGeometry,
    T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]
  >();
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    if (!sets.has(mesh.geometry)) sets.set(mesh.geometry, []);
    sets.get(mesh.geometry)!.push(mesh);
  });
  root.clear();
  for (const [geometry, items] of sets) {
    for (const metal of [true, false]) {
      const list = items.filter((m) => !!m.material.metalness === metal);
      if (!list.length) continue;
      const material = list[0].material.clone();
      material.color.set(0xffffff);
      const mesh = new T.InstancedMesh(geometry, material, list.length);
      list.forEach((item, i) => {
        mesh.setMatrixAt(
          i,
          new T.Matrix4().multiplyMatrices(inv, item.matrixWorld),
        );
        mesh.setColorAt(i, item.material.color);
      });
      root.add(mesh);
    }
  }
  return root;
}

export function flower(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  size: number,
  color = ivory,
) {
  const head = group(parent, x, y, z);
  head.scale.setScalar(size);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    part(
      head,
      color,
      0.28 * Math.cos(a),
      0.28 * Math.sin(a),
      0,
      0.56,
      0.39,
      0.31,
      bud,
    ).rotation.z = a;
  }
  part(head, gold, 0, 0, 0.17, 0.29, 0.29, 0.22, bud);
  return head;
}
