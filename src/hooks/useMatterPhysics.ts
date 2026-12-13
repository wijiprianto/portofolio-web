'use client';

import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useReducedMotion } from './useReducedMotion';

export interface PhysicsBadgeItem {
  id: string;
  label: string;
  iconUrl: string;
  bgColor?: string;
}

export function useMatterPhysics(
  items: PhysicsBadgeItem[],
  isActive: boolean
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const badgeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [isReady, setIsReady] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isActive || items.length === 0) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const { Engine, World, Bodies, Runner, Mouse, MouseConstraint, Events } =
      Matter;

    const engine = Engine.create({
      gravity: { x: 0, y: reducedMotion ? 0 : 0.85, scale: 0.001 },
    });

    const wallThickness = 60;
    const floor = Bodies.rectangle(
      width / 2,
      height + wallThickness / 2 - 8,
      width + 200,
      wallThickness,
      { isStatic: true, friction: 0.6, restitution: 0.4 }
    );
    const leftWall = Bodies.rectangle(
      -wallThickness / 2,
      height / 2,
      wallThickness,
      height * 2,
      { isStatic: true }
    );
    const rightWall = Bodies.rectangle(
      width + wallThickness / 2,
      height / 2,
      wallThickness,
      height * 2,
      { isStatic: true }
    );

    World.add(engine.world, [floor, leftWall, rightWall]);

    const bodiesMap = new Map<string, Matter.Body>();
    items.forEach((item, index) => {
      const el = badgeRefs.current.get(item.id);
      const badgeW = el?.offsetWidth || 132;
      const badgeH = el?.offsetHeight || 46;

      const startX =
        width * 0.15 + ((index * 97) % Math.max(120, width * 0.7));
      const startY = reducedMotion
        ? height - badgeH - 20
        : -60 - index * 48;

      const body = Bodies.rectangle(startX, startY, badgeW, badgeH, {
        chamfer: { radius: badgeH / 2 },
        restitution: 0.55,
        friction: 0.25,
        frictionAir: 0.015,
        angle: ((index % 5) - 2) * 0.12,
      });

      bodiesMap.set(item.id, body);
      World.add(engine.world, body);
    });

    const mouse = Mouse.create(container);
    mouse.element.removeEventListener(
      'wheel',
      (mouse as unknown as { mousewheel: EventListener }).mousewheel
    );

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false },
      },
    });
    World.add(engine.world, mouseConstraint);

    const runner = Runner.create();
    Runner.run(runner, engine);
    setIsReady(true);

    const syncDOM = () => {
      bodiesMap.forEach((body, id) => {
        const el = badgeRefs.current.get(id);
        if (!el) return;
        const { x, y } = body.position;
        const deg = (body.angle * 180) / Math.PI;
        el.style.transform = `translate3d(${x - el.offsetWidth / 2}px, ${
          y - el.offsetHeight / 2
        }px, 0) rotate(${deg}deg)`;
      });
    };

    Events.on(engine, 'afterUpdate', syncDOM);

    return () => {
      Events.off(engine, 'afterUpdate', syncDOM);
      Runner.stop(runner);
      World.clear(engine.world, false);
      Engine.clear(engine);
      setIsReady(false);
    };
  }, [items, isActive, reducedMotion]);

  const registerBadgeRef = (id: string, el: HTMLDivElement | null) => {
    if (el) {
      badgeRefs.current.set(id, el);
    } else {
      badgeRefs.current.delete(id);
    }
  };

  return { containerRef, registerBadgeRef, isReady };
}