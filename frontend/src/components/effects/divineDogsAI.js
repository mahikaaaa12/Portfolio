/**
 * Autonomous AI State Machine & Stride-Coupled Kinematics for Megumi's Divine Dogs
 * Supports independent 6-state behavior without user input:
 * IDLE -> SELECTING_DESTINATION -> TURNING -> WALKING -> (INTERACTING -> RETURNING_TO_EXPLORATION)
 */

export const AI_STATES = {
  IDLE: 'IDLE',
  SELECTING_DESTINATION: 'SELECTING_DESTINATION',
  TURNING: 'TURNING',
  WALKING: 'WALKING',
  INTERACTING: 'INTERACTING',
  RETURNING_TO_EXPLORATION: 'RETURNING_TO_EXPLORATION',
};

const PERSONALITY_PROFILES = {
  black: {
    baseSpeed: 46,       // Slightly more energetic
    turnSpeed: 2.8,      // Deliberate crisp direction changes
    strideLength: 48,
    minIdleSec: 1.4,
    maxIdleSec: 2.8,
    edgeBias: 0.68,      // Prefers patrolling perimeter lanes
    approachChance: 0.18,
  },
  white: {
    baseSpeed: 34,       // Calmer walking speed
    turnSpeed: 2.1,      // Smooth composed turns
    strideLength: 42,
    minIdleSec: 2.4,
    maxIdleSec: 4.4,     // Longer relaxed idle breaks
    edgeBias: 0.25,      // Explores central lanes more often
    approachChance: 0.42, // Occasionally approaches the black dog
  },
};

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

export function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function getArenaBounds(width, isMobile) {
  const padX = isMobile ? 54 : 88;
  const minX = Math.min(width * 0.25, padX);
  const maxX = Math.max(minX + 40, width - padX);
  const minZ = isMobile ? -14 : -26;
  const maxZ = isMobile ? 16 : 30;
  return { minX, maxX, minZ, maxZ };
}

export function createAutonomousSimulation(width, isMobile) {
  const { minX, maxX } = getArenaBounds(width, isMobile);
  const span = maxX - minX;

  return {
    lastInteractionTime: -8,
    elapsed: 0,
    black: {
      id: 'black',
      x: minX + span * 0.16,
      z: -10,
      targetX: minX + span * 0.36,
      targetZ: -12,
      yaw: 0.12, // Facing toward right (+X)
      targetYaw: 0.12,
      gaitPhase: 0.2,
      idlePhase: 0.4,
      headYaw: 0,
      targetHeadYaw: 0,
      headGlanceTimer: 1.4,
      earTwitch: 0,
      tailPhase: 0.3,
      state: AI_STATES.WALKING,
      stateTimer: 3.5,
      personality: PERSONALITY_PROFILES.black,
    },
    white: {
      id: 'white',
      x: minX + span * 0.84,
      z: 10,
      targetX: minX + span * 0.62,
      targetZ: 6,
      yaw: Math.PI - 0.15, // Facing toward left (-X)
      targetYaw: Math.PI - 0.15,
      gaitPhase: 1.8,
      idlePhase: 2.1,
      headYaw: 0,
      targetHeadYaw: 0,
      headGlanceTimer: 2.0,
      earTwitch: 0,
      tailPhase: 1.9,
      state: AI_STATES.IDLE,
      stateTimer: 1.8,
      personality: PERSONALITY_PROFILES.white,
    },
  };
}

function chooseDestination(dog, otherDog, bounds, isMobile) {
  const { minX, maxX, minZ, maxZ } = bounds;
  const span = maxX - minX;
  const profile = dog.personality;

  // White dog occasionally approaches Black dog; Black occasionally checks in
  const canApproach =
    !isMobile &&
    otherDog.state !== AI_STATES.INTERACTING &&
    Math.random() < profile.approachChance;

  if (canApproach) {
    const gap = 128;
    const side = dog.x < otherDog.x ? -1 : 1;
    const tx = Math.max(minX, Math.min(maxX, otherDog.x + side * gap));
    const tz = Math.max(minZ, Math.min(maxZ, otherDog.z + randomRange(-10, 10)));
    return { tx, tz };
  }

  let tx;
  if (Math.random() < profile.edgeBias) {
    // Perimeter zone exploration (left 28% or right 28% or deep outer corners)
    const goLeft = dog.x > minX + span * 0.5 ? Math.random() < 0.72 : Math.random() < 0.35;
    tx = goLeft
      ? randomRange(minX, minX + span * 0.32)
      : randomRange(maxX - span * 0.32, maxX);
  } else {
    // Open exploration across full arena width, avoiding standing directly on top of companion
    tx = randomRange(minX, maxX);
  }

  if (Math.abs(tx - dog.x) < 55) {
    tx = dog.x < minX + span * 0.5
      ? Math.min(maxX, dog.x + randomRange(85, 160))
      : Math.max(minX, dog.x - randomRange(85, 160));
  }

  const tz = profile.edgeBias > 0.5
    ? (Math.random() < 0.5 ? randomRange(minZ, minZ * 0.35) : randomRange(maxZ * 0.45, maxZ))
    : randomRange(minZ * 0.65, maxZ * 0.75);

  return { tx, tz };
}

function stepSingleDog(dog, otherDog, dt, bounds, sim, isMobile) {
  const profile = dog.personality;
  const minSeparation = isMobile ? 86 : 118;

  dog.stateTimer -= dt;
  dog.idlePhase += dt * 2.1;
  dog.tailPhase += dt * (dog.state === AI_STATES.WALKING ? 4.4 : dog.state === AI_STATES.INTERACTING ? 5.6 : 2.5);

  // Subtle independent head glances and ear reactions while idle or interacting
  dog.headGlanceTimer -= dt;
  if (dog.headGlanceTimer <= 0) {
    dog.headGlanceTimer = randomRange(1.2, 2.8);
    if (dog.state === AI_STATES.IDLE || dog.state === AI_STATES.INTERACTING) {
      dog.targetHeadYaw = randomRange(-0.32, 0.32);
      dog.earTwitch = randomRange(-0.14, 0.14);
    } else {
      dog.targetHeadYaw = 0;
      dog.earTwitch = 0;
    }
  }
  dog.headYaw += (dog.targetHeadYaw - dog.headYaw) * Math.min(1, dt * 4.2);
  dog.earTwitch *= Math.max(0, 1 - dt * 3.0);

  switch (dog.state) {
    case AI_STATES.IDLE: {
      if (dog.stateTimer <= 0) {
        dog.state = AI_STATES.SELECTING_DESTINATION;
        dog.stateTimer = 0.15;
      }
      break;
    }

    case AI_STATES.SELECTING_DESTINATION: {
      const { tx, tz } = chooseDestination(dog, otherDog, bounds, isMobile);
      dog.targetX = tx;
      dog.targetZ = tz;
      dog.targetYaw = Math.atan2(tz - dog.z, tx - dog.x);
      dog.state = AI_STATES.TURNING;
      dog.stateTimer = 1.6;
      break;
    }

    case AI_STATES.TURNING: {
      const diff = normalizeAngle(dog.targetYaw - dog.yaw);
      const maxTurn = profile.turnSpeed * dt;
      // Subtle in-place stepping weight shift while rotating
      dog.gaitPhase += Math.min(Math.abs(diff), maxTurn) * 2.2;

      if (Math.abs(diff) <= maxTurn) {
        dog.yaw = normalizeAngle(dog.targetYaw);
        dog.state = AI_STATES.WALKING;
        dog.stateTimer = 6.5;
      } else {
        dog.yaw = normalizeAngle(dog.yaw + Math.sign(diff) * maxTurn);
      }
      break;
    }

    case AI_STATES.WALKING: {
      const dx = dog.targetX - dog.x;
      const dz = dog.targetZ - dog.z;
      const distToTarget = Math.hypot(dx, dz);

      // Avoid walking into the other dog
      const sepX = dog.x - otherDog.x;
      const sepZ = dog.z - otherDog.z;
      const distBetween = Math.hypot(sepX, sepZ);

      if (
        !isMobile &&
        distBetween < minSeparation + 18 &&
        sim.elapsed - sim.lastInteractionTime > 9 &&
        otherDog.state !== AI_STATES.INTERACTING
      ) {
        // Trigger mutual companion interaction pause
        sim.lastInteractionTime = sim.elapsed;
        const holdTime = randomRange(2.1, 3.1);
        dog.targetYaw = Math.atan2(otherDog.z - dog.z, otherDog.x - dog.x);
        otherDog.targetYaw = Math.atan2(dog.z - otherDog.z, dog.x - otherDog.x);
        dog.state = AI_STATES.INTERACTING;
        dog.stateTimer = holdTime;
        otherDog.state = AI_STATES.INTERACTING;
        otherDog.stateTimer = holdTime;
        break;
      }

      const speedScale = isMobile ? 0.72 : 1;
      const stepDist = profile.baseSpeed * speedScale * dt;

      if (distToTarget <= stepDist + 3 || dog.stateTimer <= 0) {
        if (distToTarget <= stepDist + 3) {
          dog.x = Math.max(bounds.minX, Math.min(bounds.maxX, dog.targetX));
          dog.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, dog.targetZ));
        }
        dog.state = AI_STATES.IDLE;
        dog.stateTimer = randomRange(profile.minIdleSec, profile.maxIdleSec);
        break;
      }

      const desiredYaw = Math.atan2(dz, dx);
      const yawDiff = normalizeAngle(desiredYaw - dog.yaw);
      dog.yaw = normalizeAngle(dog.yaw + Math.sign(yawDiff) * Math.min(Math.abs(yawDiff), profile.turnSpeed * 0.9 * dt));

      const moveX = (dx / distToTarget) * stepDist;
      const moveZ = (dz / distToTarget) * stepDist;

      // Soft repulsion if dogs get too close while crossing paths
      let repelX = 0;
      let repelZ = 0;
      if (distBetween < minSeparation && distBetween > 1) {
        const push = ((minSeparation - distBetween) / minSeparation) * stepDist * 1.4;
        repelX = (sepX / distBetween) * push;
        repelZ = (sepZ / distBetween) * push;
      }

      const nextX = Math.max(bounds.minX, Math.min(bounds.maxX, dog.x + moveX + repelX));
      const nextZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, dog.z + moveZ + repelZ));
      const actualMoved = Math.hypot(nextX - dog.x, nextZ - dog.z);

      dog.x = nextX;
      dog.z = nextZ;

      // Lock gait frequency directly to actual ground distance traveled so paws never slide
      dog.gaitPhase += (actualMoved / profile.strideLength) * Math.PI * 2;
      break;
    }

    case AI_STATES.INTERACTING: {
      const faceCompanion = Math.atan2(otherDog.z - dog.z, otherDog.x - dog.x);
      const diff = normalizeAngle(faceCompanion - dog.yaw);
      dog.yaw = normalizeAngle(dog.yaw + Math.sign(diff) * Math.min(Math.abs(diff), profile.turnSpeed * dt));

      if (dog.stateTimer <= 0) {
        dog.state = AI_STATES.RETURNING_TO_EXPLORATION;
        dog.stateTimer = randomRange(0.35, 0.7);
      }
      break;
    }

    case AI_STATES.RETURNING_TO_EXPLORATION: {
      if (dog.stateTimer <= 0) {
        dog.state = AI_STATES.SELECTING_DESTINATION;
        dog.stateTimer = 0.1;
      }
      break;
    }

    default: {
      dog.state = AI_STATES.IDLE;
      dog.stateTimer = 1.5;
    }
  }
}

export function stepAutonomousSimulation(sim, dt, width, isMobile) {
  sim.elapsed += dt;
  const bounds = getArenaBounds(width, isMobile);
  stepSingleDog(sim.black, sim.white, dt, bounds, sim, isMobile);
  stepSingleDog(sim.white, sim.black, dt, bounds, sim, isMobile);
}
