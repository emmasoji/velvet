
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const DEFAULT_BRANDING = {
  logoUrl: "",
  logoWidth: 60,
};

export function useBranding() {
  const [branding, setBranding] = useState(DEFAULT_BRANDING);

  useEffect(() => {
    let active = true;

    async function loadBranding() {
      const { data, error } = await supabase
        .from("homepage_content")
        .select("content")
        .eq("id", true)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Unable to load branding:", error.message);
        return;
      }

      setBranding({
        ...DEFAULT_BRANDING,
        ...(data?.content?.branding || {}),
      });
    }

    loadBranding();

    return () => {
      active = false;
    };
  }, []);

  return branding;
}
