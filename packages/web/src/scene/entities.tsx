import type * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Option from "effect/Option";
import { useMemo } from "react";
import {
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
} from "three";

import {
  entityInstances,
  fruitSizeAt,
  lastArrival,
  lastRipening,
  placeAt,
} from "./entity-instances.ts";
import type { EntityInstance, ModelGroup } from "./entity-instances.ts";
import { Instances } from "./instanced.tsx";
import type { Paint, Place } from "./instanced.tsx";
import { modelGeometry } from "./model-geometry.ts";
import type { FruitGeometry } from "./model-geometry.ts";

const lit = new MeshLambertMaterial({ flatShading: true, vertexColors: true });

const glowing = new MeshBasicMaterial({
  toneMapped: false,
  vertexColors: true,
});

const UP = new Vector3(0, 1, 0);
const position = new Vector3();
const turn = new Quaternion();
const size = new Vector3();
const inModel = new Matrix4();
const noTurn = new Quaternion();

const placeEntity: Place<EntityInstance> = (instance, matrix, now) => {
  const { heading, x, y, z } = placeAt(instance, now);

  matrix.compose(
    position.set(x, y, z),
    turn.setFromAxisAngle(UP, heading),
    size.setScalar(instance.scale)
  );
};

const placeFruit = (at: FruitGeometry["at"]) => {
  const place: Place<EntityInstance> = (instance, matrix, now) => {
    placeEntity(instance, matrix, now);

    matrix.multiply(
      inModel.compose(
        position.set(...at),
        noTurn,
        size.setScalar(fruitSizeAt(instance, now))
      )
    );
  };

  return place;
};

const shadeEntity: Paint<EntityInstance> = (instance, color) => {
  color.setScalar(instance.shade);
};

const unshaded: Paint<EntityInstance> = (_instance, color) => {
  color.setScalar(1);
};

const ModelInstances = ({ group }: { readonly group: ModelGroup }) => {
  const geometry = modelGeometry(group.model);

  const movingUntil = useMemo(
    () => lastArrival(group.instances),
    [group.instances]
  );

  return (
    <>
      {Option.isSome(geometry.lit) ? (
        <Instances
          castShadow
          geometry={geometry.lit.value}
          items={group.instances}
          material={lit}
          movingUntil={movingUntil}
          paint={shadeEntity}
          place={placeEntity}
          receiveShadow
        />
      ) : null}
      {Option.isSome(geometry.glowing) ? (
        <Instances
          geometry={geometry.glowing.value}
          items={group.instances}
          material={glowing}
          movingUntil={movingUntil}
          paint={unshaded}
          place={placeEntity}
        />
      ) : null}
      {Arr.map(geometry.fruit, (fruit, index) => (
        <FruitInstances
          fruit={fruit}
          instances={group.instances}
          key={index}
          movingUntil={movingUntil}
        />
      ))}
    </>
  );
};

const latest = (a: Option.Option<number>, b: Option.Option<number>) => {
  const times = Arr.getSomes([a, b]);

  return times.length === 0
    ? Option.none<number>()
    : Option.some(Math.max(...times));
};

const FruitInstances = ({
  fruit,
  instances,
  movingUntil,
}: {
  readonly fruit: FruitGeometry;
  readonly instances: readonly EntityInstance[];
  readonly movingUntil: Option.Option<number>;
}) => {
  const place = useMemo(() => placeFruit(fruit.at), [fruit.at]);

  const growingUntil = useMemo(
    () => latest(movingUntil, lastRipening(instances)),
    [instances, movingUntil]
  );

  return fruit.glow ? (
    <Instances
      geometry={fruit.geometry}
      items={instances}
      material={glowing}
      movingUntil={growingUntil}
      paint={unshaded}
      place={place}
    />
  ) : (
    <Instances
      castShadow
      geometry={fruit.geometry}
      items={instances}
      material={lit}
      movingUntil={growingUntil}
      paint={shadeEntity}
      place={place}
      receiveShadow
    />
  );
};

/**
 * Every entity but the floors and liquids, drawn with one instanced mesh per
 * painted model and material rather than one component per entity. Rebuilt
 * only when the entities change; an entity on a walk is placed from the
 * clock on every frame until it arrives, and the fruit of one that bears
 * something is sized from the clock until it is ripe.
 */
export const Entities = ({ world }: { readonly world: World.World }) => {
  const { entities } = world;
  const groups = useMemo(() => entityInstances({ entities }), [entities]);

  return (
    <group>
      {Arr.map(groups, (group) => (
        <ModelInstances group={group} key={group.model.key} />
      ))}
    </group>
  );
};
