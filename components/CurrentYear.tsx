'use client';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export default function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(), // browser
    () => null, // server / prerender
  );
  return <>{year}</>;
}
