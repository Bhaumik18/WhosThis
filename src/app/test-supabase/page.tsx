"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TestSupabase() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    async function testConnection() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setStatus("Connection failed: " + error.message);
        return;
      }

      setStatus("Connected successfully!");
    }

    testConnection();
  }, []);

  return (
    <div className="p-10">
      <h1>Supabase Connection Test</h1>
      <p>{status}</p>
    </div>
  );
}
