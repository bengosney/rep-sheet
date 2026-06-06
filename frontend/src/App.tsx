import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { ClientProvider } from "./lib/client";
import { getAccessToken, getRefreshToken } from "./lib/auth";
import { setIDBToken } from "./lib/token-store";

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const accessToken = getAccessToken();
const refreshToken = getRefreshToken();
if (accessToken) void setIDBToken("access_token", accessToken);
if (refreshToken) void setIDBToken("refresh_token", refreshToken);

export default function App() {
  return (
    <ClientProvider>
      <RouterProvider router={router} />
    </ClientProvider>
  );
}
