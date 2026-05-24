import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import type { FetchResponse } from "openapi-fetch";
import { useClient } from "../../lib/client";
import type { paths } from "../../lib/api/v1";
import { ListBox } from "../../components/ui/ListBox";

type ExercisesResponse = FetchResponse<
  paths["/api/exercises/"]["get"],
  Record<string, never>,
  "application/json"
>;

function HelloWorld() {
  const client = useClient();

  const [res, setRes] = useState<ExercisesResponse | null>(null);

  useEffect(() => {
    async function fetchExercises() {
      const res = await client.GET("/api/exercises/");
      setRes(res);
    }
    fetchExercises();
  }, []);

  return (
    <>
      <h1>Hello World</h1>
      {res?.data && (
        <ListBox options={res.data.map((e) => ({ id: e.id, value: e.name }))} />
      )}
    </>
  );
}

export const Route = createFileRoute("/_authenticated/")({
  component: HelloWorld,
});
