import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useClient } from "../../lib/client";
import { ListBox } from "../../components/ui/ListBox";
import { useDB } from "../../lib/db";
import { syncExercises } from "../../lib/sync";
import { useLiveQuery } from "dexie-react-hooks";

function HelloWorld() {
  const client = useClient();
  const db = useDB();
  const exercises = useLiveQuery(async () => {
    return await db.exercises.toArray();
  });

  useEffect(() => {
    syncExercises(client, db);
  }, []);

  return (
    <>
      <h1>Hello World</h1>
      {exercises && (
        <ListBox
          options={exercises.map((e) => ({ id: e.internalId, value: e.name }))}
        />
      )}
    </>
  );
}

export const Route = createFileRoute("/_authenticated/")({
  component: HelloWorld,
});
