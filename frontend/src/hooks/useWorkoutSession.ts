import { useState, useEffect, useRef } from "react";
import { db } from "../lib/db";

const SESSION_ID_KEY = "workout_session_id";
const SESSION_START_KEY = "workout_session_start";

export function useWorkoutSession() {
  const [workoutInternalId, setWorkoutInternalId] = useState<number | null>(
    null,
  );
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const storedId = sessionStorage.getItem(SESSION_ID_KEY);
    const storedStart = sessionStorage.getItem(SESSION_START_KEY);

    if (storedId && storedStart) {
      const id = parseInt(storedId);
      db.workouts.get(id).then((workout) => {
        if (workout) {
          startRef.current = parseInt(storedStart);
          setWorkoutInternalId(id);
        } else {
          createWorkout();
        }
      });
    } else {
      createWorkout();
    }

    function createWorkout() {
      const start = Date.now();
      db.workouts
        .add({
          internalId: undefined as unknown as number,
          synced: false,
          created: new Date(start).toISOString(),
        })
        .then((id) => {
          const numId = id as number;
          sessionStorage.setItem(SESSION_ID_KEY, String(numId));
          sessionStorage.setItem(SESSION_START_KEY, String(start));
          startRef.current = start;
          setWorkoutInternalId(numId);
        });
    }
  }, []);

  useEffect(() => {
    const iv = setInterval(
      () => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)),
      1000,
    );
    return () => clearInterval(iv);
  }, []);

  function finish() {
    sessionStorage.removeItem(SESSION_ID_KEY);
    sessionStorage.removeItem(SESSION_START_KEY);
  }

  return { workoutInternalId, elapsed, finish };
}
