export async function triggerBackgroundSync(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  if (!("sync" in reg)) return;
  await (
    reg as ServiceWorkerRegistration & {
      sync: { register: (tag: string) => Promise<void> };
    }
  ).sync.register("push-workouts");
}
