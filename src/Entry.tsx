import { lazy, Suspense } from "react";

const Root = /^\/overlay(?:\/|$)/.test(location.pathname) ? lazy(() => import("./views/Overlay")) : lazy(() => import("./App"));
export default function Entry() {
  return <Suspense fallback={null}><Root /></Suspense>;
}
