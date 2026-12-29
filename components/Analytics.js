import { useEffect } from "react";
import { useRouter } from "next/router";
import Script from "next/script";
import { GOATCOUNTER_CODE, SITE_URL } from "lib/site";

// Counts page views without cookies. Previews and local pages are not counted.
function count() {
  if (location.origin !== SITE_URL) return;
  window.goatcounter?.count?.({ path: location.pathname });
}

export default function Analytics() {
  const { events } = useRouter();

  useEffect(() => {
    if (!GOATCOUNTER_CODE) return;
    // The page changes without a reload, so every change is counted here.
    events.on("routeChangeComplete", count);
    return () => events.off("routeChangeComplete", count);
  }, [events]);

  if (!GOATCOUNTER_CODE) return null;
  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter={`https://${GOATCOUNTER_CODE}.goatcounter.com/count`}
      data-goatcounter-settings='{"no_onload": true}'
      onLoad={count}
    />
  );
}
