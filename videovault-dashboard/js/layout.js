// Measurements shared by the building, the people, the lift and the camera.
export const W = 12, D = 7, H = 3.7, BACK = 2.7, BASE = 1.5, AISLE = 1.75, LIFT_X = 7.1;
/** Middle of floor f (0 = ground). f may be a fraction: that is where the lift is on its way. */
export const floorAt = f => ({ x: 0, y: BASE + f * H, z: -f * BACK });
