// app/loading.tsx — shown while a route's server components resolve.
export default function Loading() {
  return (
    <div className="route-loading" aria-label="Loading" role="status">
      <span className="route-loading-dot" />
      <span className="route-loading-dot" />
      <span className="route-loading-dot" />
    </div>
  );
}
