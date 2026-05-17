import { createFileRoute } from "@tanstack/react-router";

function HelloWorld() {
  return <h1>Hello World</h1>;
}

export const Route = createFileRoute("/")({
  component: HelloWorld,
});
