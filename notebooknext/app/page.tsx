"use client";

import { useAuth } from "@/components/AuthProvider";
import { NotesScreen } from "@/components/NotesScreen";
import { RouteGuard } from "@/components/RouteGuard";

function Home() {
  const { user } = useAuth();
  return user ? <NotesScreen user={user} /> : null;
}

export default function HomePage() {
  return (
    <RouteGuard require="signed-in">
      <Home />
    </RouteGuard>
  );
}
